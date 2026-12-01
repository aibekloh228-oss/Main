#!/usr/bin/env python3
"""Замена кадров с кофтой в готовом ролике (POV: открыл свой шоп).
Берёт ролик-образец (--hero) и ваше видео кофты (--mine). Меняет ТОЛЬКО кадры с кофтой (0–5,73 с, 4 плана):
тот же ритм склеек, та же рамка 576×648 по центру, та же подпись, та же вспышка в белый (линейно 4,93→5,73 с).
Из образца убирается чужая атрибуция: водяной знак «TikTok @rels.astana» (правый нижний угол на чёрной полосе под фильмом — delogo)
и заставка TikTok с вписанным ником (всё после 12,3 с вместе с её звуковым сигналом). Фильм, его подпись и звук фильма остаются как в образце.
Запуск: python3 -I edit.py --hero hero.mp4 --mine mine.mp4 --out out/essentials.mp4
"""
import argparse, os, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser(); ap.add_argument('--hero', required=True); ap.add_argument('--mine', required=True); ap.add_argument('--out', default='out/essentials.mp4')
a = ap.parse_args(); os.makedirs(os.path.dirname(a.out) or '.', exist_ok=True)
W, H, FPS = 576, 1024, 30
BOX_Y, BOX_H = 188, 648                      # зона картинки в образце (чёрные поля сверху и снизу)
CUTS = [23, 58, 37, 55]                       # кадров на план: 0,77 / 1,93 / 1,23 / 1,83 с — как в образце (склейки на 0,77; 2,70; 3,93 с, пик вспышки 5,73 с)
SRC = [(3.4, 0), (5.0, 0), (7.5, 0), (8.73, 0)]  # откуда брать в вашем видео (сек) — без его собственной подписи (она до ~3 с)
N_SEG = sum(CUTS)                             # 173 кадра: 0…кадр 172 (пик белой вспышки); дальше — оригинал
WM_BOX = (459, 768, 116, 104)                 # x,y,w,h водяного знака (занимает x 467–568, y 776–863; фон под ним — чёрная полоса)
N_END = 369                                   # 12,3 с: дальше заставка TikTok с ником и её джингл — обрезаем
FADE_START, FADE_LEN = 148 / FPS, 24 / FPS    # вспышка в белый как в образце: линейно с кадра 148 до 172

def run(cmd): 
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: raise SystemExit(r.stderr[-1500:])

tmp = tempfile.mkdtemp(prefix='ess_')
# --- подпись: «POV:Решаю с другом / открыть свой шоп:» — белый текст с тёмным контуром, по центру, как в образце
F = '/usr/share/fonts/opentype/inter/'
def font(w, s): return ImageFont.truetype(F + f'Inter-{w}.otf', s)
size = 36
bold, semi = font('Bold', size), font('SemiBold', size)
cap = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(cap)
def line(parts, cy):
    wd = sum(d.textlength(t, font=f) for t, f in parts); x = (W - wd) / 2
    for t, f in parts:
        d.text((x, cy), t, font=f, fill='white', anchor='lm', stroke_width=3, stroke_fill=(0, 0, 0, 215)); x += d.textlength(t, font=f)
line([('POV:', bold), ('Решаю с другом', semi)], 657)
line([('открыть свой шоп:', semi)], 698)
cap_png = os.path.join(tmp, 'cap.png'); cap.save(cap_png)

# --- 3 плана из вашего видео → рамка 576×648 на чёрном фоне 576×1024
parts = []
for i, ((t0, _), n) in enumerate(zip(SRC, CUTS)):
    p = os.path.join(tmp, f's{i}.mp4')
    run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-i', a.mine, '-an', '-vf',
         f'scale={W}:-2,crop={W}:{BOX_H}:(iw-{W})/2:(ih-{BOX_H})/2,fps={FPS},pad={W}:{H}:0:{BOX_Y}:black,setsar=1,format=yuv420p',
         '-frames:v', str(n), '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', p]); parts.append(p)
lst = os.path.join(tmp, 'l.txt'); open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
seg = os.path.join(tmp, 'seg.mp4')
run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-i', cap_png, '-filter_complex', f'[0:v]fade=t=out:st={FADE_START:.4f}:d={FADE_LEN:.4f}:color=white[f];[f][1:v]overlay=0:0,format=yuv420p',
     '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', '-r', str(FPS), seg])

# --- остальное из образца с кадра 118 + весь оригинальный звук
rest = os.path.join(tmp, 'rest.mp4')
run(['ffmpeg', '-v', 'error', '-y', '-i', a.hero, '-an', '-vf', f'select=between(n\\,{N_SEG}\\,{N_END - 1}),setpts=PTS-STARTPTS,delogo=x={WM_BOX[0]}:y={WM_BOX[1]}:w={WM_BOX[2]}:h={WM_BOX[3]},fps={FPS},format=yuv420p',
     '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', rest])
lst2 = os.path.join(tmp, 'l2.txt'); open(lst2, 'w').write(f"file '{seg}'\nfile '{rest}'\n")
run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst2, '-i', a.hero, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-crf', '16', '-preset', 'slow',
     '-pix_fmt', 'yuv420p', '-af', f'atrim=0:{N_END / FPS:.4f},afade=t=out:st={N_END / FPS - 0.1:.4f}:d=0.1', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', a.out])
print('Готово:', a.out)

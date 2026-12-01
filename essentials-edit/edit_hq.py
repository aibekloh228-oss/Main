#!/usr/bin/env python3
"""Версия «максимум качества»: 1080×1920, апскейл Real-ESRGAN (realesr-general-x4v3) + кодирование x264 crf 11 veryslow.

Что делает (то же, что edit.py, плюс):
  • кофта из вашего видео, подпись POV, вспышка в белый — как в образце; подпись рисуется сразу в 1080×1920 (чёткая);
  • из образца убраны «TikTok @rels.astana» (правый нижний угол), «THE BEST MOMENTS» (внутри кадра фильма, слева внизу)
    и заставка TikTok с ником (всё после 12,3 с);
  • звук образца без изменений, но на AUDIO_ADVANCE секунд раньше (дубляж чуть отставал от губ), без сигнала заставки.
Запуск: python3 -I edit_hq.py --hero hero.mp4 --mine mine.mp4 --out out/essentials_hq.mp4 [--weights realesr-general-x4v3.pth]
Кэш апскейла лежит в out/cache — повторный запуск (например, после правки подписи или звука) занимает секунды.
"""
import argparse, os, subprocess, sys
import numpy as np, torch
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sr_model import load

ap = argparse.ArgumentParser()
ap.add_argument('--hero', required=True); ap.add_argument('--mine', required=True); ap.add_argument('--out', default='out/essentials_hq.mp4')
ap.add_argument('--weights', default='realesr-general-x4v3.pth'); ap.add_argument('--audio-advance', type=float, default=0.10)
a = ap.parse_args(); os.makedirs('out/cache', exist_ok=True)

W0, H0, W1, H1, FPS, K = 576, 1024, 1080, 1920, 30, 1080 / 576        # K = 1,875
CUTS, SRC = [23, 58, 37, 55], [3.4, 5.0, 7.5, 8.73]                   # планы с кофтой (кадров) и откуда берём их в вашем видео
N_SEG, N_END = sum(CUTS), 369                                           # 0..172 — ваши кадры (пик вспышки на 172); 173..368 — оригинал; дальше заставка TikTok — режем
BOX_Y, BOX_H = 188, 648                                                 # рамка кофты в образце
DELOGO = ['delogo=x=459:y=768:w=116:h=104', 'delogo=x=1:y=629:w=94:h=22']  # rels.astana; THE BEST MOMENTS
torch.set_num_threads(os.cpu_count() or 4)
model = load(a.weights)

def sr(img):                                                            # RGB uint8 (h,w,3) → ×4 нейросетью → Lanczos до масштаба 1080/576
    x = torch.from_numpy(img.astype(np.float32) / 255).permute(2, 0, 1)[None]
    with torch.inference_mode(): y = model(x)
    y = (y[0].permute(1, 2, 0).clamp(0, 1).numpy() * 255 + .5).astype(np.uint8)
    return Image.fromarray(y).resize((int(round(img.shape[1] * K)), int(round(img.shape[0] * K))), Image.LANCZOS)

def decode(cmd_in, vf, n):
    r = subprocess.run(['ffmpeg', '-v', 'error', *cmd_in, '-an', '-vf', vf, '-frames:v', str(n), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True)
    if r.returncode: raise SystemExit(r.stderr[-1500:])
    return r

# --- кадры: ваши 3–4 плана (рамка 576×648 + по 4 строки чёрного → 576×656) ---
mine = []
for t0, n in zip(SRC, CUTS):
    raw = decode(['-ss', str(t0), '-i', a.mine], f'scale={W0}:-2,crop={W0}:{BOX_H}:(iw-{W0})/2:(ih-{BOX_H})/2,pad={W0}:{BOX_H + 8}:0:4:black,fps={FPS}', n).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, BOX_H + 8, W0, 3); assert len(fr) == n, (t0, len(fr), n); mine += list(fr)
# --- кадры образца 173..368 с удалёнными знаками (delogo до апскейла) ---
raw = decode(['-i', a.hero], 'select=between(n\\,%d\\,%d),setpts=PTS-STARTPTS,%s,fps=%d' % (N_SEG, N_END - 1, ','.join(DELOGO), FPS), N_END - N_SEG).stdout
rest = list(np.frombuffer(raw, np.uint8).reshape(-1, H0, W0, 3)); assert len(rest) == N_END - N_SEG, len(rest)

# --- подпись POV сразу в 1080×1920 ---
F = '/usr/share/fonts/opentype/inter/'
size = int(round(36 * K)); bold, semi = ImageFont.truetype(F + 'Inter-Bold.otf', size), ImageFont.truetype(F + 'Inter-SemiBold.otf', size)
cap = Image.new('RGBA', (W1, H1), (0, 0, 0, 0)); d = ImageDraw.Draw(cap)
def line(parts, cy):
    x = (W1 - sum(d.textlength(t, font=f) for t, f in parts)) / 2
    for t, f in parts: d.text((x, cy), t, font=f, fill='white', anchor='lm', stroke_width=int(round(3 * K)), stroke_fill=(0, 0, 0, 215)); x += d.textlength(t, font=f)
line([('POV:', bold), ('Решаю с другом', semi)], 657 * K); line([('открыть свой шоп:', semi)], 698 * K)

feather = np.minimum(np.arange(1, 25) / 24, 1)                           # плавный шов края апскейл-региона
def compose(n):
    if n < N_SEG:                                                         # ваша кофта: чёрный холст + регион 1080×1230 на y=345
        cp = f'out/cache/h_{n:03d}.png'
        if not os.path.exists(cp): sr(mine[n]).save(cp)
        canvas = np.zeros((H1, W1, 3), np.uint8); canvas[345:345 + 1230] = np.asarray(Image.open(cp))
        al = float(np.clip((n - 148) / 24, 0, 1))                         # вспышка в белый — как в образце: линейно с кадра 148 до 172
        if al > 0: canvas = (canvas * (1 - al) + 255 * al + .5).astype(np.uint8)
        return Image.alpha_composite(Image.fromarray(canvas).convert('RGBA'), cap).convert('RGB')
    src = rest[n - N_SEG]; base = Image.fromarray(src).resize((W1, H1), Image.LANCZOS)   # оригинал: Lanczos-основа + апскейл-регион (подпись и фильм) y 232..696
    cp = f'out/cache/r_{n:03d}.png'
    if not os.path.exists(cp): sr(np.ascontiguousarray(src[232:696])).save(cp)
    reg = np.asarray(Image.open(cp)).astype(np.float32); b = np.asarray(base).astype(np.float32)
    y0 = int(round(232 * K)); h = reg.shape[0]; m = np.ones((h, 1, 1), np.float32); m[:24, 0, 0] = feather; m[-24:, 0, 0] = feather[::-1]
    b[y0:y0 + h] = b[y0:y0 + h] * (1 - m) + reg * m; return Image.fromarray((b + .5).astype(np.uint8))

if os.environ.get('SMOKE'):                                               # быстрая проверка нескольких кадров без кодирования
    for n in (0, 160, 172, 173, 200, 300, 368): compose(n).save(f'out/smoke_{n:03d}.png'); print('ok', n, flush=True)
    sys.exit(0)

# --- кодирование: RGB → x264 crf 11 veryslow, BT.709 limited ---
dur = N_END / FPS
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W1}x{H1}', '-r', str(FPS), '-i', '-',
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryslow', '-crf', '11', '-profile:v', 'high', '-level', '4.2',
    '-x264-params', 'aq-mode=3:deblock=-1,-1', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-an',
    a.out + '.video.mp4'], stdin=subprocess.PIPE)
for n in range(N_END):
    enc.stdin.write(compose(n).tobytes())
    if n % 20 == 0: print(f'кадр {n}/{N_END}', flush=True)
enc.stdin.close(); enc.wait()

# --- звук: образец, на `audio-advance` раньше, без сигнала заставки (источник до 12,3 с), AAC 256k ---
adv = a.audio_advance
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a.out + '.video.mp4', '-i', a.hero, '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
    '-af', f'atrim=start={adv}:end=12.3,asetpts=PTS-STARTPTS,afade=t=out:st={12.3 - adv - 0.1:.3f}:d=0.1,apad=whole_dur={dur:.4f}',
    '-c:a', 'aac', '-b:a', '256k', '-ar', '44100', '-t', f'{dur:.4f}', '-movflags', '+faststart', a.out], check=True)
os.remove(a.out + '.video.mp4'); print('Готово:', a.out)

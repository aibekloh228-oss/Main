# Звуковая дорожка: музыка (Kevin MacLeod, CC BY 4.0) + эффекты (всплывашки, смена дня, финальный «дзынь») + озвучка с приглушением музыки → out/mix.wav
import json, subprocess, numpy as np, soundfile as sf
SR = 44100
subprocess.run(['node', '-e', "import('./script.js').then(m=>require('fs').writeFileSync('out/events.json',JSON.stringify({d:m.DURATION,popups:m.POPUPS,days:m.DAY_AT})))"], check=True)
ev = json.load(open('out/events.json')); D = ev['d']; N = int(D * SR); sfx = np.zeros(N, dtype=np.float32); rng = np.random.default_rng(3)
def add(sig, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if 0 <= i < N: sfx[i:j] += sig[:j - i] * g
def pop(t0):  # короткий «поп»
    tt = np.arange(int(.16 * SR)) / SR; add(np.sin(2 * np.pi * np.cumsum(500 + 900 * tt / .16) / SR) * np.exp(-tt * 22), t0, .5)
def ding(t0, f=1320):
    tt = np.arange(int(.9 * SR)) / SR; add((np.sin(2 * np.pi * f * tt) + .4 * np.sin(2 * np.pi * f * 2 * tt)) * np.exp(-tt * 5), t0, .35)
def flip(t0):  # шелест листа календаря
    tt = np.arange(int(.28 * SR)) / SR; n = rng.standard_normal(len(tt)); add(n * np.sin(np.pi * tt / .28) ** 2, t0, .12)
for a, b, icon, label, where in ev['popups']:
    pop(a)
    if icon in ('plateRed', 'plateDark'): ding(a, 880)
for t0, day in ev['days'][1:]: flip(t0); ding(t0 + .25, 1568 if day is not None else 660)
sf.write('out/sfx.wav', np.stack([np.clip(sfx, -1, 1)] * 2, 1), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-stream_loop', '-1', '-i', 'music/fluffing-a-duck.mp3', '-i', 'out/sfx.wav', '-i', 'out/voice.wav', '-filter_complex',
  f'[0:a]atrim=0:{D},asetpts=PTS-STARTPTS,loudnorm=I=-24:TP=-3,afade=t=in:d=1,afade=t=out:st={D-2}:d=2[m];[2:a]asplit=2[v][vk];[m][vk]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=400[md];[md][1:a][v]amix=inputs=3:normalize=0:weights=1 0.9 1.3,alimiter=limit=0.95,atrim=0:{D}',
  'out/mix.wav'], check=True)
print('ok')

# Синтез оригинальной саундтрек-подложки (без сэмплов): python3 music.py out/music.wav
import sys, numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter, butter, fftconvolve
SR = 44100; D = 56.0; N = int(SR * D); t = np.arange(N) / SR
rng = np.random.default_rng(7)
BPM = 92; beat = 60 / BPM
def lp(x, f, o=2): b, a = butter(o, f / (SR / 2)); return lfilter(b, a, x)
def hp(x, f, o=2): b, a = butter(o, f / (SR / 2), 'high'); return lfilter(b, a, x)
def mid(n): return 440 * 2 ** ((n - 69) / 12)
def env(tt, a, d): return np.clip(tt / a, 0, 1) * np.exp(-np.maximum(tt - a, 0) / d)
def add(buf, sig, t0, gain=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if i < N and j > i: buf[i:j] += sig[:j - i] * gain
L = np.zeros(N); R = np.zeros(N)
def stereo(sig, t0, gain=1, pan=0):
    add(L, sig, t0, gain * (1 - max(pan, 0))); add(R, sig, t0, gain * (1 + min(pan, 0)))

# аккорды: тревожный минор до 44.5, затем светлый мажор
dark = [[57, 60, 64], [53, 57, 60], [48, 55, 60], [55, 59, 62]]   # Am F C G
bright = [[48, 55, 64], [53, 57, 60], [55, 59, 62], [48, 55, 64]]
bar = 4 * beat
def chord_at(tm):
    if tm >= 44.5: return bright[int((tm - 44.5) / bar) % 4]
    return dark[int(tm / bar) % 4]

# --- пад (расстроенные пилы), по тактам
pad = np.zeros(N); k = 0
while k * bar < D:
    t0 = k * bar; ch = chord_at(t0 + .01); n = int(bar * SR * 1.25); tt = np.arange(n) / SR
    s = np.zeros(n)
    for note in ch:
        for det in (-.12, 0, .12):
            f = mid(note - 12) * 2 ** (det / 12); s += 2 * ((tt * f) % 1) - 1
    s = lp(s, 700 + 500 * np.clip((t0 - 8) / 36, 0, 1)); s *= np.minimum(tt / 1.2, 1) * np.minimum((n / SR - tt) / 1.0, 1)
    add(pad, s, t0); k += 1
swell = 0.35 + 0.65 * np.clip(t / 44, 0, 1); swell = np.where(t > 44.5, .9, swell)
pad *= swell * .045; L += pad; R += np.roll(pad, 300)

# --- суб-пульс (сердцебиение) 8..44.5
for bt in np.arange(8, 44.5, beat):
    tt = np.arange(int(.5 * SR)) / SR; f = 48 + 40 * np.exp(-tt * 25)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(tt, .005, .13) * (.5 + .5 * min((bt - 8) / 30, 1))
    stereo(s, bt, .9); stereo(s, bt + beat * .75, .0 + .35 * (bt > 22))
# --- бас по тонике
for k in range(int(D / bar)):
    t0 = k * bar
    if t0 < 8 or t0 > 44: continue
    root = chord_at(t0 + .01)[0] - 24; tt = np.arange(int(bar * SR)) / SR
    s = lp(2 * ((tt * mid(root)) % 1) - 1, 220) * np.minimum(tt / .05, 1) * np.exp(-tt * .6); stereo(s, t0, .22)

# --- арпеджио (плак), с 8 с и далее, плотнее ближе к финалу
step = beat / 2
idx = 0
for tm in np.arange(8, 44.5, step):
    ch = chord_at(tm); note = ch[[0, 1, 2, 1, 2, 1, 0, 2][idx % 8]] + 12; idx += 1
    if tm < 22 and idx % 2: continue
    tt = np.arange(int(.6 * SR)) / SR; f = mid(note)
    s = (np.sin(2 * np.pi * f * tt) + .4 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 8)) * env(tt, .003, .16)
    stereo(s, tm, .075 + .05 * min((tm - 8) / 30, 1), pan=.5 * np.sin(tm * 1.7))
# светлое арпеджио в развязке
for i, tm in enumerate(np.arange(44.5, 52, step)):
    ch = chord_at(tm); note = ch[[0, 1, 2, 1][i % 4]] + 24; tt = np.arange(int(.9 * SR)) / SR; f = mid(note)
    s = (np.sin(2 * np.pi * f * tt) + .3 * np.sin(6 * np.pi * f * tt)) * env(tt, .004, .3)
    stereo(s, tm, .08, pan=.4 * np.sin(i))

# --- удары на смене моделей, райзеры
def hit(t0, g=1.0):
    n = int(2.2 * SR); tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * np.cumsum(38 + 90 * np.exp(-tt * 18)) / SR) * env(tt, .003, .5)
    nz = lp(rng.standard_normal(n), 3000) * env(tt, .002, .12) * .5
    stereo(s * .9 + nz, t0, g)
for th in (0, 8, 15, 22, 29, 36): hit(th, .8 if th else .6)
def riser(t0, t1, g=.25):
    n = int((t1 - t0) * SR); tt = np.arange(n) / SR; x = hp(rng.standard_normal(n), 1200)
    a = (tt / (t1 - t0)) ** 2.2; x = x * a
    sw = np.sin(2 * np.pi * np.cumsum(200 + 1400 * (tt / (t1 - t0)) ** 2) / SR) * a * .25
    stereo(x * .6 + sw, t0, g)
riser(5.8, 8, .3); riser(13.4, 15, .15); riser(34, 36, .3); riser(41.8, 44.5, .35)
hit(44.5, 1.1)
# всплеск воды при открытии люка
n = int(1.2 * SR); stereo(lp(rng.standard_normal(n), 2500) * env(np.arange(n) / SR, .05, .35), 38.3, .35)
# финальный аккорд-хвост
fin = np.zeros(N)
for note in (60, 64, 67, 72):
    tt = np.arange(int(8 * SR)) / SR; add(fin, np.sin(2 * np.pi * mid(note) * tt) * env(tt, .6, 3.5), 48, 1)
L += fin * .05; R += fin * .05

# --- море: тёмный дрон
dr = lp(rng.standard_normal(N), 180) * .5; L += dr * .07; R += np.roll(dr, 200) * .07
# --- реверб
ir_n = int(2.4 * SR); ir = rng.standard_normal(ir_n) * np.exp(-np.arange(ir_n) / SR * 2.2); ir = lp(ir, 5000)
irn = ir / np.sqrt((ir ** 2).sum())
def verb(x, mix=.28): return x * (1 - mix) + fftconvolve(x, irn)[:N] * mix * 3
L = verb(L); R = verb(R)
# --- нормализация + фейды
out = np.stack([L, R], 1); out /= np.abs(out).max(); out *= .89
fade = np.minimum(t / .4, 1) * np.minimum((D - t) / 2.0, 1); out *= fade[:, None]
wavfile.write(sys.argv[1] if len(sys.argv) > 1 else 'out/music.wav', SR, (out * 32767).astype(np.int16))

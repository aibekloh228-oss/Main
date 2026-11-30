# Оригинальная музыка (синтез, без сэмплов): тёплое пианино → набор → драйв на складе → кульминация → финал. python3 music.py out/music.wav
import sys, numpy as np
from scipy.io import wavfile
from scipy.signal import lfilter, butter, fftconvolve
SR = 44100; D = 45.0; N = int(SR * D); t = np.arange(N) / SR; rng = np.random.default_rng(11)
BPM = 84; beat = 60 / BPM; bar = 4 * beat
def lp(x, f, o=2): b, a = butter(o, f / (SR / 2)); return lfilter(b, a, x)
def hp(x, f, o=2): b, a = butter(o, f / (SR / 2), 'high'); return lfilter(b, a, x)
def mid(n): return 440 * 2 ** ((n - 69) / 12)
def env(tt, a, d): return np.clip(tt / a, 0, 1) * np.exp(-np.maximum(tt - a, 0) / d)
L = np.zeros(N); R = np.zeros(N)
def put(sig, t0, g=1.0, pan=0.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if 0 <= i < N: L[i:j] += sig[:j - i] * g * (1 - max(pan, 0)); R[i:j] += sig[:j - i] * g * (1 + min(pan, 0))
prog = [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]]   # C Am F G
def chord(tm): return prog[int(tm / bar) % 4]
def intensity(tm):  # 0..1 по сюжету
    return float(np.interp(tm, [0, 10, 22, 26.3, 35, 38.6, 41, 45], [.15, .3, .5, .85, .9, 1.0, .6, .3]))
# пад
for k in range(int(D / bar) + 2):
    t0 = k * bar; n = int(bar * 1.3 * SR); tt = np.arange(n) / SR; s = np.zeros(n)
    for note in chord(t0 + .01):
        for det in (-.1, 0, .1): s += 2 * ((tt * mid(note) * 2 ** (det / 12)) % 1) - 1
    s = lp(s, 500 + 1200 * intensity(t0)) * np.minimum(tt / 1.0, 1) * np.minimum((n / SR - tt) / .9, 1)
    put(s, t0, .03 + .05 * intensity(t0))
# пианино-арпеджио (плак с октавой), восьмые
step = beat / 2
for i, tm in enumerate(np.arange(0, 42, step)):
    ch = chord(tm); note = ch[[0, 1, 2, 1, 2, 1, 2, 1][i % 8]] + 12 + (12 if i % 8 in (4, 6) and intensity(tm) > .5 else 0)
    tt = np.arange(int(1.2 * SR)) / SR; f = mid(note)
    s = (np.sin(2 * np.pi * f * tt) + .35 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 6) + .12 * np.sin(6 * np.pi * f * tt) * np.exp(-tt * 10)) * env(tt, .004, .35)
    put(s, tm, .10 + .06 * intensity(tm), pan=.3 * np.sin(i * .9))
# бас и мягкая бочка с 10 с
for k in range(int(D / bar)):
    t0 = k * bar
    if t0 < 10 or t0 > 40: continue
    root = chord(t0 + .01)[0] - 12; tt = np.arange(int(bar * SR)) / SR
    put(lp(2 * ((tt * mid(root)) % 1) - 1, 200) * np.minimum(tt / .05, 1) * np.exp(-tt * .5), t0, .2 * intensity(t0))
for bt in np.arange(22, 41, beat):
    tt = np.arange(int(.4 * SR)) / SR; put(np.sin(2 * np.pi * np.cumsum(50 + 60 * np.exp(-tt * 28)) / SR) * env(tt, .004, .1), bt, .55 * intensity(bt))
for bt in np.arange(22 + beat / 2, 41, beat):  # шейкер
    nz = hp(rng.standard_normal(int(.08 * SR)), 5000) * env(np.arange(int(.08 * SR)) / SR, .003, .03); put(nz, bt, .12)
# акценты: подъём и удары
def riser(t0, t1, g):
    n = int((t1 - t0) * SR); tt = np.arange(n) / SR; a = (tt / (t1 - t0)) ** 2.2
    put(hp(rng.standard_normal(n), 1500) * a * .5 + np.sin(2 * np.pi * np.cumsum(220 + 1200 * (tt / (t1 - t0)) ** 2) / SR) * a * .2, t0, g)
def hit(t0, g):
    n = int(2.4 * SR); tt = np.arange(n) / SR
    put(np.sin(2 * np.pi * np.cumsum(40 + 80 * np.exp(-tt * 16)) / SR) * env(tt, .003, .5) + lp(rng.standard_normal(n), 3500) * env(tt, .002, .15) * .4, t0, g)
riser(19.8, 22, .25); hit(22, .7); hit(26.3, .6); riser(33, 35, .22); hit(35, .8); riser(37.2, 38.6, .25); hit(38.6, .9)
# финальный аккорд
fin = np.zeros(N)
for note in (48, 55, 60, 64, 67):
    tt = np.arange(int(7 * SR)) / SR; i = int(41 * SR); seg_ = np.sin(2 * np.pi * mid(note) * tt) * env(tt, .5, 3); fin[i:i + len(seg_)] += seg_[:N - i]
L += fin * .05; R += fin * .05
irn = (rng.standard_normal(int(2.2 * SR)) * np.exp(-np.arange(int(2.2 * SR)) / SR * 2.4)); irn = lp(irn, 5000); irn /= np.sqrt((irn ** 2).sum())
def verb(x, m=.26): return x * (1 - m) + fftconvolve(x, irn)[:N] * m * 3
out = np.stack([verb(L), verb(R)], 1); out /= np.abs(out).max(); out *= .89
out *= (np.minimum(t / .4, 1) * np.minimum((D - t) / 1.6, 1))[:, None]
wavfile.write(sys.argv[1] if len(sys.argv) > 1 else 'out/music.wav', SR, (out * 32767).astype(np.int16))

# Озвучка Piper (русские голоса) по script.js → out/voice.wav. Запуск: python3 voiceover.py
import json, subprocess, wave, os, numpy as np
VOICE = {None: 'ruslan', 'chatgpt': 'irina', 'deepseek': 'dmitri', 'claude': 'denis', 'gemini': 'irina', 'grok': 'dmitri'}
SR_OUT = 44100; D = 56
segs = json.load(open('out/vo.json')); os.makedirs('out/vo', exist_ok=True)
def synth(text, voice, path, ls):
    subprocess.run(['python3', '-m', 'piper', '-m', f'voices/ru_RU-{voice}-medium.onnx', '--length-scale', f'{ls:.3f}', '-f', path],
                   input=text.encode(), check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
def dur(p):
    with wave.open(p) as w: return w.getnframes() / w.getframerate()
mix = np.zeros(D * SR_OUT, dtype=np.float32)
for i, s in enumerate(segs):
    if not s['vo']: continue
    v = VOICE[s['speaker']]; p = f'out/vo/{i}.wav'; window = s['t1'] - s['t0'] - 0.35
    synth(s['vo'], v, p, 1.0); d = dur(p)
    if d > window:
        ls = max(0.7, window / d * 0.97); synth(s['vo'], v, p, ls); d = dur(p)
    print(i, s['speaker'], v, f'{d:.2f}s / window {window:.2f}s')
    q = f'out/vo/{i}_44.wav'  # ресемпл + лёгкая обработка голоса (эквалайзер, компрессия)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-ar', str(SR_OUT), '-ac', '1', '-af',
        'highpass=f=90,acompressor=threshold=-20dB:ratio=3,equalizer=f=3000:t=q:w=1:g=2,volume=1.6', q], check=True)
    with wave.open(q) as w: x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
    a = int((s['t0'] + 0.15) * SR_OUT); mix[a:a + len(x)] += x[:len(mix) - a]
mix = np.clip(mix, -1, 1)
out = np.stack([mix, mix], 1)
import soundfile as sf; sf.write('out/voice.wav', out, SR_OUT)

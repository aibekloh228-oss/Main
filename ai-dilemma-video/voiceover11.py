# Озвучка ElevenLabs (ключ подставляет прокси сессии) → out/voice11.wav. Кэш в out/vo11/ (повторный запуск не тратит символы).
import json, os, subprocess, wave, urllib.request, numpy as np, soundfile as sf
VOICES = {None: 'nPczCjzI2devNBz1zQrb',      # Brian — диктор
          'chatgpt': 'EXAVITQu4vr4xnSDxMaL',  # Sarah
          'deepseek': 'onwK4e9ZLuTAKqWW03F9', # Daniel
          'claude': 'JBFqnCBsd6RMkjVDRZzb',   # George
          'gemini': 'cgSgspJ2msm6clMCkdW9',   # Jessica
          'grok': 'IKne3meq5aSn9XLyUdCD'}     # Charlie
SR = 44100; D = 56; os.makedirs('out/vo11', exist_ok=True)
segs = json.load(open('out/vo.json')); mix = np.zeros(D * SR, dtype=np.float32)
for i, s in enumerate(segs):
    if not s['vo']: continue
    mp3 = f'out/vo11/{i}.mp3'
    if not os.path.exists(mp3):
        body = json.dumps({'text': s['vo'], 'model_id': 'eleven_multilingual_v2', 'language_code': 'ru',
                           'voice_settings': {'stability': .4, 'similarity_boost': .8, 'style': .35, 'use_speaker_boost': True}}).encode()
        req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICES[s['speaker']]}?output_format=mp3_44100_128",
                                     data=body, headers={'content-type': 'application/json'})
        open(mp3, 'wb').write(urllib.request.urlopen(req, timeout=90).read())
    wav = f'out/vo11/{i}.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-ar', str(SR), '-ac', '1', wav], check=True)
    with wave.open(wav) as w: d = w.getnframes() / SR
    window = s['t1'] - s['t0'] - 0.3; tempo = min(1.3, d / window) if d > window else 1.0
    print(i, s['speaker'], f'{d:.2f}s / окно {window:.2f}s, tempo {tempo:.2f}')
    if tempo > 1.0:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', f'atempo={tempo:.3f}', wav + '.t.wav'], check=True); os.replace(wav + '.t.wav', wav)
    x, _ = sf.read(wav, dtype='float32'); a = int((s['t0'] + 0.15) * SR); mix[a:a + len(x)] += x[:len(mix) - a]
mix = np.clip(mix * 0.9, -1, 1); sf.write('out/voice11.wav', np.stack([mix, mix], 1), SR)

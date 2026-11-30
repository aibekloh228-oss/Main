# Озвучка ElevenLabs по LINES из script.js → out/voice.wav (кэш out/vo/, повторный запуск не тратит символы).
import json, os, subprocess, wave, urllib.request, numpy as np, soundfile as sf
VOICES = {'narr': 'onwK4e9ZLuTAKqWW03F9',   # Daniel — диктор
          'father': 'pNInz6obpgDQGcFmaJgB',  # Adam — отец
          'timur': 'TX3LPaxmHKxFdv7VOQHJ'}  # Liam — Тимур
SR = 44100; D = 45; os.makedirs('out/vo', exist_ok=True)
subprocess.run(['node', '-e', "import('./script.js').then(m=>require('fs').writeFileSync('out/lines.json',JSON.stringify(m.LINES)))"], check=True)
lines = json.load(open('out/lines.json')); mix = np.zeros(D * SR, dtype=np.float32)
for i, l in enumerate(lines):
    mp3 = f'out/vo/{i}.mp3'
    if not os.path.exists(mp3):
        body = json.dumps({'text': l['text'], 'model_id': 'eleven_multilingual_v2', 'language_code': 'ru',
                           'voice_settings': {'stability': .4, 'similarity_boost': .8, 'style': .3, 'use_speaker_boost': True}}).encode()
        req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICES[l['who']]}?output_format=mp3_44100_128", data=body, headers={'content-type': 'application/json'})
        open(mp3, 'wb').write(urllib.request.urlopen(req, timeout=90).read())
    wav = f'out/vo/{i}.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-ar', str(SR), '-ac', '1', wav], check=True)
    with wave.open(wav) as w: d = w.getnframes() / SR
    nxt = lines[i + 1]['t'] if i + 1 < len(lines) else D - 0.3
    window = nxt - l['t'] - 0.1; tempo = min(1.3, d / window) if d > window else 1.0
    print(i, l['who'], f"{d:.2f}s / окно {window:.2f}s tempo {tempo:.2f}")
    if tempo > 1: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', f'atempo={tempo:.3f}', wav + '.t.wav'], check=True); os.replace(wav + '.t.wav', wav)
    x, _ = sf.read(wav, dtype='float32'); a = int(l['t'] * SR); mix[a:a + len(x)] += x[:len(mix) - a]
sf.write('out/voice.wav', np.stack([np.clip(mix * .9, -1, 1)] * 2, 1), SR)

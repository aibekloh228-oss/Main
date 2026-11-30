# Озвучка ElevenLabs v3 по LINES из script.js → out/voice.wav + out/timing.json (реальные длительности для субтитров/мимики).
# Кэш out/vo/ — повторный запуск не тратит символы. Нужен ключ ElevenLabs (в сессии подставляет прокси).
import json, os, subprocess, wave, urllib.request, numpy as np, soundfile as sf
SR = 44100; os.makedirs('out/vo', exist_ok=True)
subprocess.run(['node', '-e', "import('./script.js').then(m=>require('fs').writeFileSync('out/lines.json',JSON.stringify({d:m.DURATION,lines:m.LINES,chars:m.CHARS})))"], check=True)
data = json.load(open('out/lines.json')); lines, chars, D = data['lines'], data['chars'], data['d']
mix = np.zeros(int(D * SR), dtype=np.float32); timing = []
for i, l in enumerate(lines):
    mp3 = f'out/vo/{i}.mp3'
    if not os.path.exists(mp3):
        body = json.dumps({'text': l['say'], 'model_id': 'eleven_v3', 'language_code': 'ru',
                           'voice_settings': {'stability': .3, 'similarity_boost': .8, 'style': .5, 'use_speaker_boost': True}}).encode()
        req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{chars[l['who']]['voice']}?output_format=mp3_44100_128", data=body, headers={'content-type': 'application/json'})
        open(mp3, 'wb').write(urllib.request.urlopen(req, timeout=120).read())
    wav = f'out/vo/{i}.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-ar', str(SR), '-ac', '1', '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', wav], check=True)
    with wave.open(wav) as w: d = w.getnframes() / SR
    nxt = lines[i + 1]['t'] if i + 1 < len(lines) else D - 0.2
    window = nxt - l['t'] - 0.12; tempo = min(1.25, d / window) if d > window else 1.0
    if tempo > 1: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', f'atempo={tempo:.3f}', wav + '.t.wav'], check=True); os.replace(wav + '.t.wav', wav); d /= tempo
    print(i, l['who'], f"{d:.2f}s / окно {window:.2f}s tempo {tempo:.2f}")
    x, _ = sf.read(wav, dtype='float32'); a = int(l['t'] * SR); mix[a:a + len(x)] += x[:len(mix) - a]
    timing.append({'i': i, 'who': l['who'], 't': l['t'], 'dur': round(d, 3)})
sf.write('out/voice.wav', np.stack([np.clip(mix * .9, -1, 1)] * 2, 1), SR)
json.dump(timing, open('out/timing.json', 'w'))

# Озвучка ElevenLabs v3 по LINES из script.js → out/voice.wav + out/events.json (раскладка по реальным длительностям).
# Кэш out/vo/ — повторный запуск не тратит символы (удалите out/vo/N.* чтобы перезаписать реплику N). Нужен ключ ElevenLabs.
import json, os, subprocess, wave, urllib.request, numpy as np, soundfile as sf
SR = 44100; os.makedirs('out/vo', exist_ok=True)
subprocess.run(['node', '-e', "import('./script.js').then(m=>require('fs').writeFileSync('out/lines.json',JSON.stringify({lines:m.LINES,chars:m.CHARS})))"], check=True)
data = json.load(open('out/lines.json')); lines, chars = data['lines'], data['chars']; durs = []
for i, l in enumerate(lines):
    mp3 = f'out/vo/{i}.mp3'
    if not os.path.exists(mp3):
        body = json.dumps({'text': l['say'], 'model_id': 'eleven_v3', 'language_code': 'ru',
                           'voice_settings': {'stability': .3, 'similarity_boost': .8, 'style': .5, 'use_speaker_boost': True}}).encode()
        req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{chars[l['who']]['voice']}?output_format=mp3_44100_128", data=body, headers={'content-type': 'application/json'})
        open(mp3, 'wb').write(urllib.request.urlopen(req, timeout=120).read())
    wav = f'out/vo/{i}.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp3, '-ar', str(SR), '-ac', '1', '-af', 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse', wav], check=True)
    with wave.open(wav) as w: d = w.getnframes() / SR
    tempo = 1.12 if i == 0 else (min(1.12, d / 4.2) if d > 4.2 and l['who'] != 'narr' else 1.0)   # плотный темп: длинные реплики чуть быстрее
    if tempo > 1.01: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', f'atempo={tempo:.3f}', wav + '.t.wav'], check=True); os.replace(wav + '.t.wav', wav); d /= tempo
    durs.append(round(d, 3))
json.dump(durs, open('out/durations.json', 'w'))
ev = json.loads(subprocess.run(['node', 'layout.mjs', 'out/durations.json'], capture_output=True, text=True, check=True).stdout)
json.dump(ev, open('out/events.json', 'w'), ensure_ascii=False)
mix = np.zeros(int(ev['duration'] * SR) + SR, dtype=np.float32)
for l in ev['lines']:
    x, _ = sf.read(f"out/vo/{l['i']}.wav", dtype='float32'); a = int(l['t'] * SR); mix[a:a + len(x)] += x
sf.write('out/voice.wav', np.stack([np.clip(mix[:int(ev['duration'] * SR)] * .9, -1, 1)] * 2, 1), SR)
print('duration', ev['duration']); [print(l['i'], l['who'], f"{l['t']:.2f}-{l['end']:.2f}") for l in ev['lines']]

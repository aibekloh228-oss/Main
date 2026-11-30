# «Первая партия» — товарный ролик (одежда), 9:16, 45 с

Нужна 3D-анимация в стиле Pixar. В этом окружении нет генерации картинок/видео, поэтому проект — **пайплайн сборки**:
сценарий и субтитры (`script.js`), раскадровка с промптами (`storyboard.json` → `prompts.md`), озвучка, музыка, сборка в FFmpeg.

## Шаги
1. **Сгенерируйте сцены** по `prompts.md` (12 сцен, s01–s12): сначала референсы героев, затем картинки 9:16, затем анимируйте их (image-to-video, 5 с).
   Подойдут Midjourney / Flux / GPT-image / Imagen для картинок и Kling / Runway / Veo / Luma / Seedance для анимации.
2. Положите файлы в `scenes/` под именами `s01.mp4` … `s12.mp4` (картинки `s01.png` тоже подойдут — получат плавный наезд камеры).
3. Озвучка ElevenLabs: `SSL_CERT_FILE=/root/.ccr/ca-bundle.crt python3 voiceover.py` → `out/voice.wav` (нужен ключ ElevenLabs; реплики берутся из `script.js`).
4. Музыка (синтез, без сэмплов): `python3 music.py out/music.wav` (нужны numpy, scipy).
5. Сборка: `node assemble.mjs` → `out/final.mp4` (склейка с переходами, ч/б для сцены денег, субтитры, музыка + озвучка с приглушением музыки).

`scene.js` + `render.mjs` — 2D-аниматик на Canvas, только для проверки тайминга, не финальное видео (`node render.mjs --out out/animatic.mp4`).

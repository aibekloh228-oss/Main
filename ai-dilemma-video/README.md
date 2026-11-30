# «Последний баллон» — AI Moral Dilemma, 9:16 (1080×1920, 30 fps, 56 с)

- `script.js` — сценарий: сегменты, реплики моделей, субтитры (из него же собирается `out/subtitles.srt`)
- `scene.js` — Canvas-анимация (сайдбар моделей, подсветка спикера, HUD, таймер, сцены)
- `render.mjs` — рендер в MP4 (Playwright + ffmpeg)

    npm start                 # живое превью http://localhost:8080 (?t=12 — перемотка)
    node render.mjs           # → out/last-cylinder.mp4
    node render.mjs --frames  # контрольные кадры в out/preview/

Текст озвучки — поле `vo` в `script.js`. В MP4 только звуковая подложка (тревога, гул, пульс).

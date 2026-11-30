# «Лёша против Данила» — дуэль двух стратегий, 9:16, 76 с

Условия: Лёша — 500 ₽ и **+25% каждый день**; Данил — **2 000 000 ₽ сразу**; срок 40 дней; ставка — игровой ПК.
Формула: `500 · (5/4)^день` (точно, BigInt, округление до рубля) — `script.js → growth()`.

| День | Лёша | Данил |
|---|---|---|
| 0 | 500 ₽ | 2 000 000 ₽ |
| 7 | 2 384 ₽ | 2 000 000 ₽ |
| 14 | 11 369 ₽ | 2 000 000 ₽ |
| 21 | 54 210 ₽ | 2 000 000 ₽ |
| 28 | 258 494 ₽ | 2 000 000 ₽ |
| 35 | 1 232 595 ₽ | 2 000 000 ₽ |
| 38 (первый день впереди) | 2 407 412 ₽ | 2 000 000 ₽ |
| 40 (финал, в ролике не показан) | 3 761 582 ₽ | 2 000 000 ₽ |

## Сборка
Темп считается по реальной длительности озвучки (`layout.mjs`), поэтому после перезаписи реплик всё раскладывается само.
    npm run voice                 # озвучка ElevenLabs v3 → out/voice.wav, out/timing.json (нужен ключ ElevenLabs)
    python3 mix.py                # музыка + эффекты + озвучка → out/mix.wav
    node render.mjs               # → out/duel.mp4 (1080×1920, 30 fps)
    # ffmpeg -i out/duel.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k out/duel_final.mp4  (если меняли только звук)
    node render.mjs --frames      # контрольные кадры в out/preview/
    npm start                     # живое превью http://localhost:8080

## Музыка
«Fluffing a Duck» — Kevin MacLeod (incompetech.com), CC BY 4.0 (http://creativecommons.org/licenses/by/4.0/).
При публикации укажите: `Music: "Fluffing a Duck" by Kevin MacLeod (incompetech.com) — Licensed under CC BY 4.0`

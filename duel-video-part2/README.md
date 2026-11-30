# «Лёша против Данила», часть 2 — развязка (дни 35→40), 9:16, ~67 с

Те же условия: Лёша — 500 ₽ и +25% в день, Данил — 2 000 000 ₽ сразу, срок 40 дней, ставка — игровой ПК. Формула `500 · (5/4)^день` (`script.js → growth()`).

| День | Лёша | Данил |
|---|---|---|
| 35 | 1 232 595 ₽ | 2 000 000 ₽ |
| 36 | 1 540 744 ₽ | 2 000 000 ₽ |
| 37 | 1 925 930 ₽ (до 2 000 000 — 74 070) | 2 000 000 ₽ |
| 38 | 2 407 412 ₽ — обгон | 2 000 000 ₽ |
| 39 | 3 009 266 ₽ | 2 000 000 ₽ |
| 40 | 3 761 582 ₽ (×7 523) | 2 000 000 ₽ |

## Сборка
    SSL_CERT_FILE=/root/.ccr/ca-bundle.crt python3 voiceover.py   # озвучка ElevenLabs v3 → out/voice.wav, out/events.json
    python3 mix.py                                                   # музыка + эффекты + озвучка → out/mix.wav
    node render.mjs --out out/part2.mp4
    ffmpeg -i out/part2.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k out/part2_final.mp4

Музыка: «Fluffing a Duck» — Kevin MacLeod (incompetech.com), CC BY 4.0. Укажите при публикации:
`Music: "Fluffing a Duck" by Kevin MacLeod (incompetech.com) — Licensed under CC BY 4.0`

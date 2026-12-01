# Замена кофты в ролике «POV: решаю с другом открыть свой шоп»

    python3 -I edit.py --hero <ролик-образец.mp4> --mine <ваше видео кофты.mp4> --out out/essentials.mp4

Меняются только кадры с кофтой (0–5,73 с, 4 плана); рамка 576×648, подпись «POV:Решаю с другом / открыть свой шоп:» и вспышка в белый повторяют образец.
Из образца убраны водяной знак «TikTok @rels.astana» (delogo на чёрной полосе) и заставка TikTok с ником (после 12,3 с, вместе с её джинглом). Фильм, его подпись и звук фильма остаются как в образце.
Откуда брать кадры из вашего видео — `SRC` в `edit.py`.

## Версия «максимум качества» (`edit_hq.py`)
    python3 -I edit_hq.py --hero <образец.mp4> --mine <ваше видео.mp4> --out out/essentials_hq.mp4 --weights realesr-general-x4v3.pth

1080×1920, апскейл Real-ESRGAN (realesr-general-x4v3, `sr_model.py`), x264 crf 11 veryslow, BT.709. Убирает «@rels.astana»,
«THE BEST MOMENTS» (delogo) и заставку TikTok. Звук образца сдвинут раньше на `--audio-advance` (по умолчанию 0,10 с).
Веса: https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-general-x4v3.pth (в репозиторий не кладутся).
Апскейл кэшируется в `out/cache` (~5 с на кадр без кэша).

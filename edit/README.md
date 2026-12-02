# Монтаж зипки (ffmpeg)

Видео-файлы в репозиторий не кладём (`*.mp4` в .gitignore): исходники не мои, права проверяет владелец.

```bash
# зипка без текста (надпись «Лучшая зипка…» только до 4.3 с)
ffmpeg -ss 4.5 -i video_hoodie.mp4 -c:v libx264 -crf 17 -c:a aac hoodie_clean.mp4

# начало ролика с надписью (caption.txt — две строки)
ffmpeg -ss 4.5 -t 5.5 -i video_hoodie.mp4 -vf "scale=576:1024,drawtext=fontfile=Inter-Bold.otf:textfile=caption.txt:fontsize=42:fontcolor=white:borderw=3:bordercolor=black@0.7:x=(w-text_w)/2:y=h*0.2:line_spacing=10:text_align=center" -c:v libx264 -crf 17 -c:a aac intro.mp4
```

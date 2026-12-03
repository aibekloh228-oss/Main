cd /home/user/Main/winter_story
for i in 0 1 2 3 4 5; do a=$((i*110)); b=$((a+110)); node render_part.cjs $a $b part$i.mp4 > part$i.log 2>&1 & done; wait
for i in 0 1 2 3 4 5; do echo "file part$i.mp4"; done > list.txt
ffmpeg -y -loglevel error -f concat -i list.txt -c copy silent.mp4 && ffmpeg -y -loglevel error -i silent.mp4 -i mix.wav -map 0:v -map 1:a -vf "ass=subs.ass" -c:v libx264 -crf 22 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest winter_story_v4.mp4 && echo FINISHED

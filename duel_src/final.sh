export FT=/usr/share/fonts/opentype/inter/Inter-Black.otf
while [ -f jobs/5_face.json ]; do sleep 2; done
pkill -f "python3 srv.py"; ls paint/face_*.png | wc -l
for s in 0 1 2 3; do python3 comp.py $((s*253)) $((s*253+253)) seg$s.mp4 & done; wait
for s in 0 1 2 3; do echo "file seg$s.mp4"; done > cc.txt
ffmpeg -v error -y -f concat -i cc.txt -i mix.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 19 -maxrate 8M -bufsize 16M -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart /home/user/Main/meliodas_vs_jinwoo.mp4
cd /home/user/Main; ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,nb_frames -of compact meliodas_vs_jinwoo.mp4
ffmpeg -hide_banner -i meliodas_vs_jinwoo.mp4 -af ebur128=peak=true,silencedetect=n=-45dB:d=0.6 -f null - 2>&1 | grep -E "silence_|I: |Peak:" | tail -5
ffmpeg -v error -y -i meliodas_vs_jinwoo.mp4 -vf "fps=1.5,scale=200:-1,tile=13x4" -frames:v 1 /tmp/claude-0/s/875084422107/scratchpad/duel/z.jpg

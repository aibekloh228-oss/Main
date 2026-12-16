import json,subprocess
tl=json.load(open('timeline.json')); total=tl['total']
inputs=[]; parts=[]
for k,L in enumerate(tl['lines']):
    inputs+=['-i',L['file']]; ms=int(L['start']*1000)
    parts.append(f"[{k}:a]adelay={ms}|{ms},apad[v{k}]")
n=len(tl['lines'])
f=';'.join(parts)+';'+''.join(f'[v{k}]' for k in range(n))+f"amix=inputs={n}:normalize=0:duration=longest,atrim=0:{total}[voice];"
f+=f"[{n}:a]volume=0.55,atrim=0:{total}[mus];[voice]asplit[vo][vs];[mus][vs]sidechaincompress=threshold=0.04:ratio=6:attack=20:release=400[duck];"
f+=f"[{n+1}:a]volume=0.8,atrim=0:{total}[sfx];[vo][duck][sfx]amix=inputs=3:normalize=0:duration=first,afade=t=out:st={total-1.6}:d=1.5,loudnorm=I=-15:TP=-1.5[out]"
cmd=['ffmpeg','-v','error','-y',*inputs,'-i','music.wav','-i','sfx.wav','-filter_complex',f,'-map','[out]','-ar','48000','-ac','2','mix.wav']
subprocess.run(cmd,check=True); print('mixed')

import json,subprocess
tl=json.load(open('timeline.json')); T=tl['total']
inp=[]; parts=[]
for k,L in enumerate(tl['lines']):
    inp+=['-i',L['file']]; ms=int(L['start']*1000); parts.append(f"[{k}:a]aresample=44100,adelay={ms}|{ms},apad[v{k}]")
n=len(tl['lines'])
f=';'.join(parts)+';'+''.join(f'[v{k}]' for k in range(n))+f"amix=inputs={n}:normalize=0,atrim=0:{T},pan=stereo|c0=c0|c1=c0[voice];"
f+=f"[{n}:a]volume=0.35,atrim=0:{T}[mus];[voice]asplit[vo][vs];[mus][vs]sidechaincompress=threshold=0.02:ratio=9:attack=15:release=450:makeup=1[duck];"
f+=f"[{n+1}:a]pan=stereo|c0=c0|c1=c0,volume=0.7,atrim=0:{T}[sx];[vo]volume=1.15[vo2];[vo2][duck][sx]amix=inputs=3:normalize=0:duration=longest,apad,atrim=0:{T},afade=t=out:st={T-0.9}:d=0.85,volume=1.2,alimiter=limit=0.89:level=false[out]"
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-i','music.wav','-i','sfx.wav','-filter_complex',f,'-map','[out]','-ar','48000','mix.wav'],check=True)
print('mixed')

import json,subprocess,wave,struct,math,os
S=json.load(open('script.json'))
GAP={'default':0.42}
t=0.5; lines=[]
for L in S:
    f=f"audio_n/{L['id']:02d}.wav"
    if os.path.exists(f):
        d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
    else: d=max(1.5,len(L['t'])*0.075)
    gap=0.55 if L['id'] in (5,10,18,22,24,27) else 0.32
    lines.append({**L,'start':round(t,3),'dur':round(d,3),'file':f}); t+=d+gap
for i,L in enumerate(lines):
    L['sceneStart']=0 if i==0 else round(L['start']-0.12,3)
    L['sceneEnd']=round(lines[i+1]['start']-0.12,3) if i+1<len(lines) else round(L['start']+L['dur']+2.6,3)
total=lines[-1]['sceneEnd']
json.dump({'lines':lines,'total':total},open('timeline.json','w'),ensure_ascii=False,indent=0)
# envelopes
env={}
for L in lines:
    if not os.path.exists(L['file']): continue
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',L['file'],'-f','s16le','-ac','1','-ar','48000','-'])
    n=len(raw)//2; a=struct.unpack('<%dh'%n,raw); step=1600; vals=[]
    for i in range(0,n,step):
        seg=a[i:i+step]; vals.append(math.sqrt(sum(x*x for x in seg)/max(1,len(seg)))/32768)
    mx=max(vals) or 1; env[L['id']]=[round(min(1,v/mx*1.4),3) for v in vals]
json.dump(env,open('env.json','w'))
print('total',total)

import json,subprocess,struct,math,re
S=json.load(open('script.json'))
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
t=0.35; lines=[]
for L in S:
    f=f"audio_g/{L['id']:02d}.wav"; d=dur(f)
    # words with highlight flags
    toks=[]; hl=False
    for w in L['t'].split():
        a=w.count('*'); clean=w.replace('*','')
        start_hl = hl or w.startswith('*')
        toks.append({'w':clean,'h':start_hl})
        if a%2==1: hl=not hl
    toks=[x for x in toks if x['w'] not in ('—',)]
    tot=sum(len(x['w'])+1 for x in toks); acc=0
    for x in toks:
        x['s']=round(acc/tot*d,3); acc+=len(x['w'])+1; x['e']=round(acc/tot*d,3)
    # pages: up to ~26 chars, 2 lines of ~14
    pages=[]; cur=[]
    for x in toks:
        if cur and (sum(len(y['w'])+1 for y in cur)+len(x['w'])>26 or cur[-1]['w'][-1] in '.?!…'):
            pages.append(cur); cur=[]
        cur.append(x)
    if cur: pages.append(cur)
    gap=0.6 if L['id'] in (6,11,15,16,22,28,30,33) else 0.28
    lines.append({'id':L['id'],'sp':L['sp'],'file':f,'start':round(t,3),'dur':round(d,3),'pages':[{'s':p[0]['s'],'words':p} for p in pages],'shots_raw':L['shots'],'nwords':len(toks),'toks':toks})
    t+=d+gap
shots=[]
for i,L in enumerate(lines):
    end = lines[i+1]['start']-0.1 if i+1<len(lines) else L['start']+L['dur']+3.5
    st0 = 0 if i==0 else L['start']-0.1
    for j,(name,wi) in enumerate(L['shots_raw']):
        s = st0 if j==0 else L['start']+L['toks'][min(wi,len(L['toks'])-1)]['s']-0.08
        shots.append({'scene':name,'start':round(s,3),'line':i})
    for x in L['toks']: pass
for j,s in enumerate(shots): s['end']=shots[j+1]['start'] if j+1<len(shots) else round(lines[-1]['start']+lines[-1]['dur']+3.5,3)
total=shots[-1]['end']
json.dump({'lines':lines,'shots':shots,'total':total},open('timeline.json','w'),ensure_ascii=False)
env={}
for L in lines:
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',L['file'],'-f','s16le','-ac','1','-ar','48000','-'])
    n=len(raw)//2; a=struct.unpack('<%dh'%n,raw); vals=[]
    for k in range(0,n,1600):
        seg=a[k:k+1600]; vals.append(math.sqrt(sum(x*x for x in seg)/max(1,len(seg)))/32768)
    mx=max(vals) or 1; env[L['id']]=[round(min(1,v/mx*1.4),3) for v in vals]
json.dump(env,open('env.json','w'))
print('total',total,'shots',len(shots))

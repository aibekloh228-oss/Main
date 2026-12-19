import json,subprocess,re,os
S=json.load(open('script.json'))
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
VOW='аеёиоуыэюяАЕЁИОУЫЭЮЯ'
os.makedirs('lines_t',exist_ok=True)
t=0.15; lines=[]; shots=[]
for L in S:
    src=f"lines_n/{L['id']:02d}.wav"; f=f"lines_t/{L['id']:02d}.wav"
    subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-af','silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-40dB:start_silence=0.05,areverse',f],check=True)
    d=dur(f)
    log=subprocess.run(['ffmpeg','-i',f,'-af','silencedetect=n=-34dB:d=0.09','-f','null','-'],capture_output=True,text=True).stderr
    ss=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',log)]; se=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]
    ivs=[]; cur=0.0
    for a,b in zip(ss,se):
        if a>cur: ivs.append((cur,a))
        cur=b
    if cur<d: ivs.append((cur,d))
    ivs=[iv for iv in ivs if iv[1]-iv[0]>0.05] or [(0,d)]
    toks=L['t'].split()
    # group words into chunks by punctuation, map chunks to voiced intervals when counts match
    groups=[]; cur_g=[]
    for w in toks:
        cur_g.append(w)
        if w[-1] in '.,!?…:': groups.append(cur_g); cur_g=[]
    if cur_g: groups.append(cur_g)
    vw=lambda w: max(1,sum(ch in VOW for ch in w))
    pages=[]
    if len(groups)==len(ivs):
        for gr,(a,b) in zip(groups,ivs):
            tw=sum(vw(w) for w in gr); acc=0
            for w in gr: pages.append([{'w':re.sub(r'[.,…]','',w.upper()),'s':round(t+a+acc/tw*(b-a),3)}]); acc+=vw(w)
    else:
        tot=sum(b-a for a,b in ivs); tw=sum(vw(w)+(0.5 if w[-1] in '.,!?' else 0) for w in toks); acc=0
        def tmap(x):
            for a,b in ivs:
                if x<=b-a: return a+x
                x-=b-a
            return ivs[-1][1]
        for w in toks: pages.append([{'w':re.sub(r'[.,…]','',w.upper()),'s':round(t+tmap(acc/tw*tot),3)}]); acc+=vw(w)+(0.5 if w[-1] in '.,!?' else 0)
    import numpy as np
    raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','8000','-f','s16le','-'],capture_output=True).stdout
    a=np.frombuffer(raw,dtype=np.int16).astype(float)/32768; hop=8000//30
    rms=[float(np.sqrt(np.mean(a[i:i+hop]**2))) if len(a[i:i+hop]) else 0 for i in range(0,len(a),hop)]
    mx=max(rms) or 1; env=[r/mx for r in rms]
    mo=[]; 
    for i,e in enumerate(env):
        # open on loud frames, alternate shapes on sustained voice for natural flapping
        v=1 if e>0.28 else 0
        if v and i>0 and mo[-1]==1 and env[i]<env[i-1]*0.82: v=0
        mo.append(v)
    lines.append({'id':L['id'],'sp':L['sp'],'start':round(t,3),'dur':round(d,3),'file':f,'pages':pages,'mo':mo})
    shots.append({'scene':L['shot'],'o':L['o'],'start':round(t-0.05 if shots else 0,3),'line':len(lines)-1})
    extra={'punch':0.9,'flyaway':0.4,'ending2':1.0}.get(L['shot'],0)
    t+=d+(0.3 if L['sp']=='mah' else 0.12)+extra
for j,s in enumerate(shots): s['end']=shots[j+1]['start'] if j+1<len(shots) else round(t,3)
json.dump({'lines':lines,'shots':shots,'total':round(t,3)},open('timeline.json','w'),ensure_ascii=False)
print('total',round(t,2))

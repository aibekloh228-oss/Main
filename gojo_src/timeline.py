import json,subprocess,re
S=json.load(open('script.json'))
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
VOW='аеёиоуыэюяАЕЁИОУЫЭЮЯ'
HOLD={6:0.4,8:0.4,10:0.9,11:0.3,12:0.5,13:0.6,14:0.6,16:0.9,17:0.6,18:0.5,20:0.5,21:0.3,23:0.6,24:0.6,25:0.4,26:0.8,27:0.6,28:1.8}
t=0.3; lines=[]; shots=[]
for L in S:
    f=f"lines/{L['id']:02d}.wav"; d=dur(f)
    log=subprocess.run(['ffmpeg','-i',f,'-af','silencedetect=n=-38dB:d=0.12','-f','null','-'],capture_output=True,text=True).stderr
    ss=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',log)]; se=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]
    ivs=[]; cur=0.0
    for a,b in zip(ss,se):
        if a>cur: ivs.append((cur,a))
        cur=b
    if cur<d: ivs.append((cur,d))
    ivs=[iv for iv in ivs if iv[1]-iv[0]>0.05] or [(0,d)]
    toks=[w for w in L['t'].split() if w not in ('—',)]
    wts=[max(1,sum(ch in VOW for ch in w))+(0.6 if w[-1] in '.,!?…:' else 0) for w in toks]
    tot=sum(b-a for a,b in ivs); tw=sum(wts); acc=0; words=[]
    def tmap(x):
        for a,b in ivs:
            if x<=b-a: return a+x
            x-=b-a
        return ivs[-1][1]
    for w,wt in zip(toks,wts):
        s=tmap(acc/tw*tot); acc+=wt; words.append({'w':w.upper(),'s':round(t+s,3)})
    # pages: <=3 words, <=20 chars, break after punctuation
    pages=[]; cur=[]
    for x in words:
        if cur and (len(cur)>=3 or sum(len(y['w'])+1 for y in cur)+len(x['w'])>20 or cur[-1]['w'][-1] in '.,!?:…'):
            pages.append(cur); cur=[]
        cur.append(x)
    if cur: pages.append(cur)
    lines.append({'id':L['id'],'start':round(t,3),'dur':round(d,3),'file':f,'pages':pages,'chip':L['chip']})
    shots.append({'scene':L['shot'],'start':round(t-0.08 if shots else 0,3),'line':len(lines)-1})
    t+=d+HOLD.get(L['id'],0.22)
for j,s in enumerate(shots): s['end']=shots[j+1]['start'] if j+1<len(shots) else round(t,3)
json.dump({'lines':lines,'shots':shots,'total':round(t,3)},open('timeline.json','w'),ensure_ascii=False)
print('total',round(t,2))

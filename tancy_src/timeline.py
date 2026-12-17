import json,subprocess,re
S={L['id']:L for L in json.load(open('script.json'))}
B=json.load(open('../songs/beats.json'))
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
VOW='аеёиоуыэюяАЕЁИОУЫЭЮЯ'
# (line id or None, shot name(s), hold after, music section)
PLAN=[
 (None,[('intro',0)],2.8,'A'),
 (1,[('city_stamp',0)],0.25,'A'),(25,[('robot_dance_day',0)],1.6,'A'),(2,[('robot_low',0)],0.25,'A'),(3,[('eye_close',0),('scan',0.42)],0.3,'A'),
 (4,[('busstop',0)],4.2,'B'),(5,[('windows',0)],0.8,'B'),(6,[('freezer',0)],3.0,'B'),(7,[('vault',0)],2.8,'B'),(8,[('court',0)],2.8,'B'),
 (9,[('room_sad',0)],0.35,'C'),(10,[('blueprint',0)],0.3,'C'),(11,[('garage_ext',0)],0.3,'C'),(12,[('peek',0)],0.4,'C'),
 (13,[('dad_dance',0)],6.0,'D'),
 (14,[('shake',0)],0.25,'E'),(15,[('eye_window',0)],0.25,'E'),(16,[('claw',0)],0.2,'E'),(17,[('hero_step',0)],0.3,'E'),
 (18,[('hero_dance',0)],7.2,'F1'),(19,[('eye_green',0)],0.4,'F0'),(20,[('robot_dance',0)],6.0,'F2'),
 (21,[('dad_goal',0)],0.3,'G'),(22,[('hall',0)],3.0,'G'),(23,[('party',0)],4.0,'G'),(24,[('finale',0)],4.0,'G'),
]
t=0.0; lines=[]; shots=[]; secs=[]
for lid,sh,hold,sec in PLAN:
    if lid is None:
        d=0; words=[]; f=None
    else:
        f=f'lines/{lid:02d}.wav'; d=dur(f)
        log=subprocess.run(['ffmpeg','-i',f,'-af','silencedetect=n=-38dB:d=0.12','-f','null','-'],capture_output=True,text=True).stderr
        ss=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',log)]; se=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]
        ivs=[]; cur=0.0
        for a,b in zip(ss,se):
            if a>cur: ivs.append((cur,a))
            cur=b
        if cur<d: ivs.append((cur,d))
        ivs=[iv for iv in ivs if iv[1]-iv[0]>0.05] or [(0,d)]
        toks=[w for w in S[lid]['t'].split() if w not in ('—',)]
        wts=[max(1,sum(ch in VOW for ch in w))+ (0.6 if w[-1] in '.,!?…:' else 0) for w in toks]
        tot_sp=sum(b-a for a,b in ivs); tw=sum(wts); acc=0; words=[]
        def tmap(x):
            for a,b in ivs:
                if x<=b-a: return a+x
                x-=b-a
            return ivs[-1][1]
        for w,wt in zip(toks,wts):
            s=tmap(acc/tw*tot_sp); acc+=wt; e=tmap(acc/tw*tot_sp-0.001)
            words.append({'w':w.strip('.,!?…:«»').upper(),'s':round(t+s,3),'e':round(t+e,3)})
        lines.append({'id':lid,'start':round(t,3),'dur':round(d,3),'file':f,'words':words})
    span=d+hold
    for k,(name,frac) in enumerate(sh):
        shots.append({'scene':name,'start':round(t+frac*d,3),'line':lid,'sec':sec})
    secs.append((sec,t,t+span))
    t+=span
for j,s in enumerate(shots): s['end']=shots[j+1]['start'] if j+1<len(shots) else round(t,3)
for j,s in enumerate(shots): s['start']=max(0,s['start']-0.08) if j>0 else 0
for j in range(len(shots)-1): shots[j]['end']=shots[j+1]['start']
# music sections merged
ms=[]
for sec,a,b in secs:
    if ms and ms[-1]['sec']==sec: ms[-1]['end']=b
    else: ms.append({'sec':sec,'start':a,'end':b})
bl=lambda i:60/B[str(i)]['bpm']; ph=lambda i:B[str(i)]['phase']
PL={'A':[1,ph(1),ph(1)+4*bl(1),ph(1)+20*bl(1)],
    'B':[2,ph(2)+4*bl(2),ph(2)+4*bl(2),ph(2)+28*bl(2)],
    'D':[3,ph(3)+16*bl(3),ph(3)+16*bl(3),ph(3)+64*bl(3)],
    'F1':[5,ph(5),ph(5),ph(5)+30*bl(5)],
    'F2':[5,ph(5)+16*bl(5),ph(5)+16*bl(5),ph(5)+30*bl(5)],
    'G':[4,ph(4),ph(4),ph(4)+80*bl(4)]}
json.dump({'lines':lines,'shots':shots,'music':ms,'place':PL,'total':round(t,3),'beats':B},open('timeline.json','w'),ensure_ascii=False)
print('total',round(t,2)); [print(m) for m in ms]

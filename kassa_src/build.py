import numpy as np,json,subprocess
SR=44100; rng=np.random.default_rng(5)
def load(f,p=1.,tempo=1.):
    af=f'asetrate={int(44100*p)},aresample=44100,atempo={tempo/p:.4f}' if p!=1 or tempo!=1 else 'anull'
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','44100','-ac','1','-af','aresample=44100,'+af,'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
    e=np.convolve(np.abs(x),np.ones(882)/882,'same'); i=np.where(e>.012)[0]; x=x[max(0,i[0]-700):i[-1]+2200].copy(); n=len(x); x[:300]*=np.linspace(0,1,300); x[-1200:]*=np.linspace(1,0,1200)
    v=np.abs(x)>.02; r=np.sqrt((x[v]**2).mean()); return np.clip(x*.16/r,-.95,.95)
# id: (file, pitch, tempo, speaker, subtitle)
C=dict(m1=('A00',1,1.06,'mom','Балам, стой тут!|Я только за хлебом.|Бір минут!'),k1=('A01',1.1,1.02,'kid','Мам, а если наша|очередь подойдёт?'),m2=('A02',1,1.02,'mom','Не подойдёт!|Я быстро!'),
c1=('B00',1,1,'cash','СЛЕДУЮЩИЙ!'),k2=('A03',1.22,1.05,'kid','Нет-нет-нет-нет!'),c2=('B01',1,1,'cash','Пакет нужен?'),k3=('A04',1.04,1,'kid','Мне мама нужна...'),c3=('B02',1,1,'cash','Карта магазина есть?'),
k4=('A05',1.2,1,'kid','Нет.'),k5=('A06',1.25,1,'kid','Только мама есть.'),g1=('B03',.92,1,'agai','Малой,'),g2=('B04',.92,1,'agai','ты стоишь или нет?'),k6=('A07',1.26,1.05,'kid','Проходите, ағай,|я маму жду.'),k7=('A08',1.22,1,'kid','Проходите, апай...'),
b1=('C00',1,1.05,'kid','Проходите, балам...'),c4=('B05',1,1,'cash','Ата, пакет нужен?'),b2=('C04',1,1,'kid','Маму жду.'),m3=('A09',1,1.05,'mom','Вот! Успела!'),k8=('A10',1.12,1,'kid','Мама!'),k9=('A11',1.2,1,'kid','А хлеб?'),
m4=('A12',1,1.05,'mom','Ой! Хлеб забыла...|Стой тут!'),k10=('A13',1.03,1,'kid','МАА-А-АМ!'),o1=('C06',1,1,'old','Балам, стой тут.'),o2=('C07',1,1,'old','Я только за хлебом.'),o3=('C08',1,1,'old','Бір минут.'),
s1=('C09',1,1,'son','Мам!'),s2=('C12',1,1,'son','Нет, мам.'),s3=('C13',1,1,'son','Пойдём вместе.'),c5=('B06',1,1,'cash','Ну наконец-то...'),c6=('B07',1,1,'cash','Дождался.'))
A={k:load(f'raw/{v[0]}.mp3',v[1],v[2]) for k,v in C.items()}
# shot: (name, pre, [clips], gap, post)
S=[('open',.05,['m1'],0,.1),('ask',.12,['k1'],0,.1),('gone',.05,['m2'],0,.35),('queue',2.5,[],0,0),('next',.05,['c1'],0,.12),('shrink',.1,['k2'],0,.35),('giant',.2,['c2'],0,.12),('tiny',.12,['k3'],0,.2),('card',.1,['c3'],0,.12),('only',.1,['k4','k5'],.22,.35),
('agai',.08,['g1','g2'],.08,.15),('pass',.1,['k6'],0,.15),('pass2',.25,['k7'],0,1.7),('beard',.25,['b1'],0,.15),('ata',.1,['c4'],0,.12),('wait',.25,['b2'],0,.5),('back',.12,['m3'],0,.15),('bread',.1,['k8','k9'],.2,.25),('oi',.35,['m4'],0,.2),('scream',.08,['k10'],0,.15),
('years',1.8,[],0,0),('old',.5,['o1','o2','o3'],.18,.35),('look',1.15,[],0,0),('hand',.15,['s1'],0,.75),('together',.25,['s2','s3'],.3,.7),('final',1.6,['c5','c6'],.25,1.5)]
t=0; shots=[]; lines=[]
for n,pre,cl,gap,post in S:
    q=t+pre; 
    for c in cl:
        d=len(A[c])/SR; f=[float(np.sqrt((A[c][int(i*SR/30):int((i+1)*SR/30)+1]**2).mean())) for i in range(int(d*30)+1)]; lines.append(dict(id=c,s=round(q,3),e=round(q+d,3),who=C[c][3],sub=C[c][4],env=[round(min(1,max(0,(v-.02)/.2)),3) for v in f])); q+=d+gap
    if cl: q-=gap
    d=q+post-t; d=round(d*30)/30; shots.append(dict(n=n,s=round(t,4),d=d)); t+=d
TOT=t; N=int(TOT*SR); json.dump(dict(shots=shots,lines=lines,total=TOT),open('tl.json','w'),ensure_ascii=False); st={s['n']:s for s in shots}; ln={l['id']:l for l in lines}
vo=np.zeros(N+SR*3); sx=vo.copy(); mu=vo.copy()
def put(b,x,t,g=1.):
    i=int(max(0,t)*SR); x=x[:max(0,len(b)-i)]; b[i:i+len(x)]+=x*g
T=lambda d:np.arange(int(d*SR))/SR; lp=lambda x,k:np.convolve(x,np.ones(k)/k,'same'); F=lambda n:440*2**((n-69)/12)
for l in lines: put(vo,A[l['id']],l['s'])
def beep(f=1650,d=.1): t=T(d); return np.sin(2*np.pi*f*t)*np.minimum(1,np.minimum(t,d-t)*300)*.5
def whoosh(d=.4): t=T(d); return lp(rng.standard_normal(len(t)),9)*np.sin(np.pi*t/d)**2*1.4
def slide(a,b,d): t=T(d); return np.sin(2*np.pi*np.cumsum(np.geomspace(a,b,len(t)))/SR)*np.minimum(1,(d-t)*12)*.4
def boom(): t=T(1.1); return np.sin(2*np.pi*(44*t+34*(1-np.exp(-t*16))/16*3))*np.exp(-t*3.6)
def pop(): t=T(.09); return np.sin(2*np.pi*np.cumsum(np.geomspace(300,1100,len(t)))/SR)*np.exp(-t*30)
def step(): t=T(.07); return lp(rng.standard_normal(len(t)),14)*np.exp(-t*55)*1.8
def tick(): t=T(.03); return np.sin(2*np.pi*2300*t)*np.exp(-t*190)
def pizz(n,g=1): t=T(.5); f=F(n); return sum(np.sin(2*np.pi*f*k*t)*a*np.exp(-t*(6+3*k)) for k,a in((1,1),(2,.45),(3,.22),(4,.1)))*g
def piano(n,d=2.6): t=T(d); f=F(n); return sum(np.sin(2*np.pi*f*k*(1+.0003*k*k)*t)*a*np.exp(-t*(1.3+.8*k)) for k,a in((1,1),(2,.4),(3,.2),(4,.1),(5,.05)))*np.minimum(1,t*200)
a=lambda n,o=0:st[n]['s']+o
for i in range(9): put(sx,step(),a('gone',.25)+i*.11,.55)
put(sx,whoosh(),a('gone',.1),.4)
for i,o in enumerate((.35,.9,1.35,1.7,1.95)): put(sx,beep(),a('queue',o),.5); put(sx,whoosh(.25),a('queue',o+.05),.3)
put(sx,slide(1400,260,.9),a('shrink',.15),.5); put(sx,boom(),a('giant'),1.); put(sx,boom(),a('card'),.8); put(sx,pop(),a('ask'),.4); put(sx,pop(),a('only',.05),.35)
for i in range(10): put(sx,beep(1650+i*20,.06),a('pass2',st['pass2']['d']-1.75)+i*.165,.35); put(sx,whoosh(.18),a('pass2',st['pass2']['d']-1.75)+i*.165,.22)
for i in range(4): put(sx,tick(),a('wait',.05)+i*.3,.5)
put(sx,whoosh(.35),a('back'),.6); put(sx,pop(),a('back',.1),.6); put(sx,step(),a('oi',.05),.8); put(sx,boom(),a('scream'),.9); put(sx,whoosh(.5),a('scream'),.7)
for i in range(6): put(sx,tick(),a('years',.1)+i*.28,.5)
put(sx,boom(),a('years'),.5)
hv=np.zeros(N+SR*3)
for i in range(3): put(sx,boom()[:int(.3*SR)]*np.linspace(1,0,int(.3*SR)),a('look',.25)+i*.42,.45)
# music: comic pizzicato until the scream, then piano
bp=60/118; ends=a('scream'); pat=[48,55,60,55,46,53,58,53,44,51,56,51,43,50,55,59]; mel=[72,None,75,74,None,72,None,67,70,None,74,72,None,70,None,65,68,None,72,70,None,68,67,None,67,None,71,74,None,71,67,None]
i=0
while i*bp/2<ends:
    tt=i*bp/2; quiet=a('beard')<=tt<a('back'); sh=a('queue',2.1)<=tt<a('next')
    if not sh:
        if i%2==0: put(mu,pizz(pat[(i//2)%16]),tt,.33 if not quiet else .2)
        n=mel[i%32]
        if n and not quiet: put(mu,pizz(n),tt,.16)
        if i%4==2 and not quiet: put(mu,tick(),tt,.12)
    i+=1
ps=a('years',.7); ch=[(48,55,60,64),(45,52,57,60),(41,48,57,60),(43,50,55,59)]; mm=[76,79,76,72,74,72,69,67,69,72,74,76,74,71,67,71]; b2=.46; i=0
while ps+i*b2<TOT-.6:
    c=ch[(i//8)%4]; put(mu,piano(c[[0,1,2,3,2,1,2,3][i%8]]),ps+i*b2,.2+(.08 if i%8==0 else 0))
    if i%2==0 and i>3: put(mu,piano(mm[(i//2)%16]),ps+i*b2,.20)
    i+=1
put(mu,sum(piano(n,4) for n in(48,55,64,72)),TOT-1.7,.16)
env=lp((np.abs(vo)>.01).astype(float),int(.25*SR)); room=np.zeros_like(vo)
for d,g in((.031,.10),(.047,.08),(.071,.05)): room+=np.roll(vo,int(d*SR))*g
m=(vo+room)*1.5+sx*.42+mu*(.62*(1-.45*np.clip(env,0,1))); m=m[:N]; m[-int(.5*SR):]*=np.linspace(1,0,int(.5*SR))
m=np.tanh(m*.86)*.93; m=np.repeat(m[:,None],2,1); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','44100','-ac','2','-i','-','mix.wav'],input=m.astype(np.float32).tobytes(),check=True)
print('TOT',round(TOT,2)); print({s['n']:(round(s['s'],1),round(s['d'],1)) for s in shots})

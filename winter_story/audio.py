import numpy as np, json, wave
from scipy.signal import butter, lfilter
SR=44100; EV=json.load(open('timing.json')); DUR=EV['DUR']; N=int(DUR*SR)
rng=np.random.default_rng(11)
def nz(d): return rng.standard_normal(int(d*SR))
def lp(x,fc,o=2): b,a=butter(o,fc/(SR/2),'low'); return lfilter(b,a,x)
def hp(x,fc,o=2): b,a=butter(o,fc/(SR/2),'high'); return lfilter(b,a,x)
def bp(x,lo,hi,o=2): b,a=butter(o,[lo/(SR/2),min(hi,SR/2*.95)/(SR/2)],'band'); return lfilter(b,a,x)
def tt(d): return np.arange(int(d*SR))/SR
def put(buf,x,t,g=1.0):
    i=int(t*SR)
    if i>=len(buf) or i<0: return
    x=x[:len(buf)-i]; buf[i:i+len(x)]+=x*g
def env(n,a,r):
    e=np.ones(n); na=max(1,int(a*SR)); nr=max(1,int(r*SR)); e[:na]=np.linspace(0,1,na); e[-nr:]=np.minimum(e[-nr:],np.linspace(1,0,nr)); return e
sfx=np.zeros(N)

# ---- ветер: постоянная подложка + порывы
t=tt(DUR)
w=lp(nz(DUR),380)*1.6+bp(nz(DUR),500,1400)*.35
lfo=.55+.45*np.sin(2*np.pi*.09*t+1.2)*np.sin(2*np.pi*.031*t+.3)
b=EV['b'];lvl=np.interp(t,[0,b[1],6.3,7,b[3],b[4],b[4]+.2,b[5],b[5]+.5,b[6],20.5,22],[.10,.12,.2,.05,.1,.05,.03,.04,.18,.22,.16,.05])
sfx+=w*lfo*lvl*3.2
# приглушение «под водой» перед сценой 3: добавим низкую тревожную гудящую подложку
def accent(d=1.1):
    n=int(d*SR); x=np.sin(2*np.pi*55*tt(d))*.6+np.sin(2*np.pi*82.5*tt(d)+1)*.35
    x*=np.linspace(0,1,n)**1.5*np.exp(-np.linspace(0,1.6,n)); x+=lp(nz(d),700)*np.linspace(0,.5,n); 
    sting=np.sin(2*np.pi*880*tt(d))*np.exp(-tt(d)*5)*.15; return x*.9+sting
def riser(d):
    n=int(d*SR);t_=np.linspace(0,1,n);f=np.linspace(70,520,n)*(1+.2*t_);ph=2*np.pi*np.cumsum(f)/SR
    x=np.sin(ph)*t_**1.6*.5+hp(nz(d),1200)*t_**2.2*.55+lp(nz(d),400)*t_*.4
    return x
put(sfx,riser(EV['whip1']-EV['s2_riser']),EV['s2_riser'],.8)

# ---- хруст шагов
def crunch(a=1.0,L=.11):
    n=int(L*SR); x=np.zeros(n)
    for k in range(9):
        p=int(rng.random()*n*.85); m=int(rng.random()*.004*SR)+30
        seg=rng.standard_normal(m); seg=hp(seg,900) if m>40 else seg
        mm=min(m,n-p); x[p:p+mm]+=seg[:mm]*(rng.random()*.9+.2)
    x=bp(x,700,5500)*np.exp(-np.linspace(0,3,n)); x+=lp(nz(L),180)*.25*np.exp(-np.linspace(0,6,n)); return x*a*2.4
for te in EV['s2_steps']: put(sfx,crunch(.9),te,.8)
for te in EV['s6_steps']: put(sfx,crunch(1.0),te,.95)
for te in EV['shuffle']: put(sfx,crunch(.45),te,.6); put(sfx,crunch(.35),te+.28,.5)

# ---- приглушённый разговор и смех на заднем плане (не слова, а фон)
def murmur(d,lowpass=1800):
    x=nz(d); y=bp(x,300,900)*1.0+bp(x,1100,2100)*.6+bp(x,2400,3200)*.25
    t_=tt(d); syl=(.5+.5*np.sin(2*np.pi*3.8*t_+np.sin(t_*2)*2))**1.5*(.6+.4*np.sin(2*np.pi*1.3*t_))
    return lp(y*syl,lowpass)*env(len(y),.08,.25)
def laugh(d=.9):
    x=nz(d); y=bp(x,400,1200)+.5*bp(x,1500,2600); t_=tt(d); a=np.clip(np.sin(2*np.pi*6*t_),0,1)**1.2*np.exp(-t_*1.6)
    return lp(y*a,2200)
put(sfx,murmur(3.4)*.11,.3,1); put(sfx,murmur(3.0)*.1,.9,1)
for te in EV['laugh']: put(sfx,laugh()*.2,te,1)

# ---- шорох букета / одежды
def rustle(d=.35,a=1.0):
    y=bp(nz(d),1800,7000)*np.abs(np.sin(2*np.pi*np.linspace(0,7,int(d*SR))))**.8
    return y*env(len(y),.02,.12)*a
for te in EV['s2_rustle']: put(sfx,rustle(.45),te,.5)

# ---- вуши и удары (сцена 3)
def whoosh(d=1.2,f0=250,f1=5200,peak=.45):
    x=nz(d); out=np.zeros_like(x); t_=tt(d)/d; fc=f0*(f1/f0)**np.clip(t_/peak,0,1)
    fc=np.where(t_<peak,fc,f1*(f0/f1)**((t_-peak)/(1-peak)))
    for c in [180,360,720,1400,2800,5600]:
        wgt=np.exp(-((np.log2(c)-np.log2(fc))**2)/1.1); out+=bp(x,c/1.35,c*1.35)*wgt
    e=np.sin(np.pi*np.clip(t_,0,1))**1.4; return out*e*1.6
def thump(f=62,d=.5,a=1.0):
    t_=tt(d); ph=2*np.pi*np.cumsum(f*.5+f*np.exp(-t_*14))/SR; return (np.sin(ph)*np.exp(-t_*8)+lp(nz(d),300)*np.exp(-t_*18)*.6)*a
put(sfx,whoosh(1.9,220,5200,.5)*.75,EV['whip1']-.05,1); put(sfx,thump(60,.6,1.0),EV['whip1'],.9)
put(sfx,whoosh(.9,300,6000,.55)*.6,EV['whip_turn']-.4,1); put(sfx,thump(55,.5,.8),EV['whip_turn'],.6)
put(sfx,whoosh(2.2,160,4200,.82)*.8,EV['whip_turn']+.1,1)
put(sfx,thump(50,.8,1.0),EV['whip_end'],1.0); put(sfx,lp(nz(.7),1200)*np.exp(-tt(.7)*6)*.6,EV['whip_end'],.6)

# ---- букет падает в сугроб
put(sfx,whoosh(.7,500,2200,.5)*.18,EV['fall0']+.1,1)
def snow_thud(): t_=tt(.45); return (np.sin(2*np.pi*58*t_)*np.exp(-t_*10)+lp(nz(.45),450)*np.exp(-t_*9)*1.1)
put(sfx,snow_thud(),EV['hit'],1.0)
for k in range(14): put(sfx,bp(nz(.04),3000,9000)*np.exp(-tt(.04)*70)*(.3+rng.random()*.5),EV['hit']+.1+rng.random()*.9,.9)
put(sfx,lp(nz(.9),900)*env(int(.9*SR),.05,.6)*.18,EV['hit']+.2,1)

# ---- календарь
def flip():
    click=hp(nz(.012),3500)*np.exp(-tt(.012)*500); paper=bp(nz(.09),900,4200)*np.exp(-tt(.09)*35)*.8
    x=np.zeros(int(.12*SR)); x[:len(click)]+=click*1.5; x[int(.008*SR):int(.008*SR)+len(paper)]+=paper; return x
for k in range(EV['nflip']): put(sfx,flip(),EV['flip0']+k*EV['flip_dt'],.9)
t5=np.arange(int(3*SR))/SR; put(sfx,np.sin(2*np.pi*50*t5)*.03+lp(nz(3),160)*.05,EV['b'][4],1)           # тихий комнатный низ
put(sfx,np.abs(np.sin(2*np.pi*1.5*t5))**30*lp(nz(3),600)*.06,EV['b'][4],1)                              # тиканье

# ---- вздох героя
def sigh(d=1.0):
    y=bp(nz(d),400,2400)*np.hstack([np.linspace(0,1,int(.35*SR)),np.linspace(1,0,int(d*SR)-int(.35*SR))])**1.2; return y*.9
put(sfx,sigh(),EV['sigh'],.28)

# ---- качели
def creak(d=.5,f0=560,f1=820,a=1.0):
    t_=tt(d); f=np.linspace(f0,f1,len(t_))*(1+.025*np.sin(2*np.pi*17*t_)); ph=2*np.pi*np.cumsum(f)/SR
    x=(np.sin(ph)+.5*np.sin(2*ph)+.25*np.sin(3*ph))*env(len(t_),.04,.25); x+=bp(nz(d),1500,3500)*.15*env(len(t_),.05,.2)
    ring=(np.sin(2*np.pi*1700*t_)+.6*np.sin(2*np.pi*2310*t_))*np.exp(-t_*14)*.12; return (x*.28+ring)*a
for i,te in enumerate(EV['creaks']): put(sfx,creak(.55,520+i*30,760+i*20),te-.2,.55); put(sfx,hp(nz(.12),2500)*np.exp(-tt(.12)*30)*.2,te,.7)

# ---- плавное затухание в конце
fade=np.ones(N); fade[int(21.2*SR):]=np.linspace(1,0,N-int(21.2*SR))**1.3; sfx*=fade
sfx=sfx/np.max(np.abs(sfx))*.9
def wr(name,x):
    w=wave.open(name,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); w.close()
wr('sfx.wav',sfx); print('ok',DUR)

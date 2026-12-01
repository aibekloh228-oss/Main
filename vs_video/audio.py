import numpy as np, json, wave, subprocess
SR=44100
TL=json.load(open('timeline.json'));TOTAL=TL[-1]['end']+0.4
N=int(TOTAL*SR)
rng=np.random.default_rng(7)
def tarr(d):return np.arange(int(d*SR))/SR
def onepole(x,a):
    y=np.empty_like(x);s=0.0
    if np.isscalar(a):
        for i in range(len(x)):s+=a*(x[i]-s);y[i]=s
    else:
        for i in range(len(x)):s+=a[i]*(x[i]-s);y[i]=s
    return y
def hp(x,a=.05):return x-onepole(x,a)
def put(buf,x,t,g=1.0):
    i=int(t*SR)
    if i<0 or i>=len(buf):return
    x=x[:len(buf)-i];buf[i:i+len(x)]+=x*g
def pop(f0=900,f1=420,d=.12):
    t=tarr(d);ph=2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-t*40))/SR
    return np.sin(ph)*np.exp(-t*34)
def click(d=.03,bright=.6):
    t=tarr(d);n=hp(rng.standard_normal(len(t)),bright)
    return n*np.exp(-t*220)*.8
def swoosh(d=.35,up=True):
    t=tarr(d);n=rng.standard_normal(len(t))
    a=.02+.25*(t/d if up else 1-t/d)**1.5
    y=hp(onepole(n,a),.04)
    env=np.sin(np.pi*np.clip(t/d,0,1))**1.5
    return y*env*2.2
def thump(d=.5,f=70):
    t=tarr(d);ph=2*np.pi*np.cumsum(f*0.4+f*np.exp(-t*14))/SR
    return np.sin(ph)*np.exp(-t*7)
def ding(f=1318,d=.9):
    t=tarr(d)
    return (np.sin(2*np.pi*f*t)+.5*np.sin(2*np.pi*f*2.01*t)+.25*np.sin(2*np.pi*f*3.02*t))*np.exp(-t*5)*.5
def shimmer(d=.9):
    t=tarr(d);n=hp(rng.standard_normal(len(t)),.5)
    return n*np.exp(-t*4)*np.abs(np.sin(t*90))*.35
def shutter():
    a=click(.02,.5);b=click(.03,.3);o=np.zeros(int(.12*SR));o[:len(a)]+=a;o[int(.07*SR):int(.07*SR)+len(b)]+=b;return o*1.2
def slide(d,f0,f1):
    t=tarr(d);ph=2*np.pi*np.cumsum(np.linspace(f0,f1,len(t)))/SR
    return np.sin(ph)*np.exp(-t*2)*.4
def scribble(d):
    t=tarr(d);n=hp(onepole(rng.standard_normal(len(t)),.3),.1)
    return n*(.5+.5*np.sin(t*40))*.5*np.minimum(1,t*30)*np.minimum(1,(d-t)*30)

sfx=np.zeros(N)
for i,s in enumerate(TL):
    st=s['start'];k=s['kind']
    if i>0:put(sfx,swoosh(.3),st-.02,.5);put(sfx,click(),st+.22,.5)
    L=lambda dt:st+dt
    if k=='hook':
        put(sfx,swoosh(.45),0,.7);put(sfx,thump(.6,60),.45,1.0);put(sfx,pop(1200,500),.6,.6);put(sfx,pop(1000,450),.7,.6)
    if k=='hook2':
        put(sfx,thump(.5,80),L(.05),.8);put(sfx,pop(),L(.2),.5);put(sfx,pop(),L(.28),.5)
    if k=='title':
        n=len(s['title'])
        for j in range(n):put(sfx,pop(1100+j*35,600,.08),L(.08+j*.035),.28)
        put(sfx,thump(.4,90),L(.15),.6)
        if s.get('gold'):put(sfx,ding(1568,.8),L(.4),.5);put(sfx,pop(1500,300,.2),L(.4),.7)
    if k in('sun','battery','zoom','night','video'):
        put(sfx,pop(900,450),L(.2),.45);put(sfx,pop(900,450),L(.26),.45)
    if k=='sun':put(sfx,slide(1.6,300,1200),L(.5),.5)
    if k=='speed':
        for t in(1.2,1.3,2.1,2.2):put(sfx,click(.03,.4),L(t),.8)
        put(sfx,pop(300,120,.2),L(1.2),.8);put(sfx,pop(300,120,.2),L(2.1),.8)
        put(sfx,slide(2.8,200,700),L(.3),.35)
    if k=='battery':put(sfx,slide(1.6,900,200),L(.3),.45);put(sfx,pop(250,120,.2),L(1.4),.7)
    if k in('zoom','night','video'):put(sfx,shutter(),L(.5),.8)
    if k=='zoom':put(sfx,swoosh(1.6,True),L(.5),.6)
    if k=='night':put(sfx,swoosh(.9,True),L(.3),.5)
    if k=='video':put(sfx,pop(1000,500),L(.7),.5)
    if k=='pen':
        put(sfx,scribble(1.2),L(.4),.7)
        for j in range(3):put(sfx,pop(1000+j*120,500),L(.5+j*.25),.5)
    if k=='eco':
        for j in range(3):put(sfx,click(.03,.5),L(.5+j*.35),.8);put(sfx,pop(1300,700,.1),L(.6+j*.35),.5)
    if k in('pickA','pickB'):
        for j in range(3):put(sfx,pop(1000+j*150,500),L(.35+j*.3),.5);put(sfx,click(),L(.35+j*.3),.4)
    if k=='verdict':
        rt=s['vstart']+s['vdur']*.5
        put(sfx,thump(.5,75),rt,1.0);put(sfx,ding(1318 if not s.get('gold') else 1568),rt,.7);put(sfx,shimmer(),rt+.05,.8)
        put(sfx,pop(1500,600,.15),rt+.02,.5)
        if s.get('gold'):put(sfx,ding(1976,1.0),rt+.12,.5);put(sfx,shimmer(1.2),rt+.2,.9)
    if k=='end':
        put(sfx,thump(.6,70),L(.05),.8);put(sfx,pop(),L(.9),.5)
        for j in range(19):put(sfx,click(.02,.7),L(1.0+j*1.6/19),.45)
        put(sfx,pop(1200,500),L(1.5),.6);put(sfx,ding(2093,.8),L(1.7),.4)

# music bed: 126 bpm
bpm=126;beat=60/bpm;mus=np.zeros(N)
roots=[220.0,174.61,261.63,196.0]  # Am F C G
def bass(f,d):
    t=tarr(d);return (np.sin(2*np.pi*f/2*t)+.3*np.sin(2*np.pi*f*t))*np.exp(-t*5)*np.minimum(1,t*200)
def pluck(f,d=.25):
    t=tarr(d);return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*2*f*t))*np.exp(-t*14)*.35
def hat(open_=False):
    t=tarr(.2 if open_ else .05);return hp(rng.standard_normal(len(t)),.5)*np.exp(-t*(30 if open_ else 120))*.5
def clap():
    t=tarr(.18);n=hp(onepole(rng.standard_normal(len(t)),.5),.1);return n*np.exp(-t*30)*1.4
nb=int(TOTAL/beat)+1
for b in range(nb):
    t0=b*beat;bar=(b//4)%4
    put(mus,thump(.28,52),t0,.55)
    if b%2==1:put(mus,clap(),t0,.35)
    put(mus,hat(),t0+beat/2,.35)
    if b%4==3:put(mus,hat(True),t0+beat*.75,.3)
    r=roots[bar]
    put(mus,bass(r,beat*.9),t0,.55);put(mus,bass(r,beat*.45),t0+beat*.5,.4)
    arp=[1,1.5,2,1.5][b%4]
    put(mus,pluck(r*2*arp),t0,.3);put(mus,pluck(r*2*arp*1.25),t0+beat/2,.2)
# fade in intro / duck near end silence before last line
fade=np.minimum(1,np.arange(N)/(SR*.3))
mus*=fade
last=TL[-1];mus_gate=np.ones(N)
i0=int((last['vstart']-.35)*SR);i1=int((last['vstart']+.2)*SR)
mus_gate[i0:i1]=.15
mus_gate=onepole(mus_gate,.002)
mus*=mus_gate
sfx_end=np.minimum(1,np.arange(N)[::-1]/(SR*.4))
mus*=sfx_end

# voice
voice=np.zeros(N)
for s in TL:
    w=wave.open(f"wav/{s['id']}.wav");x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(float)/32768
    put(voice,x,s['vstart'],1.0)
def wr(name,x):
    x=np.clip(x,-1,1);w=wave.open(name,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype(np.int16).tobytes());w.close()
wr('voice.wav',voice);wr('sfx.wav',sfx/ max(1,np.abs(sfx).max()));wr('music.wav',mus/max(1,np.abs(mus).max()))
print('ok',TOTAL)

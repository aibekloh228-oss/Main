import numpy as np,json,wave
R=44100;N=int(36.4*R);L=np.zeros((N+R*3,2));rg=np.random.default_rng(4);E=json.load(open('ev.json'))
def filt(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(F*(1/(1+(f/hi)**4))*(1-1/(1+(f/max(lo,1))**4)),len(x))
def add(x,t,g=1,pan=0):
    i=int(max(0,t)*R);x=x[:len(L)-i];L[i:i+len(x),0]+=x*g*(1-max(0,pan));L[i:i+len(x),1]+=x*g*(1+min(0,pan))
T=lambda d:np.arange(int(d*R))/R
nz=lambda d:rg.standard_normal(int(d*R))
def hit(t,p):
    a=T(.55);add(np.sin(2*np.pi*(46*a+34*(1-np.exp(-a*26))/2.6))*np.exp(-a*8)*np.minimum(1,a*900),t,.55*min(p,2)**.5)
    b=T(.2);add(filt(nz(.2),180,2600)*np.exp(-b*30),t,.9*p**.5); add(filt(nz(.05),2500,12000)*np.exp(-T(.05)*90),t,.35)
def crash(t,p):
    d=.9;a=T(d);add(filt(nz(d),1200,9000)*np.exp(-a*7),t+.01,.22*p)
    for i in range(int(14*p)):
        f=rg.uniform(1800,6500);q=T(.18);add(np.sin(2*np.pi*f*q)*np.exp(-q*32),t+.02+rg.random()**1.6*.55,.05*p,rg.uniform(-.7,.7))
def whoosh(t,d=.24,g=.3):
    a=T(d);add(filt(nz(d),350,3200)*np.sin(np.pi*a/d)**2.4*(a/d),t-d,g*2)
def magic(t,g=.09):
    a=T(.5)
    for f,k in((620,0),(930,.05),(1240,.1),(1860,.15)):add(np.sin(2*np.pi*(f*a+260*a*a))*np.exp(-a*8)*np.minimum(1,a*60),t+k,g,rg.uniform(.1,.6))
def boom(t,g=1):
    a=T(2);add(np.sin(2*np.pi*(33*a+60*(1-np.exp(-a*9))/9))*np.exp(-a*2.4),t,.8*g);add(filt(nz(2),30,700)*np.exp(-a*3),t,.9*g);crash(t,1.4*g)
def riser(t0,t1,g=.25):
    d=t1-t0;a=T(d);add(filt(nz(d),900,8000)*(a/d)**3,t0,g);add(np.sin(2*np.pi*(110*a+240*a**2/d))*(a/d)**3,t0,g*.6)
for t,k,p in E['HITS']:
    whoosh(t);hit(t,p)
def clang(t,g):
    a=T(1.1)
    for f,q in((412,1),(873,.7),(1391,.55),(2210,.4),(3127,.3)):add(np.sin(2*np.pi*f*a)*np.exp(-a*(4+f/500)),t,.16*g*q)
clang(11.44,1);clang(12.5,.4);clang(13.57,1.3);clang(14.15,.4);whoosh(13.5,.3,.5)
for o in E['OBJ']:
    magic(o[1]);crash(o[2],1.1 if len(o)<5 or o[4]!=1 else .6)
for t in(8.6,19.96,25.65,31.33):boom(t)
riser(7.6,8.58);riser(19.3,19.94,.3);riser(24.4,25.62,.35);riser(30.65,31.3,.4)
hit(11.44,1.8)
for t in(20.5,21.03,21.74,22.09):hit(t,.8)
for t in(14.28,14.81,15.35,16.06):
    for f,k in((1046,0),(1568,.08)):q=T(.3);add(np.sin(2*np.pi*f*q)*np.exp(-q*14),t+k,.16,-.4)
q=T(.4);add(np.sin(2*np.pi*(300*q-250*q*q))*np.exp(-q*12),17.12,.3)
for t in(17.5,18.0):whoosh(t+.2,.4,.3)
for i,t in enumerate(np.arange(22.6,25.2,.71)):
    for k,g in((0,1),(.2,.65)):q=T(.22);add(np.sin(2*np.pi*(52*q))*np.exp(-q*16)*np.minimum(1,q*200),t+k,.65*g)
S=lambda t0,t1,n0,n1,g:[add(filt(nz(.05),250,2200)*np.exp(-T(.05)*80),t0+(t1-t0)*i/(n1-n0),g,rg.uniform(-.2,.2)) for i in range(n1-n0)]
S(.074,7.2,0,20,.22);S(8.7,11.4,22,28,.12);S(25.7,28.3,24,44,.2);S(31.9,33.35,50,55,.25)
a=T(2.6)
for f in(523.25,659.25,783.99,1046.5):add(np.sin(2*np.pi*f*a)*np.exp(-a*1.7)*np.minimum(1,a*30),33.46,.075)
hit(33.46,.7)
w=filt(nz(36.4),180,900);tt=np.arange(len(w))/R;add(w*(.6+.4*np.sin(tt*.9)),0,.035)
L=L[:N]; ec=np.random.default_rng(1);ir=np.exp(-T(.8)*7)[:,None]*ec.standard_normal((len(T(.8)),2))*.012
n=len(L)+len(ir);wet=np.fft.irfft(np.fft.rfft(L,n,axis=0)*np.fft.rfft(ir,n,axis=0),n,axis=0)[:N];L=np.tanh((L+wet*.6)*.8)*.8
f=np.minimum(1,np.arange(N)[::-1]/(R*.5))[:,None]
def wr(n,x):
    print(n,'peak',abs(x).max().round(3));w=wave.open(n,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())
wr('sfx.wav',L*f)
m=wave.open('m.wav');m=np.frombuffer(m.readframes(N),np.int16).reshape(-1,2)/32768
x=np.tanh((m*.86+L[:len(m)]*.5)*1.02)*.93;wr('mix.wav',x*f)

import numpy as np, json, wave
SR=44100
tl=json.load(open('timeline.json')); T=tl['total']+0.5; N=int(T*SR)
sh={s['scene']:s for s in tl['shots']}; S=lambda n: sh[n]['start']; E=lambda n: sh[n]['end']
rng=np.random.default_rng(9); t=np.arange(N)/SR; mus=np.zeros(N); sfx=np.zeros(N)
def put(buf,x,at,g=1):
    i=int(at*SR); j=min(N,i+len(x))
    if 0<=i<N: buf[i:j]+=x[:j-i]*g
mid=lambda m:440*2**((m-69)/12)
for f,a in [(mid(33),0.5),(mid(40),0.25),(mid(45),0.15)]: mus+=np.sin(2*np.pi*f*t+0.6*np.sin(2*np.pi*0.07*t))*a*0.18
beat=60/96; k=0.0
while k<T-1:
    hot=S('scream')<k<S('realize'); n=int(0.35*SR); tt=np.arange(n)/SR
    put(mus,np.sin(2*np.pi*55*tt*(1+np.exp(-tt*30)))*np.exp(-tt*9)*(0.55 if hot else 0.35),k)
    if hot: put(mus,np.sin(2*np.pi*mid(57)*tt)*np.exp(-tt*14)*0.08,k+beat/2)
    k+=beat
# sad piano for ending
s0=S('realize'); kk=s0; ch=[[57,60,64],[53,57,60],[48,52,55],[52,55,59]]; ci=0
while kk<T-1:
    for j,m in enumerate(ch[ci%4]):
        n=int(2.5*SR); tt=np.arange(n)/SR; put(mus,np.sin(2*np.pi*mid(m+12)*tt)*np.exp(-tt*1.5)*0.12,kk+j*0.35)
    kk+=2.4; ci+=1
def whoosh(at,g=0.2,d=0.4): n=int(d*SR); x=np.convolve(rng.standard_normal(n),np.ones(25)/25,'same')*4; tt=np.arange(n)/SR; put(sfx,x*np.sin(np.pi*tt/d)**2,at,g)
def tick(at,g=0.35): n=int(0.05*SR); tt=np.arange(n)/SR; put(sfx,np.sin(2*np.pi*1800*tt)*np.exp(-tt*80),at,g)
def scream(at,d=2.0,g=0.6):
    n=int(d*SR); tt=np.arange(n)/SR; f=420+260*np.sin(2*np.pi*3*tt)
    x=np.sin(2*np.pi*np.cumsum(f)/SR)+0.6*np.sin(2*np.pi*np.cumsum(f*1.5)/SR)+0.5*rng.standard_normal(n)
    put(sfx,np.tanh(x*2.5)*np.minimum(1,tt/0.08)*np.minimum(1,(d-tt)/0.4),at,g)
def thud(at,g=0.8,f=45,dec=6): n=int(1.0*SR); tt=np.arange(n)/SR; put(sfx,np.sin(2*np.pi*f*tt*(1+np.exp(-tt*25)))*np.exp(-tt*dec)+rng.standard_normal(n)*np.exp(-tt*20)*0.3,at,g)
def fireS(at,d,g=0.25): n=int(d*SR); x=np.convolve(rng.standard_normal(n),np.ones(40)/40,'same')*6; put(sfx,x*(0.6+0.4*np.sin(2*np.pi*3*np.arange(n)/SR)),at,g)
def beam(at,d,g=0.15): n=int(d*SR); tt=np.arange(n)/SR; put(sfx,np.sin(2*np.pi*(180+20*np.sin(2*np.pi*8*tt))*tt)*np.minimum(1,tt/0.1),at,g)
for s in tl['shots'][1:]: whoosh(s['start']-0.1,0.15)
tick(S('wait')+0.05); tick(S('wait')+1.0)
scream(S('scream')+0.05,2.2)
thud(S('door')+0.05,0.9,50)
thud(S('punch')+0.35,1.0,40,4); whoosh(S('punch')+0.4,0.5,1.2)
thud(S('getup')+0.1,0.4,70)
beam(S('heat'),E('heat')-S('heat')); fireS(S('heat')+0.3,E('burn')-S('heat'))
whoosh(S('throw')+0.2,0.5,1.5)
scream(S('sunscream')+0.2,2.0,0.4)
whoosh(S('meteor'),0.5,1.1); thud(S('meteor')+1.1,1.0,35,3)
whoosh(S('moon')+0.2,0.3,1.8)
for nm,buf in [('music.wav',mus),('sfx.wav',sfx)]:
    buf=np.clip(buf/(np.max(np.abs(buf))*1.05),-1,1)
    w=wave.open(nm,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf*32767).astype(np.int16).tobytes()); w.close()
print('ok')

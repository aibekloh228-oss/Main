import numpy as np, json, wave
SR=44100
tl=json.load(open('timeline.json')); T=tl['total']+0.5; N=int(T*SR)
sh={s['scene']:s for s in tl['shots']}; S=lambda n: sh[n]['start']; E=lambda n: sh[n]['end']
rng=np.random.default_rng(11); t=np.arange(N)/SR; mus=np.zeros(N); sfx=np.zeros(N)
def put(buf,x,at,g=1):
    i=int(at*SR); j=min(N,i+len(x))
    if 0<=i<N: buf[i:j]+=x[:j-i]*g
mid=lambda m:440*2**((m-69)/12)
for f,a in [(mid(33),0.5),(mid(40),0.25),(mid(45),0.15)]: mus+=np.sin(2*np.pi*f*t+0.6*np.sin(2*np.pi*0.07*t))*a*0.16
beat=60/100; k=0.0
while k<T-1:
    hot=(S('scream')<k<S('raphael')) or (S('predator')<k<S('inside')) or (S('mimic')<k<S('outro')); n=int(0.35*SR); tt=np.arange(n)/SR
    put(mus,np.sin(2*np.pi*52*tt*(1+np.exp(-tt*30)))*np.exp(-tt*9)*(0.6 if hot else 0.32),k)
    if hot: n2=int(0.06*SR); put(mus,rng.standard_normal(n2)*np.exp(-np.arange(n2)/SR*60)*0.12,k+beat/2)
    k+=beat
# epic ending chords
kk=S('mimic'); ch=[[45,52,57],[43,50,55]]; ci=0
while kk<T-1:
    for m in ch[ci%2]:
        n=int(2.6*SR); tt=np.arange(n)/SR; put(mus,(np.sin(2*np.pi*mid(m)*tt)+0.3*np.sin(2*np.pi*mid(m+12)*tt))*np.minimum(1,tt/0.3)*np.exp(-tt*0.6)*0.1,kk)
    kk+=2.5; ci+=1
def whoosh(at,g=0.2,d=0.4): n=int(d*SR); x=np.convolve(rng.standard_normal(n),np.ones(25)/25,'same')*4; tt=np.arange(n)/SR; put(sfx,x*np.sin(np.pi*tt/d)**2,at,g)
def tick(at,g=0.35): n=int(0.05*SR); tt=np.arange(n)/SR; put(sfx,np.sin(2*np.pi*1800*tt)*np.exp(-tt*80),at,g)
def scream(at,d=2.0,g=0.6):
    n=int(d*SR); tt=np.arange(n)/SR; f=420+260*np.sin(2*np.pi*3*tt)
    x=np.sin(2*np.pi*np.cumsum(f)/SR)+0.6*np.sin(2*np.pi*np.cumsum(f*1.5)/SR)+0.5*rng.standard_normal(n)
    put(sfx,np.tanh(x*2.5)*np.minimum(1,tt/0.08)*np.minimum(1,(d-tt)/0.4),at,g)
def thud(at,g=0.8,f=45,dec=6): n=int(1.0*SR); tt=np.arange(n)/SR; put(sfx,np.sin(2*np.pi*f*tt*(1+np.exp(-tt*25)))*np.exp(-tt*dec)+rng.standard_normal(n)*np.exp(-tt*20)*0.3,at,g)
def hum(at,d,f=220,g=0.12): n=int(d*SR); tt=np.arange(n)/SR; put(sfx,(np.sin(2*np.pi*f*tt)+0.5*np.sin(2*np.pi*f*1.5*tt))*np.minimum(1,tt/0.3)*np.minimum(1,(d-tt)/0.3),at,g)
def hit(at,g=0.3): n=int(0.12*SR); tt=np.arange(n)/SR; put(sfx,(np.sin(2*np.pi*120*tt)+rng.standard_normal(n)*0.5)*np.exp(-tt*40),at,g)
def charge(at,d,g=0.3): n=int(d*SR); tt=np.arange(n)/SR; f=100+900*(tt/d)**2; put(sfx,np.sin(2*np.pi*np.cumsum(f)/SR)*(tt/d),at,g)
def gong(at,g=0.5): n=int(3*SR); tt=np.arange(n)/SR; put(sfx,sum(np.sin(2*np.pi*f*tt)*np.exp(-tt*k) for f,k in [(98,0.8),(147,1.2),(233,1.6),(311,2.2)])*0.4,at,g)
def swish(at,g=0.25): n=int(0.12*SR); x=np.convolve(rng.standard_normal(n),np.ones(4)/4,'same'); tt=np.arange(n)/SR; put(sfx,x*np.sin(np.pi*tt/0.12),at,g)
for s in tl['shots'][1:]: whoosh(s['start']-0.1,0.14)
tick(S('wait')+0.05); tick(S('wait')+1.0); scream(S('scream')+0.05,2.2)
k=S('charge')
while k<E('charge'): thud(k,0.35,70,10); k+=0.33
thud(S('splat')+0.35,1.0,35,3); swish(S('splat')+0.3,0.5)
charge(S('regen'),1.6,0.15)
k=S('loop')
while k<E('loop'): hit(k,0.2); swish(k+0.05,0.15); k+=1/1.3/2
for i in range(3): tick(S('raphael')+0.3+i*0.5,0.25)
hum(S('raphael'),E('raphael')-S('raphael'),330,0.05)
charge(S('smile'),E('smile')-S('smile'),0.12)
thud(S('predator'),1.0,30,2); gong(S('predator')+0.1,0.5)
k=S('swallow')
while k<E('swallow'): thud(k,0.3,40,6); k+=0.5
scream(S('swallow')+0.2,1.5,0.35)
hum(S('inside'),E('inside')-S('inside'),110,0.07)
tick(S('msg')+0.2,0.4); tick(S('msg')+0.35,0.4)
for i in range(3): tick(S('skill')+0.3+i*0.4,0.25)
gong(S('skill')+0.1,0.4); charge(S('mimic'),1.0,0.3); thud(S('mimic')+1.0,0.9,30,2)
thud(S('youtoo'),0.6,40,3); scream(S('youtoo')+1.5,1.2,0.35)
for nm,buf in [('music.wav',mus),('sfx.wav',sfx)]:
    buf=np.clip(buf/(np.max(np.abs(buf))*1.05),-1,1)
    w=wave.open(nm,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf*32767).astype(np.int16).tobytes()); w.close()
print('ok')

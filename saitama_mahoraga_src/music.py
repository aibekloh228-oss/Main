import numpy as np, json, wave
SR=44100
tl=json.load(open('timeline.json')); T=tl['total']+0.5; N=int(T*SR)
sh={s['scene']:s for s in tl['shots']}; S=lambda n: sh[n]['start']; E=lambda n: sh[n]['end']
rng=np.random.default_rng(11); t=np.arange(N)/SR; mus=np.zeros(N); sfx=np.zeros(N)
def put(buf,x,at,g=1):
    i=int(at*SR); j=min(N,i+len(x))
    if 0<=i<N: buf[i:j]+=x[:j-i]*g
mid=lambda m:440*2**((m-69)/12)
# lofi-ish chill loop: chords + soft kick/hat
beat=60/92; prog=[[57,60,64],[53,57,60],[55,59,62],[52,55,59]]
k=0.0; bi=0
while k<T-1:
    ch=prog[(bi//4)%4]
    if bi%4==0:
        for m in ch: n=int(beat*4*SR); tt=np.arange(n)/SR; put(mus,(np.sin(2*np.pi*mid(m)*tt)+0.25*np.sin(2*np.pi*mid(m+12)*tt))*np.minimum(1,tt/0.05)*np.exp(-tt*0.7)*0.06,k)
        n=int(beat*4*SR); tt=np.arange(n)/SR; put(mus,np.sin(2*np.pi*mid(ch[0]-24)*tt)*np.exp(-tt*0.9)*0.12,k)
    n=int(0.3*SR); tt=np.arange(n)/SR
    if bi%2==0: put(mus,np.sin(2*np.pi*55*tt*(1+np.exp(-tt*30)))*np.exp(-tt*10)*0.35,k)
    n2=int(0.04*SR); put(mus,rng.standard_normal(n2)*np.exp(-np.arange(n2)/SR*90)*0.05,k+beat/2)
    k+=beat; bi+=1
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
for s in tl['shots'][1:]: whoosh(s['start']-0.08,0.1,0.3)
def clink(at,g=0.6):
    n=int(1.2*SR); tt=np.arange(n)/SR; put(sfx,sum(np.sin(2*np.pi*f*tt)*np.exp(-tt*d) for f,d in [(1320,4),(1980,6),(2640,8),(660,3)])*0.3+thudw(n,tt),at,g)
def thudw(n,tt): return np.sin(2*np.pi*50*tt*(1+np.exp(-tt*25)))*np.exp(-tt*7)*0.8
for sh in tl['shots']:
    st=sh['start']; sc=sh['scene']; en=sh['end']
    if sc=='adapt': clink(st+0.05,0.7)
    if sc=='wheel': clink(st+1.25,0.5)
    if sc=='punch':
        hp=en-st-0.5
        if sh['o'].get('multi'):
            k=st+0.6
            while k<en: hit(k,0.3); swish(k+0.03,0.2); k+=0.07
        whoosh(st+hp-0.15,0.4,0.25); thud(st+hp,1.0,40,4)
    if sc=='balding':
        for i in range(6): swish(st+0.5+i*0.18,0.15)
    if sc=='burst': whoosh(st,0.3,0.5)
    if sc=='bigpunch': charge(st-0.6,0.6,0.3); thud(st+0.15,1.2,28,1.5); thud(st+0.25,0.8,45,2)
    if sc=='flyaway': whoosh(st,0.5,1.0); tick(st+1.2,0.5)
for nm,buf in [('music.wav',mus),('sfx.wav',sfx)]:
    buf=np.clip(buf/(np.max(np.abs(buf))*1.05),-1,1)
    w=wave.open(nm,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf*32767).astype(np.int16).tobytes()); w.close()
print('ok')

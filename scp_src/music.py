import numpy as np, json, wave
SR=44100
tl=json.load(open('timeline.json')); T=tl['total']+0.5; N=int(T*SR)
sh={s['scene']:s for s in tl['shots']}
rng=np.random.default_rng(7); t=np.arange(N)/SR
mus=np.zeros(N); sfx=np.zeros(N)
def put(buf,x,at,g=1):
    i=int(at*SR); j=min(N,i+len(x))
    if 0<=i<N: buf[i:j]+=x[:j-i]*g
# drone + pulses
mid=lambda m:440*2**((m-69)/12)
dr=np.zeros(N)
for f,a in [(mid(33),0.5),(mid(40),0.25),(mid(45),0.15)]: dr+=np.sin(2*np.pi*f*t+0.6*np.sin(2*np.pi*0.07*t))*a
mus+=dr*0.18
bpm=96; beat=60/bpm
tense_start=sh['scream']['start']; calm_end=sh['dark']['start']
k=0.0
while k<T-1:
    inten=1.0 if k>tense_start else 0.6
    n=int(0.35*SR); tt=np.arange(n)/SR
    put(mus,np.sin(2*np.pi*55*tt*(1+np.exp(-tt*30)))*np.exp(-tt*9)*0.5*inten,k)
    if k>tense_start and sh['blackout']['start']>k:
        put(mus,np.sin(2*np.pi*mid(57)*tt)*np.exp(-tt*14)*0.08,k+beat/2)
    k+=beat
# high eerie pad after blackout
s0=sh['blackout']['start']; n=int((T-s0)*SR); tt=np.arange(n)/SR
put(mus,(np.sin(2*np.pi*mid(81)*tt)+np.sin(2*np.pi*mid(82)*tt))*0.03*np.minimum(1,tt/2),s0)
# SFX
def whoosh(at,g=0.18,d=0.35):
    n=int(d*SR); x=np.convolve(rng.standard_normal(n),np.ones(25)/25,'same')*4; tt=np.arange(n)/SR; put(sfx,x*np.sin(np.pi*tt/d)**2,at,g)
def tick(at,g=0.35): n=int(0.05*SR); tt=np.arange(n)/SR; put(sfx,np.sin(2*np.pi*1800*tt)*np.exp(-tt*80),at,g)
def scream(at,d=2.0,g=0.6):
    n=int(d*SR); tt=np.arange(n)/SR; f=420+260*np.sin(2*np.pi*3*tt)+120*rng.standard_normal(n).cumsum()/np.sqrt(np.arange(1,n+1))
    x=np.sin(2*np.pi*np.cumsum(f)/SR)+0.6*np.sin(2*np.pi*np.cumsum(f*1.5)/SR)+0.5*rng.standard_normal(n)
    x=np.tanh(x*2.5)*np.minimum(1,tt/0.08)*np.minimum(1,(d-tt)/0.4); put(sfx,x,at,g)
def crunch(at,g=0.7):
    n=int(0.35*SR); x=np.zeros(n)
    for c in range(14): i=rng.integers(0,n-600); x[i:i+600]+=rng.standard_normal(600)*np.exp(-np.arange(600)/80)
    put(sfx,x,at,g)
def thud(at,g=0.7,f=45): n=int(0.7*SR); tt=np.arange(n)/SR; put(sfx,np.sin(2*np.pi*f*tt*(1+np.exp(-tt*25)))*np.exp(-tt*6),at,g)
def scrape(at,d,g=0.15): n=int(d*SR); x=np.convolve(rng.standard_normal(n),np.ones(6)/6,'same'); tt=np.arange(n)/SR; env=(np.sin(2*np.pi*1.3*tt)>0.3)*1.0; put(sfx,x*np.convolve(env,np.ones(800)/800,'same'),at,g)
def alarm(at,d,g=0.14): n=int(d*SR); tt=np.arange(n)/SR; put(sfx,np.sign(np.sin(2*np.pi*(600+200*(np.sin(2*np.pi*1.2*tt)>0))*tt))*0.5,at,g)
def powerdown(at,g=0.4): n=int(1.2*SR); tt=np.arange(n)/SR; f=120*np.exp(-tt*2); put(sfx,np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*1.5),at,g)
def blinkclick(at,g=0.25): n=int(0.08*SR); tt=np.arange(n)/SR; put(sfx,rng.standard_normal(n)*np.exp(-tt*60),at,g)
for s in tl['shots'][1:]: whoosh(s['start']-0.1)
S=lambda n: sh[n]['start']
tick(S('wait')+0.05); tick(S('wait')+1.0)
scream(S('scream')+0.05,2.2)
thud(S('lift')+0.1,0.5,60)
thud(S('charge')+sh['charge']['end']-S('charge')-((sh['charge']['end']-S('charge'))*0.45),0.6,70)
crunch(S('behind')+0.25); thud(S('behind')+0.25,0.5,80)
for k in range(7): blinkclick(S('blink173')+k*0.6+0.48)
for k in range(12): blinkclick(S('game')+k*0.55+0.47); thud(S('game')+k*0.55+0.5,0.25,90)
powerdown(S('blackout')+0.3)
scrape(S('free'),sh['free']['end']-S('free'))
alarm(S('lamp'),sh['guard']['start']-S('lamp'))
thud(S('guard')+(sh['guard']['end']-S('guard'))*0.7,0.6,50)
for nm,buf in [('music.wav',mus),('sfx.wav',sfx)]:
    buf=np.clip(buf/ (np.max(np.abs(buf))*1.05),-1,1)
    w=wave.open(nm,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf*32767).astype(np.int16).tobytes()); w.close()
print('ok')

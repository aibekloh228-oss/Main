import numpy as np, json, wave
SR=44100; E=json.load(open('edit.json')); bl=60/E['bpm']; t=0
for s in E['shots']: s['start']=t; s['dur']=s['beats']*bl; t+=s['dur']
T=t+0.6; N=int(T*SR); L=np.zeros(N); Rr=np.zeros(N); rng=np.random.default_rng(3)
def put(x,at,g=1,pan=0):
    i=int(at*SR); j=min(N,i+len(x))
    if 0<=i<N: L[i:j]+=x[:j-i]*g*(1-max(0,pan)); Rr[i:j]+=x[:j-i]*g*(1+min(0,pan))
mid=lambda m:440*2**((m-69)/12)
def kick(at,g=0.9): n=int(0.35*SR); tt=np.arange(n)/SR; put(np.sin(2*np.pi*(50+120*np.exp(-tt*35))*tt)*np.exp(-tt*7),at,g)
def clap(at,g=0.35): n=int(0.2*SR); tt=np.arange(n)/SR; x=rng.standard_normal(n)*(np.exp(-tt*25)+0.5*np.exp(-((tt-0.012)*300)**2)); put(np.convolve(x,[1,-0.6],'same'),at,g)
def hat(at,g=0.08,o=False): n=int((0.12 if o else 0.04)*SR); tt=np.arange(n)/SR; x=np.diff(rng.standard_normal(n+1)); put(x*np.exp(-tt*(18 if o else 70)),at,g,0.3)
def saw(f,n): ph=np.cumsum(np.full(n,f/SR)); return 2*(ph%1)-1
def bass(at,m,d,g=0.22):
    n=int(d*SR); tt=np.arange(n)/SR; x=saw(mid(m),n)*0.6+np.sin(2*np.pi*mid(m-12)*tt); x=np.convolve(x,np.ones(12)/12,'same'); put(x*np.minimum(1,tt/0.01)*np.minimum(1,(d-tt)/0.03),at,g)
def pluck(at,m,g=0.09,pan=0):
    n=int(0.4*SR); tt=np.arange(n)/SR; x=(saw(mid(m),n)+saw(mid(m)*1.006,n))*0.5; x=np.convolve(x,np.ones(5)/5,'same'); put(x*np.exp(-tt*9),at,g,pan)
def riser(at,d,g=0.25):
    n=int(d*SR); tt=np.arange(n)/SR; x=rng.standard_normal(n); k=np.linspace(40,3,n).astype(int); y=np.convolve(x,np.ones(8)/8,'same'); put(y*(tt/d)**2,at,g)
def boom(at,g=1.0):
    n=int(1.6*SR); tt=np.arange(n)/SR; x=np.sin(2*np.pi*(38+80*np.exp(-tt*12))*tt)*np.exp(-tt*2.5)+np.convolve(rng.standard_normal(n),np.ones(30)/30,'same')*8*np.exp(-tt*4); put(np.tanh(x*1.5),at,g)
def whoosh(at,g=0.25,d=0.35): n=int(d*SR); x=np.convolve(rng.standard_normal(n),np.ones(18)/18,'same')*4; tt=np.arange(n)/SR; put(x*np.sin(np.pi*tt/d)**2,at,g)
def beam(at,d,g=0.3): n=int(d*SR); tt=np.arange(n)/SR; x=np.sin(2*np.pi*(220+40*np.sin(2*np.pi*12*tt))*tt)+0.6*np.convolve(rng.standard_normal(n),np.ones(6)/6,'same')*3; put(np.tanh(x)*np.minimum(1,tt/0.15)*np.minimum(1,(d-tt)/0.3),at,g)
# sfx by shot
for s in E['shots'][1:]: whoosh(s['start']-0.12,0.22)
for s in E['shots']:
    if s['fx']=='impact': riser(s['start']-1.2,1.2,0.2); boom(s['start'],0.9)
    if s['img']=='09_kame_beam': beam(s['start'],s['dur'],0.25)
    if s['img']=='08_kame_charge': beam(s['start'],s['dur'],0.12)
fin=[s for s in E['shots'] if s['img']=='20_final_clash'][0]; boom(fin['start']+0.05,1.0)
X=np.stack([L,Rr],1); X/=np.max(np.abs(X))*1.05
w=wave.open('sfx.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((X*32767).astype(np.int16).tobytes()); w.close()
print('ok',round(T,2))

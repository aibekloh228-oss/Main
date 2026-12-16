import numpy as np, json, wave
SR=44100
tl=json.load(open('timeline.json')); total=tl['total']+0.5
Ls={l['id']:l for l in tl['lines']}
N=int(total*SR); out=np.zeros(N); sfx=np.zeros(N); rng=np.random.default_rng(3)
mid=lambda m:440*2**((m-69)/12)
def note(f,dur,amp,dec=2.2):
    n=int(dur*SR); t=np.arange(n)/SR; env=np.exp(-t*dec)*(1-np.exp(-t*80))
    return sum(np.sin(2*np.pi*f*k*t)*a for k,a in [(1,1),(2,0.35),(3,0.12),(4,0.05)])*env*amp
def pad(f,dur,amp):
    n=int(dur*SR); t=np.arange(n)/SR; env=np.minimum(1,t/1.0)*np.minimum(1,(dur-t)/1.0)
    return sum(np.sin(2*np.pi*f*m*t+0.3*np.sin(2*np.pi*0.2*t))*a for m,a in [(1,1),(1.004,0.7),(2,0.2)])*env*amp
def put(buf,x,at):
    i=int(at*SR); j=min(N,i+len(x))
    if 0<=i<N: buf[i:j]+=x[:j-i]
def kick(at,amp=0.5,f=55):
    n=int(0.45*SR); t=np.arange(n)/SR; put(out,np.sin(2*np.pi*f*t*(1+2.5*np.exp(-t*30)))*np.exp(-t*8)*amp,at)
def hat(at,amp=0.05):
    n=int(0.06*SR); put(out,rng.standard_normal(n)*np.exp(-np.arange(n)/SR*60)*amp,at)
sections=[(0,Ls[17]['start'],'myst'),(Ls[17]['start'],Ls[29]['start'],'sad'),(Ls[29]['start'],Ls[33]['start'],'chaos'),(Ls[33]['start'],total,'dread')]
prog={'myst':[[57,60,64],[53,57,60],[50,53,57],[52,56,59]],'sad':[[57,60,64],[53,57,60],[48,52,55],[55,59,62]],'chaos':[[57,60,64],[58,62,65],[57,60,64],[56,60,63]],'dread':[[45,48,52],[44,48,51]]}
bpm={'myst':84,'sad':72,'chaos':112,'dread':60}
for a,b,name in sections:
    beat=60/bpm[name]; bar=beat*4; t=a; ci=0
    while t<b:
        ch=prog[name][ci%len(prog[name])]
        put(out,pad(mid(ch[0]-12),min(bar+0.3,b-t+0.3),0.05),t)
        if name in('myst','sad'):
            for k,ix in enumerate([0,1,2,1,0,2,1,2]):
                if t+k*beat/2<b: put(out,note(mid(ch[ix]+12),1.4,0.05),t+k*beat/2)
        if name=='myst':
            for k in range(4):
                if t+k*beat<b: kick(t+k*beat,0.18 if k%2==0 else 0.1); hat(t+k*beat+beat/2)
        if name=='chaos':
            for k in range(8):
                if t+k*beat/2<b: kick(t+k*beat/2,0.35) if k%2==0 else hat(t+k*beat/2,0.08); put(out,note(mid(ch[k%3]),0.4,0.05,6),t+k*beat/2)
        if name=='dread': put(out,note(mid(ch[0]-12),4,0.08,0.8),t)
        t+=bar; ci+=1
d=np.zeros_like(out)
for dl,gg in [(0.031,0.5),(0.067,0.4),(0.113,0.3),(0.19,0.22),(0.29,0.15)]:
    k=int(dl*SR); d[k:]+=out[:-k]*gg
out=out+d; out/=np.max(np.abs(out))*1.1
# SFX
def whoosh(at,amp=0.12,dur=0.3):
    n=int(dur*SR); x=rng.standard_normal(n); y=np.convolve(x,np.ones(30)/30,'same'); t=np.arange(n)/SR; put(sfx,y*np.sin(np.pi*t/dur)**2*amp*4,at)
def shimmer(at,amp=0.12):
    for i,m in enumerate([84,88,91,96]): put(sfx,note(mid(m),1.5,amp,3),at+i*0.05)
def thump(at,amp=0.6,f=50):
    n=int(0.6*SR); t=np.arange(n)/SR; put(sfx,np.sin(2*np.pi*f*t*(1+2*np.exp(-t*30)))*np.exp(-t*7)*amp,at)
def beep(at,amp=0.08):
    n=int(0.18*SR); t=np.arange(n)/SR; put(sfx,np.sign(np.sin(2*np.pi*880*t))*amp*np.minimum(1,(n-np.arange(n))/2000),at)
shots=tl['shots']
for s in shots[1:]: whoosh(s['start']-0.12)
for s in shots:
    if s['scene'] in('finger','tv_freeze','time_power','ball_curve','ball_point'): shimmer(s['start']+0.35)
    if s['scene']=='no_talent': thump(s['start']+0.8,0.6,70)
    if s['scene']=='king_fall': thump(s['start']+0.5,0.9,45)
    if s['scene']=='remove_ear': thump(s['start']+0.5,0.3,90)
    if s['scene']=='champs_fall':
        for i in range(4): thump(s['start']+i*0.25+0.5,0.4,60)
    if s['scene'] in('hq_panic','operator','director_pale'):
        k=0.0
        while k<s['end']-s['start']: beep(s['start']+k); k+=0.5
    if s['scene']=='comet_move': thump(s['start']+0.5,1.0,35); shimmer(s['start']+0.5,0.2)
    if s['scene']=='son_laugh' or s['scene']=='kids_laugh': pass
sfx=np.clip(sfx,-1,1)
for nm,buf in [('music.wav',out),('sfx.wav',sfx)]:
    w=wave.open(nm,'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf*32767).astype(np.int16).tobytes()); w.close()
print('ok',total)

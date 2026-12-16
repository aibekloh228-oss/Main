import numpy as np, json, wave, sys
SR=44100
tl=json.load(open('timeline.json')); total=tl['total']+1
L={l['id']:l for l in tl['lines']}
t_rev=L[21]['start']   # mood shift at janitor going on stage
t_happy=L[26]['start']
N=int(total*SR); out=np.zeros(N)
def note(f,dur,amp):
    n=int(dur*SR); t=np.arange(n)/SR
    env=np.exp(-t*2.2)*(1-np.exp(-t*80))
    s=sum(np.sin(2*np.pi*f*k*t)*a for k,a in [(1,1),(2,0.35),(3,0.12),(4,0.05)])
    return s*env*amp
def pad(f,dur,amp):
    n=int(dur*SR); t=np.arange(n)/SR
    env=np.minimum(1,t/1.2)*np.minimum(1,(dur-t)/1.2)
    s=sum(np.sin(2*np.pi*f*m*t+0.3*np.sin(2*np.pi*0.2*t))*a for m,a in [(1,1),(1.003,0.7),(2,0.2)])
    return s*env*amp
def put(x,at):
    i=int(at*SR); j=min(N,i+len(x)); 
    if i<N: out[i:j]+=x[:j-i]
mid=lambda m:440*2**((m-69)/12)
sad=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]      # Am F C G
tense=[[57,60,64],[56,60,63],[53,57,60],[52,56,59]]    # Am Ab F E
happy=[[48,52,55],[55,59,62],[57,60,64],[53,57,60]]    # C G Am F
beat=60/72; bar=beat*4
t=0; ci=0
while t<total:
    prog = sad if t<t_rev else (tense if t<t_happy else happy)
    ch=prog[ci%4]
    put(pad(mid(ch[0]-12),bar+0.3,0.05),t)
    pat=[0,1,2,1,0,2,1,2] if t<t_happy else [0,1,2,1,2,1,0,2]
    for k,ix in enumerate(pat):
        put(note(mid(ch[ix]+12),1.6,0.07 if t>=t_happy else 0.055),t+k*beat/2)
    if t>=t_rev: put(note(mid(ch[0]-12),3,0.08),t)
    t+=bar; ci+=1
# simple reverb
d=np.zeros_like(out)
for dl,g in [(0.031,0.5),(0.067,0.4),(0.113,0.3),(0.19,0.22),(0.29,0.15)]:
    k=int(dl*SR); d[k:]+=out[:-k]*g
out=out+d
out/=np.max(np.abs(out))*1.1
wave_=(out*32767).astype(np.int16)
w=wave.open('music.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(wave_.tobytes()); w.close()
# ---- SFX ----
sfx=np.zeros(N); rng=np.random.default_rng(1)
def whoosh(at,amp=0.18,dur=0.35):
    n=int(dur*SR); x=rng.standard_normal(n); t=np.arange(n)/SR
    # moving lowpass via cumulative smoothing
    y=np.zeros(n); a=0
    for i in range(n):
        c=0.02+0.25*np.sin(np.pi*i/n); a+=c*(x[i]-a); y[i]=a
    put_s(y*np.sin(np.pi*t/dur)**2*amp,at)
def thump(at,amp=0.6,f=60):
    n=int(0.5*SR); t=np.arange(n)/SR; put_s(np.sin(2*np.pi*f*t*(1+2*np.exp(-t*30)))*np.exp(-t*9)*amp,at)
def splash(at,amp=0.25):
    n=int(0.6*SR); x=rng.standard_normal(n); t=np.arange(n)/SR; y=np.convolve(x,np.ones(6)/6,'same'); put_s(y*np.exp(-t*6)*amp,at)
def applause(at,dur,amp=0.12):
    n=int(dur*SR); y=np.zeros(n)
    for c in range(int(dur*40)):
        i=rng.integers(0,n-800); y[i:i+800]+=rng.standard_normal(800)*np.exp(-np.arange(800)/120)
    env=np.minimum(1,np.arange(n)/SR/0.3)*np.minimum(1,(n-np.arange(n))/SR/0.6); put_s(y*env*amp,at)
def ding(at,amp=0.15):
    put_s(note(mid(84),2,amp)+note(mid(91),2,amp*0.6),at)
def put_s(x,at):
    i=int(at*SR); j=min(N,i+len(x))
    if 0<=i<N: sfx[i:j]+=x[:j-i]
for l in tl['lines'][1:]: whoosh(l['sceneStart']-0.15)
thump(L[8]['sceneStart']+(L[8]['sceneEnd']-L[8]['sceneStart'])*0.55+0.3*0.45*(L[8]['sceneEnd']-L[8]['sceneStart']),0.5)
applause(L[10]['sceneStart'],L[10]['sceneEnd']-L[10]['sceneStart'],0.1)
thump(L[14]['sceneStart']+0.7,0.35,90); splash(L[14]['sceneStart']+0.7)
thump(L[21]['sceneStart'],0.5,45)
thump(L[23]['start']+0.3,0.8,40)
splash(L[25]['sceneStart']+1.8,0.2)
an=L[26]; thump(an['sceneStart']+0.9,0.7,70); ding(an['sceneStart']+(an['sceneEnd']-an['sceneStart'])*0.42)
applause(L[27]['sceneStart'],L[27]['sceneEnd']-L[27]['sceneStart']+1,0.12)
sfx=np.clip(sfx,-1,1)
w=wave.open('sfx.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((sfx*32767).astype(np.int16).tobytes()); w.close()
print('ok',total)

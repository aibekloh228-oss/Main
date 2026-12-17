import numpy as np, json, subprocess, wave
SR=44100
tl=json.load(open('timeline.json')); total=tl['total']; B=tl['beats']
N=int((total+0.5)*SR); out=np.zeros((N,2)); sfx=np.zeros(N)
def load(i):
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',f'../songs/s{i}.wav','-af','loudnorm=I=-14:TP=-1','-ac','2','-ar',str(SR),'-f','s16le','-'])
    return np.frombuffer(raw,np.int16).reshape(-1,2).astype(np.float32)/32768
S={i:load(i) for i in (1,2,3,4,5)}
def place(i, at, dur, start, loopA=None, loopB=None, fade=0.08):
    x=S[i]; a=int(start*SR); n=int(dur*SR); seg=[]
    pos=a; got=0
    while got<n:
        end=int(loopB*SR) if loopB else len(x)
        take=min(n-got,end-pos); seg.append(x[pos:pos+take]); got+=take; pos+=take
        if got<n: pos=int(loopA*SR)
    y=np.concatenate(seg)[:n].copy()
    f=int(fade*SR); y[:f]*=np.linspace(0,1,f)[:,None]; y[-f:]*=np.linspace(1,0,f)[:,None]
    o=int(at*SR); out[o:o+len(y)]+=y[:max(0,min(len(y),N-o))]
bl=lambda i:60/B[str(i)]['bpm']; ph=lambda i:B[str(i)]['phase']
sec={m['sec']:m for m in tl['music']}
def span(k): return sec[k]['start'], sec[k]['end']-sec[k]['start']
a,d=span('A'); place(1,a,d,ph(1),ph(1)+4*bl(1),ph(1)+20*bl(1))
a,d=span('B'); s2=ph(2)+8*bl(2); place(2,a,d,s2,s2,s2+20*bl(2))
a,d=span('D'); place(3,a,d,ph(3)+16*bl(3))
a,d=span('F1'); place(5,a,d,ph(5))
a,d=span('F2'); place(5,a,d,ph(5)+8*bl(5),ph(5)+8*bl(5),ph(5)+28*bl(5))
a,d=span('G'); place(4,a,d+0.3,ph(4))
# sad pad for C
a,d=span('C'); t=np.arange(int(d*SR))/SR
pad=sum(np.sin(2*np.pi*f*t+0.4*np.sin(2*np.pi*0.25*t))*w for f,w in [(110,0.5),(130.8,0.35),(164.8,0.3),(220,0.15)])
env=np.minimum(1,t/1.5)*np.minimum(1,(d-t)/1.0); pad=pad*env*0.07
o=int(a*SR); out[o:o+len(pad),0]+=pad; out[o:o+len(pad),1]+=pad
# ---- SFX ----
rng=np.random.default_rng(5)
def put(x,at,g=1.0):
    o=int(at*SR); n=min(len(x),N-o)
    if o>=0 and n>0: sfx[o:o+n]+=x[:n]*g
def thump(at,g=0.8,f=42,dec=6):
    n=int(0.9*SR); t=np.arange(n)/SR; put(np.sin(2*np.pi*f*t*(1+1.5*np.exp(-t*25)))*np.exp(-t*dec)+rng.standard_normal(n)*np.exp(-t*30)*0.3,at,g)
def rumble(at,dur,g=0.5):
    n=int(dur*SR); x=rng.standard_normal(n); y=np.convolve(x,np.ones(400)/400,'same')*8; t=np.arange(n)/SR; env=np.minimum(1,t/0.3)*np.minimum(1,(dur-t)/0.5); put(y*env,at,g)
def servo(at,dur,g=0.15):
    n=int(dur*SR); t=np.arange(n)/SR; f=300+200*t/dur; put(np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.5*np.minimum(1,(dur-t)/0.1)*np.minimum(1,t/0.05),at,g)
def clank(at,g=0.5):
    n=int(0.5*SR); t=np.arange(n)/SR; put(sum(np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,k in [(820,9),(1330,12),(2210,15)])*0.4,at,g)
def beep(at,f=1200,dur=0.12,g=0.2):
    n=int(dur*SR); t=np.arange(n)/SR; put(np.sin(2*np.pi*f*t)*np.minimum(1,(n-np.arange(n))/300),at,g)
def whoosh(at,g=0.25,dur=0.45):
    n=int(dur*SR); x=rng.standard_normal(n); y=np.convolve(x,np.ones(20)/20,'same'); t=np.arange(n)/SR; put(y*np.sin(np.pi*t/dur)**2*3,at,g)
sh={s['scene']:s for s in tl['shots']}
i0=sh['intro']; thump(i0['start']+0.0); thump(i0['start']+1.57)
thump(sh['city_stamp']['start']+0.55,0.5,70,12)  # stamp
b=sh['busstop']; gT=b['end']-1.5; whoosh(gT-0.6,0.35); servo(gT-0.6,0.7); clank(gT+0.15,0.6); whoosh(gT+0.6,0.3)
rumble(sh['shake']['start'],sh['shake']['end']-sh['shake']['start']+0.5,0.9); thump(sh['shake']['start'],0.7)
thump(sh['eye_window']['start']+0.4,0.6,35); beep(sh['eye_window']['start']+0.8,700,0.3,0.15)
servo(sh['claw']['start'],1.4,0.2); rumble(sh['claw']['start'],1.8,0.4)
e=sh['eye_green']; beep(e['start']+1.2,900,0.08,0.25); beep(e['start']+1.7,1500,0.25,0.25)
for k in range(6): thump(sh['robot_dance']['start']+k*60/B['5']['bpm']*2,0.35,40)
sfx=np.clip(sfx,-1,1)
def wr(name,x,ch):
    w=wave.open(name,'wb'); w.setnchannels(ch); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); w.close()
wr('music.wav',out,2); wr('sfx.wav',sfx,1); print('ok')

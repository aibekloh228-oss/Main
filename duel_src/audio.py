import numpy as np,json,re,subprocess,wave,os
os.environ.setdefault('FT','/usr/share/fonts/opentype/inter/Inter-Black.otf')
from comp import ST,TL,TOT,DUEL
SR=44100; N=int(TOT*SR); rng=np.random.default_rng(3); mus=np.zeros(N+SR*4); sfx=np.zeros(N+SR*4); vo=np.zeros(N+SR*4)
def put(b,x,t,g=1.):
    i=int(max(0,t)*SR); x=x[:len(b)-i]; b[i:i+len(x)]+=x*g
T=lambda d: np.arange(int(d*SR))/SR
def lp(x,k): return np.convolve(x,np.ones(k)/k,'same')
def kick(): t=T(.32); return np.sin(2*np.pi*(46*t+60*(1-np.exp(-t*28))/28*2))*np.exp(-t*9)
def b808(f,d): t=T(d); return np.tanh(2.6*np.sin(2*np.pi*f*t)*np.exp(-t*2.2/d))*np.minimum(1,t*200)
def sn(): t=T(.22); return (rng.standard_normal(len(t))*np.exp(-t*20)*.8+np.sin(2*np.pi*190*t)*np.exp(-t*26))
def hat(d=.05): t=T(d); x=rng.standard_normal(len(t)); return (x-lp(x,5))*np.exp(-t*(4/d))
def bell(f): t=T(.5); return sum(np.sin(2*np.pi*f*r*t)*a*np.exp(-t*k) for r,a,k in((1,1,7),(2.01,.5,10),(2.99,.3,14),(5.4,.15,22)))
def pad(fs,d): t=T(d); e=np.minimum(1,t/.4)*np.minimum(1,(d-t)/.4); return sum(np.sign(np.sin(2*np.pi*f*(1+q)*t))*.16 for f in fs for q in(-.004,.004))*e
m=lambda n:440*2**((n-69)/12)
bpm=150; b=60/bpm; drop=ST['run']; calm=(ST['jarise'],ST['arise']+.9); fin=ST['jend']
cow=[62,None,62,65,None,62,60,None,62,None,69,67,65,None,64,60]; root=[38,38,34,36]
k=0
while drop+k*b/2<TOT:
    t=drop+k*b/2; bar=(k//16)%4; quiet=calm[0]<=t<calm[1] or t>=fin
    if not quiet:
        if k%16 in(0,3,6,10,13): put(mus,kick(),t,.85)
        if k%16 in(0,6,10): put(mus,b808(m(root[bar]),b*1.4),t,.42)
        if k%8==4: put(mus,sn(),t,.42)
        put(mus,hat(),t,.16 if k%2 else .24)
        n=cow[k%16]
        if n: put(mus,bell(m(n+12)),t,.20)
    k+=1
for i in range(int(TOT/(b*8))+1):
    t=i*b*8; f=m(root[i%4]+12); x=pad([f,f*1.5,f*2.0*1.189/1],b*8); put(mus,lp(x,14),t,.42 if (t<drop or calm[0]-b*4<t<calm[1] or t>fin-b*4) else .20)
def whoosh(t,g=.5,d=.35): tt=T(d); x=lp(rng.standard_normal(len(tt)),9)*3; put(sfx,x*np.sin(np.pi*tt/d)**2,t-d*.6,g)
def clang(t,g=.6): tt=T(.9); x=sum(np.sin(2*np.pi*f*tt+p)*np.exp(-tt*k)*a for f,p,k,a in((2140,0,9,1),(3310,1,12,.8),(4720,2,16,.6),(1290,.5,8,.5),(6150,1,24,.4)))*.35; x[:900]+=rng.standard_normal(900)*np.linspace(1,0,900)*.9; put(sfx,x,t,g)
def boom(t,g=1.,d=1.4): tt=T(d); x=np.sin(2*np.pi*(34*tt+70*(1-np.exp(-tt*16))/16*1.6))*np.exp(-tt*3.2)+lp(rng.standard_normal(len(tt)),30)*4*np.exp(-tt*4.2); put(sfx,np.tanh(x*1.6),t,g)
def rise(t0,t1,g=.4): d=t1-t0; tt=T(d); u=tt/d; put(sfx,(np.sin(2*np.pi*np.cumsum(90+900*u**2.5)/SR)*.5+lp(rng.standard_normal(len(tt)),6)*1.2)*u**2,t0,g)
def hum(t0,d,f,g): tt=T(d); put(sfx,np.tanh(2*np.sin(2*np.pi*f*tt)+np.sin(2*np.pi*f*1.51*tt+3*np.sin(2*np.pi*7*tt)))*np.minimum(1,tt*8)*np.minimum(1,(d-tt)*5),t0,g)
boom(.38,.9); clang(.38,.35); 
for n,_ in TL[1:]: whoosh(ST[n],.25)
rise(ST['mface']+.3,drop,.35); boom(drop,.7,.9)
for i in range(6): put(sfx,kick(),drop+i*.21+.1,.35)
h=ST['leap']+1.7*.62; whoosh(h-.25,.7); clang(h,.8); boom(h,.8)
for i,q in enumerate(DUEL): whoosh(ST['duel']+q-.06,.45,.22); clang(ST['duel']+q,.65); boom(ST['duel']+q,.3,.5)
h=ST['fling']+1.6*.26; clang(h,.6); boom(h,1.1); whoosh(h+.35,.6,.7); boom(h+.75,.5,.6)
boom(ST['arise']+.5,.8,2); hum(ST['arise'],2.4,55,.12); rise(ST['arise']+1.0,ST['horde'],.3)
h=ST['horde']+1.3; whoosh(h-.1,.9,.4); clang(h,.8); boom(h,1.1); [clang(h+.07*i,.35) for i in(1,2,3)]
boom(ST['mdemon'],.7,1.6); hum(ST['mdemon'],1.5,41,.2); rise(ST['cast'],ST['counter'],.7); hum(ST['cast'],1.3,82,.18)
hum(ST['counter'],.85,110,.35); h=ST['counter']+.84; clang(h,1.); boom(h,1.3,2); hum(h,1.1,140,.3); boom(ST['mcounter'],.8); boom(ST['jhit'],1.4,2.4); rise(ST['jhit']+.8,ST['jend'],.4); boom(ST['jend'],.8,2.5); boom(ST['end']+.3,.8)
# voices
def seg(f,a,z):
    raw=subprocess.run(['ffmpeg','-v','error','-i',f,'-ss',str(a),'-to',str(z),'-af','silenceremove=start_periods=1:start_threshold=-42dB','-ac','1','-ar',str(SR),'-f','s16le','-'],capture_output=True).stdout; x=np.frombuffer(raw,np.int16)/32768.; r=np.sqrt(np.mean(x[np.abs(x)>.02]**2)); return x*.17/r
O=(255,205,120); P=(214,175,255); subs=[]
def say(x,t,s,c,g=1.):
    put(vo,x,t,g); d=len(x)/SR; print(s,round(t,2),'len',round(d,2)); 
    if s: subs.append([t,t+d+.15,s,c])
D='aud/duo.wav'
say(seg('aud/nar.wav',0,2.9),.12,'',O); say(seg(D,1.6,4.6),ST['mface']-.45,'ДОСТОЙНЫЙ ВРАГ!',O); say(seg(D,0,1.45),ST['jarise']+.15,'ВОССТАНЬТЕ',P,1.1); say(seg(D,4.6,6.2),ST['cast']+.05,'ИСЧЕЗНИ!',P,1.15); say(seg(D,6.2,8.05),ST['counter']+.35,'ПОЛНЫЙ КОНТРУДАР!',O,1.2)
say(seg(D,8.05,9.3),ST['jend']+.35,'НЕПЛОХО...',P); say(seg(D,9.3,12),ST['mend']+.2,'ДАВАЙ ЕЩЁ РАЗ!',O); say(seg('aud/nar.wav',2.9,9),ST['end']+.05,'',O)
json.dump(subs,open('subs.json','w'),ensure_ascii=False)
e=np.abs(vo); e=np.convolve(e,np.ones(4000)/4000,'same'); duck=1-.55*np.clip(e/.05,0,1)
mix=(mus*.42*duck+sfx*.42*(1-.35*np.clip(e/.05,0,1))+vo*1.5)[:N]; f=int(.5*SR); mix[-f:]*=np.linspace(1,0,f); mix=np.tanh(mix*1.05)*.93
w=wave.open('mix.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close(); print('TOT',TOT)

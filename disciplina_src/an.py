import numpy as np,wave
w=wave.open('m.wav'); r=44100; x=np.frombuffer(w.readframes(9**9),np.int16).reshape(-1,2)/32768; m=x.mean(1); print(len(m)/r)
h=441;n=2048; F=np.lib.stride_tricks.sliding_window_view(np.pad(m,(n//2,n//2)),n)[::h]*np.hanning(n)
M=np.log1p(200*abs(np.fft.rfft(F,axis=1))/n*4); f=np.fft.rfftfreq(n,1/r); d=np.maximum(0,np.diff(M,axis=0,prepend=M[:1]))
lo=d[:,f<130].sum(1); hi=d[:,f>3000].sum(1); al=d.sum(1)
def pk(v,th,dist):
    v=v/v.max(); o=[]
    for i in np.argsort(-v):
        if v[i]<th: break
        if all(abs(i-j)>dist for j in o): o.append(i)
    return [(round(i/100,2),round(v[i],2)) for i in sorted(o)]
print('LO',pk(lo,.3,14)); print('ALL',pk(al,.35,14))
a=al[900:3300]-al[900:3300].mean(); res=[]
for b in np.arange(60,200,.1):
    t=np.arange(len(a))/100; res.append((abs((a*np.exp(-2j*np.pi*t*b/60)).sum()),round(b,1),round((-np.angle((a*np.exp(-2j*np.pi*t*b/60)).sum())/(2*np.pi)*60/b)%(60/b)+0,3)))
print(sorted(res)[::-1][:14])
print('dB',[int(20*np.log10(np.sqrt((m[int(i*r/2):int((i+1)*r/2)]**2).mean())+1e-6)) for i in range(int(len(m)/r*2))])

import json,subprocess,re,sys
E=json.load(open('emo.json'))
clean=lambda s: re.sub(r'\[[^\]]*\]\s*','',s)
def split(name,order=None,wav=None):
    order=order or json.load(open(f'{name}_order.json')); wav=wav or f'{name}.wav'
    dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',wav]))
    log=subprocess.run(['ffmpeg','-i',wav,'-af','silencedetect=n=-38dB:d=0.15','-f','null','-'],capture_output=True,text=True).stderr
    sil=[(float(a),float(b)) for a,b in zip(re.findall(r'silence_start: ([\d.]+)',log),re.findall(r'silence_end: ([\d.]+)',log))]
    sil=[s for s in sil if s[1]<dur-0.05]
    lens=[len(clean(E[str(o)]))+12 for o in order]; tot=sum(lens)
    exp=[l/tot*dur for l in lens]
    N=len(order); M=len(sil); INF=1e18
    if N==1:
        subprocess.run(['ffmpeg','-v','error','-y','-i',wav,'-af','silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse','-ar','48000','-ac','1',f'lines/{order[0]:02d}.wav'],check=True); return
    # dp[i][j]: first i lines ended, last cut at silence j (j=-1 start)
    import math
    pts=[0.0]+[(a+b)/2 for a,b in sil]; gl=[1.0]+[b-a for a,b in sil]
    dp=[[INF]*(M+1) for _ in range(N)]; bk=[[-1]*(M+1) for _ in range(N)]
    for j in range(1,M+1):
        d=pts[j]; dp[0][j]=((d-exp[0])/exp[0])**2 - 0.8*min(gl[j],1.2)
    for i in range(1,N-1):
        for j in range(1,M+1):
            best=INF;bj=-1
            for p in range(1,j):
                if dp[i-1][p]>=INF: continue
                d=pts[j]-pts[p]; c=dp[i-1][p]+((d-exp[i])/exp[i])**2 - 0.8*min(gl[j],1.2)
                if c<best: best=c;bj=p
            dp[i][j]=best; bk[i][j]=bj
    best=INF;bj=-1
    for p in range(1,M+1):
        if dp[N-2][p]>=INF: continue
        d=dur-pts[p]; c=dp[N-2][p]+((d-exp[N-1])/exp[N-1])**2
        if c<best: best=c;bj=p
    cuts=[]; j=bj
    for i in range(N-2,-1,-1): cuts.append(pts[j]); j=bk[i][j]
    cuts=[0.0]+cuts[::-1]+[dur]
    for i,o in enumerate(order):
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(cuts[i]),'-to',str(cuts[i+1]),'-i',wav,'-af','silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse','-ar','48000','-ac','1',f'lines/{o:02d}.wav'],check=True)
        print(o,round(cuts[i],2),round(cuts[i+1]-cuts[i],2),'exp',round(exp[i],2))
import sys
if __name__=='__main__':
    subprocess.run(['ffmpeg','-v','error','-y','-i','reqA.wav','-t','47.12','reqA_head.wav'],check=True)
    split('x',[2,3,4,5,6,7,8,9,10],'reqA_head.wav')
    split('reqB')
    for ci in range(5): split(f'chunk{ci}')
    subprocess.run(['ffmpeg','-v','error','-y','-i','reqC.wav','-af','silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse','-ar','48000','-ac','1','lines/32.wav'],check=True)

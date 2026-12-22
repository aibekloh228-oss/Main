import cv2,numpy as np,json,glob,os,sys,subprocess,math,random
from PIL import Image,ImageDraw,ImageFont
cv2.setNumThreads(1); W,H,FPS=1080,1920,30
FONT=os.environ['FT']; ft=lambda s:ImageFont.truetype(FONT,s)
def rd(p): return cv2.cvtColor(cv2.imread(p),cv2.COLOR_BGR2RGB)
def h(n): x=math.sin(n*127.1+311.7)*43758.5453; return x-math.floor(x)
def cl(x,a=0.,b=1.): return max(a,min(b,x))
def out(u): return 1-(1-cl(u))**3
G=np.zeros((512,512),np.float32); yy,xx=np.mgrid[0:512,0:512]; rr=np.sqrt((xx-255.5)**2+(yy-255.5)**2)/256; G=np.clip(1-rr,0,1).astype(np.float32)**2.2
def glow(f,x,y,r,c,k=1.):
    r=int(max(2,r)); s=cv2.resize(G,(2*r,2*r)); x0,y0=int(x-r),int(y-r); a0,b0=max(0,x0),max(0,y0); a1,b1=min(W,x0+2*r),min(H,y0+2*r)
    if a1<=a0 or b1<=b0: return
    f[b0:b1,a0:a1]+=s[b0-y0:b1-y0,a0-x0:a1-x0,None]*np.array(c,np.float32)*k*255
def lines(f,seed,cx,cy,n,k,col=(1,1,1),r0=520,wd=9):
    m=np.zeros((H//2,W//2),np.uint8)
    for i in range(n):
        a=h(seed+i)*2*math.pi; r=r0*(.8+.7*h(seed+i*3)); w=(1+wd*h(seed+i*7))*.012; R=2400
        p=np.array([[cx+math.cos(a)*r,cy+math.sin(a)*r],[cx+math.cos(a-w)*R,cy+math.sin(a-w)*R],[cx+math.cos(a+w)*R,cy+math.sin(a+w)*R]])/2; cv2.fillPoly(m,[p.astype(np.int32)],255,cv2.LINE_AA)
    m=cv2.resize(m,(W,H)).astype(np.float32)[...,None]/255*k; f*=1-m; f+=m*np.array(col,np.float32)*255
def hlines(f,t,k,n=26):
    m=np.zeros((H//2,W//2),np.uint8)
    for i in range(n):
        y=h(i)*H/2; L=(200+500*h(i+5))/2; x=((h(i+9)*1.6-t*(2.4+2*h(i+2)))%1.6-.3)*W/2*1.2; cv2.line(m,(int(x),int(y)),(int(x+L),int(y)),255,1+int(3*h(i+3)),cv2.LINE_AA)
    m=cv2.resize(m,(W,H)).astype(np.float32)[...,None]/255*k; f*=1-m; f+=m*255
def sparks(f,x,y,t,seed,n=26,col=(1,.75,.35),sp=1500):
    if t<0 or t>.55: return
    m=np.zeros((H//2,W//2),np.uint8); k=1-t/.55
    for i in range(n):
        a=h(seed+i)*6.283; v=sp*(.35+.65*h(seed+i*3)); d=v*t*(1-.5*t); g=900*t*t; p=(x+math.cos(a)*d,y+math.sin(a)*d+g); q=(x+math.cos(a)*d*.82,y+math.sin(a)*d*.82+g*.9); cv2.line(m,(int(p[0]/2),int(p[1]/2)),(int(q[0]/2),int(q[1]/2)),255,1+int(3*h(seed+i*5)*k),cv2.LINE_AA)
    b=cv2.resize(m,(W,H)); g2=cv2.GaussianBlur(cv2.resize(m,(W//4,H//4)),(0,0),4); g2=cv2.resize(g2,(W,H)); f+=(b.astype(np.float32)*.9+g2.astype(np.float32)*1.6)[...,None]*np.array(col,np.float32)*k
def embers(f,t,col,n=34,k=1.):
    for i in range(n):
        sp=.10+.16*h(i+3); y=((h(i)-t*sp)%1.1)*H; x=(h(i+20)+.05*math.sin(t*2+i))*W; glow(f,x,y,5+16*h(i+7),col,k*(.5+.5*math.sin(t*6+i*2)))
def still(p,u,z0,z1,dx=0,dy=0,par=.03):
    im=rd(p); d=cv2.imread(p.replace('.png','_d.png'),0); ih,iw=im.shape[:2]; sc=max(W/iw,H/ih); z=(z0+(z1-z0)*u)
    X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32)); dd=cv2.GaussianBlur(cv2.resize(d,(W,H)),(0,0),6).astype(np.float32)/255-.5
    mx=(X-W/2)/(sc*z)+iw/2; my=(Y-H/2)/(sc*z)+ih/2; q=(u-.5); mx-=dd*q*par*iw*(1 if dx>=0 else -1); my-=dd*q*par*.5*iw; mx+=dx*q*iw; my+=dy*q*ih
    return cv2.remap(im,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).astype(np.float32)
_c={}
def shot(k,t):
    j=json.load(open(f'comp/{k}.json')); i=min(j['n']-1,int(t*10+1e-6)); key=(k,i)
    if key not in _c:
        n=f'{k}_{i:03d}.png'; bg=rd('bg/'+n); al=cv2.imread('rgb/'+n,cv2.IMREAD_UNCHANGED)[...,3]; x0,y0,x1,y1=j['box']; p='paint/'+n
        big=cv2.resize(bg,(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32); s=W/576
        X0,Y0,X1,Y1=[int(round(v*s)) for v in(x0,y0,x1,y1)]; pt=cv2.resize(rd(p if os.path.exists(p) else 'comp/'+n),(X1-X0,Y1-Y0),interpolation=cv2.INTER_CUBIC).astype(np.float32)
        pt=pt+(pt-cv2.GaussianBlur(pt,(0,0),2.2))*.7
        m=cv2.dilate((al>25).astype(np.uint8)*255,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17))); m=cv2.GaussianBlur(m,(0,0),3.2); m=cv2.resize(m,(W,H)).astype(np.float32)/255
        M=m[Y0:Y1,X0:X1,None]; big[Y0:Y1,X0:X1]=big[Y0:Y1,X0:X1]*(1-M)+pt*M
        wa=cv2.imread('wp/'+n,cv2.IMREAD_UNCHANGED)[...,3]; wa=cv2.GaussianBlur(cv2.dilate(wa,np.ones((2,2),np.uint8)),(0,0),.8)
        if wa.max()>40:
            wc=cv2.cvtColor(cv2.imread('rgb/'+n),cv2.COLOR_BGR2RGB); wc=cv2.GaussianBlur(wc,(0,0),2); a=cv2.resize(wa,(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)[...,None]/255; q=np.clip(cv2.resize(wc,(W,H)).astype(np.float32)*1.55+30,0,255)
            e=cv2.GaussianBlur(cv2.resize(wa,(W//2,H//2)),(0,0),7); e=cv2.resize(e,(W,H)).astype(np.float32)[...,None]/255; o=np.clip(cv2.dilate(a,np.ones((5,5)))[...,None]-a,0,1) if False else 0
            big=big+e*np.array((90,70,150),np.float32); big=big*(1-a)+q*a
        _c.clear(); _c[key]=np.clip(big,0,255)
    return _c[key].copy()
def text(f,s,x,y,sz,col=(255,255,255),k=1.,sw=None):
    if k<=0: return
    F=ft(sz); im=Image.new('RGBA',(W,int(sz*2)),(0,0,0,0)); d=ImageDraw.Draw(im); d.text((x,sz),s,font=F,fill=(*col,255),anchor='mm',stroke_width=sw or max(4,sz//10),stroke_fill=(10,6,20,255))
    a=np.array(im).astype(np.float32); y0=int(y-sz); e=a[...,3:]/255*k; f[y0:y0+a.shape[0]]=f[y0:y0+a.shape[0]]*(1-e)+a[...,:3]*e
def hud(f,a,b,al=1.):
    def bar(x0,x1,v,c,rev):
        y0,y1=150,190; f[y0-6:y1+6,x0-6:x1+6]=f[y0-6:y1+6,x0-6:x1+6]*(1-.85*al)+np.array((12,8,24),np.float32)*.85*al; L=int((x1-x0)*v)
        if L>0:
            s=slice(x1-L,x1) if rev else slice(x0,x0+L); g=np.linspace(1.15,.7,y1-y0)[:,None,None]; f[y0:y1,s]=f[y0:y1,s]*(1-al)+np.array(c,np.float32)*g*al
    bar(60,500,a,(255,170,50),True); bar(580,1020,b,(160,80,255),False); text(f,'МЕЛИОДАС',280,232,38,(255,214,140),al); text(f,'ДЖИН-ВУ',800,232,38,(214,180,255),al); text(f,'VS',540,170,44,(255,255,255),al)
def flash(f,k,c=(1,1,1)):
    if k>0: f*=1-k; f+=np.array(c,np.float32)*255*k
def impact(f,inv):
    g=f@np.array([.3,.59,.11],np.float32); g=cv2.GaussianBlur(g,(0,0),2); b=(g>np.percentile(g,58)).astype(np.float32); b=1-b if inv else b; f[:]=b[...,None]*255
def cam(f,sx,sy,z,rot=0):
    Mx=cv2.getRotationMatrix2D((W/2,H/2),rot,z); Mx[:,2]+=(sx,sy); return cv2.warpAffine(f,Mx,(W,H),borderMode=cv2.BORDER_REFLECT)
def split(t,a,b,par):
    L=still(a,cl(t/3),1.02,1.14,par=.05); Rr=still(b,cl(t/3),1.02,1.14,dx=-.001,par=.05); s=1-out(t/.35); sh=lambda I,v:cv2.warpAffine(I,np.float32([[1,0,v],[0,1,0]]),(W,H),borderMode=cv2.BORDER_REFLECT); L=sh(L,-(260+170*s)); Rr=sh(Rr,260+170*s)
    X,Y=np.meshgrid(np.arange(W),np.arange(H)); e=(X-(540+(Y-960)*-.18)); m=np.clip(e/3+.5,0,1)[...,None].astype(np.float32); f=L*(1-m)+Rr*m; w=np.clip(1-np.abs(e)/9,0,1)[...,None].astype(np.float32); return f*(1-w)+255*w
DUEL=[(n+.5)/2.1 for n in range(5)]
def beam(f,x0,y0,x1,y1,w,t,k=1.):
    m=np.zeros((H//4,W//4),np.float32); cv2.line(m,(int(x0/4),int(y0/4)),(int(x1/4),int(y1/4)),1.,max(1,int(w/4)),cv2.LINE_AA); a=cv2.GaussianBlur(m,(0,0),w/14); b=cv2.GaussianBlur(m,(0,0),w/3.2+2); a=cv2.resize(a,(W,H))[...,None]; b=cv2.resize(b,(W,H))[...,None]; f+=b*np.array((150,50,255),np.float32)*1.5*k; f*=1-a*.9*k; f+=a*np.array((245,225,255),np.float32)*k
# timeline: (name, seconds)
TL=[('hook',2.9),('face',1.8),('mface',1.5),('run',1.3),('leap',1.7),('duel',2.4),('fling',1.6),('jarise',1.3),('arise',2.4),('horde',2.6),('mdemon',1.5),('cast',1.3),('counter',2.0),('mcounter',.9),('jhit',1.5),('jend',1.7),('mend',1.8),('end',3.5)]
ST={}; _t=0
for n,d in TL: ST[n]=_t; _t+=d
TOT=_t
SUB=[]
if os.path.exists('subs.json'): SUB=json.load(open('subs.json'))
def frame(T):
    for n,d in TL:
        if T<ST[n]+d-1e-6: break
    t=T-ST[n]; u=cl(t/d); sx=sy=rot=0.; z=1.; hp=(1,1); hs=1.; PU=(.55,.2,1); OR=(1,.6,.2)
    if n=='hook':
        f=split(t,'art/02_mface.png','art/03_jface.png',1); embers(f,T,OR,20); k=cl((t-.35)/.12)
        if t>.35: text(f,'VS',540,960,int(330-90*out((t-.35)/.2)),(255,255,255),k)
        if t>.7: text(f,'МЕЛИОДАС',330,1560,84,(255,190,80),cl((t-.7)*6)); text(f,'СОН ДЖИН-ВУ',700,1690,84,(205,150,255),cl((t-1.05)*6))
        flash(f,.75*(1-cl(abs(t-.38)/.12))); sh=max(0,1-(t-.35)*4)*(t>.35)*22; sx=sh*math.sin(T*90); sy=sh*math.cos(T*77); hs=0
    elif n in('face','run','leap','duel','fling','arise','horde','cast','counter'):
        f=shot(n,t)
        if n=='face': embers(f,T,PU,30); z=1+.05*u
        if n=='run': hlines(f,T,.55); sy=9*math.sin(T*26); z=1.04
        if n=='leap':
            q=t-d*.62; lines(f,int(T*12),540,900,34,.30*cl(u*3)*(q<0)); sparks(f,560,800,q,3); glow(f,560,800,620*(1-cl(q/.3)),OR,.9*(0<=q<.3)); sh=24*cl(1-q/.35)*(q>=0); sx=sh*math.sin(T*95); sy=sh*math.cos(T*83); z=1.03
            if 0<=q<.07: impact(f,0)
        if n=='duel':
            hp=(1-.10*u,1-.14*u); z=1.04
            for i,q0 in enumerate(DUEL):
                q=t-q0; X,Y=545+90*math.sin(i*2.1),860+120*math.cos(i*1.7); sparks(f,X,Y,q,i*50,30)
                if 0<=q<.2: glow(f,X,Y,520*(1-q/.2),OR if i%2 else PU,1.1); s2=20*(1-q/.2); sx+=s2*math.sin(T*97); sy+=s2*math.cos(T*81)
                if i==3 and 0<=q<.07: impact(f,1)
            lines(f,int(T*12),540,920,20,.16)
        if n=='fling':
            q=t-d*.26; hp=(.90-.30*out(q/.4)*(q>0),.86); sparks(f,560,860,q,9,40,(.8,.5,1)); glow(f,560,860,900*(1-cl(q/.25)),PU,1.2*(0<=q<.25)); hlines(f,-T,.5*(q>0)*(1-u)); sh=30*cl(1-q/.4)*(q>=0); sx=sh*math.sin(T*95); sy=sh*math.cos(T*83); z=1.04
            if 0<=q<.07: impact(f,0)
        if n=='arise':
            hp=(.6,.86); embers(f,T,PU,60,1.3); k=out(u*2); glow(f,540,1500,900,PU,.35*k); sh=8*(u>.2)*(1-u); sx=sh*math.sin(T*60); z=1+.05*u
        if n=='horde':
            hp=(.6-.08*cl(u*2),.86); q=t-d*.5; lines(f,int(T*12),540,960,24,.22*(q<0)); glow(f,540,960,1500*out(cl(q/.35)),OR,.8*cl(1-q/.4)*(q>=0)); sparks(f,540,900,q,70,60,(.8,.5,1),2200); sh=30*cl(1-q/.45)*(q>=0); sx=sh*math.sin(T*95); sy=sh*math.cos(T*83); z=(1.75-.55*(lambda v:v*v*(3-2*v))(cl((t-.5)/.7))) if q<0 else 1.2+.35*out(q/1.1)
            if 0<=q<.07: impact(f,1)
        if n=='cast':
            hp=(.52,.86); k=cl(u*1.5); glow(f,540,900,300+760*k**3,PU,.9+.7*k); lines(f,int(T*15),540,900,40,.35*k,(.8,.6,1),420-200*k); embers(f,T*2,PU,40); sx=14*k*math.sin(T*90); sy=14*k*math.cos(T*70); flash(f,cl((u-.86)/.14))
        if n=='counter':
            hp=(.52,.86); h0=d*.42; q=t-h0; flash(f,cl(1-t/.12))
            if q<0: X=lambda v:1250-(1250-640)*out(v); k=cl(t/(h0*.75)); beam(f,1350,820,X(k),860,170*(1+.1*math.sin(T*60)),T); glow(f,X(k),860,380,PU,1.2)
            else: k=cl(q/.35); w=170+520*k; beam(f,560,860,1500,800-60*k,w,T,cl(1.6-q*1.1)); glow(f,560,860,900*(1-.4*k),OR,1.2*(1-.5*k)); sparks(f,620,860,q,31,60)
            s2=(10 if q<0 else 34*cl(1-q/.8)); sx=s2*math.sin(T*95); sy=s2*math.cos(T*83); z=1.05; flash(f,.9*cl(1-abs(q)/.07)) 
    else:
        A=dict(mface=('02_mface',1.02,1.14,OR),jarise=('05_jarise',1.16,1.02,PU),mdemon=('04_mdemon',1.02,1.24,(.5,.1,.3)),mcounter=('06_mcounter',1.18,1.02,OR),jhit=('07_jhit',1.02,1.18,PU),jend=('08_jend',1.12,1.02,(1,.5,.3)),mend=('09_mend',1.02,1.12,(1,.6,.3)))
        if n=='end':
            f=split(t+.1,'art/09_mend.png','art/08_jend.png',1); f*=.72; text(f,'КТО ПОБЕДИЛ?',540,900,112,(255,255,255),cl(t*6)); text(f,'ПИШИ В КОММЕНТЫ',540,1040,74,(255,210,90),cl((t-.9)*6)); hs=0
        else:
            a,z0,z1,c=A[n]; f=still(f'art/{a}.png',out(u) if n in('mdemon','jhit') else u,z0,z1,par=.06); embers(f,T*1.3,c,40)
            hp=dict(mface=(1,1),jarise=(.6,.86),mdemon=(.52,.86),mcounter=(.52,.86),jhit=(.52,.86-.62*out((t-.1)/.6)),jend=(.28,.24),mend=(.28,.24))[n]
            if n in('mcounter','jhit'): lines(f,int(T*15),540,960,46,.34,(1,1,1),480); sh=26*(1-u*.6); sx=sh*math.sin(T*95); sy=sh*math.cos(T*83); z=1.05; flash(f,.75*cl(1-t/.1))
            if n=='jhit':
                if .1<=t<.17: impact(f,1)
                flash(f,cl((t-d+.3)/.3))
            if n=='jend': flash(f,cl(1-t/.6))
            if n=='mdemon': sh=5+9*u; sx=sh*math.sin(T*70); glow(f,540,960,1300,(.45,.05,.2),.25*u)
    f=cam(f,sx,sy,z+.03*(abs(sx)+abs(sy)>1)); f*=VG; 
    if hs: hud(f,*hp)
    for a,b,s,c in SUB:
        b=min(b,ST['end'])
        if a<=T<b: k=cl((T-a)/.08); text(f,s,540,1500,int(70*(.8+.2*k)),tuple(c),k)
    if T<.12: pass
    return np.clip(f,0,255).astype(np.uint8)
yy,xx=np.mgrid[0:H,0:W]; VG=(1-.42*np.clip(((xx/W-.5)**2*1.6+(yy/H-.5)**2*1.5)*2.0-.18,0,1)).astype(np.float32)[...,None]
if __name__=='__main__':
    if sys.argv[1]=='still':
        ts=[float(x) for x in sys.argv[2].split(',')]; ims=[cv2.resize(frame(t),(270,480),interpolation=cv2.INTER_AREA) for t in ts]; c=8; r=(len(ims)+c-1)//c; s=np.zeros((480*r,270*c,3),np.uint8)
        for i,q in enumerate(ims): s[(i//c)*480:(i//c)*480+480,(i%c)*270:(i%c)*270+270]=q
        cv2.imwrite(sys.argv[3],s[...,::-1])
    else:
        a,b,o=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-preset','veryfast','-crf','15','-pix_fmt','yuv420p',o],stdin=subprocess.PIPE)
        for i in range(a,min(b,int(round(TOT*FPS)))): ff.stdin.write(frame(i/FPS).tobytes())
        ff.stdin.close(); ff.wait()

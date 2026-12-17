import json, numpy as np, sys
# Output per frame (30fps): quaternions [x,y,z,w] for: hips(world), torso(local to hips), neck, armL,elbowL,armR,elbowR,legL,kneeL,legR,kneeR ; hipY
def nz(v): n=np.linalg.norm(v); return v/n if n>1e-6 else v
def mat_to_quat(m):
    t=np.trace(m)
    if t>0: s=np.sqrt(t+1)*2; return np.array([(m[2,1]-m[1,2])/s,(m[0,2]-m[2,0])/s,(m[1,0]-m[0,1])/s,0.25*s])
    i=np.argmax(np.diag(m))
    if i==0: s=np.sqrt(1+m[0,0]-m[1,1]-m[2,2])*2; return np.array([0.25*s,(m[0,1]+m[1,0])/s,(m[0,2]+m[2,0])/s,(m[2,1]-m[1,2])/s])
    if i==1: s=np.sqrt(1+m[1,1]-m[0,0]-m[2,2])*2; return np.array([(m[0,1]+m[1,0])/s,0.25*s,(m[1,2]+m[2,1])/s,(m[0,2]-m[2,0])/s])
    s=np.sqrt(1+m[2,2]-m[0,0]-m[1,1])*2; return np.array([(m[0,2]+m[2,0])/s,(m[1,2]+m[2,1])/s,0.25*s,(m[1,0]-m[0,1])/s])
def frame_from(right, up):
    up=nz(up); fwd=nz(np.cross(right,up)); right=nz(np.cross(up,fwd)); return np.stack([right,up,fwd],1)
def swing(d):  # rotation taking (0,-1,0) to d
    a=np.array([0,-1.0,0]); d=nz(d); v=np.cross(a,d); c=float(np.dot(a,d))
    if c<-0.9999: return np.array([[1,0,0],[0,-1,0],[0,0,-1.0]])
    vx=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+vx+vx@vx*(1/(1+c))
def run(src,out,legs_ok_min=0.5):
    d=json.load(open(src)); F=d['frames']; TT=np.array([f['t'] for f in F]) if d['fps']=='ts' else np.arange(len(F))/d['fps']
    P=[]; V=[]
    last=None
    for f in F:
        if f.get('w'):
            w=np.array(f['w']); p=np.stack([w[:,0],-w[:,1],-w[:,2]*0.4],1); last=(p,np.array(f['v']))
        P.append(last[0] if last else None); V.append(last[1] if last else None)
    first=next(i for i,p in enumerate(P) if p is not None)
    for i in range(first): P[i]=P[first]; V[i]=V[first]
    A=np.stack(P); Vis=np.stack(V)
    # smoothing (centered moving average, window 5)
    k=np.array([1,2,3,2,1.0]); k/=k.sum(); As=A.copy()
    for j in range(A.shape[1]):
        for c in range(3): As[:,j,c]=np.convolve(np.pad(A[:,j,c],2,mode='edge'),k,'valid')
    n=len(As); T=TT[-1]; out_fr=[]
    for fi in range(int(T*30)):
        t=fi/30; i1=int(np.searchsorted(TT,t)); i1=min(max(i1,1),n-1); i0=i1-1; a=float(np.clip((t-TT[i0])/max(1e-6,TT[i1]-TT[i0]),0,1))
        p=As[i0]*(1-a)+As[i1]*a; vis=Vis[i0]
        # sides: person-right landmarks (12,14,16,24,26,28) are at -X when facing camera -> rig "L" (at -x)
        hipR,hipL=p[24],p[23]; shR,shL=p[12],p[11]
        hipC=(hipR+hipL)/2; shC=(shR+shL)/2
        up_t=nz(shC-hipC)
        Rp=frame_from(hipL-hipR, np.array([0,1.0,0])*0.6+up_t*0.4)
        Rt=frame_from(shL-shR, up_t)
        Rtl=Rp.T@Rt
        def limb(R_parent, a_, b_, c_):
            Ru=R_parent@swing(R_parent.T@(b_-a_)); Rl_loc=swing(Ru.T@(c_-b_)); return Ru, R_parent.T@Ru, Rl_loc
        Rua,armL,elL=limb(Rt,shR,p[14],p[16]); _,armR,elR=limb(Rt,shL,p[13],p[15])
        legs_vis=min(vis[25],vis[26],vis[27],vis[28])>legs_ok_min
        if legs_vis:
            Rth,legL,knL=limb(Rp,hipR,p[26],p[28]); Rth2,legR,knR=limb(Rp,hipL,p[25],p[27])
            # ground contact: rig thigh=1.0, shin=1.0
            def footY(Rthigh_world,Rknee_loc): d1=(Rthigh_world@np.array([0,-1.0,0]))[1]; d2=((Rthigh_world@Rknee_loc)@np.array([0,-1.0,0]))[1]; return d1+d2
            hy=-min(footY(Rp@legL,knL),footY(Rp@legR,knR))
        else:
            legL=knL=legR=knR=np.eye(3); hy=2.0
        nose=p[0]; earC=(p[7]+p[8])/2; hf=nz(nose-earC); hf_l=Rt.T@hf
        yaw=np.arctan2(hf_l[0],hf_l[2]); pitch=-np.arcsin(np.clip(hf_l[1],-1,1))*0.8
        cy,sy,cp,sp=np.cos(yaw),np.sin(yaw),np.cos(pitch),np.sin(pitch)
        Rn=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cp,-sp],[0,sp,cp]])
        q=lambda m: [round(float(v),4) for v in mat_to_quat(m)]
        out_fr.append([q(Rp),q(Rtl),q(Rn),q(armL),q(elL),q(armR),q(elR),q(legL),q(knL),q(legR),q(knR),round(float(hy),3)])
    json.dump({'fps':30,'frames':out_fr},open(out,'w'))
    print(out,len(out_fr))
for s in sys.argv[1:]: run(f't{s}.json',f's{s}_rig.json')

import sys,json,glob,os,numpy as np
from PIL import Image
M="meliodas (nanatsu no taizai), blonde messy hair, green eyes, white shirt, black vest, orange necktie, white pants, black boots"
J="sung jinwoo (solo leveling), black messy hair, glowing purple eyes, long black coat, black pants, black boots"
T=" night, ruined castle, purple sky"
P=dict(face="2boys, from behind, "+M+", tall "+J+", standoff,"+T, run="1boy, solo, "+M+", running, holding sword, side view, action,"+T,
leap="2boys, fighting, "+M+", jumping attack, holding sword, tall "+J+", holding daggers, blocking,"+T, duel="2boys, fighting, "+M+", holding sword, tall "+J+", holding daggers,"+T,
fling="2boys, fighting, "+M+", falling back, tall "+J+", holding daggers,"+T, arise="1boy, "+J+", arm raised, holding dagger, purple shadow soldiers with glowing eyes behind him,"+T,
horde="1boy, "+M+", holding sword, sword swing, surrounded by purple shadow soldiers with glowing eyes,"+T, cast="1boy, solo, "+J+", outstretched arms, holding daggers,"+T, counter="1boy, solo, "+M+", swinging sword, serious, action,"+T)
def prep(k,st=.5,limit=None):
    fs=sorted(glob.glob(f'rgb/{k}_*.png')); A=[np.array(Image.open(f).convert('RGBA')) for f in fs]; H,W=A[0].shape[:2]
    a=np.max([x[...,3] for x in A],0)>20; ys=np.where(a.any(1))[0]; xs=np.where(a.any(0))[0]; pad=44
    x0,x1,y0,y1=max(0,xs[0]-pad),min(W,xs[-1]+pad),max(0,ys[0]-pad),min(H,ys[-1]+pad)
    sc=min(1.7,(0.62e6/((x1-x0)*(y1-y0)))**.5); w=max(448,round((x1-x0)*sc/64)*64); h=round((y1-y0)*sc/64)*64; os.makedirs('comp',exist_ok=True)
    fr=[]
    for f,x in zip(fs,A):
        n=os.path.basename(f); bg=np.array(Image.open('bg/'+n).convert('RGB')).astype(float); al=x[...,3:]/255.; c=(x[...,:3]*al+bg*(1-al)).astype('uint8')
        Image.fromarray(c[y0:y1,x0:x1]).resize((w,h),Image.LANCZOS).save('comp/'+n); fr.append(['comp/'+n,'paint/'+n])
    mid=len(fr)//2; order=[fr[mid]]+fr[:mid]+fr[mid+1:]          # middle frame is the identity reference
    if limit: order=order[:limit]
    json.dump(dict(box=[int(v) for v in(x0,y0,x1,y1)],size=[w,h],n=len(fr)),open(f'comp/{k}.json','w')); json.dump(dict(type='shot',p=P[k],st=st,frames=order,seed=7),open(f'jobs/5_{k}.json','w')); print(k,(x0,y0,x1,y1),(w,h),len(fr))
if __name__=='__main__':
    for k in sys.argv[1].split(','): prep(k,float(sys.argv[2]) if len(sys.argv)>2 else .5,int(sys.argv[3]) if len(sys.argv)>3 else None)

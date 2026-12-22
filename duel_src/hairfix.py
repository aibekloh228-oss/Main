import cv2,numpy as np,glob,json,os
for p in sorted(glob.glob('comp/face_*.png')):
    im=cv2.imread(p); h,w=im.shape[:2]; hv=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(int)
    m=((hv[...,0]>9)&(hv[...,0]<27)&(hv[...,1]>125)&(hv[...,2]>70)); m[int(h*.27):]=0; m[:,int(w*.6):]=0; m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5)))
    ys,xs=np.where(m); x0,x1,y0,y1=np.percentile(xs,1),np.percentile(xs,99),ys.min(),np.percentile(ys,99); cx=(x0+x1)/2; W=x1-x0; H=y1-y0
    g=im[...,2].astype(float)/200; lay=im.astype(float); col=np.stack([70*g,205*g,245*g],-1); lay=np.where(m[...,None]>0,np.clip(col,0,255),lay)
    n=np.zeros((h,w),np.uint8); a=y0+H*.55; pts=[(cx-W*.36,a)]
    for i,f in enumerate(np.linspace(-.36,.36,9)): pts.append((cx+W*f, y1+H*(.42 if i%2 else .18)*(1-abs(f)*.9)))
    pts.append((cx+W*.36,a)); cv2.fillPoly(n,[np.int32(pts)],255,cv2.LINE_AA); n=n*(1-m); Y=np.linspace(0,1,h)[:,None]
    k=n[...,None]/255.; lay=lay*(1-k)+np.array([45,165,215.])*k
    for f in np.linspace(-.27,.27,6): cv2.line(lay,(int(cx+W*f*.8),int(a+H*.3)),(int(cx+W*f),int(y1+H*.12)),(30,120,170),2,cv2.LINE_AA)
    cv2.imwrite(p,np.clip(lay,0,255).astype(np.uint8))
j=json.load(open('done/5_face.json')); j['st']=.56; j['p']=j['p'].replace('2boys, from behind','2boys, from behind, back of head, blonde hair covering nape'); 
for _,b in j['frames']:
    if os.path.exists(b): os.rename(b,b.replace('paint/','paint/old_'))
json.dump(j,open('jobs/5_face.json','w'))

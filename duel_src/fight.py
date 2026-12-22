import sys,os; sys.path.insert(0,'/tmp/claude-0/s/875084422107/scratchpad/blender'); from chars import *
R=math.radians; D='/tmp/claude-0/s/875084422107/scratchpad/duel/'
FPS=float(os.environ.get('FPS','10'))
bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
m=meliodas(); j=jinwoo(); m.k=.78; j.k=1.0; m.mark.hide_render=True
def soldier(i):
    c=load('animatedmen__Smooth_Male_LongSleeve.glb'); c.name='S'; c.k=1.0; K=mat('shadow',(.012,.008,.03),.6,.25,(.10,.02,.35)); E=mat('sheye',(.5,.1,1),.4,9,(.55,.15,1))
    recolor(c,lambda o,p:'k',dict(k=K))
    for q in(-1,1): attach(c,ell('e',(q*.10,-.23,4.50),(.05,.03,.025),E),'Head')
    attach(c,ell('helm',(0,.06,4.62),(.31,.34,.30),K),'Head'); attach(c,spikes('pl',[((0,.05,4.9),(0,.8,.9),.7,.08,(0,.3,-.5),.6)],mat('plume',(.25,.03,.6),.5,1.5)),'Head')
    for q in(-1,1): attach(c,ell('pad',(q*.62,.05,3.95),(.30,.28,.17),K),'UpperArm.L' if q>0 else 'UpperArm.R')
    x=-2.24;z=3.72; attach(c,newobj('sb',[(x,-.1,z-.05),(x,-.1,z+.05),(x,-1.7,z+.05),(x,-1.95,z),(x,-1.7,z-.05)],[(0,1,2,3,4)],mat('sbl',(.4,.1,.9),.4,2.5),False),'Palm.R'); return c
sol=[soldier(i) for i in range(5)]
allc=[m,j]+sol
for c in allc: c.arm.rotation_mode='XYZ'; c.objs=[c.body]+c.parts+([c.tail] if hasattr(c,'tail') else []); 
def show(*cs):
    for c in allc:
        for o in c.objs: o.hide_render=(c not in cs) or (o is m.mark)
def put(c,x,y,rot,z=0,tilt=(0,0)): c.arm.location=(x,y,z); c.arm.rotation_euler=(R(tilt[0]),R(tilt[1]),R(rot)); c.arm.scale=(c.k,)*3
def pose(c,a,t,b=None,tb=0,w=0):
    c.arm.pose.apply_pose_from_action(c.act[a],evaluation_time=t)
    if b and w>0: c.arm.pose.blend_pose_from_action(c.act[b],blend_factor=w,evaluation_time=tb)
    if c is m: c.arm.pose.bones['Head'].scale=(1.34,)*3
    bpy.context.view_layer.update()
def aim(c,bone,d):
    b=c.arm.pose.bones[bone]; M=b.matrix.copy(); y=(M.to_3x3()@Vector((0,1,0))).normalized(); q=y.rotation_difference(Vector(d).normalized()).to_matrix().to_4x4(); T=Matrix.Translation(M.translation); b.matrix=T@q@T.inverted()@M; bpy.context.view_layer.update()
WP=[o for c in(m,j) for o in c.objs if o.name.split('.')[0] in('blade','sword','guard','grip','pommel')]
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); s.collection.objects.link(cam); s.camera=cam
def look(l,t,lens=35,roll=0): cam.location=l; cam.rotation_euler=((Vector(t)-Vector(l)).to_track_quat('-Z','Y')@Quaternion((0,0,1),R(roll))).to_euler(); cd.lens=lens
def e(u): return u*u*(3-2*u)
def out(u): return 1-(1-u)**3
def cl(x,a=0,b=1): return max(a,min(b,x))
def lp(a,b,u): return a+(b-a)*u
def V3(a,b,u): return tuple(lp(x,y,u) for x,y in zip(a,b))
# ---- shots: (seconds, fn(u,t)) ----
def face(u,t):
    show(m,j); put(m,-1.05,-2.4,165); pose(m,'Idle',t*18); put(j,.9,lp(5.2,3.6,u),-12); pose(j,'Walk',(t*20)%25)
    look(V3((.5,-9.2,1.7),(-.1,-8.4,2.2),e(u)),V3((0,2,2.6),(0,2,2.8),u),31)
def run(u,t):
    show(m); x=lp(-6,9,u); put(m,x,0,90); pose(m,'Run',(t*34)%21); aim(m,'UpperArm.R',(.5,.75,-.35))
    look((x+lp(1.6,-.4,u),-5.6,1.3),(x+.35,0,2.05),36,lp(-4,5,u))
def leap(u,t):
    show(m,j); k=cl(u/.62); put(j,1.25,0,-90); pose(j,'Idle',10,'SwordSlash',9,e(cl(u*2)))
    aim(j,'UpperArm.L',(.35,-.75,.45)); aim(j,'LowerArm.L',(-.6,-.35,.75)); aim(j,'UpperArm.R',(-.35,-.75,.45)); aim(j,'LowerArm.R',(.6,-.35,.75))
    put(m,lp(-5.2,-.75,k),-.1,90,lp(.4,1.55,k)+2.3*math.sin(k*math.pi)*(1-k*.35),(0,lp(-14,18,k))); pose(m,'Jump',lp(6,14,k),'SwordSlash',lp(5,14,cl((u-.35)/.35)),cl((u-.2)*4))
    sh=.12*math.sin(t*70)*cl(1-(u-.62)*4)*(u>.62); look((lp(-3.4,-.1,k)+sh,lp(-8.8,-7.4,u),lp(1.0,1.6,u)+sh),(lp(-3.3,.25,k),0,lp(2.6,3.0,k)+.9*math.sin(k*math.pi)),30,lp(6,-4,u))
def duel(u,t):
    show(m,j); a=lp(-120,-35,e(u)); c=t*2.1; f=c%1; odd=int(c)%2
    put(m,-1.15+.18*math.sin(t*9),0,82+10*math.sin(t*6)); put(j,1.25-.15*math.sin(t*9),0,-88+12*math.sin(t*6+1))
    pose(m,'SwordSlash',lp(3,19,f)) ; pose(j,'Punch' if odd else 'SwordSlash',lp(2,19,(f+.35)%1))
    look((math.cos(R(a))*7.2,math.sin(R(a))*7.2,lp(1.0,2.6,u)),(0,0,2.45),36,6*math.sin(t*3))
def fling(u,t):
    show(m,j); h=.28; k=out(cl((u-h)/(1-h))); put(j,-1.9,0,90); pose(j,'SwordSlash',lp(4,20,cl(u/(h+.12)))); 
    put(m,lp(-.2,6.2,k),0,-90,1.1*math.sin(cl(k*1.25)*math.pi)*(u>h),(0,lp(0,-34,cl(k*3))*(1-.4*k))); pose(m,'Idle',5,'Death',lp(4,17,k),cl(k*5))
    look((lp(-.6,4.6,k),lp(-8.4,-7.4,k),1.2),(lp(-.6,5.6,k),0,lp(2.3,1.7,k)),32,lp(0,-7,k))
def arise(u,t):
    show(j,*sol); put(j,0,-.6,0); pose(j,'Idle',t*10); k=e(cl(u*2.2)); aim(j,'UpperArm.R',V3((-.2,-.1,-1),(-.55,-.8,.25),k)); aim(j,'LowerArm.R',V3((-.1,-.3,-1),(-.15,-.8,.62),k))
    for i,c in enumerate(sol):
        x,y=[(-2.3,2.0),(2.2,2.2),(-4.2,4.6),(4.1,4.8),(.6,5.4)][i]; q=e(cl((u-.22-.09*i)/.42)); put(c,x,y,[-6,6,-12,12,0][i],lp(-5.2,0,q)); pose(c,'Idle',(t*14+i*17)%100)
    look(V3((.9,-6.6,.7),(.2,-8.4,1.3),e(u)),V3((0,0,3.2),(0,0,2.9),u),30,lp(-5,0,u))
def horde(u,t):
    show(m,*sol[:4]); h=.5; put(m,0,0,lp(20,20+430,e(cl((u-h+.1)/.38)))); pose(m,'Idle',4,'SwordSlash',lp(4,18,cl((u-h+.1)/.38)),cl((u-.3)*6)); aim(m,'UpperArm.R',(-.95,-.25,.12)) if u>h-.12 else None
    for i,c in enumerate(sol[:4]):
        a=R([25,150,205,-30][i]+0); near=[2.5,2.6,2.9,2.7][i]; k=cl(u/h); d=lp(8.2,near,k); z=0; ti=0
        if u>h: q=out((u-h)/(1-h)); d=lp(near,9.5+i,q); z=2.6*math.sin(q*math.pi); ti=-65*q
        put(c,math.cos(a)*d,math.sin(a)*d,math.degrees(a)-90,z,(ti,0)); pose(c,'Run',(t*30+i*5)%21) if u<=h else pose(c,'Death',lp(4,22,q))
        if u<=h: aim(c,'UpperArm.R',(-.4,-.5,.8))
    look((lp(-1.5,1.6,u),-8.8,lp(3.6,1.6,u)),(0,0,2.2),26,lp(5,-6,u))
def cast(u,t):
    show(j); put(j,0,0,0); k=out(cl(u*1.8)); pose(j,'Idle',5,'Punch',lp(4,12,k),.5); 
    for q,sd in(('L',1),('R',-1)): aim(j,'UpperArm.'+q,V3((sd*.8,.5,-.1),(sd*.30,-.93,-.22),k)); aim(j,'LowerArm.'+q,V3((sd*.4,.4,.8),(-sd*.22,-.95,.02),k))
    look(V3((-1.7,-5.2,1.5),(-.7,-6.4,2.2),k),(0,0,3.3),30,lp(7,-3,u))
def counter(u,t):
    show(m); put(m,0,0,52); h=.42; pose(m,'Idle',3,'SwordSlash',lp(2,7,u/h) if u<h else lp(7,17,out((u-h)/(1-h)*1.6 if (u-h)/(1-h)*1.6<1 else 1)),1)
    look(V3((-2.4,-6.0,1.1),(-1.5,-7.2,1.6),e(u)),(.75,0,2.25),32,lp(-6,4,u))
SH=dict(face=(1.8,face),run=(1.3,run),leap=(1.7,leap),duel=(2.4,duel),fling=(1.6,fling),arise=(2.4,arise),horde=(2.6,horde),cast=(1.2,cast),counter=(2.0,counter))
def area(l,c,en,sz=4,tg=(0,0,2.5)):
    o=bpy.data.objects.new('l',bpy.data.lights.new('l','AREA')); s.collection.objects.link(o); o.location=l; o.data.energy=en; o.data.color=c; o.data.size=sz; o.rotation_euler=(Vector(tg)-Vector(l)).to_track_quat('-Z','Y').to_euler()
sun=bpy.data.objects.new('sun',bpy.data.lights.new('sun','SUN')); s.collection.objects.link(sun); sun.data.energy=2.6; sun.data.color=(1,.95,.92); sun.rotation_euler=(R(48),0,R(-28)); sun.data.angle=.1
su=bpy.data.objects.new('sun2',bpy.data.lights.new('sun2','SUN')); s.collection.objects.link(su); su.data.energy=1.3; su.data.color=(.6,.45,1); su.rotation_euler=(R(-60),0,R(20))
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.42,.38,.55,1); w.node_tree.nodes['Background'].inputs[1].default_value=.8
for n in('coat','vestM','pantsJ','shirtM','pantsM','vest'):
    if n in bpy.data.materials: bpy.data.materials[n].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.95
bgo=[]
def world():
    def im(p):
        q=bpy.data.images.load(D+p); return q
    ma=bpy.data.materials.new('sky'); ma.use_nodes=True; nt=ma.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); em=nt.nodes.new('ShaderNodeEmission'); tx=nt.nodes.new('ShaderNodeTexImage'); tx.image=im('art/00_bg.png'); tx.extension='MIRROR'; nt.links.new(tx.outputs[0],em.inputs[0]); nt.links.new(em.outputs[0],o.inputs[0]); em.inputs[1].default_value=.95
    n=96; Rr=46; H=39; V=[];F=[];uv=[]
    for i in range(n+1): a=2*math.pi*i/n; V+= [(math.cos(a)*Rr,math.sin(a)*Rr,-7),(math.cos(a)*Rr,math.sin(a)*Rr,H-7)]
    F=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n)]; ob=newobj('sky',V,F,ma); l=ob.data.uv_layers.new()
    for f in ob.data.polygons:
        for li,vi in zip(f.loop_indices,f.vertices): i=vi//2; l.data[li].uv=(4*i/n+.5-1.0,vi%2)      # centre of a tile faces +Y / -Y / +-X
    ob.visible_shadow=False; ob.visible_diffuse=False; bgo.append(ob)
    V=[];
    for i in range(n+1): a=2*math.pi*i/n; V+=[(math.cos(a)*Rr,math.sin(a)*Rr,H-7.1),(math.cos(a)*Rr*.9,math.sin(a)*Rr*.9,H+45)]
    o2=newobj('sky2',V,F,ma); l=o2.data.uv_layers.new()
    for f in o2.data.polygons:
        for li,vi in zip(f.loop_indices,f.vertices): i=vi//2; l.data[li].uv=(4*i/n+.5-1.0,.992-.03*(vi%2))
    o2.visible_shadow=False; o2.visible_diffuse=False; bgo.append(o2)
    fl=mat('floor',(1,1,1),.9); nt=fl.node_tree; tx=nt.nodes.new('ShaderNodeTexImage'); tx.image=im('art/01_floor.png'); tx.extension='MIRROR'; nt.links.new(tx.outputs[0],nt.nodes['Principled BSDF'].inputs[0])
    ob=newobj('floor',[(-50,-50,0),(50,-50,0),(50,50,0),(-50,50,0)],[(0,1,2,3)],fl,False); l=ob.data.uv_layers.new()
    for li,v in enumerate([(0,0),(9,0),(9,9),(0,9)]): l.data[li].uv=v
    bgo.append(ob)
s.render.engine='CYCLES'; s.cycles.use_denoising=True; s.cycles.max_bounces=2; s.render.use_persistent_data=True; s.render.image_settings.file_format='PNG'
def go(name,every=1,W=576,H=1024,spp=6,passes=('rgb','bg','wp'),tag=''):
    dur,fn=SH[name]; n=round(dur*FPS); s.render.resolution_x=W; s.render.resolution_y=H; s.cycles.samples=spp
    for i in range(0,n,every):
        fn(i/max(1,n-1),i/FPS)
        for ps in passes:
            if ps=='all': vis=(1,1); s.render.film_transparent=False
            else: vis=(1,0) if ps=='rgb' else(0,1); s.render.film_transparent=ps=='rgb'
            for c in allc:
                for o in c.objs: o.visible_camera=bool(vis[0])
            for o in bgo: o.visible_camera=bool(vis[1])
            for c in allc:
                for o in c.objs: o.is_holdout=(ps=='wp' and o not in WP)
            if ps=='wp':
                s.render.film_transparent=True
                for c in allc:
                    for o in c.objs: o.visible_camera=True
                for o in bgo: o.visible_camera=False
            f=f'{D}{ps if ps!="all" else "prev"}/{tag}{name}_{i:03d}.png'
            if tag=='' and os.path.exists(f): continue
            s.cycles.samples=3 if ps=='wp' else spp; s.cycles.use_denoising=ps!='wp'; s.render.filepath=f; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    if os.path.exists(D+'art/01_floor.png'): world()
    if sys.argv[1]=='prev':
        os.makedirs(D+'prev',exist_ok=True)
        for k in sys.argv[2].split(','): go(k,every=max(1,round(SH[k][0]*FPS/6)),W=216,H=384,spp=3,passes=('all',))
    else:
        for k in sys.argv[2].split(','): go(k)

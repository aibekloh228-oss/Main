import bpy,math,random,bmesh
from mathutils import Vector,Matrix,Quaternion
R0=math.radians
G='/tmp/claude-0/s/875084422107/scratchpad/mocap/glb/'
def mat(n,c,rough=.55,emit=0,ec=None,metal=0):
    m=bpy.data.materials.get(n)
    if m: return m
    m=bpy.data.materials.new(n); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value=(*c,1); p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal
    if emit: p.inputs['Emission Color'].default_value=(*(ec or c),1); p.inputs['Emission Strength'].default_value=emit
    return m
def newobj(name,verts,faces,m,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    me.materials.append(m); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); return o
def spikes(name,lst,m,seg=9,ring=8):
    V=[];F=[]
    for (b,d,ln,r,bend,flat) in lst:          # base, dir, length, radius, bend vector, flatten
        b=Vector(b); d=Vector(d).normalized(); side=d.cross(Vector((0,1,.01))).normalized(); up=side.cross(d); s0=len(V)
        for i in range(seg+1):
            t=i/seg; c=b+d*ln*t+Vector(bend)*t*t; rr=r*(1-t)**.75*(1+.25*math.sin(t*3.1)) if i<seg else .002
            for k in range(ring):
                a=2*math.pi*k/ring; V.append(c+side*math.cos(a)*rr+up*math.sin(a)*rr*flat)
        for i in range(seg):
            for k in range(ring): F.append((s0+i*ring+k,s0+i*ring+(k+1)%ring,s0+(i+1)*ring+(k+1)%ring,s0+(i+1)*ring+k))
    o=newobj(name,V,F,m); bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def ell(name,c,r,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,location=c,rotation=rot); o=bpy.context.object; o.scale=r; o.name=name; o.data.materials.append(m); bpy.ops.object.shade_smooth(); bpy.context.view_layer.update(); return o
class Char: pass
def load(f):
    old=set(bpy.data.objects); olda=set(bpy.data.actions); bpy.ops.import_scene.gltf(filepath=G+f); new=[o for o in bpy.data.objects if o not in old]
    arm=[o for o in new if o.type=='ARMATURE'][0]; body=[o for o in new if o.name.startswith('BaseHuman')][0]
    for o in new:
        if o.name.startswith('Icos'): bpy.data.objects.remove(o)
    arm.animation_data.action=None
    for t in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(t)
    c=Char(); c.arm=arm; c.body=body; c.act={a.name.split('.')[0].replace('Man_',''):a for a in bpy.data.actions if a not in olda}
    for a in c.act.values(): a.use_fake_user=True
    for b in arm.pose.bones: b.matrix_basis.identity(); b.rotation_mode='QUATERNION'
    bpy.context.view_layer.update()
    bm=bmesh.new(); bm.from_mesh(body.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bm.to_mesh(body.data); bm.free()
    body.data.polygons.foreach_set('use_smooth',[True]*len(body.data.polygons)); c.parts=[]; return c
def attach(c,o,bone):
    mw=o.matrix_world.copy(); o.parent=c.arm; o.parent_type='BONE'; o.parent_bone=bone; bpy.context.view_layer.update(); o.matrix_world=mw; c.parts.append(o)
def recolor(c,rule,mats):
    b=c.body; mw=b.matrix_world; old=[m.name.split('.')[0] for m in b.data.materials]; idx=[old[p.material_index] for p in b.data.polygons]
    b.data.materials.clear(); names=list(mats)
    for n in names: b.data.materials.append(mats[n])
    kill=[]
    for p,o in zip(b.data.polygons,idx):
        r=rule(o,mw@p.center)
        if r is None: kill.append(p.index); r=names[0]
        p.material_index=names.index(r)
    if kill:
        bm=bmesh.new(); bm.from_mesh(b.data); bm.faces.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[bm.faces[i] for i in kill],context='FACES'); bm.to_mesh(b.data); bm.free()
def warp(c,fn):
    b=c.body; mw=b.matrix_world; inv=mw.inverted()
    for v in b.data.vertices: v.co=inv@fn(mw@v.co)
def ss(a,b,x):
    t=max(0,min(1,(x-a)/(b-a))); return t*t*(3-2*t)
def eyes(c,iris,glow,brow,angry=.35,k=1):
    W=mat('eyeW',(.9,.9,.92),.3); K=mat('eyeK',(.01,.01,.01),.4); I=mat('iris'+c.name,iris,.3,glow)
    for s in(-1,1):
        x=s*.108; y=c.fy; z=c.ez
        for o in(ell('ew',(x,y,z),(.066*k,.021,.043*k*(1.15 if k>1 else 1)),W,(0,0,s*.25)),ell('ei',(x-s*.006,y-.016,z-.002),(.030*k,.012,.037*k*(1.1 if k>1 else 1)),I,(0,0,s*.25)),ell('ep',(x-s*.008,y-.025,z),(.012*k,.006,.017*k),K)): attach(c,o,'Head')
        # upper lid line + brow as slim angled boxes
        for (dz,th,ln,m,dy) in((.041*k*1.1,.012,.076*k,K,-.012),(.098*(1+(k-1)*.6),.019,.085,mat('brow'+c.name,brow,.6),-.012)):
            o=ell('lid',(x,y+dy,z+dz),(ln,.022,th),m,(0,s*-angry,s*.3)); attach(c,o,'Head')
def face(c,jaw=.86,nose=.45):
    def w(p):
        if p.z>4.05 and abs(p.x)<.4:
            if abs(p.x)<.075 and 4.335<p.z<4.50 and p.y<-.20: p.y=-.20+(p.y+.20)*nose
            p.x*=1-(1-jaw)*ss(4.42,4.18,p.z) if p.z<4.42 else 1
        return p
    warp(c,w)
def goku():
    c=load('animatedmen__Smooth_Male_Casual.glb'); c.name='G'; O=mat('gi',(.95,.20,.015),.7); B=mat('blue',(.015,.05,.32),.6); S=mat('skinG',(.78,.42,.24),.5)
    def rule(o,p):
        x,y,z=abs(p.x),p.y,p.z
        if o in('Hair',): return 'skin' if z<4.3 else 'hair'
        if o=='Eyes': return 'skin'
        if x>.55 and z>3.3: return 'blue' if x<.86 or 1.70<x<1.97 else 'skin'
        if z>3.98: return 'skin'
        if z<.80: return 'blue'
        if 2.27<z<2.50: return 'blue'
        if y<.02 and z>3.42 and x<(z-3.42)*.50: return 'blue' if x>(z-3.6)*.42 or z<3.62 else 'skin'
        return 'gi'
    c.hairm=mat('hairG',(.012,.012,.018),.35)
    recolor(c,rule,dict(gi=O,blue=B,skin=S,hair=c.hairm))
    def w(p):
        x=abs(p.x)
        if p.z>3.3 and x>.45 and x<2.02:
            k=1+.34*ss(.45,.8,x)*(1-.55*ss(1.1,1.3,x))*(1-ss(1.75,2.02,x))+.14*ss(1.2,1.4,x)*(1-ss(1.6,2.0,x)); p.y=.06+(p.y-.06)*k; p.z=3.80+(p.z-3.80)*k
        elif p.z>2.5: k=1+.13*ss(2.6,3.3,p.z)*(1-ss(3.9,4.05,p.z)); p.x*=k; p.y*=1+.16*ss(2.7,3.4,p.z)*(1-ss(3.85,4.0,p.z))
        elif p.z>.72:
            cx=.31*(1 if p.x>0 else -1); k=1+.30*ss(.74,1.0,p.z)*(1-ss(1.9,2.25,p.z)); p.x=cx+(p.x-cx)*k; p.y=-.06+(p.y+.06)*k
        return p
    warp(c,w)
    L=[]; cz=4.62; cy=.08
    for a,e,ln,r,bd in[(95,55,.62,.17,(0,.0,-.05)),(60,35,.66,.17,(.12,0,-.06)),(28,18,.74,.17,(.10,0,.10)),(5,-6,.58,.15,(.05,0,.16)),(122,40,.60,.17,(-.1,0,-.05)),(152,20,.70,.17,(-.1,0,.1)),(178,-4,.52,.15,(-.05,0,.16))]:
        A=math.radians(a); L.append(((math.cos(A)*.17,cy,cz+math.sin(A)*.10),(math.cos(A),.12,math.sin(A)*.95),ln,r,bd,.85))
        L.append(((math.cos(A)*.15,cy+.13,cz+math.sin(A)*.06),(math.cos(A+.2),.75,math.sin(A+.2)*.8),ln*.72,r*.95,bd,.9))
    for x,dx,ln,dz in[(-.17,-.30,.27,-.25),(-.07,-.16,.33,-.42),(.05,.10,.31,-.40),(.15,.30,.28,-.22)]: L.append(((x*.8,-.13,4.80),(dx,-.75,.25),ln,.085,(dx*.25,.02,dz),.6))
    c.hair=spikes('hG',L,c.hairm); attach(c,c.hair,'Head'); attach(c,ell('cap',(0,.09,4.63),(.265,.285,.235),c.hairm),'Head')
    c.fy=-.215; c.ez=4.50; eyes(c,(.02,.02,.02),0,(.01,.01,.01)); return c
def jinwoo():
    c=load('animatedmen__Smooth_Male_Suit.glb'); c.name='J'; K=mat('coat',(.012,.011,.02),.42); Vv=mat('vest',(.05,.045,.07),.5); S=mat('skinJ',(.80,.58,.47),.5); P=mat('trimJ',(.35,.08,.9),.4,2.2)
    def rule(o,p):
        x,y,z=abs(p.x),p.y,p.z
        if z<.30: return 'coat'
        if o=='Hair': return 'skin' if z<4.56 else 'hair'
        if o in('Skin','Eyes'): return 'skin' if z>3.98 or x>1.9 else 'vest'
        if o=='TieTexture': return 'vest'
        if o=='Shirt': return 'coat'
        return 'coat' if x>.12 and z>2.2 else('vest' if o=='Details' else 'pants')
    c.hairm=mat('hairJ',(.006,.006,.012),.3); recolor(c,rule,dict(coat=K,vest=Vv,skin=S,hair=c.hairm,pants=mat('pantsJ',(.015,.014,.02),.6)))
    face(c)
    # coat tail skinned to hips/legs, open at the front
    V=[];F=[];n=26;h=9
    for j in range(h+1):
        t=j/h; z=2.42-1.62*t
        for i in range(n+1):
            a=math.radians(-62+(304)*i/n); rx=.49+.30*t+.02*math.sin(i*1.9)*t; ry=.33+.30*t; V.append((math.cos(a)*rx,math.sin(a)*ry-.03,z))
    for j in range(h):
        for i in range(n): F.append((j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i))
    o=newobj('tail',V,F,K); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.025
    for b in('Hips','UpperLeg.L','UpperLeg.R'): o.vertex_groups.new(name=b)
    for i,v in enumerate(V):
        t=(2.42-v[2])/1.62; side=ss(-.35,.35,v[0]); lw=.72*ss(0,.55,t); o.vertex_groups['Hips'].add([i],1-lw,'REPLACE'); o.vertex_groups['UpperLeg.L'].add([i],lw*side,'REPLACE'); o.vertex_groups['UpperLeg.R'].add([i],lw*(1-side),'REPLACE')
    o.parent=c.arm; md=o.modifiers.new('a','ARMATURE'); md.object=c.arm; c.tail=o
    # collar
    V=[];F=[]
    for j,(z,r) in enumerate([(3.90,.25),(4.02,.27),(4.20,.33)]):
        for i in range(21): a=math.radians(-50+280*i/20); V.append((math.cos(a)*r,.12+math.sin(a)*r*.85,z+(.05*math.sin(math.radians(280*i/20)) if j==2 else 0)))
    for j in range(2):
        for i in range(20): F.append((j*21+i,j*21+i+1,(j+1)*21+i+1,(j+1)*21+i))
    o=newobj('col',V,F,K); so=o.modifiers.new('s','SOLIDIFY'); so.thickness=.03; attach(c,o,'Torso')
    random.seed(3); L=[]
    for i in range(30):
        a=random.uniform(0,2*math.pi); e=random.uniform(.25,1.35); d=Vector((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e))); b=Vector((0,.08,4.62))+Vector((d.x*.17,d.y*.19,d.z*.13))
        L.append((b,d+Vector((.15,.1,0)),random.uniform(.27,.42),.115,(d.x*.10+.05,d.y*.10,-.16),.65))
    for x,ln,dz in[(-.20,.34,-.42),(-.13,.36,-.46),(-.05,.33,-.40),(.03,.36,-.47),(.10,.31,-.40),(.18,.36,-.45)]: L.append(((x*.85,-.12,4.80),(x*.7+.05,-.62,.1),ln*.85,.078,(x*.15,.10,dz*.78),.55))
    c.hair=spikes('hJ',L,c.hairm); attach(c,c.hair,'Head'); attach(c,ell('cap',(0,.09,4.63),(.262,.285,.232),c.hairm),'Head')
    attach(c,ell('capb',(0,.17,4.50),(.25,.225,.27),c.hairm),'Head')
    B=[]
    for q in range(11):
        a=R0(-8+196*q/10); B.append(((math.cos(a)*.22,.13+math.sin(a)*.19,4.52),(math.cos(a)*.75,math.sin(a)*.75,-.55),.24,.085,(0,0,-.06),.6))
    attach(c,spikes('hJb',B,c.hairm),'Head')
    c.fy=-.215; c.ez=4.50; eyes(c,(.32,.03,1),3.2,(.006,.006,.012),.28)
    for s,b in((1,'Palm.L'),(-1,'Palm.R')):
        x=s*2.24; z=3.72; bl=[(x-.05,-.10,z),(x+.05,-.10,z),(x+.085,-.65,z+.02),(x,-1.35,z+.10),(x-.085,-.65,z+.02)]; V=[(p[0],p[1],p[2]-.0) for p in bl]+[(x,-.5,z+.05),(x,-.5,z-.04)]; F=[(i,(i+1)%5,5) for i in range(5)]+[((i+1)%5,i,6) for i in range(5)]
        o=newobj('blade',V,F,mat('steelJ',(.55,.35,.95),.18,1.6,(.45,.12,1),.8),False); attach(c,o,b)
        o=ell('grip',(x,.05,z),(.035,.17,.035),mat('grip',(.02,.02,.03),.5)); attach(c,o,b)
    return c

def meliodas():
    c=load('animatedmen__Smooth_Male_LongSleeve.glb'); c.name='M'; Wt=mat('shirtM',(.80,.78,.72),.7); Bv=mat('vestM',(.018,.018,.024),.5); S=mat('skinM',(.86,.56,.38),.5); T=mat('tieM',(.75,.10,.02),.5)
    def rule(o,p):
        x,y,z=abs(p.x),p.y,p.z
        if o=='Hair': return 'skin' if z<4.5 else 'hair'
        if x>.42 and z>3.3: return 'shirt' if x<1.36 else('vest' if 1.36<x<1.46 else 'skin')
        if z>4.0: return 'skin'
        if z>2.42:
            return 'vest'
        if z>2.30: return 'belt'
        if z>1.02: return 'pants'
        return 'skin' if z>.80 else 'vest'
    c.hairm=mat('hairM',(.90,.56,.10),.42)
    recolor(c,rule,dict(shirt=Wt,vest=Bv,skin=S,tie=T,hair=c.hairm,belt=mat('beltM',(.22,.09,.03),.5),pants=mat('pantsM',(.70,.66,.58),.7)))
    face(c,.92,.35)
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
    def front(x,z):
        h,l,n,i,o,m=bpy.context.scene.ray_cast(dg,Vector((x,-3,z)),Vector((0,1,0))); return l.y if h else -.2
    c.body.data.update(); c.arm.location.x+=0
    def plate(name,pts,m,off):
        V=[];F=[];n=10
        for i in range(n+1):
            t=i/n; z=pts[0][1]+(pts[1][1]-pts[0][1])*t; hw=pts[0][0]+(pts[1][0]-pts[0][0])*t
            for q in(-1,-.33,.33,1): V.append((q*hw,front(q*hw,z)-off,z))
        for i in range(n):
            for k in range(3): F.append((4*i+k,4*i+k+1,4*i+k+5,4*i+k+4))
        o=newobj(name,V,F,m); o.modifiers.new('s','SOLIDIFY').thickness=.015; return o
    a=plate('vneck',[(.17,3.90),(.02,3.20)],Wt,.012); b=plate('tie',[(.035,3.84),(.075,3.02)],T,.035); k=ell('knot',(0,front(0,3.86)-.03,3.86),(.055,.035,.05),T)
    for q in(a,b,k): attach(c,q,'Torso')
    def w(p):
        if .80<p.z<2.2:
            cx=.31*(1 if p.x>0 else -1); k=1+.28*ss(1.0,1.15,p.z)*(1-ss(1.8,2.2,p.z)); p.x=cx+(p.x-cx)*k; p.y=-.06+(p.y+.06)*k
        elif p.z<=.80: cx=.31*(1 if p.x>0 else -1); k=1+.22*ss(.15,.5,p.z); p.x=cx+(p.x-cx)*k; p.y=(p.y)*k
        elif p.z>3.3 and .5<abs(p.x)<2.0: k=1+.20*ss(.5,.8,abs(p.x))*(1-ss(1.8,2.0,abs(p.x))); p.y=.06+(p.y-.06)*k; p.z=3.80+(p.z-3.80)*k
        return p
    warp(c,w)
    random.seed(11); L=[]
    for i in range(34):
        a=2*math.pi*i/34*3.0+random.uniform(-.2,.2); e=random.uniform(-.05,1.3); d=Vector((math.cos(a)*math.cos(e),math.sin(a)*math.cos(e),math.sin(e)))
        if d.y<-.45 and d.z<.55: continue
        b=Vector((0,.08,4.62))+Vector((d.x*.17,d.y*.19,d.z*.13)); L.append((b,d+Vector((0,.05,.25)),random.uniform(.30,.46),.125,(d.x*.12,d.y*.10,-.20),.7))
    for x,ln,dz in[(-.21,.36,-.42),(-.13,.33,-.36),(-.04,.30,-.30),(.06,.31,-.32),(.14,.33,-.38),(.21,.37,-.42)]: L.append(((x*.85,-.12,4.79),(x*1.3,-.62,.22),ln,.085,(x*.3,.08,dz),.55))
    L.append(((.02,.05,4.86),(.10,-.15,1),.40,.045,(.22,-.05,-.12),.6))
    c.hair=spikes('hM',L,c.hairm); attach(c,c.hair,'Head'); attach(c,ell('cap',(0,.09,4.63),(.266,.288,.236),c.hairm),'Head')
    c.fy=-.215; c.ez=4.47; eyes(c,(.02,.36,.10),.5,(.55,.32,.05),.10,1.38)
    # demon mark, hidden until assault mode
    M=mat('mark',(.004,.002,.008),.4); V=[];F=[]
    for i in range(25):
        a=i/24*4.6-.6; r=.030+.020*i/24
        for q in(-1,1): V.append((.09+math.cos(a)*(r+q*.012),-.232-.004,4.655+math.sin(a)*(r+q*.012)))
    for i in range(24): F.append((2*i,2*i+1,2*i+3,2*i+2))
    c.mark=newobj('mark',V,F,M,False); c.mark.modifiers.new('s','SOLIDIFY').thickness=.012; attach(c,c.mark,'Head')
    # broad sword in right hand, blade along -Y at rest
    x=-2.24; z=3.72; pr=[(-.13,-.30),(-.15,-1.75),(-.02,-2.15),(.13,-1.80),(.13,-.30)]; V=[]
    for q in(0,): V+=[(x,p[1],z+p[0]) for p in pr]+[(x-.035,(p[1]*.96-.04),z+p[0]*.45) for p in pr]+[(x+.035,(p[1]*.96-.04),z+p[0]*.45) for p in pr]
    F=[(5,6,7,8,9),(14,13,12,11,10)]+[(i,(i+1)%5,5+(i+1)%5,5+i) for i in range(5)]+[((i+1)%5,i,10+i,10+(i+1)%5) for i in range(5)]
    attach(c,newobj('sword',V,F,mat('steelM',(.75,.76,.80),.15,0,None,.95),False),'Palm.R')
    Au=mat('gold',(.85,.45,.08),.3,0,None,.9); attach(c,ell('guard',(x,-.26,z),(.06,.06,.24),Au),'Palm.R'); attach(c,ell('grip',(x,.10,z),(.04,.34,.04),mat('gripM',(.03,.14,.06),.5)),'Palm.R'); attach(c,ell('pommel',(x,.46,z),(.07,.08,.07),Au),'Palm.R')
    return c

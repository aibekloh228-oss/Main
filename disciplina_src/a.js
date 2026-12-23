const W=1080,H=1920,SW=104,SH=64,TOP=53,PI=Math.PI,B=k=>.074+2.842*k,END=36.4;
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const C=cv.getContext('2d');let g=C;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},rnd=n=>{const x=Math.sin(n*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const back=x=>{x=cl(x);const c=1.9;return 1+(c+1)*(x-1)**3+c*(x-1)**2};
const key=(K,t)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<K[i][0]){const a=K[i-1],b=K[i];return mix(a[1],b[1],(b[2]||(x=>x))((t-a[0])/(b[0]-a[0])))}return K[K.length-1][1]};
const eo=x=>1-(1-x)**3,ei=x=>x*x*x,es=x=>x*x*(3-2*x);
// ---- timeline
const HS=[[0,-.2],[B(1),8],[B(2),16],[7.55,21],[8.6,22],[B(4),28],[13.3,28],[B(5),30.6],[16.41,34,eo],[17.12,34],[17.65,35.4],[19.25,36],[19.96,37],[22.8,23],[25.4,23],[25.65,23.4],[28.2,44,x=>x*(.75+.25*x)],[29.55,46],[30.27,47],[30.7,48],[31.33,49.5,ei],[31.9,49.6],[33.35,54.6],[40,54.6]];
const hs=t=>{let s=0;for(let i=-2;i<3;i++)s+=key(HS,t+i*.03);return s/5};
const TS=[[25.65,43],[28.3,46,x=>x*x],[28.62,47,eo],[29.68,48,eo],[30.5,49],[31.33,51.2]];const ts=t=>t<19.96?hs(t)+6:t<25.65?43:key(TS,t);
const ground=s=>-Math.min(s,TOP)*SH;
const HITS=[[B(1),'punch',1],[B(2),'kick',1],[8.6,'smash',2.4],[9.13,'punch',.8],[9.66,'kick',.8],[10.37,'upper',.9],[10.73,'spin',.9],[11.97,'punch',.7],[12.5,'punch2',.7],[13.22,'kick',1.6],[17.12,'burst',1.7],[18.9,'upper',1.1],[19.25,'spin',1.1],[26.18,'punch',1.1],[26.71,'kick',1.1],[27.42,'smash',1.2],[27.78,'spin',1.2],[28.49,'punch',1.2],[29.02,'punch2',1],[29.55,'kick',1.2],[30.27,'upper',1.3],[30.62,'spin',1],[31.33,'smash',3]];
const OBJ=[['phone',.35,B(1),1.75],['bed',3.35,B(2),2],['pc',6.2,8.6,2.1],['burger',8.75,9.13,0,1],['cola',9.25,9.66,0,1],['pizza',9.9,10.37,0,1],['phone',10.42,10.73,0,1],['slot',11.1,13.22,2.1,2],['phone',25.8,26.18,1.6],['bed',26.2,26.71,1.8],['pc',26.75,27.42,1.8],['slot',27.3,27.78,1.8]];
const SHK=[...HITS.map(h=>[h[0],h[2]]),[11.44,1.3],[19.96,2.8],[20.5,1.1],[21.03,1],[21.74,1],[22.09,.6],[25.65,2]];
const LAB={phone:'«ЕЩЁ 5 МИНУТ»',bed:'«ПОСПИ ЕЩЁ»',pc:'«ОДНУ КАТКУ?»',slot:'«ТОЧНО ПОВЕЗЁТ»'};
window.EV={HITS,OBJ,SHK};
// ---- sprites
const S={};const spr=(n,w,h,ox,oy,f)=>{const c=document.createElement('canvas');const q=n[1]=='_'?1:3;c.width=w*q;c.height=h*q;const k=g;g=c.getContext('2d');g.scale(q,q);g.translate(ox,oy);g.lineJoin=g.lineCap='round';f();g=k;const m=document.createElement('canvas');m.width=c.width;m.height=c.height;const y=m.getContext('2d');y.drawImage(c,0,0);y.globalCompositeOperation='source-in';y.fillStyle='#fff';y.fillRect(0,0,m.width,m.height);S[n]={c,m,w,h,ox,oy}};
const rr=(x,y,w,h,r,f,s,lw=6)=>{g.beginPath();g.roundRect(x,y,w,h,r);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw;g.stroke()}};
const lg=(x,y,x2,y2,...c)=>{const q=g.createLinearGradient(x,y,x2,y2);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));return q};
const tx=(s,x,y,z,f='#fff',st=0,ls=0,wt=700)=>{g.font=`400 ${z}px Rus`;g.letterSpacing=ls+'px';g.textAlign='center';g.textBaseline='middle';if(st){g.strokeStyle='#05060c';g.lineWidth=st;g.lineJoin='round';g.strokeText(s,x,y)}g.fillStyle=f;g.fillText(s,x,y);g.letterSpacing='0px'};
const circ=(x,y,r,f,s,lw=5)=>{g.beginPath();g.arc(x,y,r,0,7);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=lw;g.stroke()}};
const O='#0a0a10';
function mk(){
 for(const[n,c]of Object.entries({pur:'190,70,255',gold:'255,196,90',whi:'255,255,255',pink:'255,90,170',blue:'90,110,255'}))spr('g_'+n,256,256,128,128,()=>{const q=g.createRadialGradient(0,0,0,0,0,128);q.addColorStop(0,`rgba(${c},.9)`);q.addColorStop(.3,`rgba(${c},.35)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(-128,-128,256,256)});
 spr('phone',360,420,180,390,()=>{rr(-88,-340,176,336,26,'#15151d',O,9);rr(-76,-326,152,308,16,lg(0,-326,0,-20,'#ff3d8b','#8a3dff','#21c9ff'));circ(0,-200,40,'rgba(255,255,255,.92)');g.fillStyle='#7a2cff';g.beginPath();g.moveTo(-12,-222);g.lineTo(-12,-178);g.lineTo(24,-200);g.fill();for(let i=0;i<3;i++)circ(56,-130+i*34,11,'#fff');rr(-64,-92,86,10,5,'#fff');rr(-64,-72,60,9,5,'rgba(255,255,255,.7)');rr(-24,-334,48,9,5,'#000');g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.moveTo(-76,-326);g.lineTo(10,-326);g.lineTo(-76,-190);g.fill()});
 spr('bed',520,360,260,330,()=>{rr(-215,-60,30,58,4,'#4b2d1c',O,7);rr(180,-60,30,58,4,'#4b2d1c',O,7);rr(-232,-205,36,190,12,lg(0,-205,0,0,'#8a5632','#5a351f'),O,8);rr(196,-130,32,115,10,lg(0,-130,0,0,'#8a5632','#5a351f'),O,8);rr(-200,-78,400,40,8,'#6d4227',O,8);rr(-198,-120,396,50,16,'#e9ecf5',O,8);rr(-188,-160,110,52,24,'#fff',O,8);g.beginPath();g.moveTo(-80,-128);g.quadraticCurveTo(-40,-172,40,-150);g.quadraticCurveTo(150,-170,200,-120);g.lineTo(200,-62);g.lineTo(-80,-66);g.closePath();g.fillStyle=lg(0,-170,0,-60,'#5b86ff','#2b45b8');g.fill();g.strokeStyle=O;g.lineWidth=8;g.stroke();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=5;g.beginPath();g.moveTo(-30,-136);g.quadraticCurveTo(20,-150,70,-134);g.stroke();tx('Z',-60,-215,54,'#cfe0ff',9);tx('z',-14,-255,40,'#cfe0ff',8);tx('z',22,-288,30,'#cfe0ff',7)});
 spr('pc',420,360,210,335,()=>{rr(-105,-14,170,16,6,'#23232e',O,7);rr(-46,-56,52,46,4,'#2b2b38',O,7);rr(-165,-300,250,250,14,'#17171f',O,9);rr(-151,-286,222,216,8,lg(-151,-286,71,-70,'#1a1147','#5c1fb5','#ff3d6e'));circ(-40,-200,42,null,'#fff',6);g.strokeStyle='#fff';g.lineWidth=6;for(let a=0;a<4;a++){g.beginPath();g.moveTo(-40+Math.cos(a*PI/2)*26,-200+Math.sin(a*PI/2)*26);g.lineTo(-40+Math.cos(a*PI/2)*62,-200+Math.sin(a*PI/2)*62);g.stroke()}tx('ИГРАТЬ',-40,-106,38,'#fff',7,2);rr(96,-232,72,232,10,'#14141c',O,8);for(let i=0;i<3;i++)circ(132,-190+i*62,22,null,['#ff3d6e','#3dffb0','#3d9bff'][i],7);g.fillStyle='rgba(255,255,255,.1)';g.beginPath();g.moveTo(-151,-286);g.lineTo(-20,-286);g.lineTo(-151,-110);g.fill()});
 spr('slot',400,520,200,490,()=>{rr(-130,-420,260,416,18,lg(-130,0,130,0,'#ff2f45','#a30c22'),O,10);rr(-146,-462,292,74,16,lg(0,-462,0,-388,'#ffe07a','#d79a1c'),O,9);tx('777',0,-424,54,'#8c0a1c',0,6,900);rr(-108,-352,216,120,12,'#1a0a10',O,7);for(let i=0;i<3;i++){rr(-98+i*68,-342,60,100,8,lg(0,-342,0,-242,'#bbb','#fff','#bbb'));tx('7',-68+i*68,-291,66,'#e01030',0,0,900)}rr(-90,-200,180,44,10,'#ffcf4a',O,6);tx('КРУТИ',0,-177,28,'#7a0a18',0,3,900);rr(-80,-110,160,60,10,'#2a0810',O,7);for(let i=0;i<6;i++)circ(-55+i*22,-66-(i%2)*8,13,'#ffcf4a','#a86c00',4);g.strokeStyle=O;g.lineWidth=20;g.beginPath();g.moveTo(134,-240);g.lineTo(166,-250);g.lineTo(166,-330);g.stroke();g.strokeStyle='#c9ccd8';g.lineWidth=10;g.stroke();circ(166,-340,20,'#ff3348',O,6)});
 spr('burger',300,300,150,150,()=>{g.scale(1.15,1.15);rr(-90,30,180,44,20,'#d98a34',O,8);rr(-98,8,196,30,12,'#5a2c17',O,7);g.fillStyle='#ffd23d';g.strokeStyle=O;g.lineWidth=6;g.beginPath();g.moveTo(-92,8);g.lineTo(92,8);g.lineTo(50,30);g.lineTo(20,10);g.lineTo(-30,34);g.closePath();g.fill();g.stroke();g.beginPath();g.moveTo(-104,0);for(let i=0;i<=8;i++)g.quadraticCurveTo(-91+i*26-13,i%2?-14:16,-78+i*26-13,0);g.lineWidth=20;g.strokeStyle=O;g.stroke();g.lineWidth=11;g.strokeStyle='#4fc04a';g.stroke();g.beginPath();g.moveTo(-94,-10);g.bezierCurveTo(-94,-100,94,-100,94,-10);g.closePath();g.fillStyle=lg(0,-80,0,0,'#f3b257','#d07f2c');g.fill();g.lineWidth=8;g.strokeStyle=O;g.stroke();for(const p of[[-40,-44],[0,-60],[38,-42],[-10,-32],[60,-26],[-64,-22]]){g.save();g.translate(...p);g.rotate(p[0]);rr(-7,-4,14,8,4,'#fff0cf');g.restore()}});
 spr('cola',240,320,120,170,()=>{g.strokeStyle=O;g.lineWidth=18;g.beginPath();g.moveTo(6,-90);g.lineTo(20,-150);g.lineTo(50,-158);g.stroke();g.strokeStyle='#fff';g.lineWidth=9;g.stroke();g.beginPath();g.moveTo(-64,-86);g.lineTo(64,-86);g.lineTo(46,110);g.lineTo(-46,110);g.closePath();g.fillStyle=lg(-60,0,60,0,'#ff3b4d','#b0101f');g.fill();g.strokeStyle=O;g.lineWidth=9;g.stroke();g.fillStyle='#fff';g.fillRect(-55,-14,110,52);tx('КОЛА',0,14,32,'#c51326',0,1,900);rr(-74,-104,148,26,10,'#f3f3f8',O,8)});
 spr('pizza',300,300,150,150,()=>{g.beginPath();g.moveTo(-100,-70);g.lineTo(100,-70);g.lineTo(0,120);g.closePath();g.fillStyle='#ffcb45';g.fill();g.strokeStyle=O;g.lineWidth=9;g.stroke();circ(-40,-30,22,'#d6382c','#8f1d16');circ(30,-18,24,'#d6382c','#8f1d16');circ(0,50,18,'#d6382c','#8f1d16');rr(-114,-100,228,42,20,'#cf8436',O,8)});
}
const glow=(n,x,y,r,a=1)=>{g.save();g.globalCompositeOperation='lighter';g.globalAlpha=cl(a);g.drawImage(S['g_'+n].c,x-r,y-r,2*r,2*r);g.restore()};
// ---- figures
const ik=(a,b,l1,l2,d)=>{let dx=b[0]-a[0],dy=b[1]-a[1],D=Math.hypot(dx,dy)||.01;const m=l1+l2-.5;if(D>m){b=[a[0]+dx/D*m,a[1]+dy/D*m];D=m}const A=Math.atan2(dy,dx),q=Math.acos(cl((l1*l1+D*D-l2*l2)/(2*l1*D),-1,1));return[a,[a[0]+Math.cos(A+d*q)*l1,a[1]+Math.sin(A+d*q)*l1],b]};
const pl=(P,w,c)=>{g.beginPath();g.moveTo(...P[0]);for(const p of P.slice(1))g.lineTo(...p);g.lineWidth=w;g.strokeStyle=c;g.stroke()};
// p:{x,y(hip),rot,lean,hF,hB (hands rel. shoulder), fF,fB (feet rel. hip), t, col, far, out, scarf, big}
function fig(p){if(p.flip){const n=v=>[-v[0],v[1]],q={...p,flip:0,x:-p.x,rot:-(p.rot||0),lean:-p.lean,hF:n(p.hF),hB:n(p.hB),fF:n(p.fF),fB:n(p.fB),eF:-(p.eF||1),eB:-(p.eB||1),mir:1};g.save();g.scale(-1,1);const f=fig(q);g.restore();for(const k in f)f[k]=n(f[k]);return f}const k=p.big||1;g.save();g.translate(p.x,p.y);g.rotate(p.rot||0);g.scale(p.sc||1,p.sc||1);g.lineCap=g.lineJoin='round';if(p.al!=null)g.globalAlpha*=p.al;
 const T=[Math.sin(p.lean)*122,-Math.cos(p.lean)*122],hd=[T[0]+Math.sin(p.lean*1.25)*46,T[1]-Math.cos(p.lean*1.25)*46],sh=[T[0]*.93,T[1]*.93];
 const aF=ik(sh,[sh[0]+p.hF[0],sh[1]+p.hF[1]],62,62,p.eF||1),aB=ik([sh[0]-4*k,sh[1]],[sh[0]+p.hB[0],sh[1]+p.hB[1]],62,62,p.eB||1);
 const lF=ik([2,0],p.fF,95,97,-1),lB=ik([-2,0],p.fB,95,97,-1);const w=20*k,o=w+11;
 const foot=l=>{const b=l[2],a=Math.atan2(b[1]-l[1][1],b[0]-l[1][0])-PI/2;return[b,[b[0]+Math.cos(a*.6)*24,b[1]+Math.sin(a*.6)*24+1]]};
 const grp=(L,c)=>{L.forEach(l=>pl(l,o,p.out||O));L.forEach(l=>pl(l,w,c))};
 grp([aB],p.far);grp([lB,foot(lB)],p.far);
 if(p.scarf){const N=9,s0=[mix(T[0],hd[0],.25),mix(T[1],hd[1],.25)],pt=(j,o)=>{const q=j/N,v=p.wind||1;return[s0[0]-q*(115+30*(v-1))*Math.cos(.12*v-.1),s0[1]+o+q*(46/v)+Math.sin(p.t*9-q*5+o*.02)*13*q*(v>1.5?1.5:1)]};
  for(const of of[10,0]){const P=[...Array(N+1)].map((_,j)=>pt(j,of));pl(P,24,O);pl(P,15,of?'#a5121f':'#ee2236')}p.neck=s0}
 grp([lF,foot(lF)],p.col);
 grp(k>1?[[[0,0],T],[[sh[0]-20,sh[1]+4],[sh[0]+20,sh[1]+4]],[[sh[0]-14,sh[1]+20],[2,-10]],[[sh[0]+16,sh[1]+20],[2,-10]]]:[[[0,0],T]],p.col);
 if(p.scarf){pl([[p.neck[0]-12,p.neck[1]+1],[p.neck[0]+12,p.neck[1]+1]],28,O);pl([[p.neck[0]-12,p.neck[1]+1],[p.neck[0]+12,p.neck[1]+1]],18,'#ee2236')}
 circ(hd[0],hd[1],36,p.col,p.out||O,6);
 grp([aF],p.col);if(p.eyes){for(const e of[4,24]){glow(p.eyes,hd[0]+e,hd[1]-4,26,1);g.save();g.translate(hd[0]+e,hd[1]-4);g.rotate(.35);g.fillStyle='#fff';g.beginPath();g.ellipse(0,0,8,4.5,0,0,7);g.fill();g.restore()}}
 g.restore();const R=(a)=>{const c=Math.cos(p.rot||0),s=Math.sin(p.rot||0),z=p.sc||1;return[p.x+(a[0]*c-a[1]*s)*z,p.y+(a[0]*s+a[1]*c)*z]};return{head:R(hd),hF:R(aF[2]),hB:R(aB[2]),sh:R(sh),fF:R(lF[2])}}
const joints=p=>{const T=[Math.sin(p.lean)*122,-Math.cos(p.lean)*122],hd=[T[0]+Math.sin(p.lean*1.25)*46,T[1]-Math.cos(p.lean*1.25)*46],sh=[T[0]*.93,T[1]*.93],q=[[[0,0],20],[sh,20],[hd,42]];
 for(const[a,o,l1,l2,d]of[[sh,[sh[0]+p.hF[0],sh[1]+p.hF[1]],62,62,p.eF||1],[sh,[sh[0]+p.hB[0],sh[1]+p.hB[1]],62,62,p.eB||1],[[0,0],p.fF,95,97,-1],[[0,0],p.fB,95,97,-1]]){const k=ik(a,o,l1,l2,d);q.push([k[1],17],[k[2],l1==95?32:17])}
 const c=Math.cos(p.rot||0),s=Math.sin(p.rot||0);return q.map(([a,r])=>[p.x+a[0]*c-a[1]*s,p.y+a[0]*s+a[1]*c,r])};
const lift=p=>{let m=0;for(const[x,y,r]of joints(p))m=Math.max(m,y+r*1.12-line(x));p.y-=m;return p};
const stepPos=(n,k=.12)=>[(n+k)*SW,ground(n)-29];const line=x=>ground(x/SW);
function walk(s,run=0,k=.12){const n=Math.floor(s+1e-6),f=cl(s-n),e=es(f),a=stepPos(n,k),p0=stepPos(n-1,k),p1=stepPos(n+1,k),lift=Math.sin(PI*f)*(34+run*26);const sw=[mix(p0[0],p1[0],e),mix(p0[1],p1[1],Math.pow(e,.5))-lift];
 const fl=ss(TOP-.5,TOP+1,s),hx=(s-.36+(k-.12))*SW,hy=ground(s-.55)-152-24*fl+Math.abs(Math.cos(PI*f))*7;const even=((n%2)+2)%2===0,r=q=>[q[0]-hx,q[1]-hy];const ph=Math.sin(PI*(s+.5));
 return{x:hx,y:hy,fF:r(even?a:sw),fB:r(even?sw:a),hF:[14+ph*(38+run*30),92-Math.abs(ph)*(14+run*40)],hB:[6-ph*(38+run*30),92-Math.abs(ph)*(14+run*40)],lean:.12+run*.3,eF:1,eB:1}}
const lp=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];
function strike(p,t){let h=null,bd=9;for(const q of HITS){const d=t-q[0];if(d>-.24&&d<.3&&Math.abs(d)<bd){bd=Math.abs(d);h=q}}if(!h)return p;const d=t-h[0],w=d<0?ss(-.24,-.12,d):1-ss(.12,.3,d),x=d<-.07?0:d<0?ei((d+.07)/.07):1,ty=h[1];
 const G=[[-30,34],[34,26]],A=(H0,H1)=>lp(H0,H1,x);
 if(ty=='punch'||ty=='punch2'){const f=ty=='punch';p[f?'hF':'hB']=lp(p[f?'hF':'hB'],A([-66,16],[126,-6]),w);p[f?'hB':'hF']=lp(p[f?'hB':'hF'],[34,20],w);p.lean=mix(p.lean,mix(-.1,.42,x),w)}
 if(ty=='kick'){p.fF=lp(p.fF,A([20,60],[176,-74]),w);p.lean=mix(p.lean,mix(.2,-.42,x),w);p.hF=lp(p.hF,[40,40],w);p.hB=lp(p.hB,A([20,50],[-88,44]),w)}
 if(ty=='upper'){p.hF=lp(p.hF,A([10,84],[58,-112]),w);p.hB=lp(p.hB,[24,40],w);p.lean=mix(p.lean,mix(.4,-.12,x),w);p.y-=x*w*46}
 if(ty=='spin'){const a=cl((d+.2)/.3);p.rot=(p.rot||0)+ (d<.12?es(a)*2*PI:0);p.fF=lp(p.fF,[176,-34],w*x);p.y-=Math.sin(PI*cl((d+.24)/.5))*80;p.hF=lp(p.hF,[30,40],w);p.hB=lp(p.hB,[-60,20],w)}
 if(ty=='smash'){p.hF=lp(p.hF,A([-40,-108],[120,44]),w);p.hB=lp(p.hB,A([-56,-100],[112,52]),w);p.lean=mix(p.lean,mix(-.35,.62,x),w);p.y-=(d<0?Math.sin(PI*cl((d+.24)/.24)*.5)*100*(1-x):0)}
 if(ty=='burst'){p.hF=lp(p.hF,A([26,26],[104,-66]),w);p.hB=lp(p.hB,A([20,30],[-104,-66]),w);p.lean=mix(p.lean,mix(.5,-.14,x),w)}
 return p}
const FALL=[[19.96,37],[20.5,33],[21.03,29.6],[21.74,26],[22.09,24.6],[22.8,23.6]];
function hero(t){let p;const run=t>25.6&&t<28.4?1:0;
 if(t>=19.96&&t<25.65){ // knocked down, tumble on accents, get up
  if(t<22.8){let i=0;while(i<4&&t>=FALL[i+1][0])i++;const a=FALL[i],b=FALL[i+1],u=(t-a[0])/(b[0]-a[0]),s=mix(a[1],b[1],i==4?eo(u):u),hgt=[190,120,95,34,0][i];p={x:(s-.1)*SW,y:ground(s)-46-Math.sin(PI*u)*hgt-(i==0?(1-u)*100:0),lean:.7,rot:-[0,3.6,6.6,10.6,11.6][i]-(FALL.slice(0),[3.6,3,4,1,1.5][i])*(i==4?eo(u):u),hF:[60,50],hB:[-10,-70],fF:[70,60],fB:[90,20]};}
  else{const u=ss(23.2,24.0,t),v=ss(24.3,25.05,t),s=23,q=walk(s),tr=t>23.3?Math.sin(t*46)*2.2*(1-v):0;p={x:(s+.5)*SW-20,y:ground(s-.5)-24};p={x:mix(p.x,q.x,v),y:mix(mix(p.y,p.y-46,u),q.y,v)+tr,rot:mix(mix(-13.1,-12.8,u),-12.566,v),lean:mix(mix(1.5,1.0,u),q.lean+.1,v),hF:lp(lp([78,34],[24,100],u),[30,70],v),hB:lp(lp([50,54],[6,98],u),[20,74],v),fF:lp(lp([-150,70],[34,60],u),q.fF,v),fB:lp(lp([-168,66],[-90,66],u),q.fB,v)}}
  if(t>25.2){const k=ss(25.2,25.5,t);p.hF=lp(p.hF,t<25.62?[20,70]:[90,60],k);p.hB=lp(p.hB,t<25.62?[-6,74]:[-84,60],k)}
 }else{p=walk(hs(t),run);
  if(t>14.7&&t<17.1){const k=ss(14.75,16,t);p.lean=mix(p.lean,.58,k);p.hF=lp(p.hF,[50,66+Math.sin(t*50)*3],k);p.hB=lp(p.hB,[-70,34+Math.sin(t*47)*3],k)}
  if(t>17.7&&t<18.8){const k=ss(17.7,17.9,t)*(1-ss(18.65,18.8,t));p.hF=lp(p.hF,[50,-6],k);p.hB=lp(p.hB,[44,14],k);p.lean+=Math.sin(t*28)*.05*k}
  if(t>30.72&&t<31.3){const k=ss(30.72,30.9,t);p.y-=Math.sin(PI*cl((t-30.7)/.72))*170;p.hF=lp(p.hF,[-70,-60],k);p.hB=lp(p.hB,[50,10],k);p.lean=mix(p.lean,-.3,k);p.fF=lp(p.fF,[60,80],k);p.fB=lp(p.fB,[-40,120],k)}
  if(t>33.1){const k=es(cl((t-33.1)/.36));p.hF=lp(p.hF,[108,0],k*(1-ss(34.4,35,t)))}
  p=strike(p,t)}
 if(t>=19.96&&t<25.1){const o=p.y;lift(p);if(t>24.3)p.y=mix(p.y,o,ss(24.3,25.05,t))}p.t=t;p.wind=run?2.2:t>31.3?.8:1;p.scarf=1;p.col='#fbfbff';p.far='#a9abb8';return p}
function tempt(t){const s=ts(t),q=walk(s,0,.55);let p={x:q.x,y:q.y-6,lean:-.14+Math.sin(t*2.1)*.03,sc:1.06,flip:1,fF:q.fB,fB:q.fF,hF:[-52,70],hB:[-34,60],eF:-1,eB:-1,t};
 for(const o of OBJ){const d=t-o[1];if(d>-.42&&d<.55){const up=ss(-.42,-.2,d)*(1-ss(-.08,.02,d)),th=ss(-.08,.02,d)*(1-ss(.25,.55,d));p.hF=lp(lp(p.hF,[-14,-112],up),[-118,-14],th);p.hB=lp(lp(p.hB,[24,-112],up),[-112,8],th);p.lean=mix(p.lean,-.42,th);p.cast=Math.max(p.cast||0,up,th)}}
 for(const[a,b]of[[13.95,14.5],[17.25,17.9]]){const k=ss(a,a+.2,t)*(1-ss(b,b+.25,t));p.hF=lp(p.hF,[-100,-60],k);p.hB=lp(p.hB,[-90,-30],k);p.cast=Math.max(p.cast||0,k)}
 {const k=ss(19.3,19.5,t)*(1-ss(19.85,19.93,t)),z=ss(19.85,19.93,t)*(1-ss(20.6,21,t));p.hF=lp(lp(p.hF,[-20,-116],k),[-122,10],z);p.hB=lp(lp(p.hB,[30,-114],k),[-116,30],z);p.lean+=.2*k-.5*z;p.cast=Math.max(p.cast||0,k,z);p.big2=k}
 if(t>28.3){for(const h of[28.49,29.02,29.55,30.27,30.62]){const d=t-h;if(d>0&&d<.45){const k=(1-d/.45);p.lean+=.75*k;p.hF=lp(p.hF,[60,-50],k);p.hB=lp(p.hB,[80,-20],k)}}if(t>30.27){const u=(t-30.27)/1.06;p.y-=Math.sin(PI*u*.55)*190;p.rot=u*1.1;p.fF=[-60,110];p.fB=[-20,140];p.hF=[-60,60];p.hB=[70,40]}}
 if(t>28.3)lift(p);return p}
// ---- fx
const DUST=[...Array(46)].map((_,i)=>[rnd(i)*1500,rnd(i+99)*2300,.3+rnd(i+7)*.8,rnd(i+5)*7]);
function shards(n,X,Y,d,sd,pow=1,rot=0,sc=1){const cR=Math.cos(rot)*sc,sR=Math.sin(rot)*sc;const s=S[n],nx=5,ny=6,cw=s.w/nx,ch=s.h/ny,J=(i,j,k)=>(i==0||j==0||i==nx&&k==0||j==ny&&k==1)?0:(rnd(i*7+j*13+k*31+sd)-.5)*.8;const P=(i,j)=>[i*cw+(i%nx?J(i,j,0)*cw:0),j*ch+(j%ny?J(i,j,1)*ch:0)];
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const q=[P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1)],cx=(i+.5)*cw,cy=(j+.5)*ch,r=rnd(i*5+j*17+sd),r2=rnd(i*3+j*29+sd+4);const vx=(260+r*900+(cx-s.w/2)*1.2)*pow,vy=(-(r2*900)-120+(cy-s.h*.6)*1.8)*pow,dr=(1-Math.exp(-d*2.2))/2.2;const ax=cx-s.ox,ay=cy-s.oy,x=X+ax*cR-ay*sR+vx*dr,y=Y+ax*sR+ay*cR+vy*dr+900*d*d;g.save();g.globalAlpha*=1-ss(.75,1.25,d);g.translate(x,y);g.rotate(rot+(r-.5)*16*dr);g.scale(sc,sc);g.beginPath();q.forEach((a,k)=>g[k?'lineTo':'moveTo'](a[0]-cx,a[1]-cy));g.closePath();g.clip();g.drawImage(s.c,-cx,-cy,s.w,s.h);if(d<.1){g.globalAlpha*=.75*(1-d/.1);g.drawImage(s.m,-cx,-cy,s.w,s.h)}g.restore()}}
function burst(x,y,d,pw,col,sd){if(d<0||d>1)return;const k=1-d;glow(col,x,y,(240+pw*130)*(1-.4*d),.8*(1-ss(0,.35,d)));glow('whi',x,y,90+pw*50,1-ss(0,.12,d));
 g.save();g.globalCompositeOperation='lighter';const rg=col=='gold'?'255,214,130':col=='pink'?'255,130,190':col=='pur'?'205,120,255':'255,240,215';
 if(d<.42){const u=d/.42;g.strokeStyle=`rgba(${rg},${.8*(1-u)})`;g.lineWidth=16*(1-u)+1;g.beginPath();g.ellipse(x,y,eo(u)*250*pw+20,eo(u)*250*pw+20,0,0,7);g.stroke()}
 if(d<.26){const u=d/.26,n=10+pw*5|0;for(let i=0;i<n;i++){const a=(i+rnd(sd+i))/n*2*PI,r0=60+eo(u)*(170+rnd(i+sd*2)*260)*Math.sqrt(pw),l=(120+rnd(i+sd)*230)*(1-u);g.strokeStyle=`rgba(255,250,235,${.9*(1-u)})`;g.lineWidth=2+rnd(i*3+sd)*5;g.beginPath();g.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0);g.lineTo(x+Math.cos(a)*(r0+l),y+Math.sin(a)*(r0+l));g.stroke()}}
 const n=16+pw*16|0;for(let i=0;i<n;i++){const a=rnd(i+sd*3)*7,v=(250+rnd(i*7+sd)*900)*Math.sqrt(pw),dr=(1-Math.exp(-d*3))/3,q=cl(1-d/(.45+rnd(i)*.5));if(q<=0)continue;const px=x+Math.cos(a)*v*dr,py=y+Math.sin(a)*v*dr+520*d*d;g.fillStyle=`rgba(${rg},${q})`;g.beginPath();g.arc(px,py,(2+rnd(i*9)*5)*q+.6,0,7);g.fill()}g.restore()}
function smoke(x,y,d,col,sd,r=1,life=.9){if(d<0||d>life)return;for(let i=0;i<9;i++){const a=rnd(i+sd)*7,q=d/life;glow(col,x+Math.cos(a)*110*r*eo(q)*(.5+rnd(i)),y+Math.sin(a)*90*r*eo(q)*(.5+rnd(i+3))-50*q,(70+rnd(i+sd*2)*90)*r*(.6+q),.55*(1-q)*(1-q))}}
let CC=null,TQ=0;const HWD={phone:88,bed:182,pc:165,slot:135},SLP=-Math.atan(SH/SW);const disc=(x,y,r,t)=>{g.save();g.globalCompositeOperation='lighter';glow('pur',x,y,r*1.5,.55);for(const[k,w]of[[1,7],[.78,3]]){g.strokeStyle=`rgba(205,120,255,${.85*k})`;g.lineWidth=w;g.beginPath();g.ellipse(x,y,r*k,r*.17*k,0,0,7);g.stroke()}for(let i=0;i<9;i++){const a=i/9*6.283+t*1.6;g.fillStyle='#f0d0ff';g.beginPath();g.arc(x+Math.cos(a)*r*.89,y+Math.sin(a)*r*.15,4,0,7);g.fill()}g.restore()};
const label=(s,x,y,z=34,f='#fff')=>{g.font=`400 ${z}px Rus`;g.letterSpacing='3px';const hw=g.measureText(s).width/2+34/CC.z,L=CC.x-W/2/CC.z+hw,R=CC.x+W/2/CC.z-hw;g.save();g.shadowColor=f=='#fff'?'rgba(150,190,255,.9)':f;g.shadowBlur=22;tx(s,cl(x,L,R),y,z,f,0,3);g.restore();tx(s,cl(x,L,R),y,z,f,9,3)};
const lastAcc=t=>{let m=9;if(t>8.5&&t<33.6)for(let k=3;k<12;k++)for(const o of[0,.53,1.066,1.777,2.13]){const d=t-(B(k)-.0+o);if(d>=0&&d<m)m=d}return m};
const F=t=>{ // focus point for camera
 const h=hero(t),e=tempt(Math.min(t,31.33));return[h,e]};
function cam(t){let x=0,y=0,n=0;for(let i=-4;i<=4;i++){const s=(t+i*.06>19.96&&t+i*.06<25.65)?0:0;let q;const u=t+i*.06;if(u>=19.96&&u<25.65){const f=key(FALL,u);q=[(f-.1)*SW,ground(f)-140]}else{const f=hs(u);q=[(f-.1)*SW,ground(f-.55)-152]}x+=q[0];y+=q[1];n++}x/=n;y/=n;
 let z=key([[0,2.5],[.25,2.3],[1.15,1,eo],[2.7,1.06],[2.95,1.16,eo],[3.6,1.02,es],[5.5,1.05],[5.8,1.18,eo],[6.4,1,es],[7.5,1.05,es],[8.55,1.62,es],[8.68,.96,eo],[11,1],[11.5,1.06,eo],[13.1,1.16,es],[13.35,.96,eo],[14.2,.98],[16.6,1.14,es],[17.05,1.24,es],[17.25,.98,eo],[18.7,1.12,es],[19.2,1.12],[19.5,.93,es],[19.96,.93],[20.1,1.04,eo],[22.2,1.05,es],[23.4,1.42,es],[25.4,1.66,es],[25.72,.98,eo],[28.2,.98],[28.55,1.2,eo],[30.6,1.12,es],[31.25,1.5,es],[31.42,.88,eo],[33.3,1.06,es],[34,1.14,es],[36.4,1.2]],t);
 const ox=key([[0,20],[.25,30],[1.15,262,eo],[7.5,262],[8.55,120,es],[8.7,262,eo],[14.1,225],[14.6,-110,es],[17,-90],[17.3,170,eo],[19.4,240,es],[20.4,60,es],[25.5,10],[25.8,235,eo],[28.4,130,es],[31.3,150],[31.9,190,es],[33.4,100,es]],t),oy=key([[0,-120],[.25,-120],[1.15,-110],[7.5,-110],[8.55,-70,es],[8.7,-110],[19.4,-150,es],[20.4,-60,es],[22.8,0],[25.6,-60,es],[28,-110,es],[31.4,-90],[33.4,-110,es]],t);
 let sx=0,sy=0,r=0;for(const[h,a]of SHK){const d=t-h;if(d>=0&&d<.6){const k=a*13*Math.exp(-d*7.5);sx+=Math.sin(d*92+h)*k;sy+=Math.cos(d*77+h*2)*k;r+=Math.sin(d*60+h)*k*.0011}}
 if(t>19.35&&t<19.96){const k=(t-19.35)*9;sx+=Math.sin(t*90)*k;sy+=Math.cos(t*83)*k}
 z*=1.12;z*=1+.02*Math.exp(-lastAcc(t)*9);return{x:x+ox+sx,y:y+oy+sy,z,r}}
function bg(c,t){const lit=ss(31.33,33.2,t),dk=ss(22,23.2,t)*(1-ss(25.55,25.7,t)),au=ss(25.6,25.75,t);g.fillStyle=lg(0,0,0,H,'#05060f','#0d1020','#090a12');g.fillRect(0,0,W,H);
 for(let L=0;L<2;L++){const par=.12+L*.14,per=250-L*40;const off=c.x*par*c.z;for(let i=-1;i<8;i++){const id=i+Math.floor(off/per),x=id*per-off+rnd(id+L*50)*80,w=90+rnd(id*3+L)*110;const a=(.10+rnd(id*5+L)*.13);g.fillStyle=lg(x,0,x+w,0,`rgba(70,74,112,0)`,`rgba(72,76,116,${a})`,`rgba(30,32,52,${a})`,'rgba(20,20,40,0)');g.fillRect(x,0,w,H)}}
 {const mx=W*.7-c.x*.03%200,my=H*.2;glow('blue',mx,my,720,.34*(1-dk));g.save();g.globalAlpha=.9*(1-dk*.7);const q=g.createRadialGradient(mx-40,my-40,20,mx,my,170);q.addColorStop(0,lit>.1?'#fff2cf':'#dcd6ff');q.addColorStop(1,lit>.1?'#caa66a':'#6d62b8');circ(mx,my,168,q);g.globalAlpha=.18;circ(mx-50,my+20,34,'#3a3270');circ(mx+56,my-46,24,'#3a3270');circ(mx+30,my+66,40,'#3a3270');g.restore()}
 for(let L=0;L<2;L++){const p=.10+L*.13,sw=70+L*26,sh=46+L*18,ox=c.x*p,by=H*(.50+L*.13)-(-c.y*p-ox*sh/sw)*0;g.fillStyle=['#11142a','#0c0f20'][L];g.beginPath();g.moveTo(-60,H);const n0=Math.floor(ox/sw)-1;for(let n=n0;n<n0+W/sw+4;n++){const x=n*sw-ox,y=by+(L?1:-1)*((n*sw-ox-W/2)*sh/sw)*(L?-.9:-.8)*(L?1:-1);const yy=Math.round(y/sh)*sh;g.lineTo(x,yy);g.lineTo(x+sw,yy)}g.lineTo(W+60,H);g.fill()}
 for(let i=0;i<7;i++){const x=((i*260+t*(10+i*3)-c.x*.2)%1700+1700)%1700-300;glow('blue',x,H*(.60+.05*(i%3)),330,.085)}
 glow('pur',W*.86,H*.3,620,.16*(1-au)*(1-lit)+.05);if(au)glow('gold',W*.5,H*.45,900,.13*au);
 if(dk){g.fillStyle=`rgba(0,0,4,${.55*dk})`;g.fillRect(0,0,W,H)}}
function stairs(c,t){const n0=Math.floor((c.x-900/c.z)/SW)-1,n1=Math.min(TOP,Math.ceil((c.x+900/c.z)/SW)+1),d=[-52,-34],lit=ss(31.33,33.2,t);
 const P=(q)=>{g.beginPath();q.forEach((a,i)=>g[i?'lineTo':'moveTo'](...a));g.closePath()};
 // side wall
 g.beginPath();g.moveTo(n0*SW,ground(n0)+2400);for(let n=n0;n<=n1;n++){g.lineTo(n*SW,ground(n));g.lineTo((n<TOP?n+1:n+40)*SW,ground(n))}g.lineTo((n1+41)*SW,2400+ground(n0));g.closePath();const wy=ground(c.x/SW);g.fillStyle=lg(0,wy-100,0,wy+900,'#1d202e','#12141f','#0a0b12');g.fill();
 g.save();g.clip();g.strokeStyle='rgba(120,128,170,.05)';g.lineWidth=3;for(let r=Math.floor((wy-700)/90);r<(wy+1100)/90;r++){g.beginPath();g.moveTo((n0-1)*SW,r*90);g.lineTo((n1+20)*SW,r*90);g.stroke();for(let q=n0-1;q<n1+20;q+=2){const x=(q+(r&1))*SW;g.beginPath();g.moveTo(x,r*90);g.lineTo(x,r*90+90);g.stroke()}}for(let k=Math.floor(n0/6)-2;k<n1/6+4;k++){const x=(k*6+3.2)*SW,y=ground(k*6+3.2)+330;if(k*6>TOP+2)continue;const fl=.85+.15*Math.sin(t*13+k*4)*Math.sin(t*7+k);g.fillStyle='#07080e';g.beginPath();g.moveTo(x-74,y+240);g.lineTo(x-74,y);g.arc(x,y,74,PI,0);g.lineTo(x+74,y+240);g.closePath();g.fill();g.strokeStyle='#30344c';g.lineWidth=14;g.stroke();const lc=lit>.3||t>25.6&&t<31.4?'gold':'pur';glow(lc,x,y+70,300,.55*fl);glow(lc,x,y+70,120,.8*fl);rr(x-20,y+92,40,60,6,'#1b1d2b','#3a3f5a',5);g.fillStyle=lc=='gold'?'#ffe7a8':'#e6c0ff';g.beginPath();g.moveTo(x-15,y+92);g.quadraticCurveTo(x-20,y+58,x+Math.sin(t*9+k)*5,y+22-8*fl);g.quadraticCurveTo(x+20,y+58,x+15,y+92);g.fill()}
 for(let n=n0;n<=n1;n++){g.fillStyle=lg(0,ground(n),0,ground(n)+110,'rgba(170,176,225,.20)','rgba(170,176,225,0)');g.fillRect(n*SW,ground(n),SW+1,110)}g.restore();
 for(let n=n1;n>=n0;n--){const x=n*SW,y=ground(n),x2=n<TOP?x+SW:x+4200,y0=y+SH;const e=1-.12*(n&1);
  P([[x,y],[x2,y],[x2+d[0],y+d[1]],[x+d[0],y+d[1]]]);const m=(v)=>Math.round(v*e);g.fillStyle=lg(x+d[0],0,Math.min(x2,x+600),0,`rgb(${m(146+lit*70)},${m(144+lit*60)},${m(160+lit*10)})`,`rgb(${m(86+lit*80)},${m(86+lit*66)},${m(104+lit*20)})`);g.fill();
  P([[x,y0],[x,y],[x+d[0],y+d[1]],[x+d[0],y0+d[1]]]);g.fillStyle=lg(0,y+d[1],0,y0,`rgb(${m(84+lit*50)},${m(80+lit*40)},${m(96)})`,'#23242f');g.fill();
  g.strokeStyle='rgba(8,8,14,.9)';g.lineWidth=3;g.stroke();
  g.strokeStyle=lit>.02?`rgba(255,232,180,.95)`:'rgba(236,222,190,.9)';g.lineWidth=4.5;g.beginPath();g.moveTo(x+d[0],y+d[1]);g.lineTo(x,y);g.lineTo(x2,y);g.stroke()}
}
function girl(x,y,t){g.save();g.translate(x,y);g.lineCap=g.lineJoin='round';const sw=Math.sin(t*3)*4;const L=(P,w,c)=>{pl(P,w+10,O);pl(P,w,c)};L([[-8,-130],[-14,-60],[-16,-6],[4,-4]],17,'#f0d9cf');L([[10,-130],[16,-60],[16,-6],[36,-4]],17,'#f0d9cf');
 g.beginPath();g.moveTo(-26,-262);g.quadraticCurveTo(-70+sw,-190,-48,-150+sw);g.quadraticCurveTo(-20,-180,0,-250);g.fillStyle='#4a2418';g.fill();g.strokeStyle=O;g.lineWidth=6;g.stroke();
 g.beginPath();g.moveTo(-15,-248);g.lineTo(17,-248);g.lineTo(46,-120);g.lineTo(-42,-120);g.closePath();g.fillStyle=lg(0,-250,0,-120,'#ff4f97','#c01e63');g.fill();g.stroke();
 circ(2,-290,35,'#f7e4db',O,6);g.beginPath();g.arc(0,-294,38,PI*.85,PI*1.98);g.quadraticCurveTo(0,-318,-36,-262);g.closePath();g.fillStyle='#4a2418';g.fill();g.lineWidth=6;g.stroke();L([[4,-236],[46,-206],[84,-232]],15,'#f0d9cf');rr(80,-262,20,36,5,'#22222c',O,4);circ(16,-288,4,O);circ(30,-288,4,O);g.restore();return[x+88,y-240]}
function bubble(s,x,y,k){if(k<=0)return;g.save();g.translate(x,y);g.scale(k,k);g.font='600 34px Inter';const w=g.measureText(s).width+52;rr(-w/2,-34,w,68,30,'#ff4f97',O,6);g.font='600 34px Inter';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(s,0,2);g.restore()}
function ghost(x,y,t,nm,rot=0){const p={x,y,lean:.5,rot,sc:1.05,hF:[96,10],hB:[88,30],fF:[-24,170],fB:[-60,150],t,col:'rgba(40,26,92,.75)',far:'rgba(30,20,70,.7)',out:'#9a7bff'};g.save();const f=fig(p);glow('blue',x+30,y-90,190,.35);circ(f.head[0]+12,f.head[1]-4,6,'#fff');circ(f.head[0]+28,f.head[1]-4,6,'#fff');g.restore();label(nm,f.head[0]-120,f.head[1]-40,36,'#cfc2ff')}
let GS=null;
function scene(t){const c=cam(TQ);CC=c;g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;bg(c,t);
 g.save();g.translate(W/2,H*.47);g.rotate(c.r);g.scale(c.z,c.z);g.translate(-c.x,-c.y);
 const lit=ss(31.33,32.6,t),topy=ground(TOP);
 if(t>30.5){const dx=(TOP+7.4)*SW;g.save();g.globalCompositeOperation='lighter';const a=.12+.88*lit;for(let i=0;i<6;i++){const w=90+i*62;g.fillStyle=lg(0,topy-2300,0,topy,`rgba(255,226,160,${.02*a})`,`rgba(255,226,160,${.17*a})`);g.beginPath();g.moveTo(dx-w*.6,topy-2300);g.lineTo(dx+w*.6,topy-2300);g.lineTo(dx+w*1.5,topy);g.lineTo(dx-w*1.5,topy);g.fill()}g.restore();glow('gold',dx,topy-250,950*a,.75*a);glow('whi',dx,topy-220,460*a,.7*a)}
 stairs(c,t);const h=hero(t);const shd=(x,y,a)=>{g.fillStyle=`rgba(0,0,6,${a})`;g.beginPath();g.ellipse(x,y,46,10,-.12,0,7);g.fill()};if(t<19.96||t>25.1){const s=hs(t),n=Math.floor(s+1e-6);shd((n+.3)*SW,ground(n)-15,.5)}if(t<30.2){const s=ts(t),n=Math.floor(s+1e-6);shd((n+.42)*SW,ground(n)-15,.45)}
 // tempter
 if(t<31.33){const p=tempt(t),z=1;p.col='#8470b8';p.far='#54467a';p.out='#120c20';p.eyes='pur';glow('pur',p.x,p.y-90,300,.42+(p.cast||0)*.4);for(let i=0;i<7;i++){const q=(t*.7+i/7)%1;glow('pur',p.x+Math.sin(i*9+t*2)*46+q*40,p.y+130-q*330,60*(1-q)+20,.35*Math.sin(PI*q))}
  const f=fig(p);if(p.cast){glow('pur',f.hF[0],f.hF[1],130*p.cast,1);glow('pur',f.hB[0],f.hB[1],130*p.cast,1);glow('whi',f.hF[0],f.hF[1],40*p.cast,1);glow('whi',f.hB[0],f.hB[1],40*p.cast,1)}
  if(p.big2){const X=(f.hF[0]+f.hB[0])/2,Y=(f.hF[1]+f.hB[1])/2-70;glow('pur',X,Y,360*p.big2,1);glow('pur',X,Y,230*p.big2,1);glow('whi',X,Y,120*p.big2+Math.sin(t*70)*12,1)}
  label('СОБЛАЗН',f.head[0]+(t>28.3?40:0),f.head[1]-74-(p.big2||0)*150,34,'#dcc2ff');
  if(t>19.9&&t<20.12){const u=(t-19.9)/.22;const a=f.hF,b=[36.9*SW,ground(37)-210];g.save();g.globalCompositeOperation='lighter';for(const[w,q]of[[90,.35],[46,.7],[18,1]]){pl([a,b],w*(1-u*.7),`rgba(${w<20?'255,240,255':'190,80,255'},${q*(1-u)})`)}g.restore()}}
 // objects
 let lb=[];
 OBJ.forEach((o,i)=>{const[n,t0,t1,off,fl]=o,d=t-t0,e=t-t1;if(d<-.05||e>1.3)return;const s1=hs(t1);let X,Y,R0=0,LX=0;
  if(fl==1){const p1=[(s1+1.25)*SW,ground(s1)-265],T=tempt(t0),p0=[T.x-120,T.y-150],u=cl(d/(t1-t0));X=mix(p0[0],p1[0],u);Y=mix(p0[1],p1[1],u)-Math.sin(PI*u)*120}else{const hw=HWD[n];const u=fl==2?1:ss(t0+Math.min(.45,(t1-t0)*.1),t1-.06,t),tq=Math.min(t,t1);X=mix((ts(tq)+.07)*SW-135-hw,(hs(tq)-.36)*SW+95+hw,u);LX=X;if(n=='bed'){Y=line(X)-20;R0=SLP}else Y=line(X+hw)-34+(fl?0:Math.sin(t*3+i)*7)}
  if(e<0){const sp=S[n];let k=fl==1?back(d/.16):back(d/.32),dy=0,rot=fl==1?d*9:R0;if(fl==2){k=1;dy=-1500*(1-cl(d/.34))**1;if(d>.34){for(const q of[11.97,12.5]){const v=t-q;if(v>0&&v<.35)rot+=.1*Math.exp(-v*9)*Math.cos(v*30)}}}
   else if(!fl&&d>.3)rot=R0+Math.sin(d*5)*.012;if(fl!=1&&n!='bed'&&k>0){disc(X,Y+dy+16,HWD[n]*1.15*k,t)}glow(fl==1?'pur':'pur',X,Y-(fl==1?0:150),fl==1?170:300*cl(1.6-d),.6*cl(1.4-d));g.save();g.translate(X,Y+dy);g.rotate(rot);g.scale(k*(n=='bed'?.8:1),k*(n=='bed'?.8:1));g.drawImage(sp.c,-sp.ox,-sp.oy,sp.w,sp.h);
   if(fl==2&&t>11.97){g.strokeStyle='#120308';g.lineWidth=7;const n2=t>12.5?9:4;for(let q=0;q<n2;q++){let x=-30,y=-250+(q>4?90:0),a=q*1.45;g.beginPath();g.moveTo(x,y);for(let z=0;z<3;z++){x+=Math.cos(a+rnd(q+z*3)-.5)*38;y+=Math.sin(a+rnd(q*4+z)-.5)*42;g.lineTo(x,y)}g.stroke()}}g.restore();
   if(LAB[n]&&!fl||fl==2)if(t<20)lb.push([LAB[n],X+40,line(X)+dy+(n=='bed'?190:210),ss(.1,.3,d),'#ffd76a',46]);if(fl!=1)smoke(X,Y-130,d,'pur',i,1.5);else smoke(X,Y,d%.3,'pur',i,.6,.3)}
  else{shards(n,X,Y,e,i*11+3,fl==1?.8:t1==8.6?1.35:1,R0,n=='bed'?.8:1);
   if(n=='slot'){g.save();for(let q=0;q<34;q++){const a=-PI*rnd(q+i)*.95,v=400+rnd(q*3)*1100,dr=(1-Math.exp(-e*1.6))/1.6,x=X+Math.cos(a)*v*dr,y=Y-200+Math.sin(a)*v*dr+1000*e*e;g.save();g.globalAlpha=1-ss(.8,1.25,e);g.translate(x,y);g.scale(Math.cos(e*14+q),1);circ(0,0,17,'#ffcf4a','#a86c00',5);g.restore()}g.restore()}}});
 // the ex
 if(t>13.9&&t<17.6){const gs=29.7,X=gs*SW,Y=ground(30)-4,a=1-ss(17.12,17.4,t),k=back((t-13.95)/.3);if(a>0){g.save();g.globalAlpha=a;g.translate(X,Y);g.scale(k,k);girl(0,0,t);g.restore();lb.push(['БЫВШАЯ',X,Y-372,a*ss(14.1,14.3,t),'#ffb3d2'])}smoke(X,Y-160,t-13.95,'pink',5,1.6);smoke(X,Y-170,t-17.12,'pink',8,2.2,.5);
  const ms=[[14.28,'привет)',40,-470],[14.81,'как ты?',200,-590],[15.35,'скучаю…',40,-690],[16.06,'приедешь? ❤',210,-800]];
  const hn=[X+88,Y-240],tg=[[h.x-10,h.y-60],[h.x+4,h.y-112],[h.x-26,h.y+20],[h.x+8,h.y-90]];g.save();g.globalCompositeOperation='lighter';ms.forEach((m,i)=>{const d=t-m[0];if(d<0)return;const u=eo(cl(d/.18)),e=t-17.12;if(e>.3)return;const b=lp(hn,tg[i],u),mx=(hn[0]+b[0])/2,my=(hn[1]+b[1])/2+18*Math.sin(t*22+i)*(t>16.4?.5:1)*(1-ss(15.8,17,t)*.7);for(const[w,q]of[[18,.25],[7,.9]]){g.strokeStyle=`rgba(255,110,180,${q*(e>0?1-e/.3:1)})`;g.lineWidth=w;g.beginPath();if(e>0){const r=e*900;g.moveTo(...hn);g.quadraticCurveTo(mx-r*.4,my-r*.5,mx-r*.5,my+r*.4);g.stroke();g.beginPath();g.moveTo(...b);g.quadraticCurveTo(mx+r*.3,my-r*.7,mx+r*.2,my+r*.3)}else{g.moveTo(...hn);g.quadraticCurveTo(mx,my,...b)}g.stroke()}});g.restore();
  ms.forEach((m,i)=>{const d=t-m[0];if(d>0&&t<17.12)bubble(m[1],X+m[2]-(i%2)*70,Y+m[3]+Math.sin(t*3+i)*6,back(d/.22))})}
 // ghosts
 const gA=(t>17.45&&t<18.9),gB=(t>17.95&&t<19.25);if(gB){const k=es(cl((t-17.95)/.24));ghost(mix(h.x-460,h.x-140,k),line(h.x-60)-190+(1-k)*120+Math.sin(t*20)*4,t,'ЛЕНЬ')}
 // hero aura
 const au=ss(25.6,25.7,t)*(1-ss(31.6,32.4,t))+.35*ss(24.4,25.5,t)*(t<25.6?1:0);if(au>0){glow('gold',h.x+10,h.y-60,330,.7*au);if(t>25.65)for(let i=1;i<6;i++){const u=t-i*.035;if(u<25.65||t>31.33)break;const q=hero(u);q.al=.2*(1-i/6);q.col=q.far='#ffc65a';q.out='#ffb030';q.scarf=0;g.save();g.globalCompositeOperation='lighter';fig(q);g.restore()}for(let i=0;i<14;i++){const q=(t*1.5+rnd(i))%1;glow('gold',h.x+(rnd(i+3)-.5)*170-q*40,h.y+150-q*420,26*(1-q)+6,.8*au*Math.sin(PI*q))}}
 glow('whi',h.x,h.y-60,260,.13);
 // future self
 if(t>31.33){const s=57.1,X=(s-.1)*SW,k=ss(31.5,32.6,t);const br=Math.sin(t*2)*3,tp=ground(TOP);const fx=ss(33.1,33.46,t)*(1-ss(34.4,35,t));const p={x:-X,y:tp-190+br,sc:1.06,lean:.02,big:1.34,hF:lp([40,86],[112,-6],fx),hB:[-34,90],fF:[24,166-br],fB:[-30,166-br],t,scarf:1,wind:1.3,col:'#fff6dc',far:'#e3c98d',out:'#3a2608',al:k};glow('gold',X,tp-230,420,.55*k);g.save();g.scale(-1,1);const f=fig(p);g.restore();lb.push(['ТЫ ЧЕРЕЗ ГОД',X+(-f.head[0]-X),f.head[1]-84,k,'#ffe3a0',40]);
  const d=t-33.46;if(d>0){burst((h.x+X)/2+4,h.y-112,d,1.1,'gold',9)}}
 const f=fig(h);
 if(gA){const k=es(cl((t-17.45)/.2)),x=mix(h.x+460,h.x+150,k),y=line(h.x+215)-180-(1-k)*260+Math.sin(t*23)*4;g.save();g.translate(x,0);g.scale(-1,1);const p={x:0,y,lean:.45,sc:1.05,hF:[96,50],hB:[88,70],fF:[-24,170],fB:[-60,150],t,col:'rgba(40,26,92,.8)',far:'rgba(30,20,70,.7)',out:'#9a7bff'};const q=fig(p);circ(q.head[0]+12,q.head[1]-4,6,'#fff');circ(q.head[0]+28,q.head[1]-4,6,'#fff');g.restore();glow('blue',x-30,y-90,190,.35);lb.push(['СТРАХ',x+70,y-215,1,'#cfc2ff',36])}
 for(const[q,sx,c2]of[[18.9,1,'blue'],[19.25,-1,'blue']]){const d=t-q;if(d>=0&&d<1){const X=hs(q)*SW,Y=ground(hs(q))-260;if(d<.6){g.save();g.globalAlpha=1-d/.6;const p={x:X+sx*(120+d*1500),y:Y+80-d*900+1500*d*d,rot:sx*d*14,lean:.3,hF:[70,-60],hB:[-60,-60],fF:[60,130],fB:[-60,130],t,col:'rgba(40,26,92,.8)',far:'rgba(30,20,70,.7)',out:'#b49bff'};fig(p);g.restore()}smoke(X+sx*130,Y+80,d,'blue',q,1.8)}}
 if(!(t>17.6&&t<19.2)&&!(t>7.75&&t<8.7)&&t<34.1){const hq=hero(TQ),J=joints(hq)[2];label('ДИСЦИПЛИНА',J[0],(TQ>19.96&&TQ<24.6?Math.min(J[1],hq.y-60):J[1])-70,34)};
 lb.forEach(l=>{g.save();g.globalAlpha=cl(l[3]);label(l[0],l[1],l[2],l[5]||38,l[4]||'#ffd76a');g.restore()});
 // impacts
 HITS.forEach((q,i)=>{const d=t-q[0];if(d<0||d>1)return;const s=hs(q[0]),k=q[1],at=k=='burst'?[0,-250]:k=='upper'?[80,-390]:[165,-265];burst(s*SW+at[0],ground(s)+at[1]+20,d,q[2],k=='burst'?'pink':t>25.6?'gold':'whi',i+1)});
 burst((36.9)*SW,ground(37)-210,t-19.96,2.4,'pur',77);burst(23*SW,ground(23)-150,t-25.65,2.2,'gold',78);
 {const d=t-11.44;if(d>0&&d<.7){const X=(hs(13.22)+2.4)*SW;for(let i=0;i<10;i++){const a=(i/9-.5)*2;glow('whi',X+a*330*eo(d/.7),ground(30)-20-40*d,80,.22*(1-d/.7))}}}
 for(const[a,b]of FALL.slice(1,5)){const d=t-a;if(d>=0&&d<.6)for(let i=0;i<8;i++)glow('whi',b*SW+(i-4)*42*eo(d/.6),ground(b)-20-60*d*rnd(i),60,.25*(1-d/.6))}
 if(t>31.33&&t<32.9){const d=t-31.33;for(let i=0;i<60;i++){const a=rnd(i)*7,v=300+rnd(i*3)*1500,dr=(1-Math.exp(-d*2))/2;const x=51.5*SW+Math.cos(a)*v*dr,y=ground(51)-380+Math.sin(a)*v*dr+300*d*d;g.save();g.globalAlpha=1-ss(.6,1.5,d);g.translate(x,y);g.rotate(a+d*9);g.fillStyle=['#6b5a93','#b45cff','#3b2c5c'][i%3];g.beginPath();g.moveTo(-16,-10);g.lineTo(18,-4);g.lineTo(-4,16);g.fill();g.restore()}smoke(51.5*SW,ground(51)-380,d,'pur',3,4,.9)}
 g.restore();
 // screen space
 const lk=ss(31.4,33,t);DUST.forEach((q,i)=>{const x=((q[0]-c.x*q[2]*.5+Math.sin(t+q[3])*20)%1300+1300)%1300-110,y=((q[1]-c.y*q[2]*.5+t*(14-60*lk)*q[2])%2100+2100)%2100-90;circ(x,y,1.6+q[2]*2,`rgba(${lk>.3?'255,225,160':'200,205,240'},${.12+.3*q[2]*(.6+.4*Math.sin(t*2+q[3]))*(.6+lk)})`)});
 const q=g.createRadialGradient(W/2,H*.47,520,W/2,H*.47,1250);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,4,.78)');g.fillStyle=q;g.fillRect(0,0,W,H);
 for(const[h,a,f,col]of[[8.6,.75,.3,'255,255,255'],[17.12,.4,.22,'255,140,200'],[19.96,.75,.35,'190,90,255'],[25.65,.6,.3,'255,205,110'],[31.33,1,.9,'255,250,235'],[13.22,.3,.15,'255,255,255']]){const d=TQ-h+.001;if(d>=((h==8.6||h==19.96||h==31.33)?.066:0)&&d<f){g.fillStyle=`rgba(${col},${a*(1-d/f)**2})`;g.fillRect(0,0,W,H)}}
 if(t>.75&&t<2.85){const a=ss(.75,.95,t)*(1-ss(2.6,2.85,t)),k=1.35-.35*back((t-.75)/.3);g.save();g.globalAlpha=a;g.translate(W*.41,205);g.scale(k,k);g.shadowColor='#a24bff';g.shadowBlur=40;tx('ЧТО ТЕБЯ',0,0,76,'#fff',14,4);tx('ТОРМОЗИТ?',0,92,98,'#c98bff',14,4);g.restore()}
 if(t>22.9&&t<25.6){const a=ss(23,23.5,t)*(1-ss(25.4,25.6,t));g.save();g.globalAlpha=a;tx(t<24.22?'УПАЛ?':'ВСТАВАЙ.',W/2,500-(t<24.22?0:0),t<24.22?96:112,t<24.22?'#c9cbe0':'#ffd76a',14,6,900);g.restore()}
 if(t>34){const a=ss(34,34.5,t);g.save();g.globalAlpha=a;tx('НЕ СДАВАЙСЯ.',W/2,430,104,'#fff',16,3,900);tx('Он тебя ждёт',W/2,540,50,'#ffe3a0',11,2,700);g.restore()}
 if(t<.001){}for(const h of[8.6,19.96,31.33]){const d=TQ-h+.001;if(d>=0&&d<.066){g.save();g.globalCompositeOperation='difference';g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalCompositeOperation='saturation';g.fillStyle='#777';g.fillRect(0,0,W,H);g.restore()}}
 const fo=ss(35.7,36.35,t);if(fo){g.fillStyle=`rgba(0,0,0,${fo})`;g.fillRect(0,0,W,H)}}
const out=document.createElement('canvas');out.width=W;out.height=H;const oc=out.getContext('2d');
window.init=async()=>{await Promise.all(['40px Rus','600 40px Inter'].map(w=>document.fonts.load(w,'Абв 5«')));mk()};
window.shot=(t,n=3)=>{TQ=t;for(let i=0;i<n;i++){g=C;C.imageSmoothingQuality='high';scene(Math.max(0,t+(i-(n-1)/2)/30*.42/Math.max(1,n-1)));oc.globalAlpha=1/(i+1);oc.drawImage(cv,0,0)}return out.toDataURL('image/jpeg',.97)};

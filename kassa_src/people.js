// realistic-proportion people. origin = base of the neck, units: adult ~ 860 to the floor
const V=(a,b)=>[a[0]+b[0],a[1]+b[1]];
function tube(pts,w0,w1,f,puff=0,sw=6,cap=0){ // tapered sleeve/leg along polyline with smoothing
 const n=26,q=[];const[a,b,c]=pts;const k=.80; for(let i=0;i<=n;i++){const u=i/n;let x,y;const p1=[mix(a[0],b[0],k),mix(a[1],b[1],k)],p2=[mix(c[0],b[0],k),mix(c[1],b[1],k)];
   if(u<.42){const v=u/.42;x=mix(a[0],p1[0],v);y=mix(a[1],p1[1],v)}else if(u>.58){const v=(u-.58)/.42;x=mix(p2[0],c[0],v);y=mix(p2[1],c[1],v)}else{const v=(u-.42)/.16;x=(1-v)*(1-v)*p1[0]+2*v*(1-v)*b[0]+v*v*p2[0];y=(1-v)*(1-v)*p1[1]+2*v*(1-v)*b[1]+v*v*p2[1]}q.push([x,y])}
 const L=[],Rr=[];q.forEach((p,i)=>{const A=q[Math.max(0,i-1)],B=q[Math.min(n,i+1)],dx=B[0]-A[0],dy=B[1]-A[1],l=Math.hypot(dx,dy)||1,u=i/n;let w=mix(w0,w1,u)/2;if(puff)w*=1+.10*Math.abs(Math.sin(u*Math.PI*puff))-.03;L.push([p[0]-dy/l*w,p[1]+dx/l*w]);Rr.push([p[0]+dy/l*w,p[1]-dx/l*w])});
 const S=a=>a.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' L');const Rv=Rr.slice().reverse(),Rb=Rr;let g=P('M'+S(L)+' L'+S(Rv)+(cap?` A${w0/2},${w0/2} 0 0 1 ${L[0][0].toFixed(1)},${L[0][1].toFixed(1)}`:'Z'),f,cap==1?0:sw,cap==1?'none':BK);
 if(cap==1){const sc=p=>Math.abs(p[0])-p[1],lo=sc(L[0])>sc(Rb[0]),O=lo?L[0]:Rb[0],r=w0/2,th=Math.atan2(O[1]-a[1],O[0]-a[0]),dir=lo?1:-1,arc=[];for(let i=8;i>=0;i--){const q=th+dir*i*.16;arc.push([a[0]+Math.cos(q)*r,a[1]+Math.sin(q)*r])}
  const oL=lo?arc.concat(L):L.slice(3),oR=lo?Rb.slice(3):arc.concat(Rb);g+=P(`M${S(oL)} L${S(oR.slice().reverse())}`,'none',sw)}
 if(puff)for(let j=1;j<puff;j++){const i=Math.round(n*j/puff);g+=P(`M${L[i]} Q${q[Math.min(n,i+1)]} ${Rb[i]}`,'none',4)}
 else{const e=Math.round(n*.5);g+=P(`M${L[e]} Q${mix(L[e][0],q[e][0],.5)},${mix(L[e][1],q[e][1],.5)+4} ${mix(L[e][0],q[e+2][0],.8)},${mix(L[e][1],q[e+2][1],.8)} M${Rb[e-1]} Q${mix(Rb[e-1][0],q[e][0],.4)},${mix(Rb[e-1][1],q[e][1],.4)+6} ${mix(Rb[e-1][0],q[e+1][0],.6)},${mix(Rb[e-1][1],q[e+1][1],.6)+8}`,'none',3.5,k2(f))}
 return g}
const k2=f=>['#333','#3b3b3b','#2b2b2b','#444'].includes(f)?'#0a0a0a':BK;
function hnd(x,y,ang,t,m=1){let g='';const F=(a)=>a.map(l=>P(`M${l[0]},${l[1]} Q${l[2]},${l[3]} ${l[4]},${l[5]}`,'none',l[6]+11,BK)).join(''),I=a=>a.map(l=>P(`M${l[0]},${l[1]} Q${l[2]},${l[3]} ${l[4]},${l[5]}`,'none',l[6],WH)).join('');
 if(t=='rest')g=P('M-17,-12 C-22,14 -27,34 -23,54 C-20,74 -9,90 4,88 C16,86 22,68 23,48 C25,26 20,8 17,-12Z',WH,6)+P('M-10,56 L-6,82 M2,56 L6,84','none',4)+P('M18,8 C33,18 37,36 31,54 C28,62 18,58 19,48','#fff',5.5);
 else if(t=='point'){const f=[[-9,40,-10,70,-9,104,13]];g=F(f)+P('M-18,-12 C-24,10 -26,30 -22,48 C-14,60 14,60 22,48 C26,30 22,8 17,-12Z',WH,6)+I(f)+P('M-2,34 Q0,50 -1,56 M10,34 Q12,48 10,56','none',4)+P('M20,10 C32,22 26,42 6,40','#fff',5.5)}
 else if(t=='open'){const f=[[-14,36,-24,66,-31,88,12],[-5,40,-8,72,-9,100,12],[6,40,10,72,13,97,12],[15,34,24,60,32,78,11],[14,8,34,18,48,34,13]];g=F(f)+P('M-17,-12 C-22,8 -25,28 -21,42 C-10,54 12,54 21,40 C24,26 20,8 17,-12Z',WH,6)+I(f)}
 else if(t=='palm'){const f=[[14,6,30,2,40,-12,13]];g=F(f)+P('M-16,-12 C-22,10 -22,34 -18,52 C-16,78 -8,100 2,102 C10,102 12,92 12,84 C20,84 22,66 20,46 C22,22 20,8 16,-12Z',WH,6)+I(f)+P('M-6,56 L0,94 M6,54 L10,82','none',4)}
 else if(t=='fist')g=P('M-17,-12 C-26,8 -28,34 -20,48 C-8,58 14,58 22,46 C28,30 22,8 17,-12Z',WH,6)+P('M-10,36 v14 M0,38 v14 M10,36 v13','none',4)+P('M20,8 C32,18 26,38 2,34','#fff',5.5);
 return G(`translate(${x},${y}) rotate(${ang}) scale(${m},1)`,g)}
// arm: [hx,hy,type,rot,bend]
function arm2(k,sd,a,opt={}){const w=k.sw||118,sh=[sd*(w-(k.puff?18:26)),k.puff?56:58];a=a||[sd*(w+(k.kid?16:6)),k.kid?338:398,'rest',0];const U=(k.ul||178)*(a[5]||1),Fo=(k.fl||172)*(a[5]||1);let dx=a[0]-sh[0],dy=a[1]-sh[1],d=Math.min(U+Fo-2,Math.hypot(dx,dy)||1);const base=Math.atan2(dy,dx),A=Math.acos(cl((U*U+d*d-Fo*Fo)/(2*U*d),-1,1)),bend=a[4]==null?(a[1]>130?sd:-sd):a[4];const el=[sh[0]+Math.cos(base-bend*A)*U,sh[1]+Math.sin(base-bend*A)*U],h=[sh[0]+Math.cos(base)*d,sh[1]+Math.sin(base)*d];
 const fa=Math.atan2(h[1]-el[1],h[0]-el[0])*57.3-90; const back=hnd(h[0],h[1],fa+(a[3]||0),a[2]||'rest',-sd);
 return back+tube([sh,el,h],k.puff?84:k.thin?60:70,k.puff?70:k.thin?46:52,k.sl,k.puff?5:0,6,k.vest?2:1)}
const M2={flat:{b:0},bored:{b:-3},sad:{b:15,c:-9},panic:{b:20,o:1,c:-9},happy:{b:5,c:12},angry:{b:-19,c:-7},warm:{b:9,c:9},cry:{b:15,c:6,t:1}};
function face2(o,k){const m=M2[o.mood||'flat'],[lx,ly]=o.look||[0,0],f=o.turn==null?cl(lx,-1,1):o.turn,fx=f*25,fy=(o.up||ly)*8;let g='';
 for(const s of[-1,1]){const x=fx+s*(35-Math.abs(f)*5)*(s*f>0?.9:1),y=-8+fy,r=17*(s*f>0?.9:1),a=m.b*s;
  if(o.blink)g+=P(`M${x-r},${y+6} Q${x},${y+13} ${x+r},${y+6}`,'none',5.5);
  else if(m.o)g+=E(x,y,r+3,r+4,WH,5.5)+E(x+lx*5,y+ly*5,4,4.5,BK,0);
  else g+=G(`translate(${x},${y}) rotate(${a*.75})`,P(`M${-r},0 A${r},${r*.95} 0 0 0 ${r},0`,WH,5)+P(`M${-r-(k.lash&&s<0?7:3)},${k.lash&&s<0?-3:0} L${-r},0 L${r},0 L${r+(k.lash&&s>0?7:3)},${k.lash&&s>0?-3:0}`,'none',6.5));
  g+=G(`translate(${x},${y-27-(m.o?9:0)}) rotate(${a})`,P(`M${-r-1},2 Q0,-6 ${r+1},2`,'none',k.brow||5,k.gray?'#888':BK));
  if(k.wr)g+=P(`M${x-13},${y+24} q13,8 26,0`,'none',3.2,'#888')+(s*f<=0?P(`M${x+s*26},${y} l${s*9},-4 M${x+s*26},${y+8} l${s*9},3`,'none',3.2,'#888'):'');
  if(m.t){const L=(o.tear||0)*26;g+=P(`M${x+s*4},${y+20} q-6,${18+L} 0,${26+L} q9,-6 0,${-26-L}`,'#dcecf7',3.5)}
  if(k.gl)g+=E(x,y+2,27,25,'none',4.5)}
 if(k.gl)g+=P(`M${fx-9},${fy-8} q9,-6 18,0`,'none',4.5);
 const d=f<0?-1:1;g+=P(`M${fx+f*10+d*1},${6+fy} L${fx+f*10+d*8},${27+fy} L${fx+f*10-d*3},${29+fy}`,'none',4.5);
 const mx=fx*.95+f*4,my=56+fy*.8,op=o.mouth||0,c=m.c||0;
 if(k.must)g+=P(`M${mx-36},${my-4} Q${mx-22},${my-24} ${mx},${my-15} Q${mx+22},${my-24} ${mx+36},${my-4} Q${mx+14},${my-3} ${mx},${my-8} Q${mx-14},${my-3} ${mx-36},${my-4}Z`,BK,3);
 if(op>.08){const w=(m.o?16:12)+op*7,h=4+op*(m.o?24:14);g+=E(mx,my+h*.4,w,h,'#3a3a3a',5)+(h>9?E(mx,my+h*.95,w*.55,h*.3,'#c4c4c4',0):'')}
 else g+=P(`M${mx-13},${my-c*.3} Q${mx},${my+c*.8} ${mx+13},${my-c*.3}`,'none',5);
 if(k.mole)g+=E(mx+24,my-14,3,3,BK,0);
 if(o.sweat)g+=P(`M${-f*52-(f?0:62)},-40 q-10,18 0,22 q11,-4 0,-22`,'#eef6fb',4);
 return g}
const HP=f=>`M-80,-24 C-84,-116 84,-116 80,-24 C82,${26+f*0} ${56+f*8},98 ${f*14},100 C${-56+f*8},98 -82,26 -80,-24Z`;
const fl2=a=>a.map(([x,y,dx,dy])=>P(`M${x},${y} l${dx},${dy}`,'none',2.6,'#fff')).join('');
const BEAN=(f)=>P('M-88,-46 C-94,-142 94,-142 88,-46 Q0,-66 -88,-46Z',RED,6)+P('M-52,-104 Q-58,-80 -56,-62 M-20,-114 Q-23,-86 -21,-66 M20,-114 Q23,-86 21,-66 M52,-104 Q58,-80 56,-62','none',3.2,'#8f1d1d')+P('M-94,-40 Q-98,-68 -84,-72 Q0,-92 84,-72 Q98,-68 94,-40 Q0,-62 -94,-40Z',RED,6)+E(0,-124,22,20,WH,6)+P('M-9,-130 l5,7 M6,-133 l-2,9 M-3,-117 l6,5','none',3);
const EAR=(f,b=1)=>[-1,1].map(s=>s*f>.35?'':E(s*(80+(b>1?8:0))-f*4,6,(15+(b>1?7:0)),(21+(b>1?7:0)),WH,6)+P(`M${s*(83+(b>1?8:0))-f*4},-4 q${s*7},9 ${-s*3},20`,'none',3.5)).join('');
const curls='M-70,-86 C-96,-112 -52,-142 -34,-122 C-22,-152 26,-150 34,-124 C58,-142 98,-112 78,-84 C108,-78 116,-40 96,-26 C120,-6 116,34 96,40 C112,64 94,98 70,92 L58,60 L-58,60 L-70,92 C-94,98 -112,64 -96,40 C-116,34 -120,-6 -96,-26 C-116,-40 -108,-78 -70,-86Z';
const Q2={
 kid:{ears:1,puff:1,sl:'#a9a9a9',bf:'#a9a9a9',sw:104,ul:150,fl:150,kid:1,h:o=>[P('M-82,-40 Q-88,-4 -78,14 L-66,-44Z M82,-40 Q88,-4 78,14 L66,-44Z',BK,3),P('M-70,-52 L-56,-30 L-44,-50 L-26,-26 L-12,-52 L10,-30 L24,-52 L44,-36 L62,-52Z',BK,3)+BEAN()]},
 beard:{ears:1,puff:1,gray:1,wr:1,brow:8,sl:'#a9a9a9',bf:'#a9a9a9',sw:104,ul:150,fl:150,kid:1,h:o=>['',P('M-70,-52 L-56,-34 L-44,-50 L-26,-30 L-12,-52 L10,-34 L24,-52 L44,-38 L62,-52Z','#e4e4e4',4)+BEAN()],beard:1},
 son:{ears:1,brow:7,sl:'#444',bf:'#444',sw:138,coat:1,h:o=>{const f=o.turn==null?(o.look||[0])[0]:o.turn;return[P('M-82,-40 Q-88,-4 -78,20 L-66,-44Z M82,-40 Q88,-4 78,20 L66,-44Z',BK,3)+[...Array(24)].map((_,i)=>{const x=-46+92*R(i);return E(x+f*12,70+22*R(i+50)-Math.abs(x)*.22,1.5,1.5,'#999',0)}).join(''),P('M-70,-52 L-56,-34 L-44,-50 L-26,-30 L-12,-52Z',BK,3)+BEAN()]}},
 mom:{lash:1,puff:1,thin:0,sl:'#e9e9e9',bf:'#e9e9e9',sw:112,scarf:1,bh:o=>P(curls,BK,5)+fl2([[-92,0,-6,14],[-96,54,4,12],[92,2,7,13],[94,58,-3,12],[-84,-60,-10,8],[86,-58,9,9]]),h:o=>['',P('M-81,-10 C-92,-92 -30,-124 14,-108 C60,-116 92,-70 81,-8 C72,-34 58,-58 38,-76 C10,-44 -34,-38 -58,-46 C-70,-36 -76,-24 -81,-10Z',BK,4)+fl2([[-48,-92,-10,10],[-14,-100,-5,12],[26,-96,8,10],[56,-74,7,13],[-66,-64,-6,12],[4,-78,-8,9]])]},
 cash:{lash:1,mole:1,thin:1,sl:'#fff',bf:'#5a5a5a',sw:108,vest:1,bh:o=>E(0,-124,44,36,o.gr||BK,6)+(o.gr?'':fl2([[-20,-136,-8,8],[8,-142,9,5]])),h:o=>[EAR(o.turn==null?(o.look||[0])[0]:o.turn),P('M-82,0 C-96,-128 96,-128 82,0 C74,-34 58,-62 30,-78 C6,-54 -44,-46 -66,-52 C-76,-36 -78,-20 -82,0Z',o.gr||BK,4)+(o.gr?P('M-50,-88 q20,-14 44,-12 M10,-98 q30,6 46,30','none',3,'#999'):fl2([[-50,-82,-10,10],[-18,-94,-7,12],[24,-92,9,10],[54,-70,7,13],[0,-72,-9,8]]))]},
 agai:{must:1,brow:8,sl:'#3b3b3b',bf:'#3b3b3b',sw:142,coat:1,h:o=>[EAR(o.turn==null?(o.look||[0])[0]:o.turn)+P('M-82,-40 Q-86,-6 -76,16 L-66,-44Z M82,-40 Q86,-6 76,16 L66,-44Z',BK,3),P('M-90,-46 C-104,-128 78,-138 92,-52 Q0,-74 -90,-46Z','#8a8a8a',6)+P(((o.look||[0])[0]<0?'M88,-52 Q10,-84 -62,-64 Q-128,-44 -110,-30 Q-20,-34 88,-52Z':'M-88,-52 Q-10,-84 62,-64 Q128,-44 110,-30 Q20,-34 -88,-52Z'),'#777',6)+P('M-30,-104 Q-34,-84 -32,-70','none',3)]},
 guy:{sl:'#d6d6d6',bf:'#d6d6d6',sw:132,coat:1,h:o=>[EAR(o.turn==null?(o.look||[0])[0]:o.turn),P('M-84,-10 C-104,-134 104,-142 84,-10 C78,-30 74,-44 66,-56 L44,-40 L34,-60 L8,-38 L-10,-62 L-36,-42 L-60,-58 C-72,-44 -78,-30 -84,-10Z',BK,4)+fl2([[-46,-88,-9,10],[-8,-98,-3,12],[34,-90,8,11]])]},
 old:{wr:1,gray:1,gl:1,sl:'#c9c9c9',bf:'#c9c9c9',sw:106,coat:1,bh:o=>P('M-96,-10 C-104,-128 104,-128 96,-10 C100,60 82,112 44,132 L-44,132 C-82,112 -100,60 -96,-10Z',WH,6),h:o=>['',P('M-66,-52 Q-40,-22 0,-50 Q40,-22 66,-52 Q20,-84 -66,-52Z','#d9d9d9',4)+P('M-86,20 C-98,-122 98,-122 86,20 C82,-30 54,-64 0,-64 C-54,-64 -82,-30 -86,20Z',WH,6)+[-66,-44,-16,16,44,66].map(x=>P(`M${x},${-92+Math.abs(x)*Math.abs(x)*.008} m-6,0 a6,6 0 1 0 12,0 a6,6 0 1 0 -12,0`,'#999',2.5)).join('')]},
 apai:{gl:1,sl:'#9d9d9d',bf:'#9d9d9d',sw:120,coat:1,bh:o=>P('M-96,-10 C-104,-128 104,-128 96,-10 C100,60 82,112 44,132 L-44,132 C-82,112 -100,60 -96,-10Z','#6f6f6f',6),h:o=>['',P('M-86,20 C-98,-122 98,-122 86,20 C82,-30 54,-64 0,-64 C-54,-64 -82,-30 -86,20Z','#6f6f6f',6)]}};
function body2(k,o){let g='';const w=k.sw,f=k.bf,hem=k.kid?372:k.vest?470:k.coat?500:430,flr=k.kid?620:860;
 if(o.legs){const wk=(o.walk||0);for(const s of[-1,1]){const x=s*w*.42,kn=[x+wk*s*34,(hem+flr)/2-Math.abs(wk)*14],ft=[x+wk*s*64,flr-(wk*s>0?22*Math.abs(wk):0)];g+=tube([[x*.95,hem-60],kn,ft],k.kid?66:88,k.kid?50:58,k.kid?'#444':'#3a3a3a')+P(`M${ft[0]-28},${ft[1]+28} C${ft[0]-32},${ft[1]-4} ${ft[0]-10},${ft[1]-10} ${ft[0]+14},${ft[1]-6} C${ft[0]+22},${ft[1]+6} ${ft[0]+52},${ft[1]+8} ${ft[0]+52},${ft[1]+28}Z`,k.kid?WH:'#1e1e1e',6)+(k.kid?P(`M${ft[0]-26},${ft[1]+20} h74`,'none',4):'')}}
 const X=s=>s*w;
 if(k.puff){const n=5,y0=30,H=hem-y0;let l=`M-40,-4 C-70,6 ${-w-6},8 ${-w-14},${y0+16}`;for(let i=0;i<n;i++)l+=` Q${-w-30-i*3},${y0+H*(i+.55)/n} ${-w-13-i*4},${y0+H*(i+1)/n}`;l+=` Q0,${hem+22} ${w+13+(n-1)*4},${hem}`;for(let i=n-1;i>=0;i--)l+=` Q${w+30+i*3},${y0+H*(i+.45)/n} ${w+13+Math.max(0,i-1)*4},${y0+H*i/n+(i?0:16)}`;l+=` C${w+6},8 70,6 40,-4Z`;
  g+=P(l,f,6)+[1,2,3,4].map(i=>P(`M${-w-10-i*4},${y0+H*i/n} Q0,${y0+H*i/n+20} ${w+10+i*4},${y0+H*i/n}`,'none',4)).join('')+P(`M0,10 V${hem+10}`,'none',4.5)+[...Array(4)].map((_,i)=>P(`M${-60+i*8},${y0+H*(i+.35)/n} q14,8 30,4 M${40+i*7},${y0+H*(i+.6)/n} q12,-6 26,-2`,'none',2.8,'#8a8a8a')).join('');
  g+=P('M-56,8 C-62,-40 62,-40 56,8 Q0,38 -56,8Z',f,6)+P('M-44,-14 Q0,10 44,-14','none',3.5)}
 else if(k.vest){g+=P(`M-36,-6 C-60,8 ${-w-4},14 ${-w-6},60 L${-w+14},${hem} H${w-14} L${w+6},60 C${w+4},14 60,8 36,-6Z`,WH,6)+P(`M-46,2 C-76,14 -84,30 -84,60 C-80,130 -104,140 -98,${hem} H98 C104,140 80,130 84,60 C84,30 76,14 46,2 L0,150Z`,f,6)+P('M-34,-20 L0,70 L34,-20 L54,14 L18,92 L0,70 L-18,92 L-54,14Z',WH,5)+P(`M0,150 V${hem}`,'none',4.5)+[200,270,340].map(y=>E(10,y,4.5,4.5,WH,3)).join('')+RC(26,168,62,28,WH,4,3.5)+TX('Гульнара',57,186,11)+P('M-70,300 h44 M-64,240 q10,20 4,44','none',3.5,'#222')}
 else{const dk=f=='#444'||f=='#3b3b3b';g+=P(`M-36,-6 C-62,10 ${-w-4},10 ${-w-10},58 C${-w+2},180 ${-w+4},230 ${-w-14},${hem} Q0,${hem+18} ${w+14},${hem} C${w-4},230 ${w-2},180 ${w+10},58 C${w+4},10 62,10 36,-6Z`,f,6)+P('M-30,-14 L0,128 L30,-14',o.old?'#eee':WH,5)+P('M-34,-14 L-62,34 L-46,58 L-66,66 L-4,190 L0,128 M34,-14 L62,34 L46,58 L66,66 L4,190 L0,128',f,5)+P(`M2,186 V${hem+8}`,'none',4.5)+[230,310].map(y=>E(18,y,5,5,dk?'#888':WH,3)).join('')+P(`M${-w+16},${hem-150} l46,8 M${w-62},${hem-142} l46,-8 M${-w+20},150 q16,30 6,60 M${w-22},150 q-14,30 -5,56`,'none',3.5,dk?'#111':'#555')}
 if(k.scarf)g+=P('M-58,6 C-64,38 64,38 58,6 C48,-22 -48,-22 -58,6Z','#8a8a8a',6)+P('M10,26 L46,24 L58,150 L20,156Z','#8a8a8a',5.5)+P('M24,156 l1,14 M37,154 l2,14 M52,151 l2,13 M-40,8 q30,16 70,8','none',3.5);
 return g}
function bodyBack(k,o){let g=body2({...k,scarf:0,vest:0,coat:k.puff?0:1},o);const w=k.sw,f=k.bf;if(!k.puff)g+=P(`M-36,-6 C-62,10 ${-w-4},10 ${-w-10},58 C${-w+2},180 ${-w+4},230 ${-w-14},500 Q0,518 ${w+14},500 C${w-4},230 ${w-2},180 ${w+10},58 C${w+4},10 62,10 36,-6 Q0,14 -36,-6Z`,f,6)+P('M0,330 V500 M-60,24 Q0,48 60,24','none',4.5);return g}
function head2(o,k){const f=o.turn==null?cl((o.look||[0])[0],-1,1):o.turn,h=k.h(o);let g=(k.ears?EAR(f,2):'')+(k.ears?'':'')+P(HP(f),WH,6)+(h[0].startsWith('<ell')?'':'')+h[0];
 if(!k.ears&&h[0])g=h[0]+P(HP(f),WH,6)+(o.k=='agai'?P(`M-81,-40 Q-84,-10 -76,12 L-68,-44Z M81,-40 Q84,-10 76,12 L68,-44Z`,BK,3):'');
 g+=face2(o,k);
 if(k.beard){const l=o.bl==null?1:o.bl,my=56;g+=P(`M-79,4 C-70,40 -44,46 -30,42 Q${f*24},26 34,42 C46,46 70,40 79,4 C92,90 64,${150+110*l} ${f*16},${165+140*l} C-64,${150+110*l} -92,90 -79,4Z`,'#ececec',6)+P(`M-26,100 Q-34,${130+50*l} -14,${150+80*l} M8,104 Q2,${140+50*l} 12,${160+85*l} M36,92 Q42,${120+40*l} 28,${140+60*l}`,'none',3.5,'#a5a5a5')+(o.mouth>.08?E(f*24,58,14,4+o.mouth*13,'#3a3a3a',5):P(`M${f*24-12},58 q12,-6 24,0`,'none',5))}
 return g+h[1]}
function headBk(o,k){return(o.k=='old'?P('M-94,-6 C-102,-126 102,-126 94,-6 C96,60 56,112 0,140 C-56,112 -96,60 -94,-6Z',WH,6)+P('M-84,34 Q0,92 84,34 M-14,74 L-34,118 M14,74 L34,118','none',4,'#999'):[-1,1].map(s=>E(s*88,6,22,28,WH,6)).join('')+P(HP(0),WH,6)+P('M-82,-44 L82,-44 C86,30 72,64 56,68 L44,56 L28,74 L12,58 L-6,76 L-22,58 L-38,74 L-52,56 L-60,66 C-76,50 -86,20 -82,-44Z',o.gray?'#ddd':BK,4)+BEAN())}
person=function(o){const k=Q2[o.k],s=o.s||1,hs=k.kid?1.0:1,ty=-104+(o.bob||0)*.8;let g='';const H=x=>G(`translate(${(o.lean||0)},${ty}) rotate(${o.tilt||0} 0 90) scale(${hs})`,x);
 if(o.back)g=arm2(k,-1,o.aL)+arm2(k,1,o.aR)+bodyBack(k,o)+(k.puff?'':'')+H(headBk(o,k));
 else{if(k.bh)g+=H(k.bh(o));const up=a=>a&&a[1]<250;g+=body2(k,o);if(!k.puff)g+=P('M-30,-50 L-30,-8 Q0,30 30,-8 L30,-50Z',WH,5.5)+(k.vest?'':'');
  g+=arm2(k,-1,o.aL)+arm2(k,1,o.aR);
  const face=H(head2(o,k)); g+=face; if(o.handsFront)g+=arm2(k,-1,o.aL)+arm2(k,1,o.aR)}
 return G(`translate(${o.x},${o.y}) scale(${s*(o.flip?-1:1)*(o.sx||1)},${s*(o.sy||1)})`,g)}

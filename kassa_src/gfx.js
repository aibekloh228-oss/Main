const BK='#141414',WH='#fff',RED='#e23b3b';
const R=n=>{const x=Math.sin(n*127.1+31.7)*43758.5453;return x-Math.floor(x)};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), ease=u=>1-Math.pow(1-cl(u),3), back=u=>{u=cl(u);const c=1.9;return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2)}, mix=(a,b,u)=>a+(b-a)*u;
const P=(d,f='none',w=7,s=BK,x='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const E=(x,y,a,b,f=WH,w=7,s=BK,x2='')=>`<ellipse cx="${x}" cy="${y}" rx="${Math.max(.1,a)}" ry="${Math.max(.1,b)}" fill="${f}" stroke="${s}" stroke-width="${w}" ${x2}/>`;
const RC=(x,y,w,h,f=WH,r=0,sw=7,s=BK)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const TX=(t,x,y,s,f=BK,a='middle',ex='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="${a}" font-family="Inter" font-weight="800" ${ex}>${t}</text>`;
const G=(t,...c)=>`<g transform="${t}">${c.join('')}</g>`;
function limb(p,w,f){const[a,b,c]=p,d=`M${a[0]},${a[1]} Q${b[0]},${b[1]} ${c[0]},${c[1]}`;return P(d,'none',w+13,BK)+P(d,'none',w,f)}
function hand(x,y,a,t='rest',f=WH){let g='';const fin=(x1,y1,x2,y2,w=19)=>P(`M${x1},${y1}L${x2},${y2}`,'none',w+12,BK),fi=(x1,y1,x2,y2,w=19)=>P(`M${x1},${y1}L${x2},${y2}`,'none',w,f);
 let L=[]; if(t=='open')L=[[-24,-18,-44,-66],[-8,-24,-14,-82],[10,-24,16,-80],[26,-16,44,-62],[-32,6,-66,-14]]; if(t=='point')L=[[4,-20,8,-92],[-28,2,-46,-22]]; if(t=='rest')L=[[-14,14,-18,34],[2,18,2,40],[18,14,20,34],[-26,-4,-38,14]]; if(t=='palm')L=[[20,-16,62,-24],[24,-2,70,-2],[22,12,62,18],[-4,-24,14,-52]];
 L.forEach(l=>g+=fin(...l)); g+=E(0,0,34,32,f,6.5); L.forEach(l=>g+=fi(...l)); return G(`translate(${x},${y}) rotate(${a})`,g)}
// ---------- heads
const MOOD={flat:{b:0,l:.42,c:0},bored:{b:-2,l:.60,c:-6},sad:{b:-16,l:.30,c:-16},panic:{b:-20,l:0,c:-18,e:1.28},happy:{b:-6,l:.1,c:22},angry:{b:20,l:.42,c:-14},warm:{b:-10,l:.34,c:18},cry:{b:-20,l:.3,c:10,t:1}};
function face(o,k){const m=MOOD[o.mood||'flat'],op=o.mouth||0,[dx,dy]=o.look||[0,0],e=(m.e||1)*(k.eye||1);let g='';const fx=(o.fx||0);
 const lid=o.blink?.97:m.l;
 for(const s of[-1,1]){const x=s*47+fx,y=-8,rx=31*e,ry=33*e,id='c'+(uid++);
  const la=o.blink?0:-m.b*s*.7; g+=`<clipPath id="${id}"><rect x="${x-70}" y="${y-ry+2*ry*lid}" width="140" height="140" transform="rotate(${la} ${x} ${y})"/></clipPath>`;
  g+=`<g clip-path="url(#${id})">`+E(x,y,rx,ry,WH,6.5)+E(x+dx*13,y+6+dy*12,(m.e?8:12.5),(m.e?8:13.5),BK,0)+'</g>';
  const ly=y-ry+2*ry*lid,h=Math.sqrt(Math.max(0,1-Math.pow((ly-y)/ry,2)))*rx+ (k.lash?5:2);
  if(lid>.03)g+=P(o.blink?`M${x-rx},${y+8} Q${x},${y+24} ${x+rx},${y+8}`:`M${x-h},${ly} L${x+h},${ly}`,'none',7.5,BK,`transform="rotate(${la} ${x} ${y})"`);
  if(k.lash&&!o.blink)g+=P(`M${x+s*h},${ly} l${s*13},-9`,'none',6);
  if(k.wr)g+=P(`M${x-20},${y+44} q20,12 40,0`,'none',4,'#777')+P(`M${x+s*44},${y-4} l${s*16},-6 M${x+s*44},${y+8} l${s*16},4`,'none',4,'#777');
  const by=y-ry-14-(m.e?8:0),a=-m.b*s*.9; g+=G(`translate(${x},${by}) rotate(${a})`,P('M-27,3 Q0,-9 27,3','none',k.brow||8,k.gray?'#777':BK));
  if(m.t)g+=P(`M${x+s*8},${y+30} q-7,${30+14*(o.tear||0)} 0,${40+14*(o.tear||0)} q14,-8 0,${-40-14*(o.tear||0)}`,'#cfe6f5',4)}
 g+=P(`M${fx+4},14 q12,20 -7,24`,'none',6);
 const my=78; if(k.must)g+=P(`M${fx-52},${my-12} Q${fx-25},${my-40} ${fx},${my-26} Q${fx+25},${my-40} ${fx+52},${my-12} Q${fx+20},${my-6} ${fx},${my-14} Q${fx-20},${my-6} ${fx-52},${my-12}Z`,k.gray?'#999':BK,5);
 if(op>.08){const w=(m.e?34:24)+op*10,h=5+op*(o.mood=='panic'?40:25);g+=E(fx,my+h*.35,w,h,'#2a2a2a',6.5)+(h>14?E(fx,my+h*.95,w*.6,h*.32,'#bbb',0):'')}
 else g+=P(`M${fx-22},${my-m.c*.35} Q${fx},${my+m.c*.75} ${fx+22},${my-m.c*.35}`,'none',7);
 if(k.gl)for(const s of[-1,1])g+=E(s*47+fx,-6,43,41,'none',6)+(s>0?P(`M${fx-6},-10 q6,-8 12,0`,'none',6):'');
 if(k.mole)g+=E(fx+36,54,4.5,4.5,BK,0);
 if(o.sweat)g+=P('M-96,-44 q-16,26 0,32 q16,-6 0,-32','#eef6fb',5);
 return g}
let uid=0;
const HEAD='M-118,-20 C-122,-150 122,-150 118,-20 C118,80 72,134 0,134 C-72,134 -118,80 -118,-20Z';
const flick=(a)=>a.map(([x,y,q])=>P(`M${x},${y} q${q},10 ${q*1.3},26`,'none',3.5,'#fff')).join('');
const HAT=(f,back)=>'<g transform="translate(0,-20)">'+P('M-128,-52 C-132,-190 132,-190 128,-52Z',f)+P('M-70,-150 Q-84,-100 -82,-62 M-26,-160 Q-30,-110 -28,-62 M26,-160 Q30,-110 28,-62 M70,-150 Q84,-100 82,-62','none',4.5,'#8f1d1d')+RC(-138,-80,276,46,f,22)+E(0,-172,34,32,WH,7)+P('M-14,-184 l8,12 M10,-186 l-4,14 M-4,-160 l8,8','none',4)+'</g>';
const K={
 kid:{ears:1,eye:1.12,skinhair:o=>[P('M-116,-40 Q-128,10 -112,30 L-98,-40Z M116,-40 Q128,10 112,30 L98,-40Z',BK,4),P('M-84,-48 L-62,-20 L-48,-46 L-22,-16 L-6,-46 L20,-22 L34,-48Z',BK,4)+HAT(RED)],body:'puff',bf:'#8b8b8b',sl:'#8b8b8b',bw:.92},
 son:{ears:1,brow:10,skinhair:o=>[P('M-116,-40 Q-128,10 -112,30 L-98,-40Z M116,-40 Q128,10 112,30 L98,-40Z',BK,4)+[...Array(26)].map((_,i)=>E(-78+156*R(i),84+38*R(i+50)-Math.abs(-78+156*R(i))*.3+4,2.2,2.2,'#888',0)).join(''),P('M-84,-48 L-62,-24 L-48,-46 L-22,-20 L-6,-46Z',BK,4)+HAT(RED)],body:'coat',bf:'#4a4a4a',sl:'#4a4a4a',bw:1.12},
 beard:{ears:1,brow:14,gray:1,wr:1,eye:1.05,skinhair:o=>['',P('M-84,-48 L-62,-20 L-48,-46 L-22,-16 L-6,-46 L20,-22 L34,-48Z','#ddd',5)+HAT(RED)],beard:1,body:'puff',bf:'#8b8b8b',sl:'#8b8b8b',bw:.92},
 mom:{lash:1,ear:1,backhair:o=>{let s='';const c=[[-120,-70],[-150,-10],[-140,56],[-104,104],[120,-70],[150,-10],[140,56],[104,104],[-76,-122],[-10,-140],[62,-128]];c.forEach(([x,y])=>s+=E(x,y,56,54,BK,4));return s},skinhair:o=>['',P('M-118,-24 C-126,-140 -20,-160 30,-136 C96,-140 126,-70 118,-20 C96,-40 88,-70 66,-92 C20,-40 -60,-42 -84,-62 C-100,-50 -110,-40 -118,-24Z',BK,5)+flick([[-60,-120,-14],[10,-128,14],[64,-112,16],[-110,-90,-12]])],body:'puff',bf:'#dcdcdc',sl:'#dcdcdc',bw:1.05,scarf:1},
 old:{wr:1,gray:1,gl:1,backhair:o=>P('M-140,-20 C-150,-180 150,-180 140,-20 C150,80 110,150 60,168 L-60,168 C-110,150 -150,80 -140,-20Z','#f2f2f2'),skinhair:o=>['',P('M-96,-70 Q-60,-20 0,-66 Q60,-20 96,-70 Q40,-120 -96,-70Z','#cfcfcf',5)+P('M-122,10 C-132,-160 132,-160 122,10 C110,-60 70,-92 0,-92 C-70,-92 -110,-60 -122,10Z','#f2f2f2')+[-96,-62,-20,22,64,98].map((x,i)=>P(`M${x},${-88+Math.abs(x)*.28-22} m-8,0 a8,8 0 1 0 16,0 a8,8 0 1 0 -16,0`,'#999',3)).join('')],body:'coat',bf:'#bdbdbd',sl:'#bdbdbd',bw:.98},
 cash:{lash:1,mole:1,eye:1.05,backhair:o=>P('M-138,60 C-170,-120 -110,-190 0,-190 C110,-190 170,-120 138,60 C150,110 120,120 100,96 L-100,96 C-120,120 -150,110 -138,60Z',o.gr||BK)+E(0,-196,74,60,o.gr||BK),skinhair:o=>['',P('M-120,0 C-134,-150 134,-150 120,0 C108,-50 90,-86 40,-96 C10,-66 -70,-60 -96,-70 C-110,-50 -114,-30 -120,0Z',o.gr||BK,5)+(o.gr?'':flick([[-70,-118,-14],[20,-126,14],[80,-96,16],[-20,-222,-14],[30,-220,14]]))+P('M-126,-86 Q0,-168 126,-86','none',20)+P('M-126,-86 Q0,-168 126,-86','none',11,WH)],body:'vest',bf:'#565656',sl:WH,bw:1.05},
 agai:{must:1,brow:13,ear:1,skinhair:o=>[P('M-118,-40 Q-126,20 -110,36 L-98,-40Z M118,-40 Q126,20 110,36 L98,-40Z',BK,4),P('M-132,-58 C-150,-170 120,-190 134,-66 Q0,-96 -132,-58Z','#6d6d6d')+P('M-134,-58 Q-30,-104 60,-84 Q30,-34 -110,-34 Q-150,-40 -134,-58Z','#555')],body:'coat',bf:'#333',sl:'#333',bw:1.25},
 guy:{ear:1,skinhair:o=>['',P('M-122,0 C-140,-160 140,-170 122,0 C112,-30 104,-60 90,-76 L60,-54 L40,-84 L6,-54 L-20,-86 L-52,-56 L-90,-76 C-104,-60 -112,-30 -122,0Z',BK,5)+flick([[-40,-120,-14],[50,-120,14]])],body:'coat',bf:'#c9c9c9',sl:'#c9c9c9',bw:1.08},
 apai:{gl:1,backhair:o=>P('M-140,-20 C-150,-180 150,-180 140,-20 C150,80 110,150 60,168 L-60,168 C-110,150 -150,80 -140,-20Z','#777'),skinhair:o=>['',P('M-122,10 C-132,-160 132,-160 122,10 C110,-60 70,-92 0,-92 C-70,-92 -110,-60 -122,10Z','#777')],body:'coat',bf:'#9a9a9a',sl:'#9a9a9a',bw:1.1}};
function head(o,k){let g='';const sh=k.skinhair(o);
 if(k.ears)for(const s of[-1,1])g+=E(s*134,14,40,48,WH,7)+P(`M${s*146},-8 q${s*12},22 ${-s*6},42`,'none',5);
 if(k.ear&&!k.ears)for(const s of[-1,1])g+=E(s*120,14,20,28,WH,7);
 g+=P(HEAD,WH)+sh[0]+face(o,k);
 if(k.beard){const l=o.bl==null?1:o.bl;g+=`<g>`+P(`M-112,20 C-100,70 -60,58 -44,50 Q0,34 44,50 C60,58 100,70 112,20 C130,110 90,${190+150*l} 0,${220+190*l} C-90,${190+150*l} -130,110 -112,20Z`,'#e6e6e6')+P(`M-40,130 Q-50,${190+60*l} -20,${220+100*l} M10,140 Q0,${200+60*l} 14,${240+110*l} M50,120 Q60,${180+50*l} 40,${210+80*l}`,'none',4.5,'#999')+'</g>'+(o.mouth>.08?E(0,82,24,6+o.mouth*20,'#2a2a2a',6):P('M-18,82 q18,-8 36,0','none',6))}
 g+=sh[1]; if(k.ear&&k===K.mom)for(const s of[-1,1])g+=E(s*124,52,10,10,WH,5);
 return g}
function headBack(o){const k=K[o.k];let g='';if(o.k!='old')for(const s of[-1,1])g+=E(s*134,14,40,48,WH,7);g+=P(HEAD,WH)+(o.k=='old'?P('M-128,-10 C-138,-160 138,-160 128,-10 C130,80 80,150 0,190 C-80,150 -130,80 -128,-10Z','#f2f2f2')+P('M-110,40 Q0,120 110,40 M-20,96 L-44,150 M20,96 L44,150','none',5,'#999'):P('M-118,-60 L118,-60 C122,40 100,86 78,92 L62,76 L40,98 L18,78 L-6,100 L-30,78 L-52,98 L-72,78 L-88,88 C-110,60 -120,20 -118,-60Z',o.gray?'#ddd':BK,5)+HAT(RED));return g}
function torso(k,o){const w=k.bw,f=k.bf;let g='';const L=o.legs==null?0:o.legs;
 if(L){for(const s of[-1,1]){const sw=(o.walk||0)*s*50;g+=limb([[s*46*w,400],[s*50*w+sw*.4,500],[s*52*w+sw,590]],52,k.body=='puff'&&k!==K.mom?'#444':'#333')+P(`M${s*52*w+sw-34},620 q0,-34 34,-34 q40,0 ${50},34Z`,BK,6)}}
 if(k.body=='puff'){g+=P(`M${-92*w},8 C${-170*w},20 ${-176*w},180 ${-178*w},420 Q0,470 ${178*w},420 C${176*w},180 ${170*w},20 ${92*w},8 Q0,-10 ${-92*w},8Z`,f)+[110,215,320].map(y=>P(`M${-172*w},${y} Q0,${y+34} ${172*w},${y}`,'none',5)).join('')+P(`M0,8 L0,440`,'none',5)+P(`M${-88},14 C-96,-46 96,-46 88,14 Q0,52 -88,14Z`,f)}
 else if(k.body=='vest'){g+=P(`M${-70*w},0 C${-160*w},14 ${-170*w},90 ${-168*w},470 L${168*w},470 C${170*w},90 ${160*w},14 ${70*w},0Z`,WH)+P(`M${-84*w},6 C${-130*w},120 ${-130*w},200 ${-134*w},470 L${134*w},470 C${130*w},200 ${130*w},120 ${84*w},6 L0,170Z`,f)+P('M-62,-14 L0,96 L62,-14 L84,26 L22,120 L0,96 L-22,120 L-84,26Z',WH)+P('M0,172 L0,470','none',5)+RC(38,220,104,44,WH,6,5)+TX('Гульнара',90,250,21)}
 else g+=P(`M${-70*w},0 C${-160*w},14 ${-164*w},100 ${-160*w},450 Q0,476 ${160*w},450 C${164*w},100 ${160*w},14 ${70*w},0Z`,f)+P(`M-54,-6 L0,130 L54,-6`,WH)+P(`M-60,-8 L-96,60 L-34,150 L0,130 M60,-8 L96,60 L34,150 L0,130 M0,132 L0,460`,'none',6,k.bf=='#333'||k.bf=='#4a4a4a'?'#000':BK)+[230,320].map(y=>E(22,y,7,7,WH,4)).join('');
 if(k.scarf)g+=P('M-86,2 C-90,50 90,50 86,2 C70,-22 -70,-22 -86,2Z','#777')+P('M20,30 L70,30 L84,190 L30,196Z','#777')+P('M34,196 l2,18 M50,195 l2,18 M68,193 l2,18','none',5);
 return g}
var person=function(o){const k=K[o.k],w=k.bw;const s=o.s||1,hs=o.hs||1,b=o.bob||0;let g='';
 const arm=(a,sd)=>{const sh=[sd*118*w,70];a=a||[sd*190*w,210,sd*158*w,350,'rest',0];const wd=k.body=='puff'?82:62;return limb([sh,[a[0],a[1]],[a[2],a[3]]],wd,k.sl)+hand(a[2]+(a[6]||0),a[3]+(a[7]==null?(a[4]=='rest'?36:0):a[7]),a[5]||0,a[4]||'rest')+(a[4]!='rest'?'':'')};
 const ty=-128*hs+b;
 if(k.backhair&&!o.back)g+=G(`translate(0,${ty}) rotate(${o.tilt||0}) scale(${hs})`,k.backhair(o));
 g+=(o.back?'':'')+torso(k,o);
 if(o.back)g+=P(`M${-88},14 C-96,-46 96,-46 88,14 Q0,40 -88,14Z`,k.bf)+(k.body=='coat'?P(`M${-70*w},0 C${-160*w},14 ${-164*w},100 ${-160*w},450 Q0,476 ${160*w},450 C${164*w},100 ${160*w},14 ${70*w},0Z`,k.bf)+P('M0,260 L0,460','none',5):P(`M0,40 L0,440`,'none',7,k.bf));
 if(!o.noarm){g+=arm(o.aL,-1)+arm(o.aR,1)}
 if(!o.back&&k.body!='puff')g=g.replace('<!--n-->','');
 const neck=k.body=='puff'||o.back?'':P('M-36,-40 L-36,6 Q0,34 36,6 L36,-40Z',WH);
 g+=neck+G(`translate(0,${ty}) rotate(${o.tilt||0}) scale(${hs})`,o.back?headBack(o):head(o,k))+(o.front||'');
 return G(`translate(${o.x},${o.y}) scale(${s*(o.flip?-1:1)*(o.sx||1)},${s*(o.sy||1)})`,g)}
// ---------- places
function prod(x,y,i,s=1){const t=Math.floor(R(i)*5),c=['#fff','#d8d8d8','#b5b5b5','#8f8f8f','#eee'][Math.floor(R(i+9)*5)],h=(70+50*R(i+4))*s,w=(44+26*R(i+6))*s,S='#4a4a4a';
 if(t==0)return P(`M${x},${y} L${x},${y-h*.6} Q${x},${y-h*.75} ${x+w*.35},${y-h*.8} L${x+w*.35},${y-h} L${x+w*.65},${y-h} L${x+w*.65},${y-h*.8} Q${x+w},${y-h*.75} ${x+w},${y-h*.6} L${x+w},${y}Z`,c,4,S)+RC(x+3,y-h*.45,w-6,h*.24,'#fff',0,3,S);
 if(t==1)return RC(x,y-h*.7,w,h*.7,c,6,4,S)+E(x+w/2,y-h*.7,w/2,7,'#fff',4,S);
 if(t==2)return P(`M${x},${y} L${x+4},${y-h*.85} L${x+w-4},${y-h*.85} L${x+w},${y}Z`,c,4,S)+E(x+w/2,y-h*.42,w*.26,w*.26,'#fff',3,S);
 return RC(x,y-h,w,h,c,2,4,S)+P(`M${x+8},${y-h*.7} h${w-16} M${x+8},${y-h*.55} h${w-24}`,'none',4,S)}
const _bg={};
function shelves(seed=1){if(_bg['s'+seed])return _bg['s'+seed];let g=RC(-200,-100,1480,2200,'#dedede',0,0);
 g+=[0,1,2].map(i=>P(`M${60+i*400},40 L${300+i*400},40 L${330+i*400},86 L${30+i*400},86Z`,'#fff',5,'#777')).join('')+P('M-200,130 H1300','none',5,'#888');
 let n=seed*100;for(let r=0;r<5;r++){const y=420+r*235;g+=RC(-60,y-215,1220,215,'#cfcfcf',0,0);let x=-40;while(x<1120){n++;g+=prod(x,y,n,1.45);x+=62+62*R(n+6)+20}g+=RC(-80,y,1260,24,'#f3f3f3',0,5,'#555');for(let q=0;q<7;q++)g+=RC(20+q*170,y+3,58,18,'#fff',2,3,'#777')}
 g+=P('M-200,1384 H1300 V2100 H-200Z','#bcbcbc',6,'#555')+[...Array(9)].map((_,i)=>P(`M${540+(i-4)*150},1384 L${540+(i-4)*420},2100`,'none',4,'#9d9d9d')).join('')+[1470,1600,1790].map(y=>P(`M-200,${y} H1300`,'none',4,'#9d9d9d')).join('');
 g+=RC(-200,-100,1480,2200,'rgba(255,255,255,.28)',0,0);return _bg['s'+seed]=g}
function wall(){if(_bg.w)return _bg.w;let g=RC(-300,-300,1700,2600,'#e4e4e4',0,0)+[...Array(12)].map((_,i)=>P(`M${-100+i*120},-300 V2300`,'none',4,'#cfcfcf')).join('');
 g+=P('M90,-200 V400 M330,-200 V400','none',6,'#666')+RC(40,400,340,110,'#3a3a3a',16,7)+TX('КАССА №1',210,474,54,'#fff');
 g+=RC(-80,620,360,700,'#f5f5f5',8,6,'#555');let n=700;for(let r=0;r<4;r++){for(let c=0;c<4;c++)g+=prod(-60+c*84,780+r*165,n++,1.1);g+=RC(-80,782+r*165,360,14,'#fff',0,4,'#555')}
 g+=RC(800,560,360,520,'#f5f5f5',8,6,'#555')+TX('АКЦИЯ!',980,660,66,'#333')+TX('−50%',980,780,96,'#333')+TX('НА ПАКЕТЫ',980,870,48,'#333')+P('M850,930 h260 M850,970 h200','none',6,'#999');return _bg.w=g}
function counter(y=1240){let g=RC(-200,y,1500,90,'#8a8a8a',10)+P(`M-200,${y+34} H900`,'none',5,'#555')+RC(-200,y+90,1500,900,'#f0f0f0',0)+P(`M-200,${y+170} H1300`,'none',6)+[...Array(6)].map((_,i)=>P(`M${40+i*200},${y+170} V2300`,'none',5,'#bbb')).join('');return g}
function till(x,y,s=1){return G(`translate(${x},${y}) scale(${s})`,RC(-20,-20,40,60,'#777'),RC(-130,-190,260,170,'#444',14),RC(-108,-170,216,124,'#cfe0cf',6,5),TX('ПАКЕТ?',0,-92,44,'#333'),RC(-150,30,300,50,'#666',10))}
function cart(x,y,full){let g='';const it=[[-110,-60,1],[-50,-90,3],[20,-70,5],[80,-60,8],[-80,-150,12],[-10,-190,17],[60,-150,22],[-40,-260,31],[30,-290,40]];if(full)it.forEach(([a,b,n])=>g+=prod(a,b+40,n+60,1.7));
 g+=P('M-170,-20 L170,-20 L130,190 L-130,190Z','rgba(255,255,255,.55)')+[-100,-50,0,50,100].map(a=>P(`M${a*1.2},-20 L${a},190`,'none',5)).join('')+P('M-160,50 H160 M-146,120 H146','none',5)+P('M-130,190 L-150,270 H140','none',8)+E(-120,300,28,28,'#444')+E(120,300,28,28,'#444');return G(`translate(${x},${y})`,g)}
const cam=(g,cx,cy,z,r=0)=>G(`translate(540,960) scale(${z}) rotate(${r}) translate(${-cx},${-cy})`,g);
function burst(cx,cy,n,r0,seed,c='#fff',op=.8){let g='';for(let i=0;i<n;i++){const a=(i+R(seed+i)*.7)/n*6.283,w=.02+.03*R(seed+i*3),r=r0*(.85+.4*R(seed+i*5));g+=`<path d="M${cx+Math.cos(a)*r},${cy+Math.sin(a)*r} L${cx+Math.cos(a-w)*2200},${cy+Math.sin(a-w)*2200} L${cx+Math.cos(a+w)*2200},${cy+Math.sin(a+w)*2200}Z" fill="${c}" opacity="${op}"/>`}return g}

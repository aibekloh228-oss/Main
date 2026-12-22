// toon variant: big round head, small soft body, plain clothes
const T3={};for(const n in Q2)T3[n]={...Q2[n],puff:0,coat:0,vest:0,scarf:0,ears:0,plain:1,sw:96,ul:150,fl:145};
Object.assign(T3.kid,{sl:WH,bf:WH,sw:84,ul:120,fl:118,kid:1,leg:'#8d8d8d',ears:0});Object.assign(T3.beard,{sl:WH,bf:WH,sw:84,ul:120,fl:118,kid:1,leg:'#8d8d8d',ears:0});
Object.assign(T3.mom,{sl:WH,bf:WH,leg:WH,skirt:'#cfcfcf',sw:92});Object.assign(T3.cash,{sl:WH,bf:'#5a5a5a',apron:1,sw:92});Object.assign(T3.agai,{sl:'#4a4a4a',bf:'#4a4a4a',polo:1,sw:122});Object.assign(T3.son,{sl:'#4a4a4a',bf:'#4a4a4a',sw:112});Object.assign(T3.old,{sl:'#bcbcbc',bf:'#bcbcbc',sw:92});
const HR=f=>`M-92,-26 C-96,-122 96,-122 92,-26 C96,30 74,92 ${f*12},96 C-74,92 -96,30 -92,-26Z`;
const hairT={
 kid:o=>[P('M-94,-60 C-112,-20 -112,30 -104,62 L-90,48 L-84,64 L-72,44 L-74,-40Z M94,-60 C112,-20 112,30 104,62 L90,48 L84,64 L72,44 L74,-40Z',BK,4),P('M-88,-50 C-70,-24 -30,-18 -6,-50 C20,-20 66,-24 88,-50 L60,-84 H-60Z',BK,4)+fl2([[-98,-6,-2,12],[-94,22,1,10],[98,-4,2,12],[95,24,-1,10],[-50,-44,-7,9],[34,-44,6,9]])+G('translate(0,-6) scale(1.12,1.05)',BEAN())],
 mom:o=>['',P('M-93,0 C-104,-116 -20,-124 10,-104 C40,-124 106,-104 93,2 C80,-30 40,-46 12,-76 C-10,-42 -66,-28 -93,0Z',BK,4)+fl2([[-54,-84,-10,10],[-16,-92,-5,12],[34,-88,9,10],[66,-60,7,13],[-76,-48,-5,12]])],
 cash:o=>['',P('M-94,4 C-108,-126 108,-126 94,4 C84,-30 62,-58 30,-74 C6,-50 -44,-42 -72,-48 C-86,-32 -90,-16 -94,4Z',BK,4)+fl2([[-54,-82,-10,10],[-18,-94,-7,12],[28,-92,9,10],[62,-66,7,13]])],
 agai:o=>[P('M-94,-40 Q-100,0 -88,26 L-78,-40Z M94,-40 Q100,0 88,26 L78,-40Z',BK,3),G('translate(0,-4) scale(1.13,1.05)',Q2.agai.h(o)[1])]};
const bhT={mom:o=>P('M-100,-40 C-130,60 -132,150 -112,196 L-96,180 L-86,204 L-70,184 L-58,206 L-40,150 L40,150 L58,206 L70,184 L86,204 L96,180 L112,196 C132,150 130,60 100,-40Z',BK,5)+fl2([[-108,40,-3,14],[-104,90,1,14],[108,44,3,14],[104,96,-1,14],[-96,140,3,12],[98,140,-3,12]]),cash:Q2.cash.bh};
function toonBody(k,o){const w=k.sw,hem=k.kid?270:360,flr=k.kid?430:640;let g='';if(o.legs){const wk=o.walk||0;for(const s of[-1,1]){const x=s*w*.44,ft=[x+wk*s*56,flr];g+=tube([[x,hem-40],[x+wk*s*30,(hem+flr)/2],ft],k.skirt?46:70,k.skirt?36:52,k.skirt?WH:k.leg||'#3f3f3f')+P(`M${ft[0]-26},${ft[1]+28} C${ft[0]-32},${ft[1]-6} ${ft[0]-6},${ft[1]-12} ${ft[0]+14},${ft[1]-6} C${ft[0]+22},${ft[1]+6} ${ft[0]+50},${ft[1]+6} ${ft[0]+50},${ft[1]+28}Z`,WH,6)}}
 if(k.skirt)g+=P(`M${-w+4},${hem-90} L${-w-20},${hem+60} Q0,${hem+78} ${w+20},${hem+60} L${w-4},${hem-90}Z`,k.skirt,6);
 g+=P(`M-34,-2 C-58,8 ${-w-2},12 ${-w-6},56 C${-w+2},140 ${-w-2},200 ${-w-2},${hem} Q0,${hem+16} ${w+2},${hem} C${w+2},200 ${w-2},140 ${w+6},56 C${w+2},12 58,8 34,-2 Q0,30 -34,-2Z`,k.apron?WH:k.bf,6);
 g+=k.polo?P('M-34,-4 L-46,26 L-10,56 L0,34 L10,56 L46,26 L34,-4 Q0,22 -34,-4Z',k.bf,5)+P('M0,36 V110','none',4.5)+E(0,64,3,3,WH,0)+E(0,90,3,3,WH,0):k.apron?P(`M-46,8 L-40,110 H40 L46,8`,'none',13)+P(`M-62,104 H62 L${w+2},220 V${hem+4} Q0,${hem+18} ${-w-2},${hem+4} V220Z`,k.bf,6)+RC(-26,130,52,24,WH,4,3.5)+TX('Гульнара',0,147,10):P('M-46,4 Q0,46 46,4','none',5);
 return g}
person=function(o){const k=T3[o.k],s=o.s||1,hs=(k.kid?1.42:1.22)*(window.HB||1),f=cl((o.look||[0])[0],-1,1);const q=Object.assign({},o);
 const h=hairT[o.k](o),H=x=>G(`translate(0,${-4+(o.bob||0)*.8}) rotate(${o.tilt||0}) scale(${hs}) translate(0,-100)`,x);let g='';if(bhT[o.k])g+=H(bhT[o.k](o));
 g+=toonBody(k,o)+P('M-24,-34 L-24,0 Q0,24 24,0 L24,-34Z',k.apron||!k.polo?WH:WH,5.5);
 const D=[1,-1].map(m=>[m*(k.sw+8),k.kid?278:330,'rest',0]);g+=arm2(k,-1,o.aL||D[1])+arm2(k,1,o.aR||D[0]);
 g+=H((['kid','mom','beard'].includes(o.k)?'':EAR(f,1.1))+P(HR(f),WH,6)+h[0]+G('scale(1.12)',face2(o,k))+h[1]);return G(`translate(${o.x},${o.y}) scale(${s})`,g)}

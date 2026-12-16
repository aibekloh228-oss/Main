// ===== Scenes =====
const W=1080, H=1920;
function hash(n){ const x=Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x); }

const DEFS = `<defs>
<radialGradient id="vign" cx="50%" cy="45%" r="75%"><stop offset="55%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#0a0612" stop-opacity="0.75"/></radialGradient>
<radialGradient id="warm" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffd37a" stop-opacity="0.85"/><stop offset="100%" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
<radialGradient id="cool" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#7fd4ff" stop-opacity="0.7"/><stop offset="100%" stop-color="#4a7fff" stop-opacity="0"/></radialGradient>
<radialGradient id="white" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff" stop-opacity="0.9"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="spot" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fff3c4" stop-opacity="0.75"/><stop offset="100%" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>
<linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0f1030"/><stop offset="55%" stop-color="#2a1f52"/><stop offset="100%" stop-color="#5a2a5e"/></linearGradient>
<linearGradient id="office" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1b2446"/><stop offset="100%" stop-color="#2d2a54"/></linearGradient>
<linearGradient id="day" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#7cc4ef"/><stop offset="100%" stop-color="#d6eef8"/></linearGradient>
<linearGradient id="curtain" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#7a1528"/><stop offset="50%" stop-color="#b8283e"/><stop offset="100%" stop-color="#7a1528"/></linearGradient>
<linearGradient id="hallg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a0f22"/><stop offset="100%" stop-color="#5a1a2e"/></linearGradient>
<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffe08a"/><stop offset="100%" stop-color="#e8a83a"/></linearGradient>
<linearGradient id="card" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e2747"/><stop offset="100%" stop-color="#121730"/></linearGradient>
<linearGradient id="golden" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffb85c"/><stop offset="100%" stop-color="#d9486a"/></linearGradient>
</defs>`;

// ---------- shared backgrounds ----------
function stars(n=60, seed=1, t=0){ let s=''; for(let i=0;i<n;i++){ const x=hash(i+seed)*W, y=hash(i*3+seed)*900, r=1.5+hash(i*7)*2.5; const tw=0.4+0.6*Math.abs(Math.sin(t*1.5+i)); s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${tw*0.8}"/>`;} return s; }
function skyline(y0, seed=1, col='#1a1638', win='#ffd37a', t=0, dens=0.25){
  let s=''; let x=-40; let i=0;
  while(x<W+40){ const w=90+hash(i*5+seed)*120, h=220+hash(i*9+seed)*520; const top=y0-h;
    s+=`<rect x="${x}" y="${top}" width="${w}" height="${H-top}" fill="${col}"/>`;
    for(let wy=top+30; wy<y0+400; wy+=46) for(let wx=x+16; wx<x+w-24; wx+=34){ const k=hash(wx*0.37+wy*1.3+seed); if(k<dens) s+=`<rect x="${wx}" y="${wy}" width="16" height="24" fill="${win}" opacity="${0.5+0.5*hash(k*99)}"/>`; }
    x+=w+6; i++; }
  return s;
}
function nightBG(t,seed=1){ return R(0,0,W,H,'url(#night)',0,false)+stars(70,seed,t)+
  `<circle cx="820" cy="300" r="90" fill="#fff4d6"/><circle cx="820" cy="300" r="220" fill="url(#white)" opacity="0.35"/>`+
  skyline(1250,seed+3,'#2a2252','#ffcf7a',t,0.12)+skyline(1450,seed+7,'#17142e','#ffd37a',t,0.2); }
function officeBG(t, opt={}){
  // night office: wall + big windows with city
  let s=R(0,0,W,H,'url(#office)',0,false);
  s+=`<clipPath id="win"><rect x="60" y="180" width="960" height="900"/></clipPath><g clip-path="url(#win)">`+R(0,0,W,1200,'url(#night)',0,false)+stars(40,4,t)+skyline(900,11,'#2a2252','#ffcf7a',t,0.15)+skyline(1050,17,'#17142e','#ffd37a',t,0.22)+`</g>`;
  s+=R(60,180,960,900,'none',0,true,'stroke-width="14"')+L(`M380 180 L380 1080 M700 180 L700 1080`,14);
  s+=R(0,1080,W,H-1080,'#241c3e',0,false)+R(0,1080,W,30,'#3a2f5e',0,false);
  if(opt.lamp) s+=`<circle cx="${opt.lamp[0]}" cy="${opt.lamp[1]}" r="520" fill="url(#warm)" opacity="${0.75+0.05*Math.sin(t*3)}"/>`;
  return s;
}
function dayOfficeBG(t){
  let s=R(0,0,W,H,'#e9e4f2',0,false);
  s+=R(60,160,960,880,'url(#day)',0,true,'stroke-width="14"')+skyline(980,21,'#9fb7d8','#e6f2fb',t,0.3)+L(`M380 160 L380 1040 M700 160 L700 1040`,14);
  s+=R(0,1040,W,H-1040,'#b9a9cf',0,false)+R(0,1040,W,26,'#d4c7e6',0,false);
  s+=Pn(`M120 160 L300 160 L80 1040 L-100 1040Z`,'#fff','opacity="0.18"')+Pn(`M500 160 L640 160 L460 1040 L320 1040Z`,'#fff','opacity="0.15"');
  return s;
}
function hallBG(t, opt={}){
  let s=R(0,0,W,H,'url(#hallg)',0,false);
  // back curtain
  for(let i=0;i<14;i++){ s+=R(i*80-10,0,80,1400,'url(#curtain)',0,false,'opacity="0.95"'); }
  s+=Pn(`M0 0 L1080 0 L1080 120 Q540 220 0 120Z`,'#5a0f1e');
  // side drapes
  s+=P(`M-20 0 L220 0 Q160 600 260 1400 L-20 1400Z`,'#8e1a30')+P(`M1100 0 L860 0 Q920 600 820 1400 L1100 1400Z`,'#8e1a30');
  // stage
  s+=P(`M-20 1300 L1100 1300 L1100 1420 L-20 1420Z`,'#3a1a20')+Pn(`M-20 1300 L1100 1300 L1100 1316 L-20 1316Z`,'#e8a83a');
  for(let k=0;k<5;k++) s+=R(-20,1420+k*110,1120,110,k%2?'#4a1a28':'#561e30',0,false);
  // spotlights sweeping
  for(const [x,ph] of [[240,0],[840,1.7],[540,3.1]]){ const a=Math.sin(t*0.7+ph)*14; s+=g(`rotate(${a} ${x} -40)`,Pn(`M${x-30} -40 L${x+30} -40 L${x+260} 1340 L${x-260} 1340Z`,'url(#spot)','opacity="0.45"')); }
  if(opt.banner) s+=g(`translate(540 330)`, R(-380,-70,760,140,'url(#card)',18)+R(-370,-60,740,120,'none',14,false,'stroke="#e8a83a" stroke-width="4"')+T(0,20,opt.banner,46,'url(#gold)',900)+starSVG(-320,0,26)+starSVG(320,0,26));
  return s;
}
function starSVG(x,y,r,fill='url(#gold)'){ let d=''; for(let i=0;i<10;i++){ const a=-Math.PI/2+i*Math.PI/5, rr=i%2?r*0.45:r; d+=(i?'L':'M')+(x+Math.cos(a)*rr).toFixed(1)+' '+(y+Math.sin(a)*rr).toFixed(1); } return P(d+'Z',fill,'stroke-width="4"'); }
function rays(cx,cy,t,col='#ffffff',op=0.07,n=16){ let s=''; for(let i=0;i<n;i++){ const a=(i/n)*Math.PI*2+t*0.15; const a2=a+Math.PI/n*0.6; s+=Pn(`M${cx} ${cy} L${cx+Math.cos(a)*2000} ${cy+Math.sin(a)*2000} L${cx+Math.cos(a2)*2000} ${cy+Math.sin(a2)*2000}Z`,col,`opacity="${op}"`);} return s; }
function labelCard(x,y,title,subtitle,rot=-4,k=1){
  const sc=easeOut(clamp(k));
  return g(`translate(${x} ${y}) rotate(${rot}) scale(${0.6+0.4*sc})`, `<g opacity="${sc}">`+R(-260,-90,520,180,'url(#card)',22,true,'stroke-width="7"')+R(-246,-76,492,152,'none',16,false,'stroke="#e8a83a" stroke-width="3" opacity="0.7"')+T(0,subtitle?10:22,title,64,'url(#gold)',900)+(subtitle?T(0,58,subtitle,28,'#e9e6f5',700):'')+`</g>`);
}
function logo(x,y,s=1){ return g(`translate(${x} ${y}) scale(${s})`, E(0,0,70,70,'#1e2747')+Pn(`M-40 20 C-40 -10 -10 -20 0 -10 C10 -40 50 -30 48 0 C66 2 66 30 44 30 L-30 30 C-48 30 -50 20 -40 20Z`,'#e9f3ff','stroke="#1c1428" stroke-width="4"')+starSVG(0,-38,14)); }
function particles(t, n=26, col='#ffe9b0'){ let s=''; for(let i=0;i<n;i++){ const x=(hash(i)*W + Math.sin(t*0.4+i)*40), y=((hash(i*2)*H - t*30*(0.5+hash(i*5))) % H + H)%H; s+=`<circle cx="${x}" cy="${y}" r="${2+hash(i*4)*3}" fill="${col}" opacity="${0.25+0.35*hash(i*8)}"/>`; } return s; }
function papers(x,y,n=8,seed=1){ let s=''; for(let i=0;i<n;i++){ const dx=(hash(i+seed)-0.5)*24; s+=R(x+dx-110,y-i*26,220,30,i%3==0?'#f5e6c8':'#fbf8f1',4,true,'stroke-width="4"'); } return s; }
function silhouetteHead(x,y,sc,col='#1a1024'){ return g(`translate(${x} ${y}) scale(${sc})`, Pn(`M-150 260 C-150 140 -80 110 0 110 C80 110 150 140 150 260 L150 400 L-150 400Z`,col)+E(0,20,90,105,col,false)); }
function clapHands(x,y,t,sc=1,skin='#f0c29f'){ const k=Math.abs(Math.sin(t*9)); return g(`translate(${x} ${y}) scale(${sc})`, hand(-30-k*40,0,25,1.2,skin)+hand(30+k*40,0,-25,1.2,skin)); }
function backJanitor(x,y,sc,mop=true){
  return g(`translate(${x} ${y}) scale(${sc})`,
    (mop? L(`M150 -260 L260 420`,16,OL)+L(`M150 -260 L260 420`,9,'#c08a4a') : '')+
    P(`M-60 120 L-240 180 C-300 200 -330 270 -330 370 L-330 700 L330 700 L330 370 C330 270 300 200 240 180 L60 120Z`,'#3c5a8c')+
    L(`M-170 700 L-200 180`,22,OL)+L(`M-170 700 L-200 180`,12,'#24406e')+L(`M170 700 L200 180`,22,OL)+L(`M170 700 L200 180`,12,'#24406e')+
    E(-128,20,22,32,'#e9b48f')+E(128,20,22,32,'#e9b48f')+P(`M-50 100 L50 100 L54 150 L-54 150Z`,'#c98d6e')+
    P(`M-130 0 C-140 -160 140 -160 130 0 C126 80 70 120 0 124 C-70 120 -126 80 -130 0Z`,'#c9ccd6')+L(`M-60 -80 Q0 -100 60 -70 M-80 0 Q0 -30 80 10`,4,'#9097a8'));
}

// ---------- camera presets ----------
function cam(k, from, to){ return {z:lerp(from[0],to[0],k), x:lerp(from[1],to[1],k), y:lerp(from[2],to[2],k)}; }

// ctx: {lt, dur, k (0..1), t (global), amp}
const SC = {
tower(c){ const {t,k}=c;
  let s=nightBG(t,2);
  // tower
  s+=P(`M330 420 L540 300 L750 420 L750 2000 L330 2000Z`,'#26305a')+Pn(`M540 300 L750 420 L750 2000 L560 2000Z`,'#1a2244');
  for(let r=0;r<36;r++) for(let col=0;col<7;col++){ const wx=356+col*54, wy=470+r*42; const lit=hash(r*13+col)<0.22; s+=`<rect x="${wx}" y="${wy}" width="38" height="26" fill="${lit?'#ffd37a':'#3a4678'}" opacity="${lit?0.9:0.8}"/>`; }
  // floor 40 highlight
  const pulse=0.6+0.4*Math.sin(t*3);
  s+=`<rect x="356" y="638" width="362" height="26" fill="#fff0b8"/>`+`<ellipse cx="540" cy="650" rx="300" ry="60" fill="url(#warm)" opacity="${pulse}"/>`;
  s+=g(`translate(${470+Math.sin(t)*30} 652) scale(0.09)`, Pn(`M0 -120 a40 40 0 1 1 0.1 0Z M-40 -60 L40 -60 L50 120 L-50 120Z M60 -140 L100 140`,'#3a2a50','stroke="#3a2a50" stroke-width="20"'));
  s+=g(`translate(540 250)`, R(-200,-50,400,90,'#101634',14)+T(0,22,'НЕБОСВОД',56,'#9fe1ff',900,'middle',`opacity="${0.85+0.15*Math.sin(t*5)}"`));
  s+=`<ellipse cx="540" cy="250" rx="300" ry="120" fill="url(#cool)" opacity="0.4"/>`;
  s+=skyline(1700,31,'#0e0b20','#ffcf7a',t,0.18);
  s+=labelCard(540,1560,'40 ЭТАЖ','корпорация «Небосвод»',-3,(c.lt-0.6)/0.4);
  return {svg:s, cam:cam(ease(k),[1.0,0,120],[1.35,0,-300])};
},
counter_money(c){ const {t,k}=c;
  let s=R(0,0,W,H,'#151a3a',0,false)+rays(540,760,t,'#7fb8ff',0.08)+`<circle cx="540" cy="760" r="600" fill="url(#cool)" opacity="0.35"/>`;
  s+=skyline(1500,5,'#0f1330','#6a8fd8',t,0.15);
  s+=logo(540,620,1.8)+T(540,830,'НЕБОСВОД',70,'#e9f3ff',900);
  const v=Math.floor(easeOut(clamp(c.lt/1.6))*48000000000);
  const num='$ '+v.toLocaleString('ru-RU').replace(/ /g,' ');
  s+=g(`translate(540 1010)`, R(-430,-110,860,220,'url(#card)',26,true,'stroke-width="7"')+R(-420,-100,840,200,'none',20,false,'stroke="#e8a83a" stroke-width="3"')+T(0,-40,'КАПИТАЛИЗАЦИЯ',32,'#e9e6f5',800)+T(0,52,num,76,'#ff5a6e',900));
  s+=particles(t,30,'#9fd0ff');
  return {svg:s, cam:cam(k,[1.08,0,0],[1.0,0,0])};
},
badges(c){ const {t,k,lt}=c;
  let s=R(0,0,W,H,'#161230',0,false)+rays(540,900,t,'#b49bff',0.05);
  const pal=[['#e9b48f','#3a2418','arthur'],['#f6cdb0','#d9a441','lena'],['#c98d6e','#1f1a2b','janitor'],['#f0c29f','#8a3b2a','lena'],['#e0a07a','#2b2b2b','arthur'],['#f6cdb0','#1f1a2b','lena'],['#a86b4f','#111','arthur'],['#f0c29f','#b0b0b8','janitor'],['#e9b48f','#5a2a1a','arthur']];
  const clothes=['#3d4a66','#2f8f88','#7a3b8a','#c8323f','#2a5a9a','#d9a441','#3d4a66','#4a7a3a','#8a4a2a'];
  for(let i=0;i<9;i++){ const cx=220+(i%3)*320, cy=300+Math.floor(i/3)*360; const app=easeOut(clamp((lt-i*0.08)/0.35));
    const [sk,hr,nm]=pal[i];
    s+=g(`translate(${cx} ${cy}) scale(${(0.5+0.5*app)*0.85})`, `<g opacity="${app}">`+R(-150,-190,300,380,'#2a2550',22)+`<clipPath id="bc${i}"><rect x="-140" y="-180" width="280" height="290" rx="16"/></clipPath><g clip-path="url(#bc${i})">`+R(-140,-180,280,290,i===4?'#3a5a9a':'#3a3470',0,false)+g(`translate(0 30) scale(0.42)`, P(`M-60 190 L-240 250 C-300 270 -330 340 -330 440 L-330 760 L330 760 L330 440 C330 340 300 270 240 250 L60 190 Z`,clothes[i])+g('scale(1.22)',headVariant(nm,sk,hr,t+i)))+`</g>`+R(-140,-180,280,290,'none',16)+T(0,160,'#'+String(1000+i*317).padStart(4,'0'),34,'#e8a83a',900)+`</g>`);
  }
  const n=Math.floor(easeOut(clamp((lt-0.3)/1.4))*3000);
  s+=g(`translate(540 1700)`, R(-330,-80,660,160,'url(#card)',22,true,'stroke-width="7"')+T(0,0,n.toLocaleString('ru-RU').replace(/ /g,' '),72,'url(#gold)',900)+T(0,46,'СОТРУДНИКОВ',28,'#e9e6f5',800));
  return {svg:s, cam:cam(k,[1.0,0,0],[1.06,0,-20])};
},
crowd_ignore(c){ const {t,k}=c;
  let s=R(0,0,W,H,'#2b2346',0,false);
  // lobby: elevator doors
  for(const x of [140,540,940]){ s+=R(x-150,300,300,820,'#4a4470',8)+L(`M${x} 300 L${x} 1120`,6)+R(x-60,230,120,44,'#101634',8)+T(x,262,'▲',28,'#ffcf7a',900); }
  s+=R(0,1120,W,800,'#3a3060',0,false); for(let i=0;i<8;i++) s+=L(`M${-200+i*220} 1920 L${300+i*70} 1120`,3,'#4c4278');
  s+=`<ellipse cx="540" cy="1000" rx="420" ry="420" fill="url(#cool)" opacity="0.18"/>`;
  s+=bust('janitor',540,900,1.25,{mouth:'tight',brow:'sad',look:[0,8],eyes:'open',blinkSeed:2},t,{patch:'СЕРВИС'});
  // people passing in foreground (blurred silhouettes)
  for(let i=0;i<4;i++){ const sp=500+i*180, dir=i%2?1:-1; const x=((t*sp*dir + i*700)%(W+900)+ (W+900))%(W+900)-450;
    s+=g(`translate(${x} ${1250+i*60}) scale(${1.4+i*0.15})`, Pn(`M-150 400 C-150 160 -90 120 0 120 C90 120 150 160 150 400Z`,['#151022','#1c1430','#120d1e','#211a36'][i],'opacity="0.92"')+E(0,30,82,96,['#151022','#1c1430','#120d1e','#211a36'][i],false,'opacity="0.92"')); }
  return {svg:s, cam:cam(k,[1.05,0,0],[1.12,0,-40])};
},
janitor_mop(c){ const {t,k}=c;
  let s=R(0,0,W,H,'#2a1f48',0,false)+Pn(`M380 0 L700 0 L1000 1920 L80 1920Z`,'url(#spot)','opacity="0.35"');
  s+=R(0,1350,W,600,'#1e1836',0,false)+`<ellipse cx="540" cy="1500" rx="400" ry="60" fill="#5a7fb0" opacity="0.25"/>`;
  s+=L(`M760 380 L860 1500`,20,OL)+L(`M760 380 L860 1500`,11,'#c08a4a');
  s+=bust('janitor',520,940,1.2,{mouth:'smile',brow:'neutral',look:[6,2],blinkSeed:1},t,{patch:'СЕРВИС'});
  s+=hand(790,760,-10,1.25,'#e9b48f');
  s+=g(`translate(860 1540)`, P(`M-110 -40 L110 -40 L150 60 L-150 60Z`,'#e6e0d0')+L(`M-120 0 L-150 60 M-60 0 L-80 60 M0 0 L0 60 M60 0 L80 60 M120 0 L150 60`,4));
  s+=labelCard(330,1560,'УБОРЩИК','просто уборщик',-5,(c.lt-0.25)/0.35);
  return {svg:s, cam:cam(k,[1.12,0,-40],[1.02,0,0])};
},
corridor_light(c){ const {t,k}=c;
  let s=R(0,0,W,H,'#0f0d22',0,false);
  // one-point perspective
  const vx=540, vy=820;
  s+=Pn(`M0 0 L${vx-140} ${vy-220} L${vx-140} ${vy+200} L0 1920Z`,'#1a1734')+Pn(`M1080 0 L${vx+140} ${vy-220} L${vx+140} ${vy+200} L1080 1920Z`,'#1e1a3a');
  s+=Pn(`M0 1920 L${vx-140} ${vy+200} L${vx+140} ${vy+200} L1080 1920Z`,'#15122a')+Pn(`M0 0 L${vx-140} ${vy-220} L${vx+140} ${vy-220} L1080 0Z`,'#121028');
  for(let i=0;i<5;i++){ const z=i/5; s+=L(`M${lerp(0,vx-140,z)} ${lerp(1920,vy+200,z)} L${lerp(1080,vx+140,z)} ${lerp(1920,vy+200,z)}`,3,'#2a2450'); }
  s+=R(vx-140,vy-220,280,420,'#0b0918',0,false);
  // door ajar with light
  const fl=0.85+0.15*Math.sin(t*23)*Math.sin(t*7);
  s+=R(vx-60,vy-110,120,310,'#ffdf9a',0,false,`opacity="${fl}"`)+Pn(`M${vx-60} ${vy-110} L${vx-10} ${vy-90} L${vx-10} ${vy+190} L${vx-60} ${vy+200}Z`,'#3a2a3a');
  s+=Pn(`M${vx-60} ${vy+200} L${vx+60} ${vy+200} L${vx+420} 1920 L${vx-200} 1920Z`,'#ffcf7a',`opacity="${0.28*fl}"`);
  s+=`<ellipse cx="${vx}" cy="${vy+40}" rx="320" ry="320" fill="url(#warm)" opacity="${0.55*fl}"/>`;
  s+=backJanitor(300,1500,1.15,true);
  return {svg:s, cam:cam(ease(k),[1.0,0,0],[1.18,0,-60])};
},
lena_sleep(c){ const {t,k}=c;
  let s=officeBG(t,{lamp:[260,980]});
  // monitor
  s+=R(560,700,420,280,'#101634',14)+R(580,720,380,240,'#5ab0ff',6,false,'opacity="0.55"')+R(740,980,60,90,'#2a2450',0,true);
  // desk
  s+=P(`M-40 1180 L1120 1180 L1120 1920 L-40 1920Z`,'#6b4a3a')+Pn(`M-40 1180 L1120 1180 L1120 1215 L-40 1215Z`,'#8a6450');
  // lamp
  s+=L(`M260 1180 L200 900 L280 820`,12)+P(`M220 780 L340 780 L370 880 L190 880Z`,'#e2564f');
  // lena sleeping on arms
  s+=g(`translate(520 1230) rotate(-6)`, P(`M-330 60 C-330 -40 -180 -70 -60 -40 L330 -40 C380 -20 380 60 330 80 L-300 100Z`,'#2f8f88')+
     g(`translate(-20 -120) rotate(${-78+Math.sin(t*1.5)*1.5}) scale(1.0)`, head('lena',{eyes:'closed',mouth:'o',open:0.15+0.08*Math.sin(t*1.5)},t)));
  s+=hand(-60+520,1180,80,1.1,'#f6cdb0');
  // stack of reports
  s+=papers(850,1170,22,3)+papers(660,1170,12,9);
  s+=g(`translate(850 560)`, '');
  // Zzz
  for(let i=0;i<3;i++){ const p=((t*0.6+i/3)%1); s+=T(420+p*120+i*10, 960-p*260, 'Z', 40+p*40, '#e9f3ff', 900,'middle',`opacity="${1-p}"`); }
  s+=labelCard(540,1660,'ЛЕНА','стажёр',3,(c.lt-0.3)/0.35);
  return {svg:s, cam:cam(k,[1.12,-40,40],[1.0,0,0])};
},
arthur_leave(c){ const {t,k,lt,dur}=c;
  const ph = lt < dur*0.55;
  let s='';
  if(ph){
    s+=officeBG(t,{}); s+=R(0,0,W,H,'#ff9a5a',0,false,'opacity="0.12"');
    // clock
    s+=g(`translate(250 420)`, E(0,0,120,120,'#f5efe2')+L(`M0 0 L0 -80`,10)+L(`M0 0 L0 90`,7,'#e2564f')+E(0,0,10,10,OL,false)+T(0,180,'18:00',54,'#ffcf7a',900));
    const wave=Math.sin(t*8)*12;
    s+=bust('arthur',600,1000,1.25,{mouth:'smile',brow:'smug',eyes:'half',look:[-6,0],htilt:-4},t);
    s+=hand(260,880+wave*0.5,-20+wave,1.35,'#f0c29f');
    s+=L(`M180 1060 L260 930`,60,OL)+L(`M180 1060 L260 930`,46,'#3d4a66');
    s+=labelCard(700,1600,'АРТУР','начальник отдела',-4,(lt-0.25)/0.35);
    return {svg:s, cam:cam(k/0.55,[1.0,0,0],[1.08,30,0])};
  }
  const k2=(lt-dur*0.55)/(dur*0.45);
  s+=R(0,0,W,H,'#2a2046',0,false)+`<circle cx="540" cy="900" r="700" fill="url(#warm)" opacity="0.35"/>`;
  s+=P(`M-40 1180 L1120 1180 L1120 1920 L-40 1920Z`,'#6b4a3a');
  const drop=easeOut(clamp(k2/0.3));
  for(let i=0;i<6;i++){ const yy=lerp(-400-i*120,1150-i*60,drop); s+=g(`translate(${540+(hash(i)-0.5)*60} ${yy}) rotate(${(hash(i*3)-0.5)*10})`, R(-220,-30,440,60,['#e2564f','#2a5a9a','#e8a83a','#2f8f88','#7a3b8a','#e2564f'][i],8)+R(-60,-14,120,28,'#fbf8f1',4,false)); }
  if(k2>0.3) s+=g(`translate(540 1400)`,R(-280,-60,560,120,'#fbf8f1',14)+T(0,22,'СРОЧНО → ЛЕНЕ',52,'#e2564f',900));
  const shake = k2>0.28&&k2<0.4? Math.sin(t*90)*14:0;
  return {svg:g(`translate(${shake} 0)`,s), cam:cam(k2,[1.05,0,0],[1.0,0,0])};
},
meeting(c){ const {t,k}=c;
  let s=dayOfficeBG(t);
  // screen
  s+=g(`translate(540 520)`, R(-400,-260,800,500,'#16204a',18)+T(-360,-190,'ОТЧЁТ · 4 КВАРТАЛ',40,'#e9f3ff',900,'start'));
  const gk=easeOut(clamp(c.lt/1.2));
  [120,190,160,280,360].forEach((h,i)=>{ s+=R(180+i*120,760-h*gk,80,h*gk,i==4?'#ffcf7a':'#5ab0ff',6,false); });
  s+=T(540+330,560,'',0,'#fff');
  s+=g(`translate(540 680)`, T(0,0,'Автор: <tspan fill="#ffcf7a">АРТУР</tspan>',44,'#e9f3ff',800));
  s+=bust('arthur',760,1280,1.2,{mouth:'smile',brow:'smug',look:[-8,0],eyes:'open',htilt:-6},t);
  s+=hand(440,880,-60,1.3,'#f0c29f')+L(`M520 1100 L470 920`,64,OL)+L(`M520 1100 L470 920`,50,'#3d4a66');
  for(let i=0;i<4;i++) s+=silhouetteHead(120+i*280,1700,1.1,'#2a2040');
  return {svg:s, cam:cam(k,[1.0,0,0],[1.1,-40,0])};
},
lena_silent(c){ const {t,k}=c;
  let s=dayOfficeBG(t)+R(0,0,W,H,'#2a2046',0,false,'opacity="0.35"');
  s+=bust('lena',540,900,1.35,{mouth:'tight',brow:'sad',look:[0,10],blinkSeed:3},t);
  s+=clapHands(170,1600,t,1.1,'#f0c29f')+clapHands(910,1640,t+0.3,1.1,'#e9b48f')+clapHands(560,1820,t+0.1,1.2,'#c98d6e');
  return {svg:s, cam:cam(k,[1.0,0,0],[1.12,0,-60])};
},
tea(c){ const {t,k,lt}=c;
  let s=R(0,0,W,H,'#2a1f3e',0,false)+`<circle cx="400" cy="700" r="700" fill="url(#warm)" opacity="0.55"/>`;
  s+=P(`M-40 1000 L1120 1000 L1120 1920 L-40 1920Z`,'#6b4a3a')+Pn(`M-40 1000 L1120 1000 L1120 1030 L-40 1030Z`,'#8a6450');
  s+=papers(250,1250,10,5);
  const slide=easeOut(clamp(lt/0.8)); const cx=lerp(1000,600,slide);
  s+=g(`translate(${cx} 1230)`, E(0,110,190,40,'#e8e2d4')+P(`M-120 -120 L120 -120 L100 100 C90 130 -90 130 -100 100Z`,'#fbf8f1')+E(0,-120,120,26,'#8a4a20')+P(`M120 -70 C200 -70 200 50 110 40`,'none','stroke-width="16"')+logo(0,-10,0.5));
  if(slide<1||lt<1.4){ s+=g(`translate(${cx+170} 1120)`, P(`M0 0 L500 -60 L520 120 L20 130Z`,'#3c5a8c')+hand(0,40,-90,1.3,'#e9b48f')); }
  for(let i=0;i<3;i++){ const p=(t*0.5+i/3)%1; s+=L(`M${cx-40+i*40} ${1080-p*300} q${30*Math.sin(t*2+i)} -60 0 -120 q-30 -60 0 -120`,10,'#fff',`opacity="${0.35*(1-p)}"`); }
  return {svg:s, cam:cam(k,[1.15,0,40],[1.05,0,0])};
},
janitor_talk(c){ const {t,k,amp}=c;
  let s=officeBG(t,{lamp:[200,1100]});
  s+=bust('janitor',560,900,1.45,{mouth:'neutral',brow:'sad',look:[-8,4],open:amp*0.7,htilt:4,blinkSeed:4},t,{patch:'СЕРВИС'});
  return {svg:s, cam:cam(k,[1.05,0,0],[1.14,0,-50])};
},
lena_sad(c){ const {t,k,amp}=c;
  let s=officeBG(t,{lamp:[860,1000]})+R(0,0,W,H,'#1a1238',0,false,'opacity="0.25"');
  s+=bust('lena',540,860,1.75,{mouth:'sad',brow:'sad',look:[6,6],open:amp,tears:true,htilt:-3,blinkSeed:5},t);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.08,0,60])};
},
coffee_spill(c){ const {t,k,lt}=c;
  let s=R(0,0,W,H,'#d9d0e6',0,false)+R(0,0,W,700,'#e9e4f2',0,false);
  s+=R(0,700,W,1220,'#b9a9cf',0,false); for(let i=0;i<7;i++) s+=L(`M0 ${760+i*170} L1080 ${760+i*170}`,4,'#a898c0');
  // janitor boots right
  s+=g(`translate(700 1500)`, R(-60,-700,120,700,'#24406e',0,true)+P(`M-80 -40 L90 -40 L200 40 C220 100 180 120 120 120 L-90 120Z`,'#6a4024')+L(`M-80 70 L200 70`,8,'#3a2010'));
  s+=g(`translate(980 1520)`, R(-60,-700,120,700,'#24406e',0,true)+P(`M-80 -40 L90 -40 L200 40 C220 100 180 120 120 120 L-90 120Z`,'#6a4024'));
  // arthur shoes left
  s+=g(`translate(200 1560) scale(-1 1)`, R(-55,-760,110,760,'#3d4a66',0,true)+P(`M-70 -30 L80 -30 L220 40 C230 90 200 100 150 100 L-80 100Z`,'#1a1424')+Pn(`M20 -20 L120 10 L60 10Z`,'#fff','opacity="0.5"'));
  // cup falling
  const f=clamp(lt/0.7); const cy=lerp(300,1440,f*f); const rot=f*160;
  if(f<1) s+=g(`translate(${lerp(380,620,f)} ${cy}) rotate(${rot})`, P(`M-60 -80 L60 -80 L50 70 L-50 70Z`,'#fbf8f1')+E(0,-80,60,16,'#6a3410')+Pn(`M-50 -20 L50 -20 L48 10 L-48 10Z`,'#e2564f'));
  if(f>=1){ const sp=easeOut(clamp((lt-0.7)/0.6));
    s+=E(700,1580,lerp(40,330,sp),lerp(10,70,sp),'#6a3410',true,'stroke-width="5"');
    for(let i=0;i<9;i++){ const a=-Math.PI*(0.1+0.8*hash(i)); const r=sp*240*(0.6+hash(i*3)); s+=E(700+Math.cos(a)*r, 1560+Math.sin(a)*r*0.9 + sp*sp*120,14,14,'#7a4018',true,'stroke-width="4"'); }
    s+=g(`translate(560 1600) rotate(100)`, P(`M-60 -80 L60 -80 L50 70 L-50 70Z`,'#fbf8f1')+Pn(`M-50 -20 L50 -20 L48 10 L-48 10Z`,'#e2564f'));
  }
  const shake = lt>0.7&&lt<0.9? Math.sin(t*90)*12:0;
  return {svg:g(`translate(${shake} 0)`,s), cam:cam(k,[1.05,0,-60],[1.12,0,-140])};
},
arthur_smirk(c){ const {t,k,amp}=c;
  let s=dayOfficeBG(t)+rays(540,800,t,'#fff',0.05);
  s+=bust('arthur',540,880,1.7,{mouth:'smirk',brow:'smug',eyes:'half',look:[0,10],open:amp*0.8,htilt:-5},t);
  return {svg:s, cam:cam(k,[1.12,0,0],[1.02,0,0])};
},
lena_help(c){ const {t,k}=c;
  let s=R(0,0,W,H,'#d9d0e6',0,false)+R(0,1100,W,820,'#b9a9cf',0,false);
  s+=g(`translate(260 900) scale(-1 1)`, bust('janitor',0,0,0.95,{mouth:'o',open:0.2,brow:'up',look:[16,8],blinkSeed:2},t,{patch:'СЕРВИС'}));
  s+=bust('lena',700,1200,1.2,{mouth:'smile',brow:'neutral',look:[-14,6],htilt:-6,blinkSeed:6},t);
  const wipe=Math.sin(t*6)*40;
  s+=E(560,1640,260,60,'#6a3410',true,'stroke-width="5"');
  s+=g(`translate(${540+wipe} 1560)`, P(`M-70 -40 L70 -50 L80 40 L-60 50Z`,'#ffffff')+hand(0,-10,0,1.1,'#f6cdb0'));
  s+=L(`M520 1400 L${540+wipe} 1540`,70,OL)+L(`M520 1400 L${540+wipe} 1540`,56,'#2f8f88');
  return {svg:s, cam:cam(k,[1.0,0,0],[1.08,40,-30])};
},
arthur_laugh(c){ const {t,k,amp}=c;
  let s=dayOfficeBG(t);
  s+=bust('arthur',540,900,1.55,{mouth:'laugh',brow:'smug',eyes:'happy',open:0.5+amp*0.5,htilt:6,bob:8},t);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.1,0,-40])};
},
lena_brave(c){ const {t,k,amp}=c;
  let s=R(0,0,W,H,'#2a1f48',0,false)+rays(540,900,t,'#ffd37a',0.08)+`<circle cx="540" cy="900" r="700" fill="url(#warm)" opacity="0.4"/>`;
  s+=bust('lena',540,860,1.75,{mouth:'neutral',brow:'angry',look:[0,0],open:amp,htilt:0,blinkSeed:7},t);
  s+=particles(t,30);
  return {svg:s, cam:cam(ease(k),[1.0,0,0],[1.15,0,40])};
},
hall(c){ const {t,k}=c;
  let s=hallBG(t,{banner:'ГОДОВОЕ СОБРАНИЕ'});
  s+=g(`translate(540 1180)`, P(`M-120 -120 L120 -120 L100 120 L-100 120Z`,'#2a1530')+logo(0,-20,0.6));
  for(let r=0;r<3;r++) for(let i=0;i<7;i++) s+=silhouetteHead(-40+i*190+(r%2)*90, 1560+r*150, 0.9+r*0.15, r==2?'#100810':'#1a0c18');
  return {svg:s, cam:cam(ease(k),[1.25,0,-200],[1.0,0,0])};
},
arthur_ready(c){ const {t,k}=c;
  let s=hallBG(t,{});
  s+=`<circle cx="540" cy="900" r="600" fill="url(#warm)" opacity="0.3"/>`;
  s+=bust('arthur',540,940,1.45,{mouth:'smile',brow:'smug',eyes:'open',look:[10,-4],htilt:-3},t);
  s+=hand(520,1320,10,1.2,'#f0c29f');
  s+=labelCard(540,1640,'ПОВЫШЕНИЕ?','вице-президент',-3,(c.lt-0.3)/0.35);
  s+=particles(t,30);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.1,0,-40])};
},
janitor_stage(c){ const {t,k,lt}=c;
  let s=hallBG(t,{banner:'ГОДОВОЕ СОБРАНИЕ'});
  s+=Pn(`M480 0 L600 0 L860 1400 L220 1400Z`,'url(#spot)','opacity="0.7"');
  const walk=easeOut(clamp(lt/1.4));
  s+=bust('janitor',lerp(1300,540,walk),1080,1.05,{mouth:'tight',brow:'neutral',look:[0,0],blinkSeed:8},t,{patch:'СЕРВИС'});
  s+=g(`translate(540 1300)`, P(`M-170 -150 L170 -150 L140 180 L-140 180Z`,'#2a1530')+logo(0,-10,0.7))+L(`M540 1150 L600 980`,8)+E(600,970,18,26,'#333');
  for(let i=0;i<7;i++) s+=silhouetteHead(-40+i*190,1760,1.2,'#100810');
  return {svg:s, cam:cam(k,[1.0,0,0],[1.08,0,-60])};
},
hall_silent(c){ const {t,k}=c;
  let s=R(0,0,W,H,'#1a0c18',0,false);
  // hanging lamps
  for(const x of [180,540,900]){ const fl=0.7+0.3*Math.abs(Math.sin(t*17+x)); s+=L(`M${x} 0 L${x} 220`,4,'#555')+P(`M${x-70} 260 L${x+70} 260 L${x+40} 220 L${x-40} 220Z`,'#333')+`<circle cx="${x}" cy="280" r="180" fill="url(#warm)" opacity="${0.5*fl}"/>`; }
  const people=[['lena','#f0c29f','#8a3b2a'],['arthur','#c98d6e','#111'],['janitor','#e9b48f','#5a2a1a'],['lena','#f6cdb0','#d9a441'],['arthur','#a86b4f','#2b2b2b'],['lena','#e0a07a','#1f1a2b'],['arthur','#f0c29f','#3a2418']];
  const cl=['#7a3b8a','#3d4a66','#4a7a3a','#c8323f','#2a5a9a','#d9a441','#2f8f88'];
  let idx=0;
  for(let r=0;r<3;r++) for(let i=0;i<3+(r%2);i++){ const p=people[idx%7]; const x=(r%2? 180+i*240 : 300+i*240), y=700+r*380; idx++;
    s+=g(`translate(${x} ${y}) scale(${0.55+r*0.08})`, P(`M-60 190 L-240 250 C-300 270 -330 340 -330 440 L-330 760 L330 760 L330 440 C330 340 300 270 240 250 L60 190 Z`,cl[idx%7])+g('scale(1.22)',headVariant(p[0],p[1],p[2],t+idx,{eyes:'wide',mouth:'o',brow:'up',look:[0,-4]}))) ;
    s+=R(0,y+320,W,30,'#3a1a28',0,false); }
  return {svg:s, cam:cam(k,[1.12,0,0],[1.0,0,0])};
},
reveal(c){ const {t,k,amp,lt}=c;
  let s=hallBG(t,{})+R(0,0,W,H,'#000',0,false,'opacity="0.35"')+Pn(`M440 0 L640 0 L900 1920 L180 1920Z`,'url(#spot)','opacity="0.6"');
  s+=bust('janitor',540,900,1.6,{mouth:'tight',brow:'neutral',look:[0,0],open:amp*0.6,blinkSeed:9},t,{patch:'СЕРВИС'});
  // old photo
  const ap=easeOut(clamp((lt-0.5)/0.5));
  s+=g(`translate(${lerp(1300,790,ap)} 420) rotate(${8-ap*2})`, R(-210,-230,420,470,'#f5efe2',8)+R(-180,-200,360,330,'#b99a6a',0,false)+
     `<clipPath id="ph"><rect x="-180" y="-200" width="360" height="330"/></clipPath><g clip-path="url(#ph)">`+R(-180,-200,360,330,'#d8c39a',0,false)+R(-170,-90,200,220,'#a88a5a',0,true,'stroke-width="4"')+T(-70,-60,'НЕБОСВОД',26,'#5a3a1a',900)+
     g(`translate(90 80) scale(0.42)`, P(`M-60 190 L-240 250 C-300 270 -330 340 -330 440 L-330 760 L330 760 L330 440 C330 340 300 270 240 250 L60 190 Z`,'#7a6a5a')+g('scale(1.22)',headVariant('janitor','#d8a888','#3a2a1a',t,{mouth:'smile'})))+
     R(-180,-200,360,330,'#a0702a',0,false,'opacity="0.25"')+`</g>`+T(0,190,'2006',48,'#5a3a1a',900));
  return {svg:s, cam:cam(k,[1.0,0,0],[1.1,0,0])};
},
reveal2(c){ const {t,k,amp}=c;
  let s=R(0,0,W,H,'#120a18',0,false)+`<circle cx="540" cy="700" r="800" fill="url(#warm)" opacity="0.25"/>`;
  s+=bust('janitor',540,880,2.6,{mouth:'tight',brow:'angry',look:[0,0],open:amp*0.5,blinkSeed:2},t,{patch:'СЕРВИС'});
  return {svg:s, cam:cam(k,[1.0,0,0],[1.12,0,80])};
},
arthur_shock(c){ const {t,k,lt}=c;
  let s=hallBG(t,{})+R(0,0,W,H,'#1a2a4a',0,false,'opacity="0.45"');
  const sh=lt<0.4? Math.sin(t*80)*10:0;
  s+=g(`translate(${sh} 0)`, bust('arthur',540,900,1.6,{mouth:'o',brow:'up',eyes:'wide',pale:true,sweat:true,look:[0,0]},t));
  const f=clamp((lt-0.9)/0.9);
  s+=g(`translate(${lerp(820,880,f)} ${lerp(1500,2100,f*f)}) rotate(${f*120})`, P(`M-50 -90 L50 -90 L40 90 L-40 90Z`,'#cfeeff','opacity="0.9"')+Pn(`M-46 -20 L46 -20 L40 86 L-40 86Z`,'#9fd8ff'));
  if(f>0) for(let i=0;i<6;i++){ s+=E(lerp(820,880,f)+(hash(i)-0.5)*200*f, lerp(1500,2100,f*f)-f*200*hash(i*2), 10,10,'#bfe6ff',true,'stroke-width="3"'); }
  s+=R(0,0,W,H,'#fff',0,false,`opacity="${Math.max(0,0.5-lt*1.5)}"`);
  return {svg:s, cam:cam(k,[1.15,0,0],[1.05,0,0])};
},
announce(c){ const {t,k,lt,dur}=c;
  const sw=dur*0.42;
  let s=R(0,0,W,H,'#161230',0,false)+rays(540,860,t,lt<sw?'#ff6a7a':'#ffd37a',0.08);
  if(lt<sw){
    s+=g(`translate(540 860) rotate(-3)`, badgeCard('arthur','АРТУР К.','НАЧАЛЬНИК ОТДЕЛА','#3d4a66',t));
    const st=clamp((lt-0.9)/0.2);
    if(st>0) s+=g(`translate(540 960) rotate(-14) scale(${lerp(2.2,1,easeOut(st))})`, `<g opacity="${st}">`+R(-260,-70,520,140,'none',14,false,'stroke="#e2283e" stroke-width="12"')+T(0,30,'УВОЛЕН',96,'#e2283e',900)+`</g>`);
    return {svg:s, cam:cam(lt/sw,[1.0,0,0],[1.06,0,0])};
  }
  const k2=(lt-sw)/(dur-sw); const ap=easeOut(clamp(k2/0.25));
  s+=`<circle cx="540" cy="860" r="650" fill="url(#warm)" opacity="0.5"/>`;
  s+=g(`translate(540 ${lerp(1600,860,ap)}) rotate(${3-ap*5}) scale(${0.7+0.3*ap})`, badgeCard('lena','ЛЕНА','РУКОВОДИТЕЛЬ ОТДЕЛА','#2f8f88',t,true));
  for(let i=0;i<40;i++){ const x=hash(i)*W, y=((k2*1800*(0.6+hash(i*2))) + hash(i*5)*-900); s+=R(x,y,16,26,['#ffcf7a','#ff6a7a','#5ab0ff','#7ae0a0'][i%4],3,false,`transform="rotate(${t*200+i*40} ${x+8} ${y+13})"`); }
  return {svg:s, cam:cam(k2,[1.0,0,0],[1.06,0,0])};
},
lena_happy(c){ const {t,k}=c;
  let s=R(0,0,W,H,'url(#golden)',0,false)+rays(540,900,t,'#fff',0.1)+particles(t,40,'#fff');
  s+=bust('lena',540,900,1.6,{mouth:'smile',brow:'up',eyes:'happy',tears:true,htilt:4,bob:5},t,{badge:'РУКОВОДИТЕЛЬ'});
  s+=clapHands(170,1700,t,1.1,'#f0c29f')+clapHands(910,1720,t+0.3,1.1,'#e9b48f');
  return {svg:s, cam:cam(k,[1.0,0,0],[1.1,0,-40])};
},
ending(c){ const {t,k,lt,dur}=c;
  const sw=dur*0.5;
  if(lt<sw){ const k1=lt/sw;
    let s=R(0,0,W,H,'#0f0d22',0,false);
    const vx=540, vy=780;
    s+=Pn(`M0 0 L${vx-120} ${vy-200} L${vx-120} ${vy+180} L0 1920Z`,'#1a1734')+Pn(`M1080 0 L${vx+120} ${vy-200} L${vx+120} ${vy+180} L1080 1920Z`,'#1e1a3a')+Pn(`M0 1920 L${vx-120} ${vy+180} L${vx+120} ${vy+180} L1080 1920Z`,'#211c40');
    s+=R(vx-120,vy-200,240,380,'url(#night)',0,false)+skyline(vy+180,41,'#17142e','#ffd37a',t,0.25).replace(/<rect x="(-?[\d.]+)"/g,(m,x)=>m);
    s+=`<clipPath id="endw"><rect x="${vx-120}" y="${vy-200}" width="240" height="380"/></clipPath>`;
    s+=`<ellipse cx="${vx}" cy="${vy}" rx="300" ry="300" fill="url(#cool)" opacity="0.35"/>`;
    const sc=lerp(1.2,0.55,k1); const yy=lerp(1700,1180,k1);
    s+=backJanitor(540+Math.sin(lt*5)*8,yy,sc,true);
    return {svg:s, cam:cam(k1,[1.0,0,0],[1.05,0,0])};
  }
  const k2=(lt-sw)/(dur-sw+1.8);
  const r=SC.tower({...c,k:0,lt:0});
  return {svg:r.svg.replace(/<g transform="translate\(540 1560\)[\s\S]*$/,''), cam:cam(ease(clamp(k2)),[1.35,0,-300],[1.0,0,100])};
},
};

function headVariant(name, skin, hair, t, ex={}){
  const save={...CH[name]}; CH[name]={...save, skin, skinS:shade(skin,-0.15), hair, hairS:shade(hair,-0.3), brow:shade(hair,-0.1)};
  if(name==='janitor'){ CH[name].age=false; }
  const s=head(name,{mouth:'smile',blinkSeed:hash(t)*3,...ex},t); CH[name]=save; return s;
}
function badgeCard(name,nm,role,col,t,gold=false){
  return R(-300,-400,600,800,'#fbf8f1',36)+R(-300,-400,600,140,col,36,true)+R(-300,-320,600,60,col,0,false)+T(0,-310,'НЕБОСВОД',40,'#fff',900)+E(0,-430,40,20,'#ccc')+
    `<clipPath id="bdg${name}"><rect x="-190" y="-230" width="380" height="380" rx="20"/></clipPath><g clip-path="url(#bdg${name})">`+R(-190,-230,380,380,gold?'#ffe08a':'#cfe3f0',0,false)+g(`translate(0 -40) scale(0.55)`, body(name,{})+g('translate(0 -30) scale(1.22)',head(name,{mouth:gold?'smile':'neutral',brow:gold?'up':'neutral'},t)))+`</g>`+R(-190,-230,380,380,'none',20)+
    T(0,230,nm,64,'#1c1428',900)+T(0,300,role,role.length>14?34:40,gold?'#d98a1a':'#3d4a66',900);
}

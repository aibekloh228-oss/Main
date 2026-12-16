// ===== V2 scenes: "Стоп-время" =====
// helpers from ../proj/scenes.js are loaded first (nightBG, rays, labelCard, particles, starSVG, logo, hash, cam, skyline, stars, silhouetteHead, clapHands)

const DEFS2 = `<defs>
<radialGradient id="frz" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="#7fe8ff" stop-opacity="0"/><stop offset="100%" stop-color="#3ab0ff" stop-opacity="0.45"/></radialGradient>
<radialGradient id="comet" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff"/><stop offset="35%" stop-color="#bff4ff"/><stop offset="100%" stop-color="#5ad0ff" stop-opacity="0"/></radialGradient>
<linearGradient id="tail" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#bff4ff" stop-opacity="0.9"/><stop offset="100%" stop-color="#5a8aff" stop-opacity="0"/></linearGradient>
<linearGradient id="pitch" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2f8a3a"/><stop offset="100%" stop-color="#1f6a2a"/></linearGradient>
<linearGradient id="stadsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0a0c24"/><stop offset="100%" stop-color="#26305a"/></linearGradient>
<linearGradient id="room" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2a2446"/><stop offset="100%" stop-color="#3a2c4a"/></linearGradient>
<linearGradient id="redalert" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3a0a14"/><stop offset="100%" stop-color="#160810"/></linearGradient>
<linearGradient id="dayfield" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#8fd0f4"/><stop offset="100%" stop-color="#e0f4fb"/></linearGradient>
</defs>`;

// ---------- props ----------
function comet(x,y,s=1,t=0,ang=200){
  return g(`translate(${x} ${y}) rotate(${ang}) scale(${s})`,
    Pn(`M0 -40 L700 -120 L760 0 L700 120 L0 40Z`,'url(#tail)','opacity="0.8"')+Pn(`M0 -20 L520 -60 L560 0 L520 60 L0 20Z`,'url(#tail)')+
    `<circle r="${150+6*Math.sin(t*3)}" fill="url(#comet)" opacity="0.7"/><circle r="48" fill="#fff"/>`);
}
function ball(x,y,r=40,rot=0){ return g(`translate(${x} ${y}) rotate(${rot})`, `<circle r="${r}" fill="#fff" stroke="${OL}" stroke-width="5"/>`+Pn(`M0 ${-r*0.35} L${r*0.33} ${-r*0.1} L${r*0.2} ${r*0.3} L${-r*0.2} ${r*0.3} L${-r*0.33} ${-r*0.1}Z`,OL)+L(`M0 ${-r*0.35} L0 ${-r} M${r*0.33} ${-r*0.1} L${r*0.95} ${-r*0.3} M${-r*0.33} ${-r*0.1} L${-r*0.95} ${-r*0.3} M${r*0.2} ${r*0.3} L${r*0.55} ${r*0.8} M${-r*0.2} ${r*0.3} L${-r*0.55} ${r*0.8}`,4)); }
function freezeFX(t,cx=540,cy=900,k=1){
  let s=`<rect width="1080" height="1920" fill="url(#frz)" opacity="${0.9*k}"/>`;
  for(let i=0;i<3;i++){ const p=((t*0.6+i/3)%1); s+=`<circle cx="${cx}" cy="${cy}" r="${80+p*700}" fill="none" stroke="#bff4ff" stroke-width="${6*(1-p)}" opacity="${(1-p)*0.7*k}"/>`; }
  for(let i=0;i<40;i++){ s+=`<circle cx="${hash(i)*1080}" cy="${hash(i*3)*1920}" r="${2+hash(i*5)*4}" fill="#dff8ff" opacity="${0.6*k}"/>`; }
  return s;
}
function clockIcon(x,y,r,t,stopped=true){ const a=stopped?-60:t*200; return g(`translate(${x} ${y})`, E(0,0,r,r,'#e9f3ff')+L(`M0 0 L0 ${-r*0.7}`,8)+g(`rotate(${a})`,L(`M0 0 L0 ${-r*0.5}`,10,'#e2283e'))+E(0,0,8,8,OL,false)); }
function stadiumBG(t,opt={}){
  let s=R(0,0,W,H,'url(#stadsky)',0,false)+stars(40,9,t);
  // stands
  s+=Pn(`M-50 520 L1130 520 L1130 1000 L-50 1000Z`,'#1a1838');
  for(let r=0;r<9;r++) for(let i=0;i<40;i++){ const x=i*28+(r%2)*14, y=560+r*48; s+=`<circle cx="${x}" cy="${y}" r="10" fill="${['#e2564f','#f2c14e','#5ab0ff','#e9e6f5','#7ae0a0'][(i*7+r*3)%5]}" opacity="${0.55+0.3*Math.abs(Math.sin(t*4+i+r))}"/>`; }
  // floodlights
  for(const x of [140,940]){ s+=L(`M${x} 520 L${x} 200`,12)+R(x-70,150,140,70,'#e9f3ff',10)+`<circle cx="${x}" cy="185" r="260" fill="url(#white)" opacity="0.45"/>`; }
  // pitch
  s+=Pn(`M-100 1000 L1180 1000 L1500 1920 L-420 1920Z`,'url(#pitch)');
  for(let i=0;i<6;i++){ const y0=1000+i*160, y1=y0+80; s+=Pn(`M${-100-i*55} ${y0} L${1180+i*55} ${y0} L${1180+(i+0.5)*55} ${y1} L${-100-(i+0.5)*55} ${y1}Z`,'#ffffff','opacity="0.06"'); }
  if(opt.goal) s+=g(`translate(540 1000)`, R(-260,-230,520,230,'none',0,false,'stroke="#fff" stroke-width="14"')+L(`M-260 -230 L-220 -180 L220 -180 L260 -230`,4,'#ddd'));
  return s;
}
function roomBG(t,opt={}){
  let s=R(0,0,W,H,'url(#room)',0,false);
  for(let i=0;i<12;i++) s+=L(`M${i*100} 0 L${i*100} 1300`,3,'#3a3258');
  // window with comet
  s+=g(`translate(${opt.wx||780} 460)`, R(-200,-260,400,520,'#0f1030',0,true,'stroke-width="12"')+`<clipPath id="rw"><rect x="-200" y="-260" width="400" height="520"/></clipPath><g clip-path="url(#rw)">`+R(-200,-260,400,520,'url(#night)',0,false)+stars(16,3,t).replace(/cx="([\d.]+)" cy="([\d.]+)"/g,(m,a,b)=>`cx="${a*0.37-200}" cy="${b*0.55-260}"`)+comet(-40,-120,0.35,t)+skyline(260,13,'#17142e','#ffd37a',t,0.3).replace(/x="(-?[\d.]+)"/g,(m,a)=>`x="${a*0.37-200}"`)+`</g>`+L(`M0 -260 L0 260 M-200 0 L200 0`,10));
  s+=R(0,1300,W,620,'#2a2038',0,false)+R(0,1300,W,24,'#4a3a5a',0,false);
  if(opt.tv) s+=`<circle cx="${opt.tv[0]}" cy="${opt.tv[1]}" r="560" fill="url(#cool)" opacity="${0.5+0.08*Math.sin(t*9)}"/>`;
  if(opt.lamp) s+=`<circle cx="${opt.lamp[0]}" cy="${opt.lamp[1]}" r="520" fill="url(#warm)" opacity="0.55"/>`;
  return s;
}
function controlBG(t,alert=false){
  let s=R(0,0,W,H,alert?'url(#redalert)':'#141830',0,false);
  for(let r=0;r<3;r++) for(let i=0;i<4;i++){ const x=40+i*255, y=180+r*230; const on=alert? (Math.sin(t*12+i+r)>0):true;
    s+=R(x,y,230,200,alert?'#2a0a10':'#0e1630',10)+(alert? (on? T(x+115,y+125,'⚠',90,'#ff3a4a',900):'') : R(x+14,y+14,202,172,['#1e3a6a','#2a2a5a','#1a4a5a'][(i+r)%3],4,false)+L(`M${x+30} ${y+150} L${x+80} ${y+110} L${x+130} ${y+130} L${x+200} ${y+60}`,5,'#5ab0ff')); }
  s+=R(0,900,W,1020,alert?'#1e0a10':'#10142a',0,false)+R(0,900,W,20,alert?'#5a1a24':'#2a3060',0,false);
  if(alert) s+=R(0,0,W,H,'#ff2a3a',0,false,`opacity="${0.12+0.1*Math.sin(t*10)}"`);
  return s;
}
function fieldBG(t){
  let s=R(0,0,W,H,'url(#dayfield)',0,false);
  s+=`<circle cx="860" cy="260" r="80" fill="#fff6c8"/><circle cx="860" cy="260" r="200" fill="url(#white)" opacity="0.5"/>`;
  s+=skyline(900,51,'#b8cde6','#e6f2fb',t,0.2);
  for(let i=0;i<22;i++) s+=L(`M${i*52} 760 L${i*52} 980`,5,'#4a5a6a');
  s+=L(`M0 780 L1080 780 M0 880 L1080 880`,5,'#4a5a6a');
  s+=Pn(`M0 980 L1080 980 L1080 1920 L0 1920Z`,'#4caa4a');
  for(let i=0;i<6;i++) s+=Pn(`M0 ${980+i*170} L1080 ${980+i*170} L1080 ${1065+i*170} L0 ${1065+i*170}Z`,'#fff','opacity="0.07"');
  return s;
}
function card2(x,y,title,sub,col='#e2283e',k=1,rot=-3){ const sc=easeOut(clamp(k)); return g(`translate(${x} ${y}) rotate(${rot}) scale(${0.6+0.4*sc})`, `<g opacity="${sc}">`+R(-330,-100,660,200,'url(#card)',24,true,'stroke-width="7"')+R(-318,-88,636,176,'none',18,false,`stroke="${col}" stroke-width="3"`)+T(0,sub?-18:24,title,sub?34:70,'#e9e6f5',800)+(sub?T(0,62,sub,76,col,900):'')+`</g>`); }
function counterStr(v){ return Math.floor(v).toLocaleString('ru-RU').replace(/ /g,' '); }

// ---------- full-body figure ----------
function limb(x1,y1,a1,l1,a2,l2,w,col1,col2,end){
  const r=Math.PI/180; const x2=x1+Math.sin(a1*r)*l1, y2=y1+Math.cos(a1*r)*l1; const x3=x2+Math.sin(a2*r)*l2, y3=y2+Math.cos(a2*r)*l2;
  return L(`M${x1} ${y1} L${x2} ${y2}`,w+12)+L(`M${x1} ${y1} L${x2} ${y2}`,w,col1)+L(`M${x2} ${y2} L${x3} ${y3}`,w+12)+L(`M${x2} ${y2} L${x3} ${y3}`,w*0.9,col2)+(end?end(x3,y3,a2):'');
}
// pose: {la:[a1,a2], ra:[...], ll:[...], rl:[...]} angles in degrees from straight down
function figure(name,x,y,sc,rot,pose,ex,t){
  const c=CH[name]; const kit=c.kit||['#888','#fff','']; const shorts=name==='king'?'#f4efe2':'#1a1a2a';
  const boot=(x,y,a)=>g(`translate(${x} ${y}) rotate(${-a})`,P(`M-18 -10 L22 -10 L40 18 L-20 18Z`,'#111'));
  const handE=(x,y)=>E(x,y,20,20,c.skin);
  let s='';
  s+=limb(-40,0,pose.ll[0],130,pose.ll[1],130,40,shorts,'#fff',boot);
  s+=limb(-82,-250,pose.la[0],115,pose.la[1],105,32,kit[0],c.skin,handE);
  s+=P(`M-96 -280 C-112 -190 -96 -60 -82 10 L82 10 C96 -60 112 -190 96 -280 C60 -300 -60 -300 -96 -280Z`,kit[0])+Pn(`M60 -280 C90 -200 90 -60 82 10 L50 10 C66 -80 66 -200 40 -286Z`,shade(kit[0],-0.18))+T(0,-100,kit[2],90,kit[1],900,'middle',`stroke="${OL}" stroke-width="5" paint-order="stroke"`)+P(`M-92 -20 L92 -20 L96 60 L-96 60Z`,shorts);
  s+=limb(40,0,pose.rl[0],130,pose.rl[1],130,40,shorts,'#fff',boot);
  s+=limb(82,-250,pose.ra[0],115,pose.ra[1],105,32,kit[0],c.skin,handE);
  s+=g(`translate(0 -300) scale(0.8) rotate(${ex.htilt||0})`, P(`M-40 0 L-40 -60 L40 -60 L40 0Z`,c.skinS)+g('translate(0 -150)',head(name,ex,t)));
  return g(`translate(${x} ${y}) rotate(${rot}) scale(${sc})`, s);
}

// ---------- shots ----------
const SC2 = {
kid_ask(c){ const {t,k,amp}=c;
  let s=roomBG(t,{tv:[200,900]});
  s+=bust('son',540,1000,1.45,{mouth:'smile',brow:'up',look:[-14,0],open:amp,bob:4,blinkSeed:1},t);
  s+=g(`translate(240 1200) rotate(-60)`, hand(0,0,0,1.3,CH.son.skin))+L(`M420 1260 L250 1200`,70,OL)+L(`M420 1260 L250 1200`,56,'#2f6fd0');
  return {svg:s, cam:cam(k,[1.12,0,40],[1.0,0,0])};
},
finger(c){ const {t,k,lt}=c;
  let s=R(0,0,W,H,'#120e26',0,false)+rays(540,900,t,'#7fe8ff',0.06);
  const wig=Math.sin(clamp(lt/0.5)*Math.PI*2)*14;
  s+=g(`translate(540 1100) scale(2.4)`, P(`M-90 120 L-80 -20 C-80 -60 80 -60 80 -20 L90 120Z`,CH.mark.skin)+
     g(`rotate(${wig} 60 -40)`, P(`M46 -40 C46 -110 80 -110 80 -40Z`,CH.mark.skin))+
     P(`M-60 -40 C-60 -90 -30 -90 -30 -40Z`,CH.mark.skin)+P(`M-24 -44 C-24 -100 8 -100 8 -44Z`,CH.mark.skin)+P(`M14 -44 C14 -96 44 -96 44 -44Z`,CH.mark.skin)+
     P(`M-90 120 L90 120 L100 260 L-100 260Z`,'#6a7050'));
  const p=clamp((lt-0.3)/0.7);
  if(p>0) s+=`<circle cx="${540+150}" cy="${1100-240}" r="${40+p*500}" fill="none" stroke="#bff4ff" stroke-width="${10*(1-p)}" opacity="${1-p}"/>`+`<circle cx="690" cy="860" r="90" fill="url(#cool)" opacity="${0.8*(1-p)}"/>`;
  return {svg:s, cam:cam(k,[1.0,0,0],[1.08,0,0])};
},
tv_freeze(c){ const {t,k,lt}=c;
  let s=stadiumBG(t,{goal:true});
  s+=figure('king',650,780,1.2,-105,{la:[100,60],ra:[-100,-60],ll:[40,20],rl:[175,185]},{mouth:'open',brow:'up',eyes:'wide'},0);
  s+=ball(400,470,46,0);
  s+=freezeFX(t,540,1000,clamp(lt/0.4));
  s+=g(`translate(160 120)`, R(-110,-40,220,80,'#e2283e',10)+T(0,16,'● LIVE',40,'#fff',900));
  s+=g(`translate(780 120)`, R(-240,-40,480,80,'#101634',10)+T(0,16,'ФИНАЛ ЧМ · 88:41',38,'#fff',800));
  s+=card2(540,1640,'КОРОЛЬ','№10',  '#e8a83a', (lt-0.4)/0.4,2);
  return {svg:s, cam:cam(ease(k),[1.0,0,0],[1.15,0,-60])};
},
son_laugh(c){ const {t,k}=c;
  let s=roomBG(t,{tv:[300,900]});
  s+=bust('son',540,960,1.6,{mouth:'laugh',eyes:'happy',brow:'up',bob:10,htilt:Math.sin(t*8)*3},t);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.1,0,-40])};
},
earpiece(c){ const {t,k}=c;
  let s=R(0,0,W,H,'#1a0c18',0,false)+rays(300,800,t,'#ff3a4a',0.07);
  s+=g(`translate(820 900) scale(2.6)`, head('mark',{mouth:'tight',brow:'sad',look:[-12,0]},t)+earpieceOn(t));
  for(let i=0;i<3;i++){ const p=(t*1.2+i/3)%1; s+=`<path d="M${420-p*200} ${980-180-p*60} q-60 180 0 360" fill="none" stroke="#ff3a4a" stroke-width="${12*(1-p)}" opacity="${1-p}"/>`; }
  return {svg:s, cam:cam(k,[1.0,0,0],[1.1,60,0])};
},
director_yell(c){ const {t,k,amp}=c;
  let s=controlBG(t,false);
  const sh=Math.sin(t*50)*4*amp;
  s+=g(`translate(${sh} 0)`, bust('director',540,960,1.5,{mouth:'open',brow:'angry',open:0.4+amp*0.6,eyes:'wide',htilt:-4},t));
  return {svg:s, cam:cam(k,[1.05,0,0],[1.15,0,-40])};
},
viewers(c){ const {t,k,lt}=c;
  let s=R(0,0,W,H,'#151a3a',0,false)+rays(540,800,t,'#ff6a7a',0.07);
  s+=g('translate(540 620) scale(0.9)', stadiumBG(t).replace(/^/,'')).replace(/translate\(540 620\) scale\(0.9\)/,'translate(80 300) scale(0.85 0.4)');
  s+=g(`translate(540 960)`, R(-440,-120,880,240,'url(#card)',26,true,'stroke-width="7"')+T(0,-46,'ЗРИТЕЛЕЙ В ЭФИРЕ',34,'#e9e6f5',800)+T(0,56,counterStr(easeOut(clamp(lt/1))*3000000000),84,'#ff5a6e',900));
  return {svg:s, cam:cam(k,[1.08,0,0],[1.0,0,0])};
},
champions(c){ const {t,k,lt}=c;
  let s=R(0,0,W,H,'#161230',0,false)+rays(540,860,t,'#e8a83a',0.06);
  const list=[['runner','БЕГУН'],['keeper','ВРАТАРЬ'],['boxer','БОКСЁР'],['king','КОРОЛЬ'],['runner','ПЛОВЕЦ'],['keeper','ТЕННИСИСТ'],['boxer','ГОНЩИК']];
  const pos=[[200,330],[540,330],[880,330],[540,720],[200,720],[880,720],[540,1100]];
  list.forEach(([n,lab],i)=>{ const ap=easeOut(clamp((lt-i*0.12)/0.35)); const [x,y]=pos[i];
    const col=['#e2283e','#2aa05a','#c8323f','#e8a83a','#2a5a9a','#7a3b8a','#d9a441'][i];
    s+=g(`translate(${x} ${y}) scale(${(0.5+0.5*ap)*0.9})`, `<g opacity="${ap}">`+R(-150,-180,300,360,'#2a2550',22)+`<clipPath id="cc${i}"><rect x="-140" y="-170" width="280" height="270" rx="16"/></clipPath><g clip-path="url(#cc${i})">`+R(-140,-170,280,270,col,0,false,'opacity="0.55"')+g('translate(0 40) scale(0.42)', body(n)+g('translate(0 -30) scale(1.22)',head(n,{mouth:'smile',brow:'smug'},t+i)))+`</g>`+R(-140,-170,280,270,'none',16)+T(0,150,lab,30,'#e8a83a',900)+`</g>`); });
  s+=card2(540,1680,'НЕПОБЕДИМЫХ','7 ЧЕМПИОНОВ','#e8a83a',(lt-0.9)/0.4,0);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.05,0,-20])};
},
runner(c){ const {t,k}=c;
  let s=R(0,0,W,H,'#2a1838',0,false)+rays(540,900,t,'#ff6a7a',0.07);
  s+=Pn(`M0 1300 L1080 1300 L1080 1920 L0 1920Z`,'#c8503a'); for(let i=0;i<4;i++) s+=L(`M0 ${1380+i*140} L1080 ${1380+i*140}`,6,'#fff');
  for(let i=0;i<10;i++) s+=L(`M${(1200-((t*1500+i*150)%1400))} ${600+i*70} l-240 0`,6,'#fff','opacity="0.4"');
  s+=figure('runner',560,1180,1.4,8,{la:[-40,-110],ra:[50,140],ll:[-50,10],rl:[60,-10]},{mouth:'tight',brow:'angry'},t);
  s+=card2(540,1650,'9,41 сек','РЕКОРД МИРА','#e2283e',1,-2);
  return {svg:s, cam:cam(k,[1.1,0,0],[1.0,0,0])};
},
keeper(c){ const {t,k}=c;
  let s=stadiumBG(t,{goal:true});
  s+=figure('keeper',540,1180,1.3,-60,{la:[-160,-170],ra:[-130,-150],ll:[20,10],rl:[60,40]},{mouth:'tight',brow:'angry'},t);
  s+=ball(250,560,40,t*200);
  s+=card2(540,1650,'0 ГОЛОВ','ЗА 10 ЛЕТ','#2aa05a',1,2);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.08,0,0])};
},
boxer(c){ const {t,k}=c;
  let s=R(0,0,W,H,'#1a0c18',0,false)+Pn(`M380 0 L700 0 L1000 1920 L80 1920Z`,'url(#spot)','opacity="0.5"');
  for(let i=0;i<3;i++) s+=L(`M0 ${1050+i*80} L1080 ${1050+i*80}`,10,['#e2283e','#fff','#2a5a9a'][i]);
  s+=bust('boxer',540,1000,1.35,{mouth:'tight',brow:'angry',look:[0,0]},t);
  const pk=Math.max(0,Math.sin(t*6))*60;
  s+=g(`translate(${300} ${1250-pk})`, E(0,0,100,90,'#e2283e'))+g(`translate(${780} ${1250})`, E(0,0,100,90,'#e2283e'));
  s+=card2(540,1650,'0 НОКДАУНОВ','100 ПОБЕД','#c8323f',1,-2);
  return {svg:s, cam:cam(k,[1.05,0,0],[1.12,0,0])};
},
monument(c){ const {t,k}=c;
  let s=R(0,0,W,H,'url(#dayfield)',0,false)+skyline(1300,61,'#b8cde6','#e6f2fb',t,0.2);
  s+=g(`translate(540 1250)`, R(-260,0,520,500,'#9a96a8',0,true)+R(-300,-40,600,60,'#b8b4c4',6));
  s+=g(`translate(540 1250) scale(1.4)`, `<g filter="url(#none)">`+figure('king',0,-20,0.7,0,{la:[-170,-170],ra:[30,20],ll:[10,0],rl:[-10,0]},{mouth:'smile',brow:'smug'},0).replace(/fill="#[0-9a-f]{6}"/g,'fill="#c8a060"')+`</g>`);
  for(let i=0;i<8;i++){ const x=hash(i)*1080; s+=`<circle cx="${x}" cy="${300+hash(i*2)*500}" r="${4+hash(i*3)*6}" fill="#fff" opacity="0.6"/>`; }
  s+=g(`translate(540 1600)`, R(-200,-40,400,80,'#7a7688',6)+T(0,16,'КОРОЛЬ №10',40,'#f2e6c8',900));
  return {svg:s, cam:cam(ease(k),[1.2,0,200],[1.0,0,0])};
},
banknote(c){ const {t,k}=c;
  let s=R(0,0,W,H,'#14301e',0,false)+rays(540,900,t,'#7ae0a0',0.07);
  s+=g(`translate(540 860) rotate(-8)`, R(-460,-240,920,480,'#bfe3b0',24,true,'stroke-width="8"')+R(-430,-210,860,420,'none',16,false,'stroke="#4a7a4a" stroke-width="6"')+
     T(-400,-140,'1000',80,'#2a5a2a',900,'start')+T(400,180,'1000',60,'#2a5a2a',900,'end')+
     E(140,0,180,190,'#a8d098',true)+`<clipPath id="bn"><ellipse cx="140" cy="0" rx="176" ry="186"/></clipPath><g clip-path="url(#bn)">`+g('translate(140 80) scale(0.45)', head('king',{mouth:'smirk',brow:'smug'},0).replace(/fill="#[0-9a-f]{6}"/g,'fill="#5a8a4a"'))+`</g>`+
     T(-200,40,'БАНК',44,'#2a5a2a',900)+T(-200,90,'МИРА',44,'#2a5a2a',900));
  return {svg:s, cam:cam(k,[1.0,0,0],[1.1,0,0])};
},
no_talent(c){ const {t,k,lt}=c;
  let s=R(0,0,W,H,'#161230',0,false);
  ['runner','keeper','boxer','king'].forEach((n,i)=>{ s+=g(`translate(${270+(i%2)*540} ${500+Math.floor(i/2)*620}) scale(0.62)`, body(n)+g('translate(0 -30) scale(1.22)',head(n,{mouth:'smile',brow:'smug',eyes:'half'},t+i))); });
  const st=clamp((lt-0.8)/0.2);
  if(st>0) s+=g(`translate(540 1000) rotate(-12) scale(${lerp(2.2,1,easeOut(st))})`, `<g opacity="${st}">`+R(-400,-90,800,180,'#120a1c',18,false,'opacity="0.6" stroke="#e2283e" stroke-width="14"')+T(0,34,'НЕТ ТАЛАНТА',100,'#e2283e',900)+`</g>`);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.06,0,0])};
},
dad_reveal(c){ const {t,k}=c;
  let s=R(0,0,W,H,'#0c0a1a',0,false)+`<circle cx="540" cy="900" r="700" fill="url(#cool)" opacity="0.45"/>`+particles(t,30,'#bff4ff');
  s+=bust('mark',540,960,1.6,{mouth:'tight',brow:'neutral',look:[0,0],ear:true,blinkSeed:3},t);
  s+=card2(540,1660,'МАРК','РЕКОРДЫ — ЭТО Я','#5ad0ff',(c.lt-0.3)/0.4,-2);
  return {svg:s, cam:cam(ease(k),[1.0,0,0],[1.18,0,60])};
},
time_power(c){ const {t,k}=c;
  let s=R(0,0,W,H,'#0c0a1a',0,false)+rays(540,800,t,'#7fe8ff',0.09);
  s+=clockIcon(540,520,190,t,true);
  for(let i=0;i<12;i++){ const a=i/12*Math.PI*2; s+=L(`M${540+Math.cos(a)*220} ${520+Math.sin(a)*220} l${Math.cos(a)*30} ${Math.sin(a)*30}`,8,'#bff4ff'); }
  s+=bust('mark',540,1250,1.25,{mouth:'tight',brow:'angry',look:[0,-14],ear:true},t);
  s+=freezeFX(t,540,520,0.8);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.1,0,0])};
},
ball_point(c){ const {t,k}=c;
  let s=stadiumBG(t,{goal:true})+freezeFX(t,620,760,1);
  s+=ball(620,760,60,30);
  s+=g(`translate(260 1500) scale(2) rotate(-30)`, P(`M-90 120 L-80 -20 C-80 -60 80 -60 80 -20 L90 120Z`,CH.mark.skin)+P(`M-24 -44 C-24 -170 8 -170 8 -44Z`,CH.mark.skin)+P(`M-90 120 L90 120 L100 300 L-100 300Z`,'#6a7050'));
  s+=L(`M420 1180 L590 800`,6,'#bff4ff','stroke-dasharray="20 18" opacity="0.8"');
  return {svg:s, cam:cam(k,[1.0,0,0],[1.1,40,0])};
},
ball_curve(c){ const {t,k,lt}=c;
  let s=stadiumBG(t,{goal:true});
  const p=clamp(lt/2.2);
  const fz=p>0.35&&p<0.6;
  let bx,by; if(p<0.35){ const q=p/0.35; bx=lerp(160,880,q); by=lerp(1500,850,q); } else if(p<0.6){ bx=880; by=850; } else { const q=(p-0.6)/0.4; bx=lerp(880,640,q); by=lerp(850,880,q); }
  s+=L(`M160 1500 Q700 1000 880 850`,5,'#fff','stroke-dasharray="14 14" opacity="0.5"');
  if(p>=0.45) s+=L(`M880 850 Q780 840 640 880`,8,'#7fe8ff','stroke-dasharray="18 12"');
  s+=ball(bx,by,40,p*900);
  if(fz){ s+=freezeFX(t,880,850,1); s+=clockIcon(880,700,50,t,true); }
  if(p>0.9) s+=T(540,560,'ГОЛ!',150,'#ffcf7a',900,'middle',`stroke="${OL}" stroke-width="10" paint-order="stroke"`);
  return {svg:s, cam:cam(k,[1.05,0,0],[1.12,0,0])};
},
crowd_cheer(c){ const {t,k}=c;
  let s=stadiumBG(t)+R(0,0,W,H,'#000',0,false,'opacity="0.2"');
  for(let r=0;r<3;r++) for(let i=0;i<5;i++){ const x=110+i*215+(r%2)*60, y=900+r*330; const jump=Math.abs(Math.sin(t*7+i+r))*30;
    s+=g(`translate(${x} ${y-jump}) scale(0.42)`, body(['runner','keeper','son','king','op'][(i+r)%5])+g('translate(0 -30) scale(1.22)',head(['runner','keeper','son','king','op'][(i+r)%5],{mouth:'laugh',eyes:'happy',brow:'up'},t+i))); }
  return {svg:s, cam:cam(k,[1.0,0,0],[1.06,0,0])};
},
salary(c){ const {t,k,lt}=c;
  let s=roomBG(t,{lamp:[540,900]})+R(0,0,W,H,'#000',0,false,'opacity="0.35"');
  const sl=easeOut(clamp(lt/0.5));
  s+=g(`translate(540 ${lerp(1500,940,sl)}) rotate(-4)`, R(-300,-560,600,1120,'#1a1a24',60,true,'stroke-width="10"')+R(-270,-520,540,1040,'#f4f2fa',40,false)+
     T(0,-400,'14:02',56,'#1c1428',800)+logo(0,-240,0.9)+T(0,-110,'КОРПОРАЦИЯ',40,'#1c1428',900)+
     R(-220,-40,440,260,'#1e2747',26)+T(0,30,'ЗАРПЛАТА',32,'#c9c6e0',800)+T(0,140,'+ 900 $',86,'#7ae0a0',900)+T(0,330,'в месяц',40,'#6a6a80',700));
  return {svg:s, cam:cam(k,[1.0,0,0],[1.06,0,-30])};
},
dad_window(c){ const {t,k}=c;
  let s=roomBG(t,{wx:320});
  s+=bust('mark',680,1060,1.4,{mouth:'tight',brow:'sad',look:[-18,-8],ear:true,htilt:-4,blinkSeed:2},t);
  s+=card2(540,1680,'12 ЛЕТ','БЕЗ ВЫХОДНЫХ','#5ad0ff',(c.lt-0.5)/0.4,2);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.1,-40,0])};
},
kitchen_comet(c){ const {t,k}=c;
  let s=R(0,0,W,H,'#1c1834',0,false);
  s+=g(`translate(540 700)`, R(-420,-480,840,820,'#0f1030',0,true,'stroke-width="14"')+`<clipPath id="kw"><rect x="-420" y="-480" width="840" height="820"/></clipPath><g clip-path="url(#kw)">`+R(-420,-480,840,820,'url(#night)',0,false)+comet(-80,-260,0.8,t,200)+`</g>`+L(`M0 -480 L0 340`,12));
  s+=R(0,1040,W,880,'#3a2c3a',0,false);
  s+=g(`translate(330 1400) scale(-1 1)`, backJanitor(0,0,1.0,false).replace(/#3c5a8c/g,'#6a7050').replace(/#24406e/g,'#6a7050').replace(/#c9ccd6/g,CH.mark.hair).replace(/#9097a8/g,'#22160f'));
  s+=g(`translate(760 1500)`, backJanitor(0,0,0.7,false).replace(/#3c5a8c/g,'#2f6fd0').replace(/#24406e/g,'#2f6fd0').replace(/#c9ccd6/g,CH.son.hair).replace(/#9097a8/g,'#5a3a1c').replace(/#e9b48f/g,CH.son.skin));
  return {svg:s, cam:cam(k,[1.12,0,-120],[1.0,0,0])};
},
comet_sky(c){ const {t,k}=c;
  let s=nightBG(t,5)+comet(380,520,1.3,t,200);
  s+=card2(540,1620,'ЗВЕЗДА НАДЕЖДЫ','12 ЛЕТ НЕПОДВИЖНА','#5ad0ff',(c.lt-0.3)/0.4,-2);
  return {svg:s, cam:cam(ease(k),[1.0,0,0],[1.2,60,-120])};
},
field_sign(c){ const {t,k}=c;
  let s=fieldBG(t);
  s+=g(`translate(540 700)`, R(-340,-110,680,220,'#1e2747',18)+T(0,-20,'ДЕТСКАЯ ЛИГА',64,'#ffcf7a',900)+T(0,50,'тренировка · 16:00',36,'#e9e6f5',700)+R(-300,110,20,300,'#4a5a6a',0,true)+R(280,110,20,300,'#4a5a6a',0,true));
  return {svg:s, cam:cam(ease(k),[1.3,0,-120],[1.0,0,0])};
},
king_arrive(c){ const {t,k,lt}=c;
  let s=fieldBG(t);
  for(let i=0;i<14;i++){ const p=((t*0.8+i/14)%1); s+=`<circle cx="${540+Math.cos(i)*300*p}" cy="${700+Math.sin(i*2)*300*p}" r="${60*(1-p)}" fill="#fff" opacity="${0.6*(1-p)}"/>`; }
  s+=bust('king',540,960,1.45,{mouth:'smile',brow:'smug',look:[0,0],blinkSeed:4},t);
  s+=hand(240,800+Math.sin(t*6)*20,-20,1.3,CH.king.skin)+L(`M260 1100 L240 860`,64,OL)+L(`M260 1100 L240 860`,50,'#f4efe2');
  s+=card2(540,1660,'КОРОЛЬ','ЛЕГЕНДА ФУТБОЛА','#e8a83a',(lt-0.3)/0.4,-2);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.08,0,-30])};
},
dad_water(c){ const {t,k}=c;
  let s=fieldBG(t);
  s+=bust('mark',540,980,1.35,{mouth:'tight',brow:'sad',look:[10,4],ear:true,blinkSeed:5},t);
  s+=g(`translate(540 1500)`, R(-300,-120,600,300,'#3a4a8a',30)+[...Array(6)].map((_,i)=>R(-260+i*90,-260,60,170,'#bfe6ff',18,true,'stroke-width="5"')+R(-252+i*90,-290,44,40,'#2a6ad0',8)).join(''));
  return {svg:s, cam:cam(k,[1.05,0,0],[1.12,0,-40])};
},
kids_laugh(c){ const {t,k}=c;
  let s=fieldBG(t);
  const kids=[['#f4c9a8','#3a2418'],['#c88a62','#111'],['#f0c29f','#d9a441'],['#8a5a3c','#151018'],['#f6d0b4','#8a3b2a']];
  kids.forEach((kd,i)=>{ s+=g(`translate(${140+i*200} ${1000+(i%2)*120+Math.abs(Math.sin(t*8+i))*14}) scale(0.62)`, torso(['#2f6fd0','#e2283e','#2f6fd0','#e2283e','#2f6fd0'][i],'#1a3a8a')+g('translate(0 -30) scale(1.22)',headVariant('son',kd[0],kd[1],t+i,{mouth:'laugh',eyes:'happy',brow:'up'}))); });
  return {svg:s, cam:cam(k,[1.0,0,0],[1.08,0,0])};
},
king_call(c){ const {t,k}=c;
  let s=fieldBG(t);
  s+=bust('king',540,960,1.5,{mouth:'smirk',brow:'smug',eyes:'half',look:[-10,0]},t);
  const w=Math.sin(t*7)*20;
  s+=g(`translate(820 760)`, hand(0,w,10,1.3,CH.king.skin))+L(`M800 1100 L820 820`,64,OL)+L(`M800 1100 L820 820`,50,'#f4efe2');
  return {svg:s, cam:cam(k,[1.0,0,0],[1.1,0,-40])};
},
king_speech(c){ const {t,k,amp}=c;
  let s=fieldBG(t)+rays(540,800,t,'#fff',0.05);
  s+=bust('king',540,920,1.7,{mouth:'smile',brow:'smug',look:[6,0],open:amp,htilt:-3},t);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.08,0,0])};
},
king_point(c){ const {t,k,amp}=c;
  let s=fieldBG(t);
  s+=bust('king',700,960,1.4,{mouth:'smirk',brow:'smug',eyes:'half',look:[-14,4],open:amp*0.8},t);
  s+=g(`translate(300 980) rotate(-90)`, P(`M-40 -30 C-40 -60 40 -60 40 -30 L44 40 C44 70 -44 70 -44 40 Z`,CH.king.skin)+P(`M-10 -40 L-10 -140 C-10 -160 20 -160 20 -140 L20 -40Z`,CH.king.skin))+L(`M640 1180 L340 990`,70,OL)+L(`M640 1180 L340 990`,56,'#f4efe2');
  s+=g(`translate(140 1500) scale(0.55)`, body('mark')+g('translate(0 -30) scale(1.22)',head('mark',{mouth:'tight',brow:'sad',look:[10,10]},t)));
  return {svg:s, cam:cam(k,[1.0,0,0],[1.08,-30,0])};
},
kids_laugh2(c){ return SC2.kids_laugh(c); },
son_cry(c){ const {t,k}=c;
  let s=fieldBG(t)+R(0,0,W,H,'#1a2a5a',0,false,'opacity="0.3"');
  s+=bust('son',540,940,1.8,{mouth:'sad',brow:'sad',look:[0,14],tears:true,htilt:6},t);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.1,0,60])};
},
director_calm(c){ const {t,k,amp}=c;
  let s=controlBG(t,false);
  s+=bust('director',540,960,1.5,{mouth:'smirk',brow:'neutral',look:[8,0],open:amp*0.8,eyes:'half'},t);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.08,0,-30])};
},
finger_up(c){ const {t,k}=c;
  let s=fieldBG(t)+R(0,0,W,H,'#000',0,false,'opacity="0.25"');
  s+=bust('mark',380,1000,1.25,{mouth:'tight',brow:'neutral',look:[14,0],ear:true},t);
  s+=g(`translate(820 920) scale(1.8)`, P(`M-90 120 L-80 -20 C-80 -60 80 -60 80 -20 L90 120Z`,CH.mark.skin)+P(`M-24 -44 C-24 -170 8 -170 8 -44Z`,CH.mark.skin)+P(`M-90 120 L90 120 L100 300 L-100 300Z`,'#6a7050'));
  s+=`<circle cx="810" cy="660" r="${70+10*Math.sin(t*8)}" fill="url(#cool)" opacity="0.8"/>`;
  return {svg:s, cam:cam(k,[1.0,0,0],[1.08,0,0])};
},
son_ask(c){ const {t,k,amp}=c;
  let s=fieldBG(t)+R(0,0,W,H,'#1a2a5a',0,false,'opacity="0.35"')+particles(t,20,'#fff');
  s+=bust('son',540,920,1.85,{mouth:'sad',brow:'sad',look:[-6,-6],tears:true,open:amp*0.7},t);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.12,0,60])};
},
dad_look(c){ const {t,k}=c;
  let s=fieldBG(t)+R(0,0,W,H,'#000',0,false,'opacity="0.3"');
  s+=bust('mark',540,960,1.7,{mouth:'tight',brow:'sad',look:[16,10],ear:true},t);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.1,40,0])};
},
king_smirk(c){ const {t,k}=c;
  let s=fieldBG(t);
  s+=bust('king',540,920,1.85,{mouth:'smirk',brow:'smug',eyes:'half',look:[-10,0]},t);
  return {svg:s, cam:cam(k,[1.12,0,0],[1.02,0,0])};
},
remove_ear(c){ const {t,k,lt}=c;
  let s=R(0,0,W,H,'#0c0a1a',0,false)+rays(540,900,t,'#ffd37a',0.06);
  const p=easeOut(clamp((lt-0.4)/0.8));
  s+=g(`translate(780 920) scale(2.4)`, head('mark',{mouth:'tight',brow:'angry',look:[-10,0]},t)+(p<0.05?earpieceOn(t):''));
  const ex=lerp(780-130*2.4,180,p), ey=lerp(920+30*2.4,1250,p);
  s+=g(`translate(${ex} ${ey})`, E(0,0,40,50,'#222')+E(0,0,14,14,p>0.5?'#555':'#ff3a4a',false))+hand(ex+20,ey+70,-10,1.3,CH.mark.skin);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.08,0,0])};
},
king_kick(c){ const {t,k,lt}=c;
  let s=fieldBG(t);
  const p=clamp(lt/1.4);
  s+=figure('king',lerp(300,560,p),lerp(1250,950,Math.sin(p*Math.PI*0.5)),1.3,lerp(0,-125,ease(p)),{la:[100,60],ra:[-100,-60],ll:[40,20],rl:[175,185]},{mouth:'smirk',brow:'smug'},t);
  s+=ball(380,620,42,t*300);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.06,0,0])};
},
king_fall(c){ const {t,k,lt}=c;
  let s=fieldBG(t);
  const p=clamp(lt/0.5);
  s+=figure('king',540,lerp(950,1560,p*p),1.3,lerp(-125,-270,p),{la:[150,120],ra:[-150,-110],ll:[30,10],rl:[170,190]},{mouth:'o',brow:'up',eyes:'wide'},t);
  s+=ball(lerp(600,1300,p),lerp(900,700,p),42,t*500);
  if(p>=1){ for(let i=0;i<10;i++){ const a=-Math.PI*hash(i); const r=(lt-0.5)*600; s+=L(`M${540+Math.cos(a)*r*0.4} ${1620+Math.sin(a)*r*0.4} l${Math.cos(a)*30} ${Math.sin(a)*30}`,8,'#2a7a2a'); }
    s+=T(540,700,'БАХ!',130,'#ffcf7a',900,'middle',`stroke="${OL}" stroke-width="10" paint-order="stroke" opacity="${clamp(1.5-(lt-0.5))}"`); }
  const sh=lt>0.5&&lt<0.75? Math.sin(t*90)*14:0;
  return {svg:g(`translate(${sh} 0)`,s), cam:cam(k,[1.05,0,0],[1.12,0,-40])};
},
champs_fall(c){ const {t,k,lt}=c;
  let s=R(0,0,W,H,'#161230',0,false);
  const cells=[['runner','#c8503a'],['keeper','#2f8a3a'],['boxer','#3a1a28'],['king','#2f8a3a']];
  cells.forEach(([n,bg],i)=>{ const x=(i%2)*540, y=Math.floor(i/2)*700+120; const p=clamp((lt-i*0.25)/0.6);
    s+=`<clipPath id="cf${i}"><rect x="${x+10}" y="${y}" width="520" height="680" rx="20"/></clipPath><g clip-path="url(#cf${i})">`+R(x+10,y,520,680,bg,0,false)+
      figure(n,x+270,y+lerp(420,470,p),0.62,lerp(0,i%2?-95:95,ease(p)),{la:[-160,-170],ra:[160,170],ll:[20,10],rl:[-20,-10]},{mouth:'o',brow:'up',eyes:'wide'},t)+`</g>`+R(x+10,y,520,680,'none',20);
  });
  s+=g(`translate(540 1600)`, R(-330,-80,660,160,'url(#card)',22,true,'stroke-width="7"')+T(0,26,'7 / 7 УПАЛИ',72,'#ff5a6e',900));
  return {svg:s, cam:cam(k,[1.0,0,0],[1.05,0,0])};
},
hq_panic(c){ const {t,k}=c;
  let s=controlBG(t,true);
  for(let i=0;i<3;i++){ const x=((t*500*(i%2?1:-1)+i*450)%1500+1500)%1500-210; s+=g(`translate(${x} ${1000+i*260}) scale(${0.8+i*0.15})`, body('op')+g('translate(0 -30) scale(1.22)',head('op',{mouth:'o',eyes:'wide',brow:'up'},t+i))); }
  return {svg:s, cam:cam(k,[1.12,0,0],[1.0,0,0])};
},
operator(c){ const {t,k,amp}=c;
  let s=controlBG(t,true);
  s+=bust('op',540,960,1.55,{mouth:'o',brow:'up',eyes:'wide',open:0.3+amp*0.7,sweat:true},t);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.1,0,-30])};
},
director_pale(c){ const {t,k}=c;
  let s=controlBG(t,true);
  s+=bust('director',540,960,1.6,{mouth:'o',brow:'up',eyes:'wide',pale:true,sweat:true,htilt:lerp(0,-12,k)},t);
  return {svg:s, cam:cam(ease(k),[1.0,0,0],[1.15,0,40])};
},
director_whisper(c){ const {t,k,amp}=c;
  let s=R(0,0,W,H,'#120a14',0,false)+`<circle cx="540" cy="800" r="700" fill="#ff2a3a" opacity="${0.12+0.06*Math.sin(t*10)}"/>`;
  s+=bust('director',540,900,2.2,{mouth:'tight',brow:'up',eyes:'wide',pale:true,open:amp*0.6,look:[0,0]},t);
  return {svg:s, cam:cam(k,[1.0,0,0],[1.12,0,80])};
},
comet_move(c){ const {t,k,lt}=c;
  let s=nightBG(t,5);
  const p=clamp((lt-0.6)/3);
  const sh = lt>0.5? Math.sin(t*70)*(4+p*10):0;
  s+=comet(lerp(380,520,p*p),lerp(520,760,p*p),lerp(1.3,2.2,p),t,200);
  if(lt>0.4 && lt<0.9) s+=R(0,0,W,H,'#bff4ff',0,false,`opacity="${0.5*(1-(lt-0.4)/0.5)}"`);
  // tiny people silhouettes on roofs looking up
  return {svg:g(`translate(${sh} ${sh*0.5})`,s), cam:cam(k,[1.0,0,0],[1.15,0,-60])};
},
};

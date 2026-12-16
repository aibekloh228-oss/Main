// ===== Character & prop drawing library (SVG strings) =====
const OL = '#1c1428';           // outline colour
const SW = 6;                   // outline width
function g(tr, inner){ return `<g transform="${tr}">${inner}</g>`; }
function P(d, fill, extra=''){ return `<path d="${d}" fill="${fill}" stroke="${OL}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`; }
function Pn(d, fill, extra=''){ return `<path d="${d}" fill="${fill}" ${extra}/>`; }
function L(d, w=SW, c=OL, extra=''){ return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`; }
function E(cx,cy,rx,ry,fill,stroke=true,extra=''){ return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${stroke?`stroke="${OL}" stroke-width="${SW}"`:''} ${extra}/>`; }
function R(x,y,w,h,fill,rx=0,stroke=true,extra=''){ return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" ${stroke?`stroke="${OL}" stroke-width="${SW}"`:''} ${extra}/>`; }
function T(x,y,txt,size,fill,weight=800,anchor='middle',extra=''){ return `<text x="${x}" y="${y}" font-family="Inter" font-weight="${weight}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" ${extra}>${txt}</text>`; }
const lerp=(a,b,k)=>a+(b-a)*k;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
const easeOut=k=>1-Math.pow(1-k,3);

const CH = {
  janitor:{ skin:'#e9b48f', skinS:'#c98d6e', hair:'#c9ccd6', hairS:'#9097a8', iris:'#5a7fa8', brow:'#b9bcc8', age:true },
  lena:   { skin:'#f6cdb0', skinS:'#e0a588', hair:'#6b3a26', hairS:'#4a2418', iris:'#7a4a2a', brow:'#4a2418', lashes:true },
  arthur: { skin:'#f0c29f', skinS:'#d49b7a', hair:'#1f1a2b', hairS:'#0f0c18', iris:'#3f5a48', brow:'#1f1a2b' },
};

// blink helper: returns 0..1 closedness
function blink(t, seed=0){ const p=(t+seed*1.7)%3.6; return p<0.12? Math.sin(p/0.12*Math.PI):0; }

function eye(x, c, ex, side, t){
  // ex: {eyes, look:[dx,dy], blinkSeed}
  const mode = ex.eyes||'open';
  const bl = (mode==='open'||mode==='wide') ? blink(t, ex.blinkSeed||0) : 0;
  const lx=(ex.look?ex.look[0]:0), ly=(ex.look?ex.look[1]:0);
  let s='';
  const big = c.lashes?1.12:1;
  if(mode==='closed'){ // sleeping / calm closed: downward arc
    s+=L(`M${x-30} ${8} Q${x} ${26} ${x+30} ${8}`,7);
    if(c.lashes) s+=L(`M${x+side*30} 8 l${side*10} -6`,5);
    return s;
  }
  if(mode==='happy'){ // ^ shaped
    s+=L(`M${x-30} ${18} Q${x} ${-10} ${x+30} ${18}`,8);
    return s;
  }
  const ry = (mode==='wide'?30:mode==='half'?16:24)*big*(1-bl*0.92);
  const rx = (mode==='wide'?32:30)*big;
  const yoff = mode==='half'?6:0;
  s+=`<clipPath id="ec${x}_${side}"><ellipse cx="${x}" cy="${10+yoff}" rx="${rx}" ry="${Math.max(ry,0.5)}"/></clipPath>`;
  s+=E(x,10+yoff,rx,Math.max(ry,0.5),'#fff');
  if(ry>3){
    const ir = (mode==='wide'?14:18)*big;
    s+=`<g clip-path="url(#ec${x}_${side})">`+
      `<circle cx="${x+lx}" cy="${12+ly+yoff}" r="${ir}" fill="${c.iris}"/>`+
      `<circle cx="${x+lx}" cy="${16+ly+yoff}" r="${ir*0.62}" fill="${shade(c.iris,-0.35)}"/>`+
      `<circle cx="${x+lx}" cy="${12+ly+yoff}" r="${ir*0.45}" fill="#140d1c"/>`+
      `<circle cx="${x+lx-ir*0.35}" cy="${12+ly+yoff-ir*0.4}" r="${ir*0.3}" fill="#fff"/>`+
      `<circle cx="${x+lx+ir*0.35}" cy="${12+ly+yoff+ir*0.35}" r="${ir*0.14}" fill="#fff"/>`+
      `<rect x="${x-rx}" y="${10+yoff-ry}" width="${rx*2}" height="${ry*0.45}" fill="${OL}" opacity="0.18"/>`+
      `</g>`;
  }
  // upper lid
  s+=L(`M${x-rx-4} ${10+yoff-ry*0.25} Q${x} ${10+yoff-ry-8} ${x+rx+4} ${10+yoff-ry*0.25}`,9);
  if(c.lashes) s+=L(`M${x+side*(rx+2)} ${10+yoff-ry*0.3} l${side*12} -10`,6);
  if(c.age){ s+=L(`M${x+side*(rx+6)} ${16} l${side*14} 4`,3,c.skinS); s+=L(`M${x-20} ${10+ry+10} q20 8 40 0`,3,c.skinS); }
  return s;
}

function brows(c, ex){
  const b=ex.brow||'neutral';
  const map={neutral:[-38,-40,-38], sad:[-30,-48,-52], angry:[-48,-36,-28], up:[-52,-58,-50], smug:[-40,-44,-36]};
  // [outer, mid, inner]
  let s='';
  for(const side of [-1,1]){
    let [o,m,i]=map[b]; if(b==='smug' && side===1){ [o,m,i]=[-56,-58,-46]; }
    const w = c.age? 14 : (c.lashes? 9 : 12);
    s+=L(`M${side*90} ${o} Q${side*60} ${m-8} ${side*28} ${i}`, w, c.brow);
  }
  return s;
}

function mouth(c, ex, open){
  const m=ex.mouth||'neutral';
  let s='';
  const o=clamp(open||0);
  if(o>0.05 || m==='open' || m==='o' || m==='laugh'){
    const base = m==='laugh'?0.9: m==='o'?0.7: m==='open'?0.6:0;
    const k=Math.max(o,base);
    const w = m==='o'? 18 : m==='laugh'? 46 : 34;
    const h = 8+k*34;
    const up = (m==='smile'||m==='laugh')? -6 : (m==='sad'? 6:0);
    s+=P(`M${-w} ${112+up} Q0 ${112-8+up*-0.5} ${w} ${112+up} Q${w*0.7} ${112+h} 0 ${112+h} Q${-w*0.7} ${112+h} ${-w} ${112+up} Z`,'#5a1a2a');
    if(h>18) s+=Pn(`M${-w*0.55} ${112+h-4} Q0 ${112+h-16} ${w*0.55} ${112+h-4} Q0 ${112+h+2} ${-w*0.55} ${112+h-4}Z`,'#e0607a');
    if(m==='laugh'||m==='smile') s+=Pn(`M${-w+8} ${112+up+2} Q0 ${112+up+6} ${w-8} ${112+up+2} L${w-14} ${112+up+12} Q0 ${112+up+14} ${-w+14} ${112+up+12}Z`,'#fff');
    return s;
  }
  if(m==='smile') s+=L(`M-34 104 Q0 132 34 104`,7);
  else if(m==='sad') s+=L(`M-26 122 Q0 104 26 122`,7);
  else if(m==='smirk') s+=L(`M-28 116 Q8 122 36 100`,7);
  else if(m==='tight') s+=L(`M-24 116 L24 116`,7);
  else s+=L(`M-22 114 Q0 120 22 114`,7);
  return s;
}

function shade(hex, k){
  const n=parseInt(hex.slice(1),16); let r=n>>16,g2=(n>>8)&255,b=n&255;
  const f=v=>Math.round(k<0? v*(1+k) : v+(255-v)*k);
  return '#'+[f(r),f(g2),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('');
}

// ---------- HAIR ----------
function hairBack(name,c){
  if(name==='lena') return P(`M-140 -30 C-170 -180 170 -180 140 -30 L150 150 C150 200 120 230 90 220 L-90 220 C-120 230 -150 200 -150 150 Z`,c.hair);
  return '';
}
function hairFront(name,c){
  if(name==='janitor') return (
    P(`M-128 -10 C-150 -120 -60 -175 10 -170 C90 -168 150 -120 132 -10 C120 -60 100 -90 60 -100 C30 -80 -40 -78 -80 -100 C-105 -80 -118 -50 -128 -10Z`,c.hair)+
    L(`M-60 -140 Q-20 -110 30 -130`,4,c.hairS)+L(`M40 -150 Q80 -130 100 -100`,4,c.hairS));
  if(name==='lena') return (
    P(`M-132 10 C-150 -140 -40 -180 20 -172 C110 -165 160 -100 138 10 C128 -40 110 -70 85 -82 C70 -40 30 -30 -10 -60 C-30 -30 -80 -20 -100 -60 C-115 -40 -125 -15 -132 10Z`,c.hair)+
    L(`M-30 -150 Q-60 -100 -70 -70`,4,c.hairS)+L(`M40 -150 Q70 -110 90 -90`,4,c.hairS)+
    // star-ish clip -> simple hair clip
    R(70,-120,46,16,'#f2c14e',8,true,'transform="rotate(-25 93 -112)"'));
  if(name==='arthur') return (
    P(`M-130 10 C-160 -90 -120 -170 -40 -190 C40 -215 150 -190 160 -110 C165 -60 150 -20 132 10 C128 -40 118 -70 100 -82 C60 -60 -10 -70 -60 -92 C-90 -70 -115 -40 -130 10Z`,c.hair)+
    P(`M-70 -150 C-30 -230 120 -230 168 -140 C130 -170 50 -180 -10 -150 C-30 -140 -50 -140 -70 -150Z`,shade(c.hair,0.15))+
    L(`M-40 -175 Q40 -205 130 -170`,4,'#4a4060')+L(`M-20 -120 Q50 -140 120 -110`,4,'#3a3050'));
  return '';
}
function facialHair(name,c,ex){
  if(name==='janitor') return Pn(`M-110 70 C-100 150 -40 182 0 182 C40 182 100 150 110 70 C95 120 60 140 0 140 C-60 140 -95 120 -110 70Z`,'#b8b2b8','opacity="0.45"')+
    P(`M-46 92 C-30 80 -10 84 0 90 C10 84 30 80 46 92 C40 104 12 100 0 98 C-12 100 -40 104 -46 92Z`,'#d6d6de');
  return '';
}

// ---------- HEAD ----------
// ex: {brow, eyes, mouth, look, open, tears, blush, pale, tilt}
function head(name, ex, t){
  const c0=CH[name]; const c={...c0};
  if(ex.pale){ c.skin='#e6dcd6'; c.skinS='#b8aaa8'; }
  let s='';
  s+=hairBack(name,c);
  // neck
  s+=P(`M-48 120 L-52 200 L52 200 L48 120 Z`,c.skinS);
  // ears
  s+=E(-128,22,22,32,c.skin)+E(128,22,22,32,c.skin);
  // face
  s+=P(`M-128 -40 C-128 -160 128 -160 128 -40 L122 62 C112 140 44 180 0 182 C-44 180 -112 140 -122 62 Z`,c.skin);
  // shading on right side (rim)
  s+=Pn(`M128 -40 L122 62 C112 140 44 180 0 182 C50 160 96 120 104 50 C110 0 112 -40 128 -40Z`,c.skinS,'opacity="0.55"');
  s+=Pn(`M-118 -40 C-118 -120 -40 -150 0 -150 C-60 -130 -100 -100 -108 -30 Z`,'#fff','opacity="0.12"');
  if(ex.blush!==false) s+=E(-72,72,24,12,'#ff7a8a',false,'opacity="0.35"')+E(72,72,24,12,'#ff7a8a',false,'opacity="0.35"');
  if(c.age){ s+=L(`M-60 -70 q30 -8 60 0`,3,c.skinS)+L(`M-50 -56 q25 -6 50 0`,3,c.skinS)+L(`M-70 60 q-6 30 6 54`,3,c.skinS)+L(`M70 60 q6 30 -6 54`,3,c.skinS); }
  if(ex.pale) s+=Pn(`M-122 -40 C-122 -150 122 -150 122 -40 L118 20 L-118 20 Z`,'#7aa0c8','opacity="0.25"');
  s+=Pn(`M-122 -50 C-80 -20 -30 -40 0 -36 C40 -40 80 -20 122 -50 L122 -80 L-122 -80Z`,c.skinS,'opacity="0.45"');
  s+=facialHair(name,c,ex);
  s+=eye(-55,c,ex,-1,t)+eye(55,c,ex,1,t);
  s+=brows(c,ex);
  // nose
  s+=L(`M4 40 Q16 70 -4 78`,5,shade(c.skinS,-0.15));
  s+=mouth(c,ex,ex.open);
  if(ex.tears){
    const tk=(t*0.9)%1;
    for(const side of [-1,1]){
      s+=Pn(`M${side*60} 36 C${side*64} 60 ${side*70} 80 ${side*66} 110 C${side*58} 90 ${side*56} 60 ${side*60} 36Z`,'#9fd8ff','opacity="0.85"');
      const ty = 40+tk*120;
      s+=`<path d="M${side*64} ${ty} c-10 14 -10 24 0 24 c10 0 10 -10 0 -24z" fill="#bfe6ff" stroke="#5aa0d8" stroke-width="3" opacity="${1-tk*0.6}"/>`;
    }
    s+=E(-55,30,34,10,'#bfe6ff',false,'opacity="0.6"')+E(55,30,34,10,'#bfe6ff',false,'opacity="0.6"');
  }
  if(ex.sweat){ s+=`<path d="M118 -60 c-14 20 -14 34 0 34 c14 0 14 -14 0 -34z" fill="#bfe6ff" stroke="#5aa0d8" stroke-width="4"/>`; }
  s+=hairFront(name,c);
  return s;
}

// ---------- BODY (bust) ----------
function body(name, opt={}){
  const c=CH[name]; let s='';
  if(name==='janitor'){
    // shirt under overalls
    s+=P(`M-60 190 L-240 250 C-300 270 -330 340 -330 440 L-330 760 L330 760 L330 440 C330 340 300 270 240 250 L60 190 Z`,'#3c5a8c');
    s+=Pn(`M240 250 C300 270 330 340 330 440 L330 760 L200 760 L220 420 Z`,'#2a4270');
    // collar
    s+=P(`M-60 190 L-110 250 L-10 300 L0 230 Z`,'#5a7cb0')+P(`M60 190 L110 250 L10 300 L0 230 Z`,'#5a7cb0');
    // overall bib
    s+=P(`M-170 380 L170 380 L190 760 L-190 760 Z`,'#24406e');
    s+=L(`M-170 380 L-210 250`,22,OL)+L(`M-170 380 L-210 250`,12,'#24406e');
    s+=L(`M170 380 L210 250`,22,OL)+L(`M170 380 L210 250`,12,'#24406e');
    s+=E(-165,392,14,14,'#f2c14e')+E(165,392,14,14,'#f2c14e');
    // name patch
    s+=R(-90,450,180,70,'#f4efe2',10)+T(0,497,opt.patch||'СЕРВИС',30,'#24406e',800);
    s+=L(`M-60 560 L60 560`,4,'#3a5a8e');
  }
  if(name==='lena'){
    s+=P(`M-60 190 L-230 255 C-290 275 -320 340 -320 440 L-320 760 L320 760 L320 440 C320 340 290 275 230 255 L60 190 Z`,'#2f8f88');
    s+=Pn(`M230 255 C290 275 320 340 320 440 L320 760 L210 760 L215 420 Z`,'#1f6a66');
    // blouse
    s+=P(`M-80 200 L80 200 L110 760 L-110 760 Z`,'#fbf6ee');
    s+=P(`M-60 190 L-100 260 L0 250 Z`,'#fff')+P(`M60 190 L100 260 L0 250 Z`,'#fff');
    s+=E(0,300,8,8,'#d9cbb8')+E(0,370,8,8,'#d9cbb8')+E(0,440,8,8,'#d9cbb8');
    // lanyard + badge
    s+=L(`M-70 205 L-30 520`,8,'#e2564f')+L(`M70 205 L30 520`,8,'#e2564f');
    s+=R(-55,510,110,140,'#fff',10)+R(-38,530,76,56,'#cfe3f0',6,false)+T(0,622,opt.badge||'СТАЖЁР',20,'#e2564f',800);
  }
  if(name==='arthur'){
    s+=P(`M-60 190 L-240 250 C-300 270 -330 340 -330 440 L-330 760 L330 760 L330 440 C330 340 300 270 240 250 L60 190 Z`,'#3d4a66');
    s+=Pn(`M240 250 C300 270 330 340 330 440 L330 760 L200 760 L220 420 Z`,'#2a344c');
    s+=P(`M-70 195 L70 195 L40 560 L-40 560 Z`,'#f6f6f8');
    // tie
    s+=P(`M-22 215 L22 215 L14 250 L32 470 L0 510 L-32 470 L-14 250 Z`,'#c8323f');
    s+=Pn(`M-10 280 L18 300 L20 330 L-14 310Z`,'#e5525e');
    // lapels
    s+=P(`M-70 195 L-150 300 L-80 330 L-120 380 L-10 600 Z`,'#4b5a7c')+P(`M70 195 L150 300 L80 330 L120 380 L10 600 Z`,'#4b5a7c');
    // pin
    s+=E(-150,420,12,12,'#f2c14e');
  }
  return s;
}

function hand(x,y,rot=0,scale=1,skin='#e9b48f',glove=null){
  const f=glove||skin;
  return g(`translate(${x} ${y}) rotate(${rot}) scale(${scale})`,
    P(`M-40 -30 C-40 -60 40 -60 40 -30 L44 40 C44 70 -44 70 -44 40 Z`,f)+
    P(`M-46 -10 C-80 -20 -86 20 -50 24 Z`,f)+
    L(`M-14 -40 L-14 0 M8 -42 L8 0 M28 -36 L28 0`,4,OL));
}

// full character bust at position
function bust(name, x, y, sc, ex, t, opt={}){
  const hb = ex.bob? Math.sin(t*2.2)*ex.bob : 0;
  return g(`translate(${x} ${y}) scale(${sc}) rotate(${ex.tilt||0})`, body(name,opt) + g(`translate(0 ${-30+hb}) scale(1.22) rotate(${ex.htilt||0})`, head(name, ex, t)));
}

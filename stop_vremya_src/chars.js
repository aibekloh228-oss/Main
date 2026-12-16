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
  mark:    { skin:'#e8b090', skinS:'#c48868', hair:'#3a2a22', hairS:'#22160f', iris:'#6a4a2a', brow:'#2a1c14', style:'messy', stubble:true, bags:true, outfit:'jacket' },
  son:     { skin:'#f4c9a8', skinS:'#dca084', hair:'#8a5a32', hairS:'#5a3a1c', iris:'#6a4a2a', brow:'#6a4422', style:'kid', kid:true, outfit:'kit', kit:['#2f6fd0','#fff','7'] },
  king:    { skin:'#8a5a3c', skinS:'#6a4028', hair:'#151018', hairS:'#000', iris:'#3a2414', brow:'#151018', style:'curly', outfit:'kit', kit:['#f4efe2','#e8a83a','10'], crown:true },
  director:{ skin:'#efc6a6', skinS:'#cf9c7e', hair:'#b8bcc8', hairS:'#8a8e9a', iris:'#4a5a7a', brow:'#9aa0ae', style:'bald', glasses:true, goatee:true, age:true, outfit:'suit', tie:'#6a3a9a' },
  op:      { skin:'#f6d0b4', skinS:'#e0a88a', hair:'#1f1a2b', hairS:'#0f0c18', iris:'#3a4a7a', brow:'#1f1a2b', style:'bob', lashes:true, glasses:true, outfit:'headset' },
  runner:  { skin:'#c88a62', skinS:'#a86a48', hair:'#2a1a12', hairS:'#150c08', iris:'#3a2414', brow:'#2a1a12', style:'messy', outfit:'tank', band:'#e2283e' },
  keeper:  { skin:'#f0c29f', skinS:'#d49b7a', hair:'#c88a2a', hairS:'#8a5a12', iris:'#3f6a48', brow:'#8a5a12', style:'kid', outfit:'kit', kit:['#2aa05a','#111','1'] },
  boxer:   { skin:'#e0a07a', skinS:'#b87a58', hair:'#111', hairS:'#000', iris:'#3a2414', brow:'#111', style:'bald', stubble:true, outfit:'robe' },
};

// blink helper: returns 0..1 closedness
function blink(t, seed=0){ const p=(t+seed*1.7)%3.6; return p<0.12? Math.sin(p/0.12*Math.PI):0; }

function eye(x, c, ex, side, t){
  // ex: {eyes, look:[dx,dy], blinkSeed}
  const mode = ex.eyes||'open';
  const bl = (mode==='open'||mode==='wide') ? blink(t, ex.blinkSeed||0) : 0;
  const lx=(ex.look?ex.look[0]:0), ly=(ex.look?ex.look[1]:0);
  let s='';
  const big = c.kid?1.22:(c.lashes?1.12:1);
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
  if(c.style==='bob') return P(`M-140 -30 C-170 -180 170 -180 140 -30 L150 120 C150 150 120 160 100 150 L-100 150 C-120 160 -150 150 -150 120 Z`,c.hair);
  return '';
}
function hairFront(name,c){
  const st=c.style;
  if(st==='messy') return P(`M-132 10 C-160 -100 -100 -190 0 -188 C110 -190 170 -110 134 10 C126 -40 112 -60 96 -70 L84 -40 L60 -84 L30 -50 L10 -92 L-24 -56 L-50 -90 L-70 -46 L-96 -76 C-112 -50 -124 -20 -132 10Z`,c.hair)+L(`M-40 -160 Q0 -175 50 -150`,4,c.hairS);
  if(st==='kid') return P(`M-130 0 C-150 -130 -60 -185 10 -180 C100 -180 160 -120 132 0 C120 -50 100 -76 70 -84 C40 -60 -10 -60 -40 -86 C-70 -70 -110 -50 -130 0Z`,c.hair)+P(`M-10 -178 C0 -215 30 -220 40 -205 C25 -200 15 -190 12 -178Z`,c.hair)+L(`M-60 -140 Q-20 -160 30 -140`,4,c.hairS);
  if(st==='curly'){ let s=''; for(let i=0;i<11;i++){ const a=Math.PI*(1.05+i*0.09); s+=`<circle cx="${Math.cos(a)*128}" cy="${-40+Math.sin(a)*120}" r="38" fill="${c.hair}" stroke="${OL}" stroke-width="${SW}"/>`; }
    return s+Pn(`M-120 -40 C-120 -150 120 -150 120 -40 L120 -60 C80 -110 -80 -110 -120 -60Z`,c.hair); }
  if(st==='bald') return (c.hair==='#111'? Pn(`M-125 -40 C-125 -150 125 -150 125 -40 C100 -110 -100 -110 -125 -40Z`,'#111','opacity="0.35"') :
      P(`M-140 0 C-142 -40 -134 -66 -122 -80 C-116 -50 -120 -20 -124 10Z`,c.hair)+P(`M140 0 C142 -40 134 -66 122 -80 C116 -50 120 -20 124 10Z`,c.hair)+Pn(`M-60 -130 Q0 -150 50 -128`,'none','stroke="#fff" stroke-width="10" opacity="0.4" stroke-linecap="round"'));
  if(st==='bob') return P(`M-132 10 C-150 -140 -40 -180 20 -172 C110 -165 160 -100 138 10 C128 -40 118 -60 100 -66 L-100 -66 C-118 -50 -126 -20 -132 10Z`,c.hair)+L(`M-60 -150 Q-20 -165 40 -150`,4,'#3a3050');
  return '';
}
function facialHair(name,c,ex){
  let s='';
  if(c.stubble) s+=Pn(`M-118 50 C-108 150 -40 182 0 182 C40 182 108 150 118 50 C100 110 60 128 0 128 C-60 128 -100 110 -118 50Z`,'#3a2a2a','opacity="0.22"');
  if(c.goatee) s+=P(`M-40 130 C-30 175 30 175 40 130 C20 145 -20 145 -40 130Z`,c.hair);
  if(c.bags) s+=L(`M-80 42 q25 12 50 0`,3,c.skinS)+L(`M30 42 q25 12 50 0`,3,c.skinS);
  return s;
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
  if(c.glasses){ s+=R(-100,-22,90,64,'#ffffff',16,true,'fill-opacity="0.12" stroke-width="7"')+R(10,-22,90,64,'#ffffff',16,true,'fill-opacity="0.12" stroke-width="7"')+L(`M-10 0 L10 0`,7); }
  if(c.headset){}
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
  if(c.band) s+=P(`M-132 -60 C-60 -90 60 -90 132 -60 L132 -30 C60 -60 -60 -60 -132 -30Z`,c.band);
  return s;
}

// ---------- BODY (bust) ----------
function torso(col,dark){ return P(`M-60 190 L-240 250 C-300 270 -330 340 -330 440 L-330 760 L330 760 L330 440 C330 340 300 270 240 250 L60 190 Z`,col)+Pn(`M240 250 C300 270 330 340 330 440 L330 760 L200 760 L220 420 Z`,dark); }
function body(name, opt={}){
  const c=CH[name]; let s='';
  const o=c.outfit;
  if(o==='jacket'){
    s+=torso('#6a7050','#4e5438');
    s+=P(`M-80 195 L80 195 L60 760 L-60 760Z`,'#8a8e96')+P(`M-70 195 C-50 250 50 250 70 195`,'#9a9ea6');
    s+=L(`M-40 240 L-46 330 M40 240 L46 330`,5,'#e8e4dc');
    s+=P(`M-80 195 L-170 280 L-110 320 L-60 760 L-20 760Z`,'#7a8060')+P(`M80 195 L170 280 L110 320 L60 760 L20 760Z`,'#7a8060');
    s+=R(-260,520,90,70,'#5a6040',6)+R(170,520,90,70,'#5a6040',6);
    s+=P(`M-280 600 L-250 640 L-230 600Z`,'#4e5438','stroke-width="3"'); // patch
  }
  if(o==='kit'){
    const [c1,c2,num]=c.kit;
    s+=torso(c1,shade(c1,-0.2));
    s+=P(`M-60 190 L0 260 L60 190 L40 186 L0 230 L-40 186Z`,c2);
    s+=L(`M-300 420 L-300 760 M300 420 L300 760`,22,c2);
    s+=T(0,560,num,170,c2,900,'middle',`stroke="${OL}" stroke-width="6" paint-order="stroke"`);
    if(c.crown) s+=g('translate(-170 340) scale(0.7)',P(`M-40 20 L-40 -20 L-20 0 L0 -30 L20 0 L40 -20 L40 20Z`,'#e8a83a'));
    else s+=E(-170,330,26,26,'#fff');
  }
  if(o==='suit'){
    s+=torso('#25222e','#17151e');
    s+=P(`M-70 195 L70 195 L40 560 L-40 560 Z`,'#f6f6f8');
    s+=P(`M-22 215 L22 215 L14 250 L32 470 L0 510 L-32 470 L-14 250 Z`,c.tie);
    s+=P(`M-70 195 L-150 300 L-80 330 L-120 380 L-10 600 Z`,'#34303e')+P(`M70 195 L150 300 L80 330 L120 380 L10 600 Z`,'#34303e');
    s+=E(-150,420,12,12,'#e8a83a');
  }
  if(o==='headset'){
    s+=torso('#4a6ab0','#34508a');
    s+=P(`M-60 190 L0 280 L60 190Z`,'#f6f6f8');
    s+=L(`M-60 205 L-30 500`,8,'#e8a83a')+L(`M60 205 L30 500`,8,'#e8a83a')+R(-55,490,110,140,'#fff',10)+T(0,580,'ДИСПЕТЧЕР',16,'#34508a',900);
  }
  if(o==='tank'){
    s+=torso(c.skin,c.skinS);
    s+=P(`M-140 260 C-120 330 120 330 140 260 L200 760 L-200 760Z`,'#e2283e')+R(-90,440,180,120,'#fff',8)+T(0,520,'1',90,'#e2283e',900);
  }
  if(o==='robe'){
    s+=torso('#c8323f','#8a1a28');
    s+=P(`M-60 190 L-140 300 L-40 760 L40 760 L140 300 L60 190 L0 300Z`,'#e8a83a')+Pn(`M-50 200 L0 300 L50 200Z`,c.skin);
  }
  return s;
}
function headsetOn(){ return L(`M-150 -20 C-150 -200 150 -200 150 -20`,16,OL)+L(`M-150 -20 C-150 -200 150 -200 150 -20`,8,'#444')+R(-170,-30,40,80,'#333',12)+L(`M-150 40 Q-130 120 -50 130`,8,OL)+E(-44,130,14,10,'#333'); }
function earpieceOn(t, glow=true){ return E(-130,30,16,20,'#222')+(glow?`<circle cx="-130" cy="30" r="${30+6*Math.sin(t*10)}" fill="#ff3a4a" opacity="0.35"/>`:'')+E(-130,30,6,6,'#ff3a4a',false); }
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
  return g(`translate(${x} ${y}) scale(${sc}) rotate(${ex.tilt||0})`, body(name,opt) + g(`translate(0 ${-30+hb}) scale(1.22) rotate(${ex.htilt||0})`, head(name, ex, t)+(CH[name].outfit==='headset'?headsetOn():'')+(ex.ear?earpieceOn(t):'')));
}

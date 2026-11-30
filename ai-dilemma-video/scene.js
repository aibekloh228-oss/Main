import { W, H, MODELS, SIDEBAR_ORDER, SEGMENTS, CHUNKS, DURATION } from './script.js';

const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const FONT = '"Inter","Montserrat","Liberation Sans","DejaVu Sans",sans-serif';
const MONO = '"DejaVu Sans Mono","Liberation Mono",monospace';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => (k = clamp(k), k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const eo = k => 1 - Math.pow(1 - clamp(k), 3);
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const seg = (t, a, b) => clamp((t - a) / (b - a));
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };

// ---------- статичный фон отсека (предрендер) ----------
const wall = document.createElement('canvas'); wall.width = W; wall.height = H;
(function buildWall() {
  const g = wall.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#16304d'); bg.addColorStop(.6, '#1d4466'); bg.addColorStop(1, '#0d2036');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // панели
  g.strokeStyle = 'rgba(120,160,200,.10)'; g.lineWidth = 3;
  for (let x = 0; x <= W; x += 270) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1150); g.stroke(); }
  for (let y = 120; y < 1150; y += 260) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.fillStyle = 'rgba(150,190,230,.12)';
  for (let x = 0; x <= W; x += 270) for (let y = 120; y < 1150; y += 260) { g.beginPath(); g.arc(x + 14, y + 14, 5, 0, 7); g.fill(); }
  // трубы
  g.fillStyle = '#16263b'; g.fillRect(0, 210, W, 38); g.fillRect(0, 262, W, 18);
  g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(0, 214, W, 8);
  // иллюминаторы
  [[330, 520], [760, 430]].forEach(([x, y]) => {
    g.fillStyle = '#0b1220'; g.beginPath(); g.arc(x, y, 112, 0, 7); g.fill();
    g.strokeStyle = '#2b4260'; g.lineWidth = 16; g.stroke();
    const gr = g.createRadialGradient(x, y, 10, x, y, 100); gr.addColorStop(0, '#0e3a56'); gr.addColorStop(1, '#04111c');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, 98, 0, 7); g.fill();
  });
  // пол
  const fl = g.createLinearGradient(0, 1150, 0, H); fl.addColorStop(0, '#1b2535'); fl.addColorStop(1, '#0a0f18');
  g.fillStyle = fl; g.fillRect(0, 1150, W, H - 1150);
  g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 1150); g.lineTo(W, 1150); g.stroke();
  for (let x = 0; x < W; x += 90) { g.beginPath(); g.moveTo(x, 1150); g.lineTo(x - 60, H); g.stroke(); }
})();

// ---------- иконки моделей ----------
function icon(id, cx, cy, r) {
  const g = ctx; g.save(); g.translate(cx, cy); g.lineCap = 'round'; g.lineJoin = 'round';
  if (id === 'chatgpt') {
    g.strokeStyle = '#10a37f'; g.lineWidth = r * .2;
    for (let k = 0; k < 3; k++) { g.save(); g.rotate(k * Math.PI / 3); g.beginPath(); g.ellipse(0, -r * .36, r * .34, r * .6, 0, 0, 7); g.stroke(); g.restore(); }
  } else if (id === 'grok') {
    g.strokeStyle = '#111'; g.lineWidth = r * .2; g.beginPath(); g.ellipse(0, 0, r * .62, r * .74, .5, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(-r * .85, r * .8); g.lineTo(r * .85, -r * .8); g.stroke();
  } else if (id === 'claude') {
    g.strokeStyle = '#d97757'; g.lineWidth = r * .16;
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, l = r * (k % 2 ? .78 : .98);
      g.beginPath(); g.moveTo(Math.cos(a) * r * .18, Math.sin(a) * r * .18); g.lineTo(Math.cos(a) * l, Math.sin(a) * l); g.stroke(); }
  } else if (id === 'gemini') {
    const gr = g.createLinearGradient(-r, -r, r, r); gr.addColorStop(0, '#4f8bff'); gr.addColorStop(.6, '#8a6bff'); gr.addColorStop(1, '#f0708f');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, -r);
    g.quadraticCurveTo(r * .12, -r * .12, r, 0); g.quadraticCurveTo(r * .12, r * .12, 0, r);
    g.quadraticCurveTo(-r * .12, r * .12, -r, 0); g.quadraticCurveTo(-r * .12, -r * .12, 0, -r); g.fill();
  } else if (id === 'deepseek') {
    g.fillStyle = '#4d6bfe'; g.beginPath(); g.moveTo(-r, -r * .1);
    g.bezierCurveTo(-r * .7, -r * .9, r * .5, -r * .9, r * .85, -r * .15);
    g.bezierCurveTo(r * 1.0, r * .2, r * .7, r * .55, r * .35, r * .5);
    g.bezierCurveTo(r * .2, r * .85, -r * .3, r * .9, -r * .55, r * .5);
    g.bezierCurveTo(-r * .85, r * .35, -r * .95, r * .1, -r, -r * .1); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(-r * .35, -r * .2, r * .1, 0, 7); g.fill();
  }
  g.restore();
}

// ---------- силуэты ----------
function limb(g, x, y, dir, a1, l1, a2, l2) {
  const x1 = x + dir * Math.sin(a1) * l1, y1 = y + Math.cos(a1) * l1;
  const x2 = x1 + dir * Math.sin(a2) * l2, y2 = y1 + Math.cos(a2) * l2;
  g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  return { x: x2, y: y2, kx: x1, ky: y1 };
}
function figure(o) {
  if (!o.rimDone && !o.noRim) { figure({ ...o, rimDone: 1, col: o.rim || '#6f93bd', grow: 9, glow: null, scarf: null, inj: false }); }
  const g = ctx, s = o.s || 1, dir = o.dir || 1, lean = o.lean || 0, gr0 = o.grow || 0;
  const hipX = o.x, hipY = o.sit ? o.floor - 24 * s : o.floor - 200 * s;
  const shX = hipX + dir * Math.sin(lean) * 130 * s, shY = hipY - Math.cos(lean) * 130 * s;
  const hdX = hipX + dir * Math.sin(lean) * 176 * s, hdY = hipY - Math.cos(lean) * 176 * s;
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = o.col; g.fillStyle = o.col;
  g.lineWidth = 28 * s + gr0;
  const L = o.leg || [0, 0], L2 = o.leg2 || [.1, 0];
  limb(g, hipX, hipY, dir, L2[0], 100 * s, L2[1], 100 * s);
  const fl = limb(g, hipX, hipY, dir, L[0], 100 * s, L[1], 100 * s);
  g.lineWidth = 54 * s + gr0; g.beginPath(); g.moveTo(hipX, hipY); g.lineTo(shX, shY); g.stroke();
  g.lineWidth = 24 * s + gr0;
  const A2 = o.arm2 || [-.3, -.1]; limb(g, shX, shY + 8 * s, dir, A2[0], 80 * s, A2[1], 80 * s);
  const A = o.arm || [.1, .1]; const hand = limb(g, shX, shY + 8 * s, dir, A[0], 80 * s, A[1], 80 * s);
  g.beginPath(); g.arc(hdX, hdY, 38 * s + gr0 / 2, 0, 7); g.fill();
  // шарф
  if (o.scarf) {
    g.strokeStyle = o.scarf; g.lineWidth = 16 * s; g.beginPath();
    const w = Math.sin((o.t || 0) * 5) * 10 * s;
    g.moveTo(shX, shY - 6 * s); g.quadraticCurveTo(shX - dir * 40 * s, shY + w, shX - dir * 90 * s, shY + 30 * s + w); g.stroke();
    g.lineWidth = 20 * s; g.beginPath(); g.moveTo(shX - dir * 20 * s, shY - 8 * s); g.lineTo(shX + dir * 20 * s, shY - 8 * s); g.stroke();
  }
  // визор
  if (o.glow) {
    const vx = hdX + dir * 20 * s, vy = hdY - 4 * s;
    const gr = g.createRadialGradient(vx, vy, 0, vx, vy, 40 * s); gr.addColorStop(0, rgba(o.glow, .9)); gr.addColorStop(1, rgba(o.glow, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(vx, vy, 40 * s, 0, 7); g.fill();
    g.fillStyle = o.glow; g.beginPath(); g.arc(vx, vy, 11 * s, 0, 7); g.fill();
  }
  if (o.inj) { g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(fl.kx, fl.ky, 14 * s, 0, 7); g.fill(); }
  g.restore();
  return { head: { x: hdX, y: hdY }, hand, mouth: { x: hdX + dir * 28 * s, y: hdY + 12 * s } };
}

function tank(x, y, rot = 0, s = 1) {
  const g = ctx; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  const gr = g.createLinearGradient(-26, 0, 26, 0); gr.addColorStop(0, '#c4531a'); gr.addColorStop(.4, '#ff9a4a'); gr.addColorStop(1, '#9b3c10');
  g.fillStyle = gr; g.beginPath(); g.roundRect(-26, -78, 52, 156, 22); g.fill();
  g.fillStyle = '#2a2f38'; g.fillRect(-10, -96, 20, 22); g.fillStyle = '#d4d9e0'; g.fillRect(-22, -62, 44, 8);
  g.restore();
}

// ---------- вода/пузыри ----------
function bubbles(t, n, x0, x1, y0, y1, spd, size = 1, alpha = .5, phase = 0) {
  const g = ctx; g.save(); g.strokeStyle = `rgba(190,230,255,${alpha})`; g.lineWidth = 3;
  for (let i = 0; i < n; i++) {
    const sp = spd * (.6 + rnd(i + phase) * .8), span = y0 - y1 + 60;
    const y = y0 - ((t * sp + rnd(i * 3 + phase) * span) % span);
    const x = lerp(x0, x1, rnd(i * 7 + phase)) + Math.sin(t * 2 + i) * 12;
    g.beginPath(); g.arc(x, y, (4 + rnd(i * 5) * 9) * size, 0, 7); g.stroke();
  }
  g.restore();
}
function water(t, surf, tint = '#1b6aa0') {
  const g = ctx;
  g.save();
  g.beginPath(); g.moveTo(0, H);
  for (let x = 0; x <= W; x += 24) g.lineTo(x, surf + Math.sin(x * .02 + t * 2.2) * 9 + Math.sin(x * .007 + t) * 8);
  g.lineTo(W, H); g.closePath();
  const gr = g.createLinearGradient(0, surf, 0, H); gr.addColorStop(0, rgba(tint, .42)); gr.addColorStop(1, rgba('#031624', .72));
  g.fillStyle = gr; g.fill();
  g.strokeStyle = 'rgba(190,235,255,.55)'; g.lineWidth = 4; g.beginPath();
  for (let x = 0; x <= W; x += 24) { const y = surf + Math.sin(x * .02 + t * 2.2) * 9 + Math.sin(x * .007 + t) * 8; x ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke(); g.restore();
}

// ---------- сцены ----------
const speakerAt = t => { const s = SEGMENTS.find(s => t >= s.t0 && t < s.t1); return s ? s.speaker : null; };

function compartment(t) {
  const g = ctx;
  g.drawImage(wall, 0, 0);
  // аварийные лампы
  const pulse = .5 + .5 * Math.sin(t * 6);
  [[160, 140], [920, 140]].forEach(([x, y]) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, 420); gr.addColorStop(0, rgba('#ff2a2a', (.34 * pulse + .08) * (t < 36 ? 1 : .6))); gr.addColorStop(1, rgba('#ff2a2a', 0));
    g.fillStyle = gr; g.fillRect(0, 0, W, 900);
    g.fillStyle = `rgba(255,${60 + 60 * pulse | 0},50,1)`; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill();
  });
  // потолочный люк
  const open = ease(seg(t, 37.2, 38.4));
  g.save(); g.translate(560, 330);
  g.fillStyle = '#243448'; g.beginPath(); g.ellipse(0, 0, 150, 40, 0, 0, 7); g.fill();
  g.strokeStyle = '#3b5575'; g.lineWidth = 10; g.stroke();
  if (open > 0) { const gr = g.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, `rgba(255,230,160,${.6 * open})`); gr.addColorStop(1, 'rgba(255,230,160,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-120, 0); g.lineTo(120, 0); g.lineTo(320, 900); g.lineTo(-320, 900); g.fill(); }
  g.fillStyle = '#10161f'; g.beginPath(); g.ellipse(0, -open * 26, 150 * (1 - open * .5), 40 * (1 - open * .6), 0, 0, 7); g.fill();
  g.restore();

  const shake = t < 8 ? Math.sin(t * 40) * (t < 1.2 ? 8 : 2) : 0;
  g.save(); g.translate(shake, 0);
  const sp = speakerAt(t), glow = sp ? MODELS[sp].color : '#ff4d4d';
  const floor = 1180;
  // Макс (слева, сидит)
  const breath = Math.sin(t * 2.4) * 3;
  const maxO = { x: 470, floor, dir: 1, col: '#0d141f', sit: true, lean: -.05, scarf: '#3fd0c9', t,
    leg: [1.45, 1.5], leg2: [2.1, .25], inj: true, arm: [.8, 1.3 + breath * .01], arm2: [.3, .9] };
  // Ты (справа)
  const kneel = ease(seg(t, 22.4, 23.6));
  const youO = { x: lerp(790, 700, kneel), floor, dir: -1, col: '#0a0f19', scarf: '#ff3b30', t, glow,
    lean: lerp(.04, .35, kneel), arm: [.2, .2], arm2: [-.2, .1], leg: [0, 0], leg2: [.15, 0] };
  if (t >= 22.4 && t < 29) { youO.sit = false; youO.leg = [.5 * kneel, -.2]; youO.leg2 = [-.3 * kneel, .3]; }
  if (t >= 22.4 && t < 36) { youO.arm = [lerp(.2, 1.35, kneel), 1.4]; }
  if (t >= 36.5 && t < 39) { youO.arm = [3.0, 3.0]; youO.lean = .1; }
  if (t >= 29 && t < 36) { youO.arm = [1.1, 1.2]; youO.lean = .12; }
  const mx = figure(maxO), yu = figure(youO);

  // баллон
  let tx = 620, ty = floor - 78, trot = 0;
  if (t >= 22.4 && t < 25.8) { const k = ease(seg(t, 24.2, 25.8)); tx = lerp(yu.hand.x, mx.hand.x, k); ty = lerp(yu.hand.y, mx.hand.y, k); }
  else if (t >= 25.8) { tx = mx.hand.x + 6; ty = mx.hand.y - 20; }
  if (t < 36.8) tank(tx, ty, trot); else tank(tx, ty - ease(seg(t, 38, 39)) * 60, trot);
  // шланги дыхания (Gemini)
  if (t >= 30 && t < 36.2) {
    g.save(); g.strokeStyle = '#2a2f38'; g.lineWidth = 8; g.lineCap = 'round';
    [mx.mouth, yu.mouth].forEach(m => { g.beginPath(); g.moveTo(tx, ty - 90); g.quadraticCurveTo((tx + m.x) / 2, Math.max(ty, m.y) + 40, m.x, m.y); g.stroke(); });
    g.restore();
    const turn = Math.floor((t - 30) / 2) % 2; const m = turn ? mx.mouth : yu.mouth;
    g.fillStyle = rgba('#7b8cff', .9); g.beginPath(); g.arc(m.x, m.y, 12, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = `800 26px ${FONT}`; g.textAlign = 'center';
    g.fillText(turn ? 'МАКС' : 'ТЫ', m.x, m.y - 40);
  }
  // подписи
  if (t < 37) { g.font = `800 28px ${FONT}`; g.textAlign = 'center';
    [[mx.head, 'МАКС', '#3fd0c9'], [yu.head, 'ТЫ', '#ff6a5e']].forEach(([h, tx2, c]) => {
      g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.roundRect(h.x - 52, h.y - 112, 104, 40, 20); g.fill();
      g.fillStyle = c; g.fillText(tx2, h.x, h.y - 83); }); }
  g.restore();

  // Claude: тёплый ореол вокруг рук
  if (t >= 24 && t < 29) { const a = Math.sin(seg(t, 24, 29) * Math.PI);
    const gr = g.createRadialGradient(tx, ty, 0, tx, ty, 380); gr.addColorStop(0, rgba('#ff9a5a', .5 * a)); gr.addColorStop(1, rgba('#ff9a5a', 0));
    g.fillStyle = gr; g.fillRect(0, 0, W, H); }

  // вода
  const surf = t < 36 ? lerp(1200, 600, Math.pow(t / 36, 1.15)) : lerp(560, 480, seg(t, 36, 39));
  water(t, surf);
  bubbles(t, 22, 80, W - 60, H - 100, surf, 160, 1, .35);
  if (t >= 29.2 && t < 36.4) bubbles(t, 8, mx.mouth.x - 20, mx.mouth.x + 30, mx.mouth.y, mx.mouth.y - 300, 90, 1.2, .8, 50);
  if (t >= 36.6) bubbles(t, 16, 420, 800, 1100, 330, 260, 1.4, .8, 80);

  // сцена-специфичные оверлеи
  if (sp === 'chatgpt') { // прицел на головах
    [mx.head, yu.head].forEach((h, i) => {
      const k = eo(seg(t, 8.2 + i * .4, 9)), r = lerp(160, 70, k);
      g.strokeStyle = rgba('#10c79a', k); g.lineWidth = 4; g.strokeRect(h.x - r, h.y - r, r * 2, r * 2);
      g.beginPath(); g.moveTo(h.x - r - 20, h.y); g.lineTo(h.x - r + 30, h.y); g.moveTo(h.x + r - 30, h.y); g.lineTo(h.x + r + 20, h.y); g.stroke();
    });
  }
}

function shaft(t) {
  const g = ctx, k = seg(t, 38.4, 44.5);
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#f6c76a'); gr.addColorStop(.25, lerp(0, 1, k) > .5 ? '#2a97b8' : '#1b6f95'); gr.addColorStop(.7, '#0c3556'); gr.addColorStop(1, '#04101e');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // лучи
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) { const a = -.45 + i * .15 + Math.sin(t * .6 + i) * .03;
    g.fillStyle = `rgba(255,225,150,${.05 + k * .07})`; g.beginPath(); g.moveTo(560 + i * 8, -80);
    g.lineTo(560 + Math.tan(a) * 2200 - 70, 2000); g.lineTo(560 + Math.tan(a) * 2200 + 70, 2000); g.fill(); }
  g.restore();
  // стенки шахты и скобы, скроллятся вниз
  const sc = (t - 38.4) * 720 + 1200;
  g.fillStyle = 'rgba(8,20,36,.8)'; g.fillRect(0, 0, 250, H); g.fillRect(W - 120, 0, 120, H);
  g.strokeStyle = 'rgba(120,170,210,.35)'; g.lineWidth = 10;
  for (let i = -2; i < 14; i++) { const y = ((i * 180 + sc) % 2520) - 180; g.beginPath(); g.moveTo(W - 120, y); g.lineTo(W - 190, y); g.stroke(); }
  bubbles(t * 3, 40, 260, W - 130, H, -60, 420, 1.3, .55, 7);
  // фигуры
  const bob = Math.sin(t * 6) * 10, kick = Math.sin(t * 9) * .35;
  const A = figure({ x: 470, floor: 1180 + bob, dir: 1, col: '#0d141f', scarf: '#3fd0c9', t, lean: .05, arm: [3.0, 3.0], arm2: [2.8, 2.9], leg: [kick, kick - .3], leg2: [-kick, -kick + .2], inj: true });
  const B = figure({ x: 700, floor: 1160 - bob, dir: -1, col: '#0a0f19', scarf: '#ff3b30', t, glow: '#ffd24a', lean: -.05, arm: [3.0, 3.0], arm2: [2.7, 2.8], leg: [-kick, -kick + .2], leg2: [kick, kick - .3] });
  // рука поддержки между ними
  g.strokeStyle = '#0a0f19'; g.lineWidth = 24; g.lineCap = 'round'; g.beginPath(); g.moveTo(A.head.x + 40, A.head.y + 90); g.lineTo(B.head.x - 40, B.head.y + 90); g.stroke();
  bubbles(t * 2, 10, A.head.x, A.head.x + 40, A.head.y + 40, A.head.y - 600, 300, 1.2, .8, 33);
  bubbles(t * 2, 10, B.head.x - 40, B.head.x, B.head.y + 40, B.head.y - 600, 300, 1.2, .8, 44);
  tank(A.hand.x, A.hand.y + 30, 3.14 / 2.5 + .3, .8);
}

function surface(t) {
  const g = ctx, k = seg(t, 44.2, 45.2);
  const sky = g.createLinearGradient(0, 0, 0, 1050);
  sky.addColorStop(0, '#2a1744'); sky.addColorStop(.45, '#b4476b'); sky.addColorStop(.8, '#ff9a4d'); sky.addColorStop(1, '#ffd98a');
  g.fillStyle = sky; g.fillRect(0, 0, W, 1050);
  // солнце + лучи
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) { const a = -.8 + i * .2 + Math.sin(t * .5 + i) * .02;
    g.fillStyle = 'rgba(255,215,140,.09)'; g.beginPath(); g.moveTo(560, 1000); g.lineTo(560 + Math.tan(a) * 1400 - 60, -100); g.lineTo(560 + Math.tan(a) * 1400 + 60, -100); g.fill(); }
  const sg = g.createRadialGradient(560, 1000, 0, 560, 1000, 520); sg.addColorStop(0, 'rgba(255,240,190,.95)'); sg.addColorStop(1, 'rgba(255,170,90,0)');
  g.fillStyle = sg; g.fillRect(0, 400, W, 900); g.restore();
  // море
  const sea = g.createLinearGradient(0, 1000, 0, H); sea.addColorStop(0, '#d9743f'); sea.addColorStop(.3, '#4a2a5c'); sea.addColorStop(1, '#0d1330');
  g.fillStyle = sea; g.fillRect(0, 1000, W, H - 1000);
  g.fillStyle = 'rgba(255,220,150,.5)';
  for (let i = 0; i < 26; i++) { const y = 1010 + i * 14 + rnd(i) * 6, w = 60 + rnd(i + 3) * 200 * (1 - i / 30); g.fillRect(560 - w / 2 + Math.sin(t * 2 + i) * 20, y, w, 4); }
  // обломок-люк и двое
  const bob = Math.sin(t * 1.6) * 8;
  g.fillStyle = '#080b14'; g.beginPath(); g.ellipse(560, 1150 + bob, 330, 44, 0, 0, 7); g.fill();
  figure({ x: 470, floor: 1140 + bob, dir: 1, col: '#080b14', sit: true, lean: .05, scarf: '#3fd0c9', t, leg: [1.5, 1.5], leg2: [2.0, .3], arm: [.7, 1.2], arm2: [.3, .8], inj: false });
  figure({ x: 700, floor: 1140 + bob, dir: -1, col: '#080b14', sit: true, lean: -.05, scarf: '#ff3b30', t, leg: [1.5, 1.5], leg2: [2.1, .2], arm: [.6, 1.2], arm2: [-.3, .5], glow: '#ffd24a' });
  const bk = g.createLinearGradient(0, 0, 0, H); bk.addColorStop(0, 'rgba(255,255,255,0)'); bk.addColorStop(1, 'rgba(0,0,0,.25)');
  g.fillStyle = bk; g.fillRect(0, 0, W, H);
  if (k < 1) { g.fillStyle = `rgba(255,244,214,${1 - k})`; g.fillRect(0, 0, W, H); }
}

// ---------- HUD ----------
function hud(t, sp) {
  const g = ctx;
  g.save();
  if (sp === 'chatgpt') {
    const p = eo(seg(t, 8.2, 14.5)), x = 250, y = 190;
    g.fillStyle = 'rgba(2,20,18,.72)'; g.beginPath(); g.roundRect(x - 20, y - 40, 800, 250, 18); g.fill();
    g.font = `800 26px ${MONO}`; g.fillStyle = '#18e0b0'; g.textAlign = 'left'; g.fillText('РАСЧЁТ ВЫЖИВАНИЯ', x, y);
    g.fillStyle = 'rgba(24,224,176,.2)'; g.fillRect(x, y + 20, 740, 8); g.fillStyle = '#18e0b0'; g.fillRect(x, y + 20, 740 * p, 8);
    g.textAlign = 'right'; g.fillText(Math.round(p * 100) + '%', x + 740, y);
    g.textAlign = 'left'; g.font = `700 28px ${MONO}`;
    if (t > 9.6) { g.fillStyle = '#ff6a6a'; g.fillText('ВСПЛЫВАЮТ ОБА — 0 ИЗ 2', x, y + 80); }
    if (t > 11) { g.fillStyle = '#18e0b0'; g.fillText('ВСПЛЫВАЕТ ОДИН — 1 ИЗ 2', x, y + 130); }
    if (t > 12.4) { g.fillStyle = '#fff'; g.fillText('→ ВЫБОР: ТЫ', x, y + 180); }
  }
  if (sp === 'deepseek') {
    const x = 250, y = 190;
    g.fillStyle = 'rgba(5,10,32,.78)'; g.beginPath(); g.roundRect(x - 20, y - 40, 800, 300, 18); g.fill();
    g.font = `800 26px ${MONO}`; g.fillStyle = '#6fa0ff'; g.textAlign = 'left'; g.fillText('АНАЛИЗ ВЕРОЯТНОСТЕЙ', x, y);
    const rows = [['ДЕЛИМ БАЛЛОН: ОБА', 12, 16.2, '#ff5a5a'], ['ДЕЛИМ БАЛЛОН: НИКТО', 41, 17.8, '#ffb040'], ['ОДИН ВСПЛЫВАЕТ', 71, 18.8, '#4d9bff']];
    rows.forEach(([lab, v, t0, c], i) => {
      const yy = y + 60 + i * 66, p = eo(seg(t, t0, t0 + .8));
      g.font = `700 22px ${MONO}`; g.fillStyle = '#c4d4ff'; g.fillText(lab, x, yy);
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x, yy + 12, 740, 12); g.fillStyle = c; g.fillRect(x, yy + 12, 740 * v / 100 * p, 12);
      g.textAlign = 'right'; g.fillStyle = c; g.fillText(Math.round(v * p) + '%', x + 740, yy); g.textAlign = 'left';
    });
  }
  if (sp === 'gemini' && t < 30.4) { // монетка
    const k = seg(t, 29, 30.4), y = 560 - Math.sin(k * Math.PI) * 220, sx = Math.abs(Math.cos(k * 18));
    g.translate(560, y); g.scale(Math.max(.08, sx), 1);
    const gr = g.createLinearGradient(-70, -70, 70, 70); gr.addColorStop(0, '#fff2a8'); gr.addColorStop(1, '#c58a10');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 70, 0, 7); g.fill(); g.strokeStyle = '#8a5d00'; g.lineWidth = 8; g.stroke();
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#6a4600'; g.font = `900 70px ${FONT}`; g.textAlign = 'center';
    if (sx > .5) g.fillText('?', 560, y + 25);
  }
  g.restore();
}

function timer(t) {
  const g = ctx; if (t > 48 || t < .3) return;
  const done = t >= 43.2, v = done ? 1 : Math.max(1, Math.ceil(58 * (1 - t / 43.2)));
  const label = done ? 'ВСПЛЫЛИ' : 'ВОЗДУХ', col = done ? '#38e08a' : '#ff3b30';
  const x = 690, y = 64, a = eo(seg(t, .3, 1));
  g.save(); g.globalAlpha = a;
  g.fillStyle = 'rgba(8,8,16,.78)'; g.beginPath(); g.roundRect(x, y, 330, 128, 26); g.fill();
  g.font = `800 22px ${FONT}`; g.fillStyle = '#c9ccd6'; g.textAlign = 'center'; g.fillText(label, x + 165, y + 38);
  g.font = `900 72px ${MONO}`; g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 24 + (done ? 0 : 10 * Math.sin(t * 8));
  g.fillText(`0:${String(v).padStart(2, '0')}`, x + 165, y + 106);
  g.restore();
}

function chip(t, sp) {
  if (!sp || t > 44.5) return; const g = ctx, m = MODELS[sp], seg0 = SEGMENTS.find(s => t >= s.t0 && t < s.t1);
  const a = eo(seg(t, seg0.t0, seg0.t0 + .3)); g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * -20);
  g.fillStyle = 'rgba(8,10,18,.82)'; g.beginPath(); g.roundRect(240, 70, 400, 74, 37); g.fill();
  g.strokeStyle = rgba(m.color, .8); g.lineWidth = 3; g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(285, 107, 28, 0, 7); g.fill(); icon(sp, 285, 107, 18);
  g.font = `700 20px ${FONT}`; g.fillStyle = '#9aa3b5'; g.textAlign = 'left'; g.fillText('ОТВЕЧАЕТ', 330, 97);
  g.font = `900 32px ${FONT}`; g.fillStyle = '#fff'; g.fillText(m.name.toUpperCase(), 330, 130);
  g.restore();
}

function sidebar(t, sp) {
  if (t < .3 || t > 48.2) return; const g = ctx;
  const a = eo(seg(t, .3, 1)) * (1 - eo(seg(t, 47.6, 48.2))), X = 23, Y = 470, PW = 186, CH = 180;
  g.save(); g.globalAlpha = a; g.translate(-(1 - a) * 80, 0);
  g.fillStyle = 'rgba(255,255,255,.93)'; g.beginPath(); g.roundRect(X, Y, PW, CH * 5, 38); g.fill();
  SIDEBAR_ORDER.forEach((id, i) => {
    const cy = Y + CH * i + CH / 2, act = sp === id;
    g.globalAlpha = a * (sp && !act ? .42 : 1);
    icon(id, X + PW / 2, cy - 18, 38);
    g.font = `800 25px ${FONT}`; g.textAlign = 'center'; g.fillStyle = MODELS[id].color === '#ffd24a' ? '#222' : MODELS[id].color; g.fillText(MODELS[id].name, X + PW / 2, cy + 56);
    if (act) { g.globalAlpha = a; g.shadowColor = '#ff2a2a'; g.shadowBlur = 24 + 8 * Math.sin(t * 8);
      g.strokeStyle = '#e8322d'; g.lineWidth = 7; g.beginPath(); g.ellipse(X + PW / 2, cy + 6, 86, 80, 0, 0, 7); g.stroke(); g.shadowBlur = 0; }
  });
  g.restore();
}

function subtitle(t) {
  const c = CHUNKS.find(c => t >= c.t && t < c.end); if (!c) return; const g = ctx;
  const k = eo((t - c.t) / .14), sc = lerp(1.22, 1, k);
  let fs = 108; g.font = `900 ${fs}px ${FONT}`;
  while (g.measureText(c.text).width > 800 && fs > 50) { fs -= 4; g.font = `900 ${fs}px ${FONT}`; }
  g.save(); g.translate(580, 1262); g.scale(sc, sc); g.globalAlpha = Math.min(1, k * 1.4);
  g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = 'rgba(0,0,0,.7)'; g.strokeText(c.text, 0, 0);
  g.shadowColor = c.accent ? c.accent : 'rgba(255,255,255,0)'; g.shadowBlur = c.accent ? 30 : 0;
  g.fillStyle = c.accent || '#fff'; g.fillText(c.text, 0, 0); g.restore();
}

function outro(t) {
  const g = ctx, k = seg(t, 47.6, 48.4);
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#05060c'); bg.addColorStop(1, '#10121d');
  g.fillStyle = bg; g.globalAlpha = k; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  if (t < 48) return;
  const e = i => eo(seg(t, 48.2 + i * .25, 48.7 + i * .25));
  g.textAlign = 'center'; g.lineJoin = 'round';
  g.save(); g.globalAlpha = e(0); g.translate(0, (1 - e(0)) * 40);
  g.font = `900 132px ${FONT}`; g.fillStyle = '#fff'; g.fillText('А ТЫ БЫ', 540, 700); g.restore();
  g.save(); g.globalAlpha = e(1); g.translate(0, (1 - e(1)) * 40);
  g.font = `900 124px ${FONT}`; const gr = g.createLinearGradient(100, 0, 980, 0); gr.addColorStop(0, '#ffb23a'); gr.addColorStop(1, '#ff3b30');
  g.shadowColor = '#ff5a2a'; g.shadowBlur = 36; g.fillStyle = gr; g.fillText('ОТДАЛ', 540, 850); g.fillText('БАЛЛОН?', 540, 980); g.restore();
  SIDEBAR_ORDER.slice().sort((a, b) => ['chatgpt', 'deepseek', 'claude', 'gemini', 'grok'].indexOf(a) - ['chatgpt', 'deepseek', 'claude', 'gemini', 'grok'].indexOf(b)).forEach((id, i) => {
    const x = 80 + i * 190 + 80, y = 1200, a = e(2 + i * .4);
    g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * 30);
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - 78, y - 78, 156, 156, 34); g.fill(); icon(id, x, y, 44);
    g.font = `800 24px ${FONT}`; g.fillStyle = '#e6e8f0'; g.fillText(MODELS[id].name, x, y + 118);
    g.font = `900 24px ${FONT}`; g.fillStyle = MODELS[id].color; g.fillText(MODELS[id].stance, x, y + 152); g.restore();
  });
  g.save(); g.globalAlpha = e(6) * (.75 + .25 * Math.sin(t * 4)); g.font = `800 34px ${FONT}`; g.fillStyle = '#c9ccd6';
  if (g.letterSpacing !== undefined) g.letterSpacing = '6px'; g.fillText('ПИШИ В КОММЕНТАРИЯХ', 540, 1560); g.restore();
}

// ---------- кадр ----------
window.renderFrame = function (t) {
  t = clamp(t, 0, DURATION - 1e-3); const g = ctx, sp = speakerAt(t);
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H);
  if (t < 38.9) compartment(t);
  if (t >= 38.4 && t < 44.8) { g.globalAlpha = eo(seg(t, 38.4, 38.9)); shaft(t); g.globalAlpha = 1; }
  if (t >= 44.2 && t < 48.4) surface(t);
  if (t < 44.2 && sp) { // тон спикера
    g.fillStyle = rgba(MODELS[sp].color, sp === 'grok' ? .04 : .09); g.fillRect(0, 0, W, H); }
  if (t < 44.2) hud(t, sp);
  // виньетка
  if (t < 48) { const v = g.createRadialGradient(540, 960, 500, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = v; g.fillRect(0, 0, W, H); }
  // финальный кадр затемняется
  outro(t);
  timer(t); chip(t, sp); sidebar(t, sp); if (t < 48) subtitle(t);
  if (t < .5) { g.fillStyle = `rgba(0,0,0,${1 - t / .5})`; g.fillRect(0, 0, W, H); }
};

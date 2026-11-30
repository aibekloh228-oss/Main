import { W, H, LINES, CHUNKS, DURATION } from './script.js';

const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const FONT = '"Inter","Montserrat","Liberation Sans","DejaVu Sans",sans-serif';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => (k = clamp(k), k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const eo = k => 1 - Math.pow(1 - clamp(k), 3);
const seg = (t, a, b) => clamp((t - a) / (b - a));
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// кто сейчас говорит (для рта)
const speaking = (who, t) => { const l = LINES.find(l => l.who === who && t >= l.t && t < l.t + l.d); return l ? .5 + .5 * Math.sin(t * 22) : 0; };

// ---------- персонажи (плоская 2D-стилизация, анфас) ----------
function seglimb(g, x, y, a1, l1, a2, l2, c1, c2, w) {
  const x1 = x + Math.sin(a1) * l1, y1 = y + Math.cos(a1) * l1, x2 = x1 + Math.sin(a2) * l2, y2 = y1 + Math.cos(a2) * l2;
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = c1; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke();
  g.strokeStyle = c2; g.lineWidth = w * .86; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  g.fillStyle = c2; g.beginPath(); g.arc(x2, y2, w * .55, 0, 7); g.fill();
  return { x: x2, y: y2 };
}
// o: x, floor, s, skin, hair, hairStyle, shirt, pants, sleeve('short'|'long'), armL, armR [a1,a2] (экранные углы, + вправо), lean, expr, mouth, look, walk, chain, beard
function person(o) {
  const g = ctx, s = o.s || 1.7, lean = o.lean || 0, t = o.t || 0;
  const hipX = o.x, hipY = o.floor - 200 * s + (o.bob || 0);
  const shX = hipX + Math.sin(lean) * 130 * s, shY = hipY - Math.cos(lean) * 130 * s;
  const hdX = hipX + Math.sin(lean) * 182 * s, hdY = hipY - Math.cos(lean) * 182 * s;
  g.save();
  // ноги + обувь
  const sw = o.walk ? Math.sin(t * 8) * .35 : 0;
  [[-1, sw], [1, -sw]].forEach(([sd, a]) => {
    const px = hipX + sd * 15 * s;
    seglimb(g, px, hipY, a, 100 * s, -a * .5, 100 * s, o.pants, o.pants, 32 * s);
    const fx = px + Math.sin(a) * 100 * s + Math.sin(-a * .5) * 100 * s, fy = hipY + Math.cos(a) * 100 * s + Math.cos(-a * .5) * 100 * s;
    g.fillStyle = o.shoes || '#f2f2f2'; g.beginPath(); g.ellipse(fx + sd * 4 * s, fy + 4 * s, 28 * s, 13 * s, 0, 0, 7); g.fill();
  });
  // торс
  const gr = g.createLinearGradient(hipX - 40 * s, 0, hipX + 40 * s, 0);
  gr.addColorStop(0, o.shirtLight || o.shirt); gr.addColorStop(1, o.shirt);
  g.strokeStyle = gr; g.lineCap = 'round'; g.lineWidth = 64 * s; g.beginPath(); g.moveTo(hipX, hipY); g.lineTo(shX, shY + 6 * s); g.stroke();
  g.lineWidth = 78 * s; g.beginPath(); g.moveTo(shX - 8 * s, shY + 10 * s); g.lineTo(shX + 8 * s, shY + 10 * s); g.stroke();
  if (o.zip) { g.strokeStyle = o.zip; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(shX, shY - 6 * s); g.lineTo(hipX, hipY - 20 * s); g.stroke(); }
  // руки
  const sc = o.sleeve === 'long' ? o.shirt : o.shirt, fc = o.sleeve === 'long' ? o.shirt : o.skin;
  const A1 = o.armL || [-.18, -.05], A2 = o.armR || [.18, .05];
  const hl = seglimb(g, shX - 40 * s, shY + 14 * s, A1[0], 70 * s, A1[1], 72 * s, sc, fc, 24 * s);
  const hr = seglimb(g, shX + 40 * s, shY + 14 * s, A2[0], 70 * s, A2[1], 72 * s, sc, fc, 24 * s);
  if (o.sleeve === 'long') { [hl, hr].forEach(h => { g.fillStyle = o.skin; g.beginPath(); g.arc(h.x, h.y, 13 * s, 0, 7); g.fill(); }); }
  // шея + голова
  g.fillStyle = o.skin; g.fillRect(hdX - 12 * s, hdY + 20 * s, 24 * s, 40 * s);
  if (o.chain) { g.strokeStyle = '#e8c35a'; g.lineWidth = 3 * s; g.beginPath(); g.arc(shX, shY - 18 * s, 34 * s, .15 * Math.PI, .85 * Math.PI); g.stroke(); }
  g.fillStyle = o.skin; g.beginPath(); g.ellipse(hdX, hdY, 42 * s, 47 * s, 0, 0, 7); g.fill();
  g.beginPath(); g.arc(hdX - 42 * s, hdY + 4 * s, 9 * s, 0, 7); g.arc(hdX + 42 * s, hdY + 4 * s, 9 * s, 0, 7); g.fill();
  if (o.beard) { g.fillStyle = 'rgba(30,20,20,.30)'; g.beginPath(); g.ellipse(hdX, hdY + 22 * s, 36 * s, 26 * s, 0, 0, Math.PI); g.fill(); }
  // волосы
  g.fillStyle = o.hair; g.beginPath();
  if (o.hairStyle === 'quiff') { g.ellipse(hdX, hdY - 16 * s, 46 * s, 36 * s, 0, Math.PI, 0); g.fill(); g.beginPath(); g.ellipse(hdX + 6 * s, hdY - 46 * s, 34 * s, 20 * s, -.2, 0, 7); }
  else g.ellipse(hdX, hdY - 14 * s, 45 * s, 38 * s, 0, Math.PI * 1.02, Math.PI * 1.98 + .05);
  g.fill();
  if (o.hairStyle !== 'quiff') { g.beginPath(); g.moveTo(hdX - 40 * s, hdY - 18 * s); g.quadraticCurveTo(hdX - 5 * s, hdY - 2 * s, hdX + 40 * s, hdY - 22 * s); g.lineTo(hdX + 42 * s, hdY - 30 * s); g.lineTo(hdX - 42 * s, hdY - 30 * s); g.fill(); }
  // лицо
  const look = (o.look || 0) * 4 * s, ex = 18 * s, ey = hdY + 2 * s, ex2 = o.expr === 'surprised' ? 1.25 : 1;
  [-1, 1].forEach(sd => {
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(hdX + sd * ex, ey, 9.5 * s, 11 * s * ex2, 0, 0, 7); g.fill();
    g.fillStyle = '#1b1210'; g.beginPath(); g.arc(hdX + sd * ex + look, ey + 1.5 * s, 5.2 * s, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(hdX + sd * ex + look + 1.6 * s, ey - 1 * s, 1.7 * s, 0, 7); g.fill();
    g.strokeStyle = o.hair; g.lineWidth = 4.5 * s; g.lineCap = 'round'; g.beginPath();
    const up = o.expr === 'surprised' ? -9 : o.expr === 'worried' ? -3 : 0, tilt = o.expr === 'worried' ? -sd * 4 : o.expr === 'stern' ? sd * 6 : 0;
    g.moveTo(hdX + sd * (ex - 11 * s), ey - 17 * s + up * s - tilt * s); g.lineTo(hdX + sd * (ex + 11 * s), ey - 17 * s + up * s + tilt * s); g.stroke();
  });
  g.strokeStyle = 'rgba(80,40,30,.45)'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(hdX, ey + 6 * s); g.lineTo(hdX - 3 * s, ey + 18 * s); g.lineTo(hdX + 4 * s, ey + 19 * s); g.stroke();
  const my = hdY + 31 * s, m = o.mouth || 0;
  g.fillStyle = '#5a1f1c'; g.strokeStyle = '#5a1f1c'; g.lineWidth = 3.5 * s;
  if (m > .05 || o.expr === 'surprised') { g.beginPath(); g.ellipse(hdX, my, 12 * s, (4 + 11 * Math.max(m, o.expr === 'surprised' ? .7 : 0)) * s, 0, 0, 7); g.fill(); }
  else if (o.expr === 'smile') { g.beginPath(); g.arc(hdX, my - 8 * s, 15 * s, .15 * Math.PI, .85 * Math.PI); g.stroke(); }
  else { g.beginPath(); g.moveTo(hdX - 9 * s, my); g.lineTo(hdX + 9 * s, my); g.stroke(); }
  g.restore();
  return { head: { x: hdX, y: hdY }, hl, hr, sh: { x: shX, y: shY } };
}

const TIM = { skin: '#f0c6a0', hair: '#4a2c1c', hairStyle: 'short', shirt: '#f2efe9', shirtLight: '#fff8ee', pants: '#c9b99a', sleeve: 'short', shoes: '#f2f2f2' };
const DAD = { skin: '#dfae88', hair: '#8c8c90', hairStyle: 'short', shirt: '#7a2f2a', shirtLight: '#a14a40', pants: '#2d3a52', sleeve: 'long', beard: true, shoes: '#3a3028' };

// ---------- предметы ----------
function flame(x, y, s, t, i = 0) {
  const g = ctx, fl = 1 + .1 * Math.sin(t * 13 + i * 2) + .06 * Math.sin(t * 29 + i);
  const gr = g.createRadialGradient(x, y - 14 * s, 0, x, y - 14 * s, 90 * s); gr.addColorStop(0, 'rgba(255,190,90,.55)'); gr.addColorStop(1, 'rgba(255,190,90,0)');
  g.fillStyle = gr; g.fillRect(x - 100 * s, y - 110 * s, 200 * s, 200 * s);
  g.fillStyle = '#ffb43a'; g.beginPath(); g.moveTo(x, y - 40 * s * fl); g.quadraticCurveTo(x + 13 * s, y - 14 * s, x, y); g.quadraticCurveTo(x - 13 * s, y - 14 * s, x, y - 40 * s * fl); g.fill();
  g.fillStyle = '#fff3c4'; g.beginPath(); g.ellipse(x, y - 11 * s, 4.5 * s, 10 * s, 0, 0, 7); g.fill();
}
function candle(x, y, s, t, o = {}) { // (x,y) — центр основания
  const g = ctx; g.save();
  g.fillStyle = 'rgba(255,255,255,.14)'; g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3 * s;
  g.beginPath(); g.roundRect(x - 36 * s, y - 84 * s, 72 * s, 84 * s, 9 * s); g.fill(); g.stroke();
  const wg = g.createLinearGradient(0, y - 70 * s, 0, y); wg.addColorStop(0, o.wax || '#f2d9a6'); wg.addColorStop(1, o.wax2 || '#d9b06a');
  g.fillStyle = wg; g.beginPath(); g.roundRect(x - 31 * s, y - 70 * s, 62 * s, 66 * s, 6 * s); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(x - 22 * s, y - 52 * s, 44 * s, 34 * s, 4 * s); g.fill();
  g.fillStyle = '#6b4a2a'; g.font = `800 ${11 * s}px ${FONT}`; g.textAlign = 'center'; g.fillText(o.label || 'СВЕЧА', x, y - 31 * s);
  g.strokeStyle = '#2a1d14'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(x, y - 70 * s); g.lineTo(x, y - 82 * s); g.stroke();
  if (o.lit !== false) flame(x, y - 82 * s, s, t, o.i || 0);
  g.restore();
}
function hoodie(x, y, s, t, o = {}) { // (x,y) — низ худи по центру
  const g = ctx, col = o.color || '#6d7f9a'; g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round';
  g.strokeStyle = col; g.lineWidth = 30; g.beginPath(); g.moveTo(-54, -100); g.lineTo(-82, -34); g.moveTo(54, -100); g.lineTo(82, -34); g.stroke();
  g.fillStyle = col; g.beginPath(); g.roundRect(-56, -112, 112, 112, 14); g.fill();
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.roundRect(-56, -22, 112, 22, [0, 0, 14, 14]); g.fill();
  g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(0, -112, 38, 20, 0, 0, 7); g.fill(); g.fillStyle = col; g.beginPath(); g.ellipse(0, -106, 28, 12, 0, 0, 7); g.fill();
  g.strokeStyle = '#f2efe9'; g.lineWidth = 3; g.beginPath(); g.moveTo(-10, -100); g.lineTo(-12, -66); g.moveTo(10, -100); g.lineTo(12, -66); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 3; g.beginPath(); g.roundRect(-34, -58, 68, 32, 8); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.setLineDash([6, 5]); g.beginPath(); g.moveTo(-56, -112); g.lineTo(-56, -22); g.moveTo(56, -112); g.lineTo(56, -22); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(26, -18, 28, 16, 3); g.fill(); g.fillStyle = '#333'; g.font = `800 11px ${FONT}`; g.textAlign = 'center'; g.fillText(o.label || '', 40, -6);
  g.restore();
}
function box(x, y, w, h, c = '#b98a55') {
  const g = ctx; g.fillStyle = c; g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x, y + h * .5, w, h * .5);
  g.fillStyle = 'rgba(255,240,200,.55)'; g.fillRect(x + w * .44, y, w * .12, h);
  g.fillStyle = '#fff'; g.fillRect(x + w * .1, y + h * .18, w * .26, h * .22);
}

// ---------- сцены ----------
function room(t) {
  const g = ctx;
  const gl = Math.min(1, .6 + t * .02);
  const wall = g.createLinearGradient(0, 0, 0, 1500); wall.addColorStop(0, '#2b1c25'); wall.addColorStop(.6, '#6a4330'); wall.addColorStop(1, '#8a5a3a');
  g.fillStyle = wall; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(0,0,0,.10)'; g.lineWidth = 6; for (let x = 60; x < W; x += 120) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1500); g.stroke(); }
  // окно
  const wx = 70, wy = 330, ww = 330, wh = 470;
  const sky = g.createLinearGradient(0, wy, 0, wy + wh); sky.addColorStop(0, '#6b3c7a'); sky.addColorStop(.5, '#ff8a4a'); sky.addColorStop(1, '#ffd08a');
  g.fillStyle = sky; g.fillRect(wx, wy, ww, wh);
  g.fillStyle = '#3a2433'; g.beginPath(); g.moveTo(wx, wy + wh); for (let i = 0; i <= 8; i++) g.lineTo(wx + i * ww / 8, wy + wh - 70 - rnd(i + 3) * 80); g.lineTo(wx + ww, wy + wh); g.fill();
  if (t > 6.6 && t < 8.2) { g.fillStyle = `rgba(255,240,200,${.6 * Math.sin((t - 6.6) / 1.6 * Math.PI)})`; g.beginPath(); g.ellipse(wx + 60 + (t - 6.6) * 160, wy + wh - 40, 60, 16, 0, 0, 7); g.fill(); }
  g.strokeStyle = '#2a1a1c'; g.lineWidth = 16; g.strokeRect(wx, wy, ww, wh); g.beginPath(); g.moveTo(wx + ww / 2, wy); g.lineTo(wx + ww / 2, wy + wh); g.moveTo(wx, wy + wh / 2); g.lineTo(wx + ww, wy + wh / 2); g.stroke();
  g.fillStyle = 'rgba(120,40,40,.8)'; g.fillRect(wx - 40, wy - 30, 56, wh + 70); g.fillRect(wx + ww - 16, wy - 30, 56, wh + 70);
  // световой луч окна
  g.save(); g.globalCompositeOperation = 'lighter'; const lb = g.createLinearGradient(wx, wy, wx + 700, wy + 900); lb.addColorStop(0, 'rgba(255,170,80,.22)'); lb.addColorStop(1, 'rgba(255,170,80,0)');
  g.fillStyle = lb; g.beginPath(); g.moveTo(wx, wy); g.lineTo(wx + ww, wy); g.lineTo(W + 100, 1500); g.lineTo(wx + 200, 1500); g.fill(); g.restore();
  // полка + записка
  g.fillStyle = '#4a2f22'; g.fillRect(600, 520, 420, 22); g.fillStyle = '#2f1d15'; g.fillRect(600, 542, 420, 8);
  [0, 1, 2, 3].forEach(i => hoodie(650 + i * 100, 520, .66, t, { label: ['S', 'M', 'L', 'XL'][i], color: ['#6d7f9a', '#a05a4a', '#4f7a62', '#c8a24a'][i] }));
  g.save(); g.translate(790, 330); g.rotate(-.05); g.fillStyle = '#fff6dc'; g.fillRect(-170, -60, 340, 120); g.fillStyle = '#d33'; g.beginPath(); g.arc(0, -64, 9, 0, 7); g.fill();
  g.fillStyle = '#3a2a1a'; g.font = `800 32px ${FONT}`; g.textAlign = 'center'; g.fillText('КУПИТЬ ДЁШЕВО', 0, -8); g.fillText('ПРОДАТЬ ЧЕСТНО', 0, 34); g.restore();
  // пол
  const fl = g.createLinearGradient(0, 1500, 0, H); fl.addColorStop(0, '#3a2a22'); fl.addColorStop(1, '#1a110d'); g.fillStyle = fl; g.fillRect(0, 1500, W, H - 1500);

  // персонажи
  const bob = Math.sin(t * 2.2) * 3;
  let tim = { ...TIM, x: 700, floor: 1500, t, bob, expr: 'neutral', look: -.2 };
  const work = { armL: [.55 + Math.sin(t * 5) * .18, .35], armR: [-.55 - Math.sin(t * 5 + 1) * .18, -.35] };
  if (t < 3.2) { tim.armL = [-.15, -.05]; tim.armR = [.15, .05]; tim.lean = .14; tim.expr = 'worried'; tim.look = .3; }
  else if (t < 7.4) { Object.assign(tim, work); tim.look = 0; tim.lean = .05; }
  else if (t < 14) { tim.look = -.8; tim.expr = t < 8.8 ? 'surprised' : 'worried'; tim.armL = [-.1, -.1]; tim.armR = [.1, .1]; }
  else { Object.assign(tim, work); tim.look = -.2; tim.lean = .05; tim.expr = t > 19.4 ? 'neutral' : 'neutral'; }
  tim.mouth = speaking('timur', t);
  const tp = person(tim);
  const ax = t < 7.4 ? -300 : lerp(-300, 330, eo(seg(t, 7.4, 8.8)));
  if (t >= 7.4 && t < 22.2) {
    const a = { ...DAD, x: ax, floor: 1500, t, bob: Math.sin(t * 2.6) * 3, look: .7, expr: 'stern', walk: t < 8.8, mouth: speaking('father', t) };
    if (t < 8.8) { a.armL = [-.25, -.1]; a.armR = [.2, .1]; } else { a.armL = [.3, 1.5]; a.armR = [-.3, -1.5]; a.lean = -.03; }
    person(a);
  }
  // стол (передний план)
  g.fillStyle = '#6f4a30'; g.fillRect(150, 1250, 880, 36); g.fillStyle = '#4e3322'; g.fillRect(150, 1286, 880, 14);
  g.fillStyle = '#3e281b'; g.fillRect(190, 1300, 40, 420); g.fillRect(950, 1300, 40, 420);
  g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(150, 1300, 880, 40);
  // на столе
  const n = Math.min(10, Math.floor(t * 1.3));
  for (let i = 0; i < 5; i++) hoodie(250 + i * 80, 1250, .55, t, { label: '№214', color: ['#6d7f9a', '#a05a4a', '#4f7a62', '#c8a24a', '#6d7f9a'][i] });
  box(660, 1170, 200, 80, '#b98a55'); for (let i = 0; i < Math.min(n, 4); i++) { g.fillStyle = 'rgba(214,232,248,.9)'; g.beginPath(); g.roundRect(675 + i * 42, 1152, 36, 40, 8); g.fill(); }
  g.fillStyle = '#d9c9a3'; g.beginPath(); g.ellipse(930, 1236, 46, 18, 0, 0, 7); g.fill(); // скотч
  g.fillStyle = '#ffcf5a'; g.fillRect(900, 1200, 10, 40);
  // тёплая лампа
  const lamp = g.createRadialGradient(540, 1180, 0, 540, 1180, 700); lamp.addColorStop(0, 'rgba(255,170,80,.20)'); lamp.addColorStop(1, 'rgba(255,170,80,0)');
  g.fillStyle = lamp; g.fillRect(0, 500, W, 1400);
  // чип: баланс → прогресс проверки
  if (t < 22) {
    const a = eo(seg(t, .3, .9)); g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(10,8,12,.72)'; g.beginPath(); g.roundRect(40, 70, 500, 126, 28); g.fill(); g.textAlign = 'left';
    if (t < 5.8) { g.font = `800 24px ${FONT}`; g.fillStyle = '#ff6a5e'; g.fillText('БАЛАНС', 70, 114); g.font = `900 52px ${FONT}`; g.fillStyle = '#ff4d4d'; g.fillText('−40 000 ₽', 70, 172); }
    else { const n = Math.min(100, Math.floor(6 + (t - 5.8) * 5.8)); g.font = `800 24px ${FONT}`; g.fillStyle = '#ffb44a'; g.fillText('ПРОВЕРЕНО ВЕЩЕЙ', 70, 114);
      g.font = `900 52px ${FONT}`; g.fillStyle = '#fff'; g.fillText(`${n} / 100`, 70, 172); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(300, 150, 210, 10); g.fillStyle = '#5ee08a'; g.fillRect(300, 150, 210 * n / 100, 10); }
    g.restore();
  }
}

function macro(t, kind) {
  const g = ctx, a = kind === 1 ? 3.2 : 13.9, k = t - a;
  const bg = g.createRadialGradient(540, 900, 100, 540, 900, 1200); bg.addColorStop(0, '#6a3f26'); bg.addColorStop(1, '#120a08'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) { g.fillStyle = `rgba(255,${160 + rnd(i) * 60 | 0},80,${.08 + rnd(i + 9) * .1})`; g.beginPath(); g.arc(rnd(i * 3) * W, 200 + rnd(i * 5) * 900, 40 + rnd(i * 7) * 90, 0, 7); g.fill(); }
  const z = 1 + k * .035;
  g.save(); g.translate(540, 1060); g.scale(z * 3.6, z * 3.6); hoodie(0, 70, 1.15, t, { label: '№ 214' }); g.restore();
  g.save(); g.translate(540, 1060);
  if (kind === 1) { // штамп ✓ OK
    const p = eo(seg(t, 4.1, 4.5)); g.globalAlpha = p; g.rotate(-.18); const sc = lerp(2, 1, p); g.scale(sc, sc);
    g.strokeStyle = '#4de08a'; g.lineWidth = 16; g.beginPath(); g.roundRect(-270, 250, 540, 150, 24); g.stroke();
    g.fillStyle = '#4de08a'; g.font = `900 72px ${FONT}`; g.textAlign = 'center'; g.fillText('✓ ОРИГИНАЛ', 0, 352);
  } else { // замеры
    g.strokeStyle = 'rgba(94,224,138,.9)'; g.lineWidth = 5; g.setLineDash([16, 12]);
    const p = eo(seg(t, 14.2, 15)); g.beginPath(); g.moveTo(-260, -250); g.lineTo(-260 + 520 * p, -250); g.stroke(); g.setLineDash([]);
    g.font = `800 34px ${FONT}`; g.fillStyle = '#5ee08a'; g.textAlign = 'center';
    [['БИРКА  ✓', 14.4, -330], ['ПОДЛИННОСТЬ  ✓', 15.2, -280], ['СОСТОЯНИЕ  ✓', 16.4, -230]].forEach(([s, t0, y], i) => {
      const q = eo(seg(t, t0, t0 + .3)); g.globalAlpha = q; g.fillStyle = 'rgba(8,16,10,.8)'; g.beginPath(); g.roundRect(-250, 330 + i * 78, 500, 62, 16); g.fill();
      g.fillStyle = '#5ee08a'; g.fillText(s, 0, 372 + i * 78);
    });
  }
  g.restore();
  if (kind === 1) { const q = eo(seg(t, 3.3, 3.8)); g.save(); g.globalAlpha = q; g.translate(540 + 300, 980); g.rotate(.22); g.fillStyle = '#f6edd2'; g.beginPath(); g.roundRect(-150, -60, 300, 120, 12); g.fill(); g.fillStyle = '#6b5a3a'; g.font = `900 40px ${FONT}`; g.textAlign = 'center'; g.fillText('куплено 300 ₽', 0, -12); g.fillStyle = '#2a8a4a'; g.fillText('продам 3 500 ₽', 0, 38); g.restore(); }
  if (kind === 1) { // руки сверху
    g.fillStyle = TIM.skin; const hy = 560 + Math.sin(t * 5) * 14; [[-1], [1]].forEach(([sd]) => { g.beginPath(); g.ellipse(540 + sd * 260, hy, 70, 110, sd * .5, 0, 7); g.fill(); });
  }
}

function truck(t) {
  const g = ctx, k = t - 22;
  const sky = g.createLinearGradient(0, 0, 0, 1300); sky.addColorStop(0, '#2a1744'); sky.addColorStop(.4, '#b4476b'); sky.addColorStop(.8, '#ff9a4d'); sky.addColorStop(1, '#ffd98a');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const sg = g.createRadialGradient(780, 1040, 0, 780, 1040, 520); sg.addColorStop(0, 'rgba(255,240,190,.95)'); sg.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = sg; g.fillRect(0, 500, W, 900);
  const hills = (c, base, amp, sp, off) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 40; x += 40) g.lineTo(x, base - amp * Math.sin((x + k * sp) * .006 + off) - amp * .5 * Math.sin((x + k * sp) * .013 + off * 2)); g.lineTo(W, H); g.fill(); };
  hills('#7a3a55', 1180, 70, 40, 1); hills('#4a2442', 1270, 60, 90, 3); hills('#1c1020', 1380, 40, 180, 5);
  g.fillStyle = '#120a14'; g.fillRect(0, 1480, W, H - 1480); g.strokeStyle = '#ffcf6a'; g.lineWidth = 8; g.setLineDash([60, 50]); g.lineDashOffset = k * 400; g.beginPath(); g.moveTo(0, 1620); g.lineTo(W, 1620); g.stroke(); g.setLineDash([]);
  // фургон
  const x = lerp(-300, 140, eo(seg(t, 22, 23.4))), y = 1480 + Math.sin(t * 14) * 3;
  g.save(); g.translate(x, y);
  g.fillStyle = '#f4f1ea'; g.beginPath(); g.roundRect(0, -330, 560, 330, 24); g.fill(); g.fillStyle = '#dcd6c8'; g.fillRect(0, -90, 560, 90);
  g.fillStyle = '#f4f1ea'; g.beginPath(); g.roundRect(560, -240, 190, 240, [10, 60, 10, 10]); g.fill();
  g.fillStyle = '#2b3a52'; g.beginPath(); g.roundRect(590, -215, 130, 100, [8, 46, 4, 4]); g.fill();
  g.fillStyle = '#ffb44a'; g.beginPath(); g.roundRect(110, -270, 340, 120, 16); g.fill(); g.fillStyle = '#2a1608'; g.font = `900 78px ${FONT}`; g.textAlign = 'center'; g.fillText('ОДЕЖДА', 280, -190); g.font = `800 34px ${FONT}`; g.fillText('ТИМ · РЕСЕЙЛ', 280, -150);
  [100, 640].forEach(wx => { g.fillStyle = '#111'; g.beginPath(); g.arc(wx, 0, 56, 0, 7); g.fill(); g.save(); g.translate(wx, 0); g.rotate(k * 12); g.fillStyle = '#cfcfd8'; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill(); g.fillStyle = '#555'; for (let i = 0; i < 5; i++) { g.rotate(1.2566); g.fillRect(8, -4, 20, 8); } g.restore(); });
  g.fillStyle = 'rgba(255,230,150,.45)'; g.beginPath(); g.moveTo(750, -60); g.lineTo(1250, -150); g.lineTo(1250, 20); g.fill();
  g.restore();
}

function warehouse(t) {
  const g = ctx, k = t - 26.3;
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1d2733'); bg.addColorStop(.6, '#2a3647'); bg.addColorStop(1, '#10161f'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // потолочные светильники
  for (let i = 0; i < 6; i++) { const y = 120 + i * 110, w = 700 - i * 90; g.fillStyle = `rgba(230,245,255,${.9 - i * .1})`; g.fillRect(540 - w / 2, y, w, 18); const gl = g.createLinearGradient(0, y, 0, y + 220); gl.addColorStop(0, 'rgba(210,235,255,.18)'); gl.addColorStop(1, 'rgba(210,235,255,0)'); g.fillStyle = gl; g.fillRect(540 - w / 2, y, w, 220); }
  // стеллажи
  const rack = (x, y, w, h, c) => { g.fillStyle = '#2f4f8a'; g.fillRect(x, y, 10, h); g.fillRect(x + w - 10, y, 10, h); for (let r = 0; r < 4; r++) { const yy = y + 20 + r * h / 4; g.fillStyle = '#e07a2a'; g.fillRect(x, yy + h / 4 - 22, w, 12); for (let b = 0; b < 5; b++) { const bw = w / 5 - 8; g.fillStyle = ['#b98a55', '#a97a48', '#c89a62'][(b + r) % 3]; g.fillRect(x + 8 + b * (bw + 8), yy + h / 4 - 22 - bw * .6 - 4, bw, bw * .6); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x + 12 + b * (bw + 8), yy + h / 4 - 22 - bw * .6, bw * .3, 8); } } };
  rack(30, 700, 300, 520); rack(750, 700, 300, 520); rack(340, 800, 180, 330); rack(560, 800, 180, 330);
  // пол
  const fl = g.createLinearGradient(0, 1250, 0, H); fl.addColorStop(0, '#46566a'); fl.addColorStop(1, '#161d28'); g.fillStyle = fl; g.fillRect(0, 1250, W, H - 1250);
  g.strokeStyle = 'rgba(255,200,60,.55)'; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 1640); g.lineTo(W, 1640); g.stroke();
  // конвейер с посылками
  g.fillStyle = '#222b38'; g.fillRect(0, 1360, W, 70); g.fillStyle = '#394557'; g.fillRect(0, 1350, W, 14);
  for (let i = 0; i < 9; i++) { const x = ((i * 180 + k * 260) % 1620) - 270; box(x, 1270, 130, 82, i % 2 ? '#b98a55' : '#c89a62'); }
  // персонажи
  const wlk = k < 2.2, x1 = lerp(-200, 330, eo(seg(k, 0, 2.2))), x2 = lerp(1300, 760, eo(seg(k, 0, 2.2)));
  const ga = 2.2 + k * 0, gestA = t > 26.4 && t < 29.4; const dadExpr = t < 27 ? 'worried' : 'smile';
  const a = { ...DAD, s: 1.55, x: x1, floor: 1700, t, walk: wlk, look: .5, expr: dadExpr, mouth: speaking('father', t), armR: gestA ? [1.2 + Math.sin(t * 3) * .2, 1.0] : [.2, .1], armL: gestA ? [-1.2, -1.0] : [-.25, -.1] };
  const tm = { ...TIM, s: 1.55, x: x2, floor: 1700, t, walk: wlk, look: -.5, expr: 'smile', armL: [-.2, -.05], armR: [.2, .05] };
  person(a); person(tm);
  // HUD
  const ap = eo(seg(t, 29.5, 34.5)), cnt = lerp(40, 1240, ap);
  const hudA = eo(seg(t, 28.8, 29.4)); g.save(); g.globalAlpha = hudA;
  g.fillStyle = 'rgba(8,12,20,.8)'; g.beginPath(); g.roundRect(60, 80, 960, 300, 30); g.fill(); g.strokeStyle = 'rgba(94,224,138,.6)'; g.lineWidth = 3; g.stroke();
  g.textAlign = 'left'; g.font = `800 26px ${FONT}`; g.fillStyle = '#9fb0c8'; g.fillText('ЗАКАЗОВ ЗА МЕСЯЦ', 100, 130);
  g.font = `900 120px ${FONT}`; g.fillStyle = '#5ee08a'; g.fillText(fmt(cnt), 100, 250);
  g.font = `800 26px ${FONT}`; g.fillStyle = '#9fb0c8'; g.fillText('РЕЙТИНГ', 640, 130); g.fillText('ВОЗВРАТЫ', 640, 260);
  g.font = `900 64px ${FONT}`; g.fillStyle = t > 32.5 ? '#ffd24a' : 'rgba(255,255,255,.2)'; g.fillText('4.9 ★', 640, 205);
  g.fillStyle = t > 33.4 ? '#5ee08a' : 'rgba(255,255,255,.2)'; g.fillText('0.3%', 640, 330); g.restore();
}

function garage(t) {
  const g = ctx, k = t - 35;
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#05070b'); bg.addColorStop(1, '#10151d'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.save(); g.globalCompositeOperation = 'lighter'; [200, 540, 880].forEach(x => { const sp = g.createLinearGradient(x, 0, x, 1500); sp.addColorStop(0, 'rgba(210,230,255,.35)'); sp.addColorStop(1, 'rgba(210,230,255,0)'); g.fillStyle = sp; g.beginPath(); g.moveTo(x - 20, 0); g.lineTo(x + 20, 0); g.lineTo(x + 260, 1500); g.lineTo(x - 260, 1500); g.fill(); }); g.restore();
  const fl = g.createLinearGradient(0, 1380, 0, H); fl.addColorStop(0, '#1b2230'); fl.addColorStop(1, '#07090d'); g.fillStyle = fl; g.fillRect(0, 1380, W, H - 1380);
  // магазин: неоновая вывеска, стойки с худи, манекен (справа)
  const ap0 = ease(seg(k, 0, 1));
  g.save(); g.globalAlpha = ap0;
  const ng = g.createRadialGradient(760, 520, 0, 760, 520, 420); ng.addColorStop(0, 'rgba(255,170,60,.45)'); ng.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = ng; g.fillRect(300, 150, 900, 760);
  g.font = `900 190px ${FONT}`; g.textAlign = 'center'; g.shadowColor = '#ffa23a'; g.shadowBlur = 40 + 10 * Math.sin(t * 6); g.fillStyle = '#ffd9a0'; g.fillText('ТИМ', 760, 560); g.shadowBlur = 0;
  g.font = `800 36px ${FONT}`; g.fillStyle = '#ffb44a'; g.fillText('РЕСЕЙЛ ОДЕЖДЫ', 760, 620);
  g.strokeStyle = '#555c68'; g.lineWidth = 10; g.beginPath(); g.moveTo(470, 1130); g.lineTo(1040, 1130); g.moveTo(480, 1130); g.lineTo(480, 1560); g.moveTo(1030, 1130); g.lineTo(1030, 1560); g.stroke();
  for (let i = 0; i < 7; i++) { const x = 520 + i * 78; g.strokeStyle = '#9aa3b0'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, 1130); g.lineTo(x, 1148); g.stroke(); hoodie(x, 1290, .5, t, { color: ['#6d7f9a', '#a05a4a', '#4f7a62', '#c8a24a', '#7a5a9a', '#3d4a66', '#c86a4a'][i] }); }
  g.strokeStyle = '#3a414d'; g.lineWidth = 10; g.beginPath(); g.moveTo(800, 1560); g.lineTo(800, 1700); g.stroke(); g.fillStyle = '#2a303a'; g.beginPath(); g.ellipse(800, 1706, 90, 18, 0, 0, 7); g.fill();
  hoodie(800, 1650, 1.7, t, { color: '#c8a24a', label: 'TIM' });
  g.restore();
  // персонажи слева
  const hand = ease(seg(t, 36.8, 37.8));
  const a = { ...DAD, s: 1.55, x: 130, floor: 1700, t, look: .6, expr: 'smile', mouth: speaking('father', t), armR: [lerp(.2, 1.25, hand), lerp(.1, 1.1, hand)], armL: [-.25, -.1] };
  const tm = { ...TIM, s: 1.55, x: 340, floor: 1700, t, look: -.4, expr: t > 37.4 ? 'surprised' : 'smile', mouth: speaking('timur', t), armL: [-.2 + hand * -.5, -.05 + hand * -.6], armR: [.2, .05] };
  const ap = person(a); person(tm);
  if (hand > .05) { // ключи
    const kx = ap.hr.x + 30, ky = ap.hr.y + 20 + Math.sin(t * 6) * 6; g.save(); g.translate(kx, ky); g.rotate(Math.sin(t * 6) * .15);
    g.strokeStyle = '#d8d8e0'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 22, 0, 7); g.stroke(); g.fillStyle = '#e8c35a'; g.fillRect(-6, 20, 12, 70); g.fillRect(-6, 70, 26, 10); g.fillRect(-6, 54, 20, 8);
    const gl = g.createRadialGradient(0, 40, 0, 0, 40, 110); gl.addColorStop(0, 'rgba(255,220,120,.5)'); gl.addColorStop(1, 'rgba(255,220,120,0)'); g.fillStyle = gl; g.fillRect(-120, -80, 240, 260); g.restore();
  }
}

function money(t) {
  const g = ctx, k = t - 38.6;
  g.fillStyle = '#04070a'; g.fillRect(0, 0, W, H);
  const gl = g.createRadialGradient(540, 1000, 50, 540, 1000, 900); gl.addColorStop(0, 'rgba(50,160,90,.35)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
  for (let s = 0; s < 3; s++) for (let i = 0; i < 9; i++) { const x = 140 + s * 280, y = 1500 - i * 36 - Math.sin(k * 2 + s) * 6, rise = clamp(k * 3 - s * .4 - i * .1); g.globalAlpha = rise;
    g.fillStyle = i % 2 ? '#3d8d57' : '#4aa066'; g.beginPath(); g.roundRect(x, y, 260, 56, 6); g.fill(); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.strokeRect(x + 8, y + 8, 244, 40); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(x + 130, y + 28, 14, 0, 7); g.fill(); }
  g.globalAlpha = 1; const p = eo(seg(t, 38.7, 40.8)), v = lerp(0, 1280000, p);
  g.textAlign = 'center'; g.font = `800 36px ${FONT}`; g.fillStyle = '#8fb8a0'; g.fillText('ВЫРУЧКА ЗА МЕСЯЦ', 540, 640);
  g.font = `900 150px ${FONT}`; g.fillStyle = '#5ee08a'; g.shadowColor = '#2fd070'; g.shadowBlur = 40; g.fillText(fmt(v), 540, 800); g.font = `900 80px ${FONT}`; g.fillText('₽', 540, 900); g.shadowBlur = 0;
}

function endcard(t) {
  const g = ctx, k = t - 41;
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#07090f'); bg.addColorStop(1, '#161a28'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const e = i => eo(seg(t, 41.2 + i * .35, 41.8 + i * .35));
  g.textAlign = 'center';
  g.save(); g.globalAlpha = e(0); g.translate(0, (1 - e(0)) * 40); g.font = `900 130px ${FONT}`; const gr = g.createLinearGradient(100, 0, 980, 0); gr.addColorStop(0, '#ffd24a'); gr.addColorStop(1, '#ff8a3a');
  g.shadowColor = '#ff9a3a'; g.shadowBlur = 36; g.fillStyle = gr; g.fillText('ДОВЕРИЕ', 540, 520); g.restore();
  [['ПРОВЕРКА', '#ffb44a'], ['ОТЗЫВЫ', '#5ee08a'], ['МАСШТАБ', '#7aa8ff']].forEach(([s, c], i) => {
    const a = e(1 + i), x = 190 + i * 350, y = 700; g.save(); g.globalAlpha = a; g.translate(0, (1 - a) * 30);
    g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.roundRect(x - 150, y - 80, 300, 160, 30); g.fill(); g.strokeStyle = c; g.lineWidth = 4; g.stroke();
    g.font = `900 40px ${FONT}`; g.fillStyle = c; g.fillText(s, x, y + 14);
    if (i < 2) { g.fillStyle = 'rgba(255,255,255,.55)'; g.font = `900 56px ${FONT}`; g.fillText('→', x + 175, y + 18); } g.restore();
  });
  g.save(); g.globalAlpha = e(5) * (.8 + .2 * Math.sin(t * 4)); g.font = `800 40px ${FONT}`; g.fillStyle = '#e6e8f0'; if (g.letterSpacing !== undefined) g.letterSpacing = '8px'; g.fillText('ПОДПИСЫВАЙСЯ', 540, 1650); g.restore();
}

function subtitle(t) {
  const c = CHUNKS.find(c => t >= c.t && t < c.end); if (!c) return; const g = ctx;
  const k = eo((t - c.t) / .14), sc = lerp(1.2, 1, k); let fs = 104; g.font = `900 ${fs}px ${FONT}`;
  while (g.measureText(c.text).width > 940 && fs > 50) { fs -= 4; g.font = `900 ${fs}px ${FONT}`; }
  g.save(); g.translate(540, 1330); g.scale(sc, sc); g.globalAlpha = Math.min(1, k * 1.4); g.textAlign = 'center'; g.lineJoin = 'round';
  g.lineWidth = 18; g.strokeStyle = 'rgba(0,0,0,.72)'; g.strokeText(c.text, 0, 0);
  g.shadowColor = c.accent || 'transparent'; g.shadowBlur = c.accent ? 28 : 0; g.fillStyle = c.accent || '#fff'; g.fillText(c.text, 0, 0); g.restore();
}

// ---------- кадр ----------
const SCENES = [
  [0, 3.2, t => room(t)], [3.2, 5.8, t => macro(t, 1)], [5.8, 13.9, t => room(t)], [13.9, 17.6, t => macro(t, 2)],
  [17.6, 22, t => room(t)], [22, 26.3, truck], [26.3, 35, warehouse], [35, 38.6, garage], [38.6, 41, money], [41, 45, endcard],
];
window.renderFrame = function (t) {
  t = clamp(t, 0, DURATION - 1e-3); const g = ctx;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H);
  const i = SCENES.findIndex(s => t >= s[0] && t < s[1]), [a, , fn] = SCENES[i];
  if (i > 0 && t < a + .18) { SCENES[i - 1][2](Math.min(t, SCENES[i - 1][1] - .001)); g.globalAlpha = seg(t, a, a + .18); }
  // лёгкий наезд камеры на статичных сценах
  g.save(); const z = 1 + (t - a) * (i === 0 || i === 2 || i === 4 ? .006 : .002); g.translate(540, 960); g.scale(z, z); g.translate(-540, -960);
  fn(t); g.restore(); g.globalAlpha = 1;
  // кинематографичная виньетка + зерно-градиент
  const v = g.createRadialGradient(540, 960, 520, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  if (t < 41) subtitle(t); else if (t < 44.6) subtitle(t);
  if (t < .4) { g.fillStyle = `rgba(0,0,0,${1 - t / .4})`; g.fillRect(0, 0, W, H); }
  if (t > 44.3) { g.fillStyle = `rgba(0,0,0,${(t - 44.3) / .7})`; g.fillRect(0, 0, W, H); }
};

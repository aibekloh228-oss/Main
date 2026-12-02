// 01_hour1.js — s01–s09: «Полдень», 8 млрд, ЧАС 1 (фото разлетается, репосты, глаза, красное худи).
import { E, V, registerShot, mood, S, FONTS, layer, blurLayer, veil, ease, prog, clamp, lerp, seg, circle, ring, rr, glow, alpha, shade, mix, text, backdrop, linGrad, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { camPath, camAdd, drift, travel, spring, impact, kText } from '/engine/motion.js';
import { street } from '../sets/city.js';
import { cardBG, pillTag, glossBar, phoneBig, globe } from '../sets/props2.js';
import { hourTag, hourHeader, eyePair } from '../sets/props3.js';
import { MAX, FAN } from '../cast.js';

const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const arrow = (g, x, y, s, a, col = '#7fe0ff') => { g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= a; g.strokeStyle = col; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-26, 16); g.quadraticCurveTo(-26, -24, 18, -24); g.moveTo(2, -44); g.lineTo(26, -24); g.lineTo(2, -4); g.stroke(); g.restore(); };

// s01 — «Полдень.» 12:00 бьёт по экрану
registerShot('s01', { draw(g, t, info) {
  g.fillStyle = '#07050c'; g.fillRect(0, 0, E.W, E.H); const sh = impact(t, 0.06, { amp: 28, decay: 6 });
  g.save(); g.translate(sh.x, sh.y); g.rotate(sh.r); glow(g, E.W / 2, E.H * 0.42, 800, '#ff2a2a', 0.22);
  kText(g, t, '12:00', E.W / 2, E.H * 0.42, { start: 0.04, mode: 'slam', size: 330, color: '#ff5a4a', glow: 80, glowColor: 'rgba(255,40,40,.8)', font: FONTS.ui, weight: 900 }); g.restore();
  FX.rings(g, E.W / 2, E.H * 0.42, t, { count: 4, r0: 180, r1: 1000, speed: 1.6, color: '#ff6f61', a: 0.5 * (1 - prog(t, 0, 0.9)) });
  const fl = clamp(1 - (t - 0.06) / 0.18) * (t > 0.06 ? 1 : 0); if (fl > 0) { g.fillStyle = `rgba(255,255,255,${fl * 0.55})`; g.fillRect(0, 0, E.W, E.H); }
} });

// s02 — «Охота началась.» толпа достаёт телефоны
registerShot('s02', { draw(g, t, info) {
  const cam = camAdd({ z: lerp(1.0, 1.1, t / info.dur), x: 0, y: 20 }, drift(t, 3, 3)), { GY, CX, M } = street(g, t, cam, { mood: 'dusk' }), rim = { color: M.rim, dir: [0, -1], w: 5 };
  layer(g, cam, 1, (g) => { for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = CX - 400 + i * 160 + r * 70, y = GY + 20 + r * 50; const up = clamp((t - 0.1 - i * 0.07 - r * 0.05) / 0.25);
    drawFigure(g, { x, y, s: 1.5 - r * 0.15, facing: 1, outfit: FAN, pose: up > 0.5 ? POSES.phone : POSES.stand, prop: up > 0.5 ? 'phone' : undefined, expr: 'smirk', rim }); if (up > 0.5) glow(g, x + 30, y - 190, 90, '#9fd8ff', 0.4 * up); } });
  FX.dust(g, t, { count: 24, color: '#ffe2bd', a: 0.3 });
} });

// s03 — «Восемь миллиардов человек уже ищут тебя.»
registerShot('s03', { draw(g, t, info) {
  cardBG(g, t, 355); const ui = S().ui, k = spring(t, 0.05, { freq: 2, damp: 0.55 });
  g.save(); g.translate(E.W / 2, E.H * 0.3); g.scale(k, k); globe(g, 0, 0, 320, t); g.restore();
  text(g, fmt(8e9 * ease.out(prog(t, 0.15, 1.5))), E.W / 2, E.H * 0.56, { size: 104, color: ui.gold, glow: 36, font: FONTS.ui, weight: 900 });
  kText(g, t, 'ИЩУТ ТЕБЯ', E.W / 2, E.H * 0.56 + 110, { start: 1.2, mode: 'slam', size: 90, color: '#ff6f61', glow: 34 });
} });
registerShot('s04', hourHeader('ЧАС 1', 'ФОТО', 190));

// s05 — «Твоё фото разлетается по сети…» лента с фото Макса множится
registerShot('s05', { draw(g, t, info) {
  cardBG(g, t, 190); hourTag(g, t, 'ЧАС 1', 'ФОТО', 190, 1); const cx = E.W / 2, cy = E.H * 0.47, k = spring(t, 0.05, { freq: 2, damp: 0.55 });
  g.save(); g.translate(cx, cy); g.scale(k, k); g.translate(-cx, -cy);
  phoneBig(g, cx, cy, 600, 1020, { screen: (g, x, y, w, h) => { g.fillStyle = '#0f1626'; g.fillRect(x, y, w, h);
    for (let i = 0; i < 6; i++) { const col = i % 2, row = Math.floor(i / 2), kk = spring(t, 0.3 + i * 0.16, { freq: 2.6, damp: 0.5 }); if (kk <= 0) continue; const px = x + w * (0.27 + col * 0.46), py = y + h * (0.2 + row * 0.27);
      g.save(); g.translate(px, py); g.scale(kk, kk); rr(g, -w * 0.21, -h * 0.11, w * 0.42, h * 0.22, 14); g.fillStyle = '#c9bd9a'; g.fill(); g.save(); rr(g, -w * 0.21, -h * 0.11, w * 0.42, h * 0.22, 14); g.clip(); bigFace(g, 0, h * 0.04, 54, { outfit: MAX, expr: 'neutral', rimColor: '#7a6a42', rimSide: -1 }); g.restore(); g.restore(); } } });
  g.restore();
  for (let i = 0; i < 8; i++) { const tt = t - 0.6 - i * 0.12; if (tt > 0) arrow(g, cx + (i % 2 ? 330 : -330) + Math.sin(tt * 5) * 20, cy + 300 - tt * 420, 1.0, clamp(1 - tt / 1.1)); }
} });

// s06 — «…быстрее, чем ты успеваешь выйти из дома.» гонка шкал
registerShot('s06', { draw(g, t, info) {
  cardBG(g, t, 190); hourTag(g, t, 'ЧАС 1', 'ФОТО', 190, 1); const ui = S().ui;
  const reposts = 12480000 * ease.out(prog(t, 0.1, 1.2)); text(g, fmt(reposts), E.W / 2, E.H * 0.3, { size: 120, color: ui.gold, glow: 30, font: FONTS.ui, weight: 900 }); kText(g, t, 'РЕПОСТОВ', E.W / 2, E.H * 0.3 + 100, { start: 0.3, mode: 'rise', size: 60, color: ui.cream, glow: 16 });
  glossBar(g, 80, E.H * 0.5, E.W - 160, 58, 1.0, '#7fe0ff', 'ТВОЁ ФОТО', 'весь мир', t, 0.2); glossBar(g, 80, E.H * 0.62, E.W - 160, 58, 0.14, '#ff6f61', 'ТЫ', 'у двери', t, 0.7);
  pillTag(g, 'ФОТО ПОБЕЖДАЕТ', E.W / 2, E.H * 0.72, ui.gold, t, 1.5, 36);
} });

// s07 — «Миллионы репостов.» стрелки репоста летят вверх
registerShot('s07', { draw(g, t, info) {
  cardBG(g, t, 190); const ui = S().ui, sh = impact(t, 0.05, { amp: 14, decay: 7 });
  const q = rng(4); for (let i = 0; i < 22; i++) { const tt = (t * 0.9 + q() * 2) % 1.6, x = E.W * (0.08 + q() * 0.84); arrow(g, x, E.H * 0.8 - tt * 1100, 0.9 + q() * 0.8, clamp(1.2 - tt)); }
  g.save(); g.translate(sh.x, sh.y); kText(g, t, 'МИЛЛИОНЫ', E.W / 2, E.H * 0.36, { start: 0.0, mode: 'slam', size: 150, color: ui.gold, glow: 50 }); kText(g, t, 'РЕПОСТОВ', E.W / 2, E.H * 0.36 + 150, { start: 0.3, mode: 'drop', size: 120, color: '#fff', glow: 28 }); g.restore();
} });

// s08 — «Миллионы глаз.» сетка глаз
registerShot('s08', { draw(g, t, info) {
  g.fillStyle = '#06060c'; g.fillRect(0, 0, E.W, E.H); const q = rng(6), cols = 7, rows = 10;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const k = spring(t, 0.05 + (r * cols + c) * 0.008, { freq: 2.6, damp: 0.6 }); if (k <= 0) continue; const x = E.W * (c + 0.5) / cols + (r % 2) * 20, y = E.H * (0.14 + r * 0.08), look = clamp((E.W / 2 - x) / 300, -1, 1), blink = (t * 1.3 + q()) % 2.2 > 2.1 ? 0.9 : 0;
    g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y); eyePair(g, x, y, 0.82, look, blink); g.restore(); }
  kText(g, t, 'МИЛЛИОНЫ ГЛАЗ', E.W / 2, E.H * 0.5, { start: 0.2, mode: 'slam', size: 110, color: S().ui.gold, glow: 50 });
} });

// s09 — «И каждый ищет одну деталь — красное худи.» прицел захватывает худи
registerShot('s09', { draw(g, t, info) {
  const cam = camAdd({ z: lerp(1.0, 1.18, travel(t, 0, info.dur)), x: 0, y: -40 }, drift(t, 3, 2)), { GY, CX, M } = street(g, t, cam, { mood: 'dusk' });
  layer(g, cam, 1, (g) => drawFigure(g, { x: CX, y: GY + 60, s: 2.0, facing: 1, outfit: MAX, pose: breathe(POSES.stand, t, 1), expr: 'nervous', rim: { color: M.rim, dir: [0, -1], w: 6 } }));
  const hx = E.W / 2, hy = E.H * V(0.5, 0.52), k = ease.out(prog(t, 1.7, 2.3)), r = lerp(420, 120, k);
  if (t > 0.9) { g.save(); g.strokeStyle = '#ff3b30'; g.lineWidth = 8; g.beginPath(); g.arc(hx, hy, r, 0, 7); g.stroke(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.beginPath(); g.moveTo(hx + dx * r * 0.7, hy + dy * r * 0.7); g.lineTo(hx + dx * (r + 60), hy + dy * (r + 60)); g.stroke(); } g.restore(); }
  kText(g, t, 'КРАСНОЕ ХУДИ', E.W / 2, E.H * 0.2, { start: 1.8, mode: 'slam', size: 110, color: '#ff5a4a', glow: 50 });
  FX.dust(g, t, { count: 22, color: '#ffe2bd', a: 0.3 });
} });

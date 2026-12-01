// 03_days23.js — s13–s18: «ДЕНЬ 2 · ДЕНЬГИ» и «ДЕНЬ 3 · КАМЕРЫ».
import { E, V, registerShot, mood, S, FONTS, layer, blurLayer, veil, ease, prog, clamp, lerp, seg, circle, ring, rr, glow, alpha, shade, mix, text, backdrop, linGrad, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { camPath, camAdd, drift, travel, spring, impact, kText } from '/engine/motion.js';
import { street } from '../sets/city.js';
import { cardBG, dayTag, pillTag, glossBar, bankCard, bills, cctv, at } from '../sets/props2.js';
import { headerShot } from './02_day1.js';
import { MAX } from '../cast.js';

const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
registerShot('s13', headerShot(2, 'ДЕНЬГИ', 135));

// s14 — «Каждая покупка по карте оставляет след,» карта идёт по карте, точки-покупки
registerShot('s14', { draw(g, t, info) {
  cardBG(g, t, 135); dayTag(g, t, 2, 'ДЕНЬГИ', 135); const ui = S().ui;
  const x0 = E.W * 0.12, x1 = E.W * 0.88, pts = [[0, 0.66], [0.2, 0.46], [0.42, 0.62], [0.62, 0.4], [0.82, 0.58], [1, 0.44]].map(([u, v]) => [lerp(x0, x1, u), E.H * v + 20]);
  g.save(); g.strokeStyle = 'rgba(160,230,190,.14)'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(0, E.H * (0.2 + i * 0.07)); g.lineTo(E.W, E.H * (0.2 + i * 0.07)); g.stroke(); } for (let i = 0; i < 22; i++) { g.beginPath(); g.moveTo(E.W * i / 22, E.H * 0.2); g.lineTo(E.W * i / 22, E.H * 0.9); g.stroke(); } g.restore();
  const p = ease.inOut(prog(t, 0.2, 2.3)), seglen = pts.length - 1, f = p * seglen, i = Math.min(seglen - 1, Math.floor(f)), u = f - i, cx = lerp(pts[i][0], pts[i + 1][0], u), cy = lerp(pts[i][1], pts[i + 1][1], u);
  g.save(); g.strokeStyle = '#5ee08a'; g.lineWidth = 7; g.setLineDash([22, 16]); g.lineCap = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let k = 1; k <= i; k++) g.lineTo(pts[k][0], pts[k][1]); g.lineTo(cx, cy); g.stroke(); g.restore();
  pts.forEach((pt, k) => { if (f >= k) { const kk = spring(t - (0.2 + (k / seglen) * 2.1) * 1, 0, { freq: 2.4, damp: 0.5 }); g.save(); g.translate(pt[0], pt[1]); g.scale(kk, kk); circle(g, 0, 0, 22, '#ff5a4a'); circle(g, 0, 0, 9, '#fff'); text(g, '$' + (5 + k * 7), 0, -52, { size: 38, color: ui.gold, font: FONTS.ui, weight: 900 }); g.restore(); } });
  bankCard(g, cx, cy - 10, 0.55, -0.12 + 0.1 * Math.sin(t * 6));
  pillTag(g, V('КАЖДАЯ ПОКУПКА — ТОЧКА НА КАРТЕ', 'ТОЧКА НА КАРТЕ'), E.W / 2, E.H * V(0.85, 0.7), ui.gold, t, 0.9, 34);
} });

// s15 — «…поэтому — только наличные.» купюры падают в рюкзак
registerShot('s15', { draw(g, t, info) {
  cardBG(g, t, 135); dayTag(g, t, 2, 'ДЕНЬГИ', 135); const ui = S().ui, cx = E.W * 0.5, by = E.H * 0.78;
  const pack = spring(t, 0.05, { freq: 2, damp: 0.55 }), sq = 0.04 * Math.sin(clamp((t - 0.7) * 6) * Math.PI);
  g.save(); g.translate(cx, by); g.scale(pack * (1 + sq), pack * (1 - sq));
  rr(g, -190, -330, 380, 380, 60); g.fillStyle = '#7a2c20'; g.fill(); rr(g, -190, -330, 380, 150, 60); g.fillStyle = MAX_C; g.fill(); rr(g, -120, -150, 240, 130, 24); g.fillStyle = '#5e2018'; g.fill(); seg(g, [[-190, -180], [-250, -40]], 22, '#3a1812'); seg(g, [[190, -180], [250, -40]], 22, '#3a1812'); g.restore();
  for (let i = 0; i < 6; i++) { const t0 = 0.4 + i * 0.22, tt = t - t0; if (tt < 0) continue; const y = lerp(-80, by - 300, ease.in(clamp(tt / 0.45))), vis = tt < 0.45; if (vis) { g.save(); g.translate(cx + (i % 2 ? 40 : -40), y); g.rotate(0.3 * (i % 2 ? 1 : -1) * (1 - tt / 0.45)); rr(g, -90, -44, 180, 88, 8); g.fillStyle = '#58bf6b'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#1f5a2c'; g.stroke(); text(g, '$', 0, 3, { size: 44, color: '#d9ffdf', font: FONTS.ui, weight: 900 }); g.restore(); } }
  pillTag(g, 'НАЛИЧНЫЕ', E.W * V(0.78, 0.66), E.H * V(0.38, 0.28), ui.gold, t, 0.5, V(64, 56)); pillTag(g, 'БЕЗ КАРТ', E.W * V(0.22, 0.34), E.H * V(0.4, 0.4), '#5ee08a', t, 0.9, 52);
} });
const MAX_C = '#d64a33';

registerShot('s16', headerShot(3, 'КАМЕРЫ', 22));

// s17 — «По миру их около миллиарда» счётчик + сетка камер, пометка «оценка»
registerShot('s17', { draw(g, t, info) {
  cardBG(g, t, 22); dayTag(g, t, 3, 'КАМЕРЫ', 22); const ui = S().ui;
  for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) { const k = spring(t, 0.1 + (r * 9 + c) * 0.025, { freq: 2.4, damp: 0.55 }); if (k <= 0) continue; const x = E.W * (V(0.12, 0.1) + c * V(0.095, 0.1)), y = E.H * (V(0.66, 0.52) + r * V(0.11, 0.07)); g.save(); g.globalAlpha = 0.9; g.translate(x, y); g.scale(k * 0.42, k * 0.42); g.translate(-x, -y); cctv(g, x, y, 1, 0.3 * Math.sin(t * 2 + c), t, (c + r) % 2 ? '#ff3b30' : '#ffb13a'); g.restore(); }
  const v = 1e9 * ease.out(prog(t, 0.15, 1.5));
  text(g, fmt(v), E.W / 2, E.H * 0.36, { size: V(160, 110), color: ui.gold, glow: 36, font: FONTS.ui, weight: 900 });
  kText(g, t, 'КАМЕР В МИРЕ', E.W / 2, E.H * 0.36 + V(130, 100), { start: 0.6, mode: 'rise', size: V(64, 52), color: ui.cream, glow: 18 });
  pillTag(g, 'оценка', E.W * 0.86, E.H * 0.2, '#ffb13a', t, 1.3, 30);
} });

// s18 — «…и все смотрят на тебя.» камеры поворачиваются к Максу
registerShot('s18', { draw(g, t, info) {
  const cam = camAdd({ z: 1.0 + 0.05 * t / info.dur, x: 0, y: 10 }, drift(t, 3, 5));
  const { GY, CX, M } = street(g, t, cam, { mood: 'night' }), rim = { color: M.rim, dir: [0, -1], w: 5 }, mx = CX - V(300, 260) + t * 120, my = GY + 40;
  const cams = V(1, 0) ? [[CX - 780, GY - 360], [CX - 20, GY - 400], [CX + 760, GY - 340]] : [[CX - 400, GY - 360], [CX, GY - 400], [CX + 400, GY - 340]];
  layer(g, cam, 1, (g) => {
    cams.forEach(([x, y], i) => { const target = Math.atan2(my - 150 - y, mx - x), wander = 0.6 * Math.sin(t * 2.2 + i) * (1 - clamp((t - 0.35 - i * 0.2) / 0.5)), a = target + wander;
      const k = clamp((t - 0.35 - i * 0.2) / 0.5); if (k > 0) { g.save(); g.fillStyle = `rgba(255,59,48,${0.13 * k})`; g.beginPath(); g.moveTo(x + 84 * Math.cos(a), y + 84 * Math.sin(a)); g.lineTo(mx - 80, my - 330); g.lineTo(mx + 80, my + 6); g.closePath(); g.fill(); g.restore(); }
      seg(g, [[x, y - 40], [x, GY]], 12, '#14111c'); cctv(g, x, y, 0.8, a, t); });
    drawFigure(g, { x: mx, y: my, s: V(1.4, 1.6), facing: 1, outfit: MAX, pose: walkPose(t * 5), expr: 'nervous', rim });
  });
  FX.dust(g, t, { count: 24, color: '#bcd0ff', a: 0.25 });
} });

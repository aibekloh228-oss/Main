// 01_roof.js — s01–s04: крыша на закате. Установка места, закат, ветер, вид вниз.
import { E, V, registerShot, mood, S, layer, blurLayer, veil, ease, prog, clamp, lerp, seg, circle, glow, alpha, shade, mix } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { camPath, camAdd, drift, travel, fg } from '/engine/motion.js';
import { roof } from '../sets/roof.js';
import { MAX } from '../cast.js';

const SC = () => V(1.5, 1.9);
const heroX = (ledgeX) => ledgeX - 170;

// s01 — «Он стоял на краю крыши.» широкий план, камера ползёт вверх
registerShot('s01', { draw(g, t, info) {
  const cam = camAdd(camPath(t, [[0, { z: 1.0, x: -80, y: 170 }], [info.dur, { z: 1.14, x: 30, y: 20 }]]), drift(t, 6, 1));
  const { GY, M, ledgeX } = roof(g, t, cam);
  layer(g, cam, 1, (g) => drawFigure(g, { x: heroX(ledgeX), y: GY, s: SC(), facing: 1, outfit: MAX, pose: breathe(POSES.stand, t, 1.5), rot: Math.sin(t * 2.1) * 0.012, expr: t > 1.0 ? 'nervous' : 'neutral', rim: { color: M.rim, dir: [-0.2, -1], w: 5 } }));
  fg(g, cam, (g) => { seg(g, [[300, GY + 300], [300, GY - 700]], 26, shade(M.dark, -0.3)); seg(g, [[160, GY - 360], [520, GY - 360]], 14, shade(M.dark, -0.3)); }, { depth: 1.8, blur: 14 });
  FX.dust(g, t, { count: 34, color: '#ffe2bd', a: 0.3 });
  FX.lensStreak(g, E.W / 2, E.H * 0.34, E.W * 1.1, '#ffe0b0', 0.16);
} });

// s02 — «Закат.» контровое солнце за героем
registerShot('s02', { draw(g, t, info) {
  const k = travel(t, 0, info.dur), cam = camAdd({ z: lerp(1.3, 1.5, k), x: 120, y: lerp(-10, -40, k) }, drift(t, 4, 2));
  const { GY, M, ledgeX } = roof(g, t, cam);
  layer(g, cam, 1, (g) => drawFigure(g, { x: heroX(ledgeX), y: GY, s: SC() * 0.9, facing: 1, outfit: MAX, pose: breathe(POSES.stand, t, 1.5, 3), expr: 'neutral', rim: { color: M.rim, dir: [-0.3, -1], w: 6 } }));
  const sx = E.W / 2 - 20, sy = GY - V(380, 520);
  glow(g, sx, sy, 520, M.key, 0.28); FX.lensStreak(g, sx, sy, E.W * 1.5, '#fff0d6', 0.35, 3); FX.sparkle(g, sx, sy, 90 + 10 * Math.sin(t * 6), '#fff6e4', 0.6);
  FX.dust(g, t, { count: 40, color: '#ffe2bd', a: 0.4 });
} });

// s03 — «Ветер.» флажок на антенне, пыль несёт вбок
registerShot('s03', { draw(g, t, info) {
  const M = mood('dusk'), c0 = { z: 1.3, x: 200, y: -80 };
  blurLayer(g, 10, (g) => roof(g, t, c0)); veil(g, '#120a10', 0.25);
  const px = E.W * 0.36, top = E.H * 0.14, bot = E.H * 0.98, n = 36;
  seg(g, [[px, bot], [px, top]], 16, shade(M.dark, -0.3)); circle(g, px, top, 14, shade(M.dark, -0.1));
  const topPts = [], botPts = [];
  for (let i = 0; i <= n; i++) { const u = i / n, x = px + u * 520, w = Math.sin(t * 15 - i * 0.55) * (6 + u * 46), y = top + 50 + w; topPts.push([x, y]); botPts.push([x, y + 150 * (1 - u * 0.75)]); }
  g.beginPath(); topPts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); botPts.slice().reverse().forEach(([x, y]) => g.lineTo(x, y)); g.closePath();
  g.fillStyle = MAX_COLOR; g.fill(); g.strokeStyle = alpha(M.rim, 0.7); g.lineWidth = 4; g.beginPath(); topPts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 30; i++) { const q = (i * 0.6180339) % 1, y = E.H * (0.05 + 0.9 * q), x = ((t * (1500 + q * 1200) + i * 211) % (E.W + 400)) - 200; g.fillStyle = `rgba(255,232,200,${0.1 + q * 0.14})`; g.fillRect(x, y, 220 + q * 160, 3); }
  g.restore();
  FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.35 });
} });
const MAX_COLOR = '#d64a33';

// s04 — «Весь город под ногами.» носки у самого края, бездна внизу
registerShot('s04', { draw(g, t, info) {
  const k = travel(t, 0, info.dur), cam = { z: lerp(1.0, 1.2, k), x: 60, y: lerp(380, 560, k), r: lerp(0, 0.014, k) };
  const { GY, M, ledgeX } = roof(g, t, cam);
  layer(g, cam, 1, (g) => drawFigure(g, { x: ledgeX - 60, y: GY, s: V(1.9, 2.0), facing: 1, outfit: MAX, pose: POSES.stand, rim: { color: M.rim, dir: [-0.3, -1], w: 6 }, shadow: false }));
  FX.dust(g, t, { count: 44, color: '#ffd9b0', a: 0.35 });
  FX.lensStreak(g, E.W * 0.7, E.H * 0.2, E.W, '#ffd9b0', 0.14);
} });

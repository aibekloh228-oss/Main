// 02_hour36.js — s10–s15: ЧАС 3 (метро), «Это ты», ЧАС 6 (такси, зеркало).
import { E, V, registerShot, mood, S, FONTS, layer, blurLayer, veil, ease, prog, clamp, lerp, seg, circle, ring, rr, glow, alpha, shade, mix, text, backdrop, linGrad, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { camPath, camAdd, drift, travel, spring, impact, kText } from '/engine/motion.js';
import { street } from '../sets/city.js';
import { cardBG, pillTag, phoneBig } from '../sets/props2.js';
import { hourTag, hourHeader, eyePair, taxi, subway } from '../sets/props3.js';
import { MAX, FAN } from '../cast.js';

registerShot('s10', hourHeader('ЧАС 3', 'МЕТРО', 285));

// s11 — «В чьём-то видео из метро на заднем плане мелькает красное пятно.»
registerShot('s11', { draw(g, t, info) {
  cardBG(g, t, 285); hourTag(g, t, 'ЧАС 3', 'МЕТРО', 285, 3); const cx = E.W / 2, cy = E.H * 0.5, k = spring(t, 0.05, { freq: 2, damp: 0.55 }), rot = Math.sin(t * 1.7) * 0.012 + 0.0;
  g.save(); g.translate(cx, cy); g.rotate(rot); g.scale(k, k); g.translate(-cx, -cy);
  phoneBig(g, cx, cy, 660, 1120, { screen: (g, x, y, w, h) => { subway(g, t, x, y, w, h, 2.65); if (Math.sin(t * 6) > -0.2) circle(g, x + 44, y + 50, 11, '#ff3b30'); text(g, 'REC', x + 70, y + 50, { size: 28, color: '#ff6b5a', font: FONTS.ui, weight: 900, align: 'left' }); } });
  g.restore();
  pillTag(g, 'чужое видео', E.W / 2, E.H * 0.82, S().ui.gold, t, 0.8, 34);
} });

// s12 — «Это ты.» зум в красное пятно
registerShot('s12', { draw(g, t, info) {
  cardBG(g, t, 355); const ui = S().ui, z = lerp(1, 1.18, t / info.dur), sh = impact(t, 0.05, { amp: 14, decay: 7 });
  g.save(); g.translate(E.W / 2, E.H * 0.5); g.scale(z, z); g.translate(-E.W / 2, -E.H * 0.5);
  g.save(); g.strokeStyle = 'rgba(255,255,255,.07)'; g.lineWidth = 2; for (let i = 0; i < 22; i++) { g.beginPath(); g.moveTo(0, E.H * i / 22); g.lineTo(E.W, E.H * i / 22); g.stroke(); g.beginPath(); g.moveTo(E.W * i / 22, 0); g.lineTo(E.W * i / 22, E.H); g.stroke(); } g.restore();
  drawFigure(g, { x: E.W / 2, y: E.H * 0.7, s: 2.5, facing: 1, outfit: MAX, pose: breathe(POSES.stand, t, 1), expr: 'shocked', rim: { color: '#ff9a7a', dir: [0, -1], w: 6 } });
  g.strokeStyle = '#ff3b30'; g.lineWidth = 8; g.beginPath(); g.arc(E.W / 2, E.H * 0.48, 250 + 20 * Math.sin(t * 8), 0, 7); g.stroke(); g.restore();
  g.save(); g.translate(sh.x, sh.y); kText(g, t, 'ЭТО ТЫ', E.W / 2, E.H * 0.2, { start: 0.0, mode: 'slam', size: 190, color: '#ff5a4a', glow: 70 }); g.restore();
} });
registerShot('s13', hourHeader('ЧАС 6', 'ТАКСИ', 48));

// s14 — «Таксист вспоминает пассажира, который ехал молча…» такси по ночной улице
registerShot('s14', { draw(g, t, info) {
  const cam = { z: 1.05, x: t * 420, y: 20 }, { GY, CX, M } = street(g, t, cam, { mood: 'night' });
  layer(g, cam, 1, (g) => taxi(g, CX + t * 420 - 60, GY + 70, 1.25, t));
  hourTag(g, t, 'ЧАС 6', 'ТАКСИ', 48, 6); FX.dust(g, t, { count: 22, color: '#bcd0ff', a: 0.28 });
} });

// s15 — «…и всё время оглядывался.» зеркало заднего вида, глаза бегают
registerShot('s15', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#06070c', '#10121c']); g.fillRect(0, 0, E.W, E.H); hourTag(g, t, 'ЧАС 6', 'ТАКСИ', 48, 6);
  const cx = E.W / 2, cy = E.H * 0.42, k = spring(t, 0.05, { freq: 2, damp: 0.6 });
  g.save(); g.translate(cx, cy); g.scale(k, k);
  seg(g, [[0, -300], [0, -170]], 30, '#1c1c26'); rr(g, -440, -170, 880, 340, 80); g.fillStyle = '#2a2c3a'; g.fill(); rr(g, -410, -140, 820, 280, 60); g.save(); g.clip();
  g.fillStyle = linGrad(g, 0, -140, 0, 140, ['#0a0c16', '#151a2a']); g.fillRect(-410, -140, 820, 280);
  for (let i = 0; i < 12; i++) { const bx = -400 + ((i * 97 + t * 160) % 820), by = -60 + (i % 3) * 50; glow(g, bx, by, 60, i % 2 ? '#ffe9a0' : '#ff5a4a', 0.5); }
  const look = Math.sin(t * 5.2) * 1.0, blink = ((t * 1.1) % 1.6 > 1.5) ? 0.9 : 0; eyePair(g, 0, 20, 3.0, look, blink);
  g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(-410, -140, 820, 90); g.restore(); g.restore();
  FX.dust(g, t, { count: 18, color: '#bcd0ff', a: 0.2 });
} });

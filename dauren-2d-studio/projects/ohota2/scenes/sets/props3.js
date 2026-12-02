// sets/props3.js — предметы части 2: шапка «ЧАС N», глаза, такси, скелет походки, метро, дверь.
import { E, V, S, mood, rng, seg, circle, ring, rr, linGrad, alpha, shade, mix, glow, text, FONTS, clamp, lerp, prog, ease } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { spring, kText, impact } from '/engine/motion.js';
import { cardBG } from './props2.js';

export function hourTag(g, t, label, title, hue, passed) {
  const ui = S().ui; g.save(); g.globalAlpha *= clamp(t / 0.3);
  text(g, label, E.W / 2, 92, { size: 38, color: ui.gold, font: FONTS.ui, weight: 900, spacing: 6 });
  text(g, title, E.W / 2, 150, { size: 70, color: '#fff', font: FONTS.title, weight: 700, spacing: 4, glow: 14, glowColor: `hsla(${hue},90%,60%,.5)` });
  if (passed != null) text(g, 'ПРОШЛО: ' + passed + ' Ч', E.W - 70, 92, { size: 28, color: ui.accent, font: FONTS.ui, weight: 900, align: 'right' }); g.restore();
}
export function hourHeader(label, title, hue) {
  return { draw(g, t, info) {
    cardBG(g, t, hue); const ui = S().ui, sh = impact(t, 0.1, { amp: 16, decay: 7 });
    g.save(); g.translate(sh.x, sh.y); glow(g, E.W / 2, E.H * 0.45, 700, `hsl(${hue},85%,55%)`, 0.2);
    kText(g, t, label, E.W / 2, E.H * 0.38, { start: 0.0, mode: 'drop', size: 190, color: ui.gold, glow: 50 });
    kText(g, t, title, E.W / 2, E.H * 0.52, { start: 0.3, mode: 'slam', size: 120, color: '#fff', glow: 30, glowColor: `hsla(${hue},90%,60%,.6)` }); g.restore();
    FX.rings(g, E.W / 2, E.H * 0.45, t, { count: 3, r0: 160, r1: 900, speed: 1.0, color: `hsl(${hue},90%,70%)`, a: 0.3 });
    const w = 440 * ease.out(prog(t, 0.4, 0.9)); g.fillStyle = ui.gold; g.fillRect(E.W / 2 - w / 2, E.H * 0.6, w, 6);
  } };
}
export function eyePair(g, x, y, s, look, lid = 0) {          // пара глаз-пятен (для «миллионы глаз» и зеркала)
  for (const dx of [-1, 1]) { const ex = x + dx * 34 * s; g.save(); g.beginPath(); g.ellipse(ex, y, 26 * s, 20 * s * (1 - lid), 0, 0, 7); g.fillStyle = '#f4f1ea'; g.fill(); g.clip();
    circle(g, ex + look * 9 * s, y, 11 * s, '#14101c'); g.restore(); }
}
export function taxi(g, x, y, s, t) {                         // такси сбоку, едет вправо; y — линия земли
  g.save(); g.translate(x, y); g.scale(s, s);
  glow(g, 250, -40, 380, '#ffe9a0', 0.14); g.fillStyle = 'rgba(255,240,170,.22)'; g.beginPath(); g.moveTo(205, -50); g.lineTo(720, -120); g.lineTo(720, 10); g.lineTo(205, -20); g.fill();
  rr(g, -210, -118, 420, 90, 26); g.fillStyle = '#f2c21a'; g.fill();
  g.beginPath(); g.moveTo(-120, -118); g.lineTo(-84, -196); g.lineTo(100, -196); g.lineTo(150, -118); g.closePath(); g.fillStyle = '#f2c21a'; g.fill();
  g.fillStyle = '#14202c'; g.beginPath(); g.moveTo(-100, -124); g.lineTo(-70, -184); g.lineTo(-2, -184); g.lineTo(-2, -124); g.fill(); g.beginPath(); g.moveTo(8, -124); g.lineTo(8, -184); g.lineTo(92, -184); g.lineTo(128, -124); g.fill();
  circle(g, -50, -150, 20, '#0b0710'); rr(g, -76, -136, 56, 40, 12); g.fillStyle = '#d64a33'; g.fill();               // пассажир в красном
  g.fillStyle = '#0b0710'; for (let i = 0; i < 9; i++) g.fillRect(-190 + i * 36, -76 + (i % 2) * 14, 18, 14);
  rr(g, -34, -214, 80, 22, 6); g.fillStyle = '#fff3c8'; g.fill(); circle(g, 190, -62, 12, '#fff6d8');
  for (const wx of [-130, 130]) { circle(g, wx, -26, 36, '#0b0710'); circle(g, wx, -26, 16, '#9aa0b0'); const a = t * -18; seg(g, [[wx, -26], [wx + Math.cos(a) * 14, -26 + Math.sin(a) * 14]], 4, '#2a2a35'); }
  g.restore();
}
export function skeleton(g, pose, x, y, s, facing, color = '#7fe0ff', a = 1) {
  const P = (k) => [x + pose[k][0] * facing * s, y + pose[k][1] * s];
  const lines = [['head', 'sh'], ['sh', 'hip'], ['sh', 'eF'], ['eF', 'hF'], ['sh', 'eB'], ['eB', 'hB'], ['hip', 'kF'], ['kF', 'fF'], ['hip', 'kB'], ['kB', 'fB']];
  g.save(); g.globalAlpha *= a; g.lineCap = 'round'; g.shadowColor = color; g.shadowBlur = 14;
  g.strokeStyle = color; g.lineWidth = 5; lines.forEach(([p, q]) => { if (!pose[p] || !pose[q]) return; const A = P(p), B = P(q); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); });
  ['head', 'sh', 'hip', 'eF', 'hF', 'eB', 'hB', 'kF', 'fF', 'kB', 'fB'].forEach((k) => { if (!pose[k]) return; const A = P(k); circle(g, A[0], A[1], 9, '#fff'); }); g.restore();
}
export function subway(g, t, x, y, w, h, redAt = 99) {            // вид «видео с телефона»: платформа метро; (x,y,w,h) — экран
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = linGrad(g, 0, y, 0, y + h, ['#10141f', '#1d2535', '#0d0f16']); g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(160,190,230,.1)'; for (let i = 0; i < 9; i++) g.fillRect(x, y + i * h / 9, w, 2); for (let i = 0; i < 6; i++) g.fillRect(x + i * w / 6, y, 2, h * 0.6);
  const sway = Math.sin(t * 3) * 6;
  for (let i = 0; i < 4; i++) { const cx = x + w * (0.12 + i * 0.3) + sway; g.fillStyle = '#2a3347'; g.fillRect(cx - 24, y + h * 0.12, 48, h * 0.62); glow(g, cx, y + h * 0.1, 120, '#cfe6ff', 0.22); }
  g.fillStyle = '#242c3d'; g.fillRect(x, y + h * 0.74, w, h * 0.26); g.fillStyle = '#e8c84a'; g.fillRect(x, y + h * 0.78, w, 10);
  const q = rng(8); for (let i = 0; i < 12; i++) { const px = x + ((q() * w * 1.4 + t * (i % 2 ? 40 : -40)) % (w * 1.2)), py = y + h * (0.7 + q() * 0.1), sc = 0.5 + q() * 0.3; g.fillStyle = '#0b0710'; circle(g, px, py - 150 * sc, 14 * sc, '#0b0710'); rr(g, px - 14 * sc, py - 134 * sc, 28 * sc, 96 * sc, 10); g.fill(); }
  const rx = x + w * (0.7 + 0.07 * Math.sin(t * 0.8)), ry = y + h * 0.7; circle(g, rx, ry - 104, 14, '#0b0710'); rr(g, rx - 14, ry - 90, 28, 62, 10); g.fillStyle = '#d64a33'; g.fill();
  if (t > redAt) { const k = spring(t, redAt, { freq: 2.4, damp: 0.5 }); g.strokeStyle = '#ff3b30'; g.lineWidth = 6; g.beginPath(); g.arc(rx, ry - 70, 90 * k, 0, 7); g.stroke(); }
  g.restore();
}

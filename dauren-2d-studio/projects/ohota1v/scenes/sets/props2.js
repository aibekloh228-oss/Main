// sets/props2.js — векторные предметы серии: глобус, деньги, календарь, телефон, SIM, карта, камера, часы, плашки.
import { E, V, S, mood, rng, seg, circle, ring, rr, linGrad, alpha, shade, mix, glow, text, FONTS, clamp, lerp, prog, ease, backdrop } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { spring, kText } from '/engine/motion.js';

export const at = (lx, ly, vx, vy) => (E.vertical ? [E.W * vx, E.H * vy] : [E.W * lx, E.H * ly]);   // позиция в долях кадра: горизонт | вертикаль
export function cardBG(g, t, hue) {                                  // цветной фон дня (как у раундов в референсе)
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, [`hsl(${hue},48%,9%)`, `hsl(${hue + 18},52%,17%)`]); g.fillRect(-10, -10, E.W + 20, E.H + 20);
  for (let k = 0; k < 3; k++) { const x = E.W * (0.5 + 0.4 * Math.sin(t * 0.4 + k * 2)), y = E.H * (0.5 + 0.35 * Math.cos(t * 0.3 + k * 1.7)); glow(g, x, y, 600, `hsl(${hue + k * 14},80%,50%)`, 0.14); }
  FX.dust(g, t, { count: 26, color: '#ffffff', a: 0.18 });
}
export function dayTag(g, t, n, title, hue, a = 1) {                  // постоянная шапка «ДЕНЬ N · ТЕМА»
  const ui = S().ui; g.save(); g.globalAlpha *= a * clamp(t / 0.3);
  text(g, 'ДЕНЬ ' + n, E.W / 2, V(54, 70), { size: V(34, 38), color: ui.gold, font: FONTS.ui, weight: 900, spacing: 6 });
  text(g, title, E.W / 2, V(112, 130), { size: V(70, 70), color: '#fff', font: FONTS.title, weight: 700, spacing: 4, glow: 14, glowColor: `hsla(${hue},90%,60%,.5)` });
  text(g, 'ДО ПОЛУДНЯ: ' + (7 - n) + ' ДН.', E.W - V(90, 70), V(54, 70), { size: V(28, 30), color: ui.accent, font: FONTS.ui, weight: 900, align: 'right' });
  g.restore();
}
export function pillTag(g, str, x, y, color, t, start = 0, size = 38) {
  const k = spring(t, start, { freq: 2.4, damp: 0.5 }); if (k <= 0) return;
  g.save(); g.translate(x, y); g.scale(k, k); g.font = `900 ${size}px "${FONTS.ui}"`; const w = g.measureText(str).width + size * 1.1, h = size * 1.7;
  rr(g, -w / 2, -h / 2, w, h, h / 2); g.fillStyle = alpha(color, 0.25); g.fill(); g.lineWidth = 3; g.strokeStyle = color; g.stroke();
  text(g, str, 0, 2, { size, color, font: FONTS.ui, weight: 900 }); g.restore();
}
export function glossBar(g, x, y, w, h, v, color, label, valStr, t, start = 0) {   // шкала как в референсе, с подписью и значением
  const p = ease.out(prog(t, start, start + 0.9)); text(g, label, x, y - h * 0.9, { size: h * 0.62, color: '#fff', font: FONTS.ui, weight: 800, align: 'left' });
  text(g, valStr, x + w, y - h * 0.9, { size: h * 0.62, color, font: FONTS.ui, weight: 900, align: 'right' });
  rr(g, x, y, w, h, h / 2); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill(); rr(g, x, y, Math.max(h, w * v * p), h, h / 2); g.fillStyle = color; g.fill();
  rr(g, x, y, Math.max(h, w * v * p), h * 0.4, h / 2); g.fillStyle = 'rgba(255,255,255,.28)'; g.fill();
}
export function globe(g, x, y, r, t, o = {}) {
  const gr = linGrad(g, x - r, y - r, x + r, y + r, ['#16315e', '#0b1830', '#050b18']); g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = gr; g.fill(); g.clip();
  g.strokeStyle = 'rgba(120,170,255,.28)'; g.lineWidth = 2;
  for (let i = -3; i <= 3; i++) { const yy = y + (i / 4) * r, rx = Math.sqrt(Math.max(0, r * r - (yy - y) ** 2)); g.beginPath(); g.ellipse(x, yy, rx, rx * 0.12, 0, 0, 7); g.stroke(); }
  for (let i = 0; i < 6; i++) { const a = ((i / 6) * Math.PI + t * 0.3) % Math.PI; g.beginPath(); g.ellipse(x, y, r * Math.abs(Math.cos(a)), r, 0, 0, 7); g.stroke(); }
  const q = rng(7), N = o.dots ?? 460; for (let i = 0; i < N; i++) { const lon = q() * 6.283 + t * 0.3, lat = Math.asin(q() * 1.6 - 0.8), z = Math.cos(lat) * Math.cos(lon); if (z <= 0) continue;
    const px = x + r * Math.cos(lat) * Math.sin(lon), py = y - r * Math.sin(lat), pulse = 1 + 0.4 * Math.sin(t * 5 + i); g.fillStyle = alpha(i % 7 ? '#ffd47e' : '#ff7a5a', 0.35 + 0.6 * z); g.fillRect(px, py, 3.5 * pulse, 3.5 * pulse); }
  g.restore(); g.save(); g.lineWidth = 6; g.strokeStyle = alpha('#9fc2ff', 0.55); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.restore(); glow(g, x, y, r * 1.6, '#4d7bd6', 0.2);
}
export function bills(g, x, y, s = 1, n = 5) {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (let i = 0; i < n; i++) { const dy = -i * 16, dx = (i % 2 ? 6 : -6); rr(g, -150 + dx, dy - 70, 300, 76, 8); g.fillStyle = i % 2 ? '#3f9a52' : '#46a85a'; g.fill(); g.strokeStyle = '#1f5a2c'; g.lineWidth = 3; g.stroke(); }
  const top = -(n - 1) * 16; rr(g, -150, top - 70, 300, 76, 8); g.fillStyle = '#58bf6b'; g.fill(); g.strokeStyle = '#1f5a2c'; g.lineWidth = 4; g.stroke(); circle(g, 0, top - 32, 26, '#2d7a3d'); text(g, '$', 0, top - 30, { size: 34, color: '#d9ffdf', font: FONTS.ui, weight: 900 });
  rr(g, -26, top - 74, 52, 84, 6); g.fillStyle = '#d9c28a'; g.fill(); g.restore();
}
export function calendar(g, x, y, w, h, t, start = 0) {
  rr(g, x - w / 2, y - h / 2, w, h, 26); g.fillStyle = '#f1ecdf'; g.fill(); g.save(); rr(g, x - w / 2, y - h / 2, w, h, 26); g.clip(); g.fillStyle = '#d64a33'; g.fillRect(x - w / 2, y - h / 2, w, h * 0.2); g.restore();
  text(g, 'НЕДЕЛЯ', x, y - h * 0.4, { size: h * 0.1, color: '#fff', font: FONTS.ui, weight: 900, spacing: 6 });
  for (let i = 0; i < 7; i++) { const cx = x - w * 0.36 + (i % 4) * w * 0.24, cy = y - h * 0.08 + Math.floor(i / 4) * h * 0.34, k = spring(t, start + i * 0.07, { freq: 2.4, damp: 0.5 });
    g.save(); g.translate(cx, cy); g.scale(k, k); rr(g, -w * 0.1, -h * 0.13, w * 0.2, h * 0.26, 14); g.fillStyle = '#fff'; g.fill(); text(g, String(i + 1), 0, 4, { size: h * 0.15, color: '#2a2230', font: FONTS.ui, weight: 900 }); g.restore(); }
}
export function phoneBig(g, x, y, w, h, o = {}) {
  g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); rr(g, -w / 2, -h / 2, w, h, w * 0.14); g.fillStyle = '#0d0f17'; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(190,200,230,.55)'; g.stroke();
  const m = w * 0.045; g.save(); rr(g, -w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m, w * 0.11); g.clip(); g.fillStyle = o.off ? '#05060a' : '#1b2640'; g.fillRect(-w / 2, -h / 2, w, h); o.screen?.(g, -w / 2 + m, -h / 2 + m, w - 2 * m, h - 2 * m); g.restore();
  rr(g, -w * 0.16, -h / 2 + m * 1.4, w * 0.32, m * 1.4, 99); g.fillStyle = '#000'; g.fill(); g.restore();
}
export function simCard(g, x, y, s, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.beginPath(); g.moveTo(-60, -46); g.lineTo(34, -46); g.lineTo(60, -20); g.lineTo(60, 46); g.lineTo(-60, 46); g.closePath(); g.fillStyle = '#d9c28a'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#8a7438'; g.stroke(); rr(g, -34, -20, 68, 50, 8); g.fillStyle = '#b89a4a'; g.fill(); g.strokeStyle = '#7a6428'; g.lineWidth = 3; g.stroke(); g.restore(); }
export function bankCard(g, x, y, s, rot = 0, c = '#4d7bd6') { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); rr(g, -130, -82, 260, 164, 18); g.fillStyle = linGrad(g, -130, -82, 130, 82, [c, shade(c, -0.4)]); g.fill(); rr(g, -100, -32, 56, 42, 8); g.fillStyle = '#e6cf8a'; g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(-100, 36, 140, 10); g.fillRect(-100, 56, 90, 8); circle(g, 82, 52, 20, 'rgba(255,255,255,.35)'); circle(g, 100, 52, 20, 'rgba(255,170,60,.55)'); g.restore(); }
export function cctv(g, x, y, s, ang, t, alertC = '#ff3b30') {
  g.save(); g.translate(x, y); g.scale(s, s); seg(g, [[0, 0], [0, 150]], 14, '#14111c'); g.rotate(ang); rr(g, -70, -30, 140, 56, 12); g.fillStyle = '#2a2638'; g.fill(); rr(g, 50, -22, 40, 40, 8); g.fillStyle = '#14111c'; g.fill(); circle(g, 82, -2, 11, '#0a0a10'); circle(g, 82, -2, 5, alertC); glow(g, 82, -2, 36 + 6 * Math.sin(t * 8), alertC, 0.7); g.restore();
}
export function digital(g, str, x, y, size, color, o = {}) { text(g, str, x, y, { size, color, font: FONTS.ui, weight: 900, glow: o.glow ?? 30, glowColor: alpha(color, 0.6), spacing: 3 }); }
export function analogClock(g, x, y, r, minutes) {          // minutes: 0..60+ (11:59 → 719; здесь передаём время в минутах от 12:00 назад)
  circle(g, x, y, r, '#f2efe8'); ring(g, x, y, r, r * 0.06, '#1a1622');
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; seg(g, [[x + Math.sin(a) * r * 0.82, y - Math.cos(a) * r * 0.82], [x + Math.sin(a) * r * 0.94, y - Math.cos(a) * r * 0.94]], r * 0.04, '#1a1622'); }
  const am = (minutes % 60) / 60 * 6.283, ah = ((minutes / 60) % 12) / 12 * 6.283;
  seg(g, [[x, y], [x + Math.sin(ah) * r * 0.5, y - Math.cos(ah) * r * 0.5]], r * 0.07, '#1a1622'); seg(g, [[x, y], [x + Math.sin(am) * r * 0.78, y - Math.cos(am) * r * 0.78]], r * 0.045, '#e04a3a'); circle(g, x, y, r * 0.06, '#e04a3a');
}

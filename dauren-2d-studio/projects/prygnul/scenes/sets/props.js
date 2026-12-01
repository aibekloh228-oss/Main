// sets/props.js — векторные предметы: пицца, торт, сердце, небоскрёб, быстрый фон падения.
import { E, V, mood, layer, backdrop, rng, seg, circle, rr, linGrad, alpha, shade, mix, glow, clamp, lerp, prog, ease } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';

function discPizza(g, r) {
  circle(g, 0, 0, r, '#c4813a'); circle(g, 0, 0, r * 0.93, '#df9d4a');
  g.fillStyle = linGrad(g, -r, -r, r, r, ['#ffe08a', '#f7b44a', '#f2a23a']); g.beginPath(); g.arc(0, 0, r * 0.86, 0, 7); g.fill();
  const q = rng(5);
  for (let i = 0; i < 9; i++) { const a = q() * 6.28, d = (0.15 + q() * 0.62) * r; const x = Math.cos(a) * d, y = Math.sin(a) * d; circle(g, x, y, r * 0.12, '#bf3a2d'); circle(g, x - r * 0.03, y - r * 0.03, r * 0.05, '#e05a48'); }
  for (let i = 0; i < 7; i++) { const a = q() * 6.28, d = (0.1 + q() * 0.7) * r; circle(g, Math.cos(a) * d, Math.sin(a) * d, r * 0.025, '#4f9a45'); }
}
// pizza(g, x, y, r, rot, {slice: px pulled out})
export function pizza(g, x, y, r, rot = 0, o = {}) {
  const a0 = -0.35, a1 = 0.35, out = o.slice || 0, mid = (a0 + a1) / 2;
  g.save(); g.translate(x, y); g.rotate(rot);
  g.save(); g.beginPath(); g.rect(-r * 2, -r * 2, r * 4, r * 4); g.moveTo(0, 0); g.arc(0, 0, r * 1.02, a0, a1); g.closePath(); g.clip('evenodd'); discPizza(g, r); g.restore();
  g.save(); g.translate(Math.cos(mid) * out, Math.sin(mid) * out); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r * 1.02, a0, a1); g.closePath(); g.clip(); discPizza(g, r); g.restore();
  g.restore();
}
export function cake(g, x, y, s, t) {
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -80, -20, 160, 70, 12); g.fillStyle = '#f58db3'; g.fill(); rr(g, -80, -20, 160, 22, 12); g.fillStyle = '#fff1f6'; g.fill();
  rr(g, -56, -64, 112, 48, 10); g.fillStyle = '#ffd1e0'; g.fill(); rr(g, -56, -64, 112, 16, 10); g.fillStyle = '#fff'; g.fill();
  seg(g, [[0, -64], [0, -92]], 7, '#6aa9ff'); const f = 1 + 0.12 * Math.sin(t * 18); glow(g, 0, -108, 36, '#ffd36b', 0.7);
  g.fillStyle = '#ffb53a'; g.beginPath(); g.ellipse(0, -108, 7 * f, 14 * f, 0, 0, 7); g.fill(); g.restore();
}
export function heart(g, x, y, s, color = '#ff4d6d', a = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= a; g.fillStyle = color; g.beginPath();
  g.moveTo(0, 22); g.bezierCurveTo(-46, -8, -26, -44, 0, -20); g.bezierCurveTo(26, -44, 46, -8, 0, 22); g.fill(); g.restore();
}
// небоскрёб: tower(g, cx, baseY, w, h, M, t)
export function tower(g, cx, baseY, w, h, M, t) {
  const left = cx - w / 2, top = baseY - h, c = shade(M.wall, -0.55);
  g.fillStyle = linGrad(g, 0, top, 0, baseY, [shade(M.wall, -0.7), c, shade(M.wall, -0.4)]); g.fillRect(left, top, w, h + 4);
  g.fillStyle = shade(M.wall, -0.2); g.fillRect(left - 30, top + h * 0.3, 30, h * 0.7 + 4); g.fillRect(left + w, top + h * 0.5, 30, h * 0.5 + 4);
  g.fillStyle = shade(M.wall, -0.3); g.fillRect(left + w * 0.18, top - 160, w * 0.64, 170); g.fillRect(left + w * 0.34, top - 280, w * 0.32, 130);
  seg(g, [[cx, top - 280], [cx, top - 520]], 12, shade(M.dark, -0.3));
  const r = rng(91);
  for (let row = 0; row < Math.floor(h / 86); row++) for (let col = 0; col < 7; col++) {
    const x = left + 26 + col * ((w - 52) / 7), y = top + 20 + row * 86;
    if (r() < 0.5) { g.fillStyle = alpha(M.practical, 0.55 + r() * 0.35); g.fillRect(x, y, (w - 52) / 7 - 14, 52); }
    else { g.fillStyle = alpha(M.dark, 0.9); g.fillRect(x, y, (w - 52) / 7 - 14, 52); }
  }
  const b = 0.4 + 0.6 * Math.max(0, Math.sin(t * 5)); glow(g, cx, top - 520, 120, '#ff3b30', 0.7 * b); circle(g, cx, top - 520, 9, '#ff6b5a');
}
// фон падения: падающий вдоль фасада слева, окна проносятся вверх. sp — скорость px/с.
export function fallBG(g, t, sp = 2800) {
  const M = mood('dusk'), CX = E.W / 2;
  backdrop(g, M.sky);
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, [alpha(M.dark, 0.2), alpha(M.dark, 0.78)]); g.fillRect(0, 0, E.W, E.H);
  FX.skyline(g, { x: -80, y: E.H * 0.95, w: E.W + 160, minH: 120, maxH: 420, color: mix(M.sky[1], M.dark, 0.78), windowColor: alpha(M.practical, 0.5), lit: 0.25, seed: 3 });
  const wallR = E.W * V(0.34, 0.4), step = 250, off = (t * sp) % step, idx = Math.floor(t * sp / step);
  g.fillStyle = linGrad(g, 0, 0, wallR, 0, [shade(M.wall, -0.7), shade(M.wall, -0.45)]); g.fillRect(-10, 0, wallR, E.H);
  for (let k = -1; k < Math.ceil(E.H / step) + 1; k++) { const row = idx - k; const q = rng(row * 13 + 7);
    for (let c = 0; c < 3; c++) { const x = wallR - 120 - c * 210, y = k * step + off - 20; const lit = q() < 0.5;
      g.fillStyle = lit ? alpha(M.practical, 0.85) : alpha(M.dark, 0.9); g.fillRect(x, y, 140, 160); if (lit) glow(g, x + 70, y + 80, 180, M.practical, 0.18); } }
  g.fillStyle = alpha(M.rim, 0.45); g.fillRect(wallR - 4, 0, 4, E.H);
  const q = rng(33); g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) { const x = q() * E.W, len = 160 + q() * 320, v = sp * (0.8 + q() * 0.9), y = E.H + len - ((t * v + q() * 5000) % (E.H + len * 2)); g.fillStyle = `rgba(255,236,210,${0.06 + q() * 0.16})`; g.fillRect(x, y - len, 3 + q() * 3, len); }
  g.restore();
}

// 03_hour923.js — s16–s26: ЧАС 9 (худи в мусорку, походка), ПОЛНОЧЬ (круг), ЧАС 23 (шаги), финал.
import { E, V, registerShot, mood, S, FONTS, layer, blurLayer, veil, ease, prog, clamp, lerp, seg, circle, ring, rr, glow, alpha, shade, mix, text, backdrop, linGrad, rng, shake } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { camPath, camAdd, drift, travel, spring, impact, kText } from '/engine/motion.js';
import { street } from '../sets/city.js';
import { cardBG, pillTag, glossBar, cctv } from '../sets/props2.js';
import { hourTag, hourHeader, skeleton } from '../sets/props3.js';
import { MAX, MAX2, FAN, CAST } from '../cast.js';

registerShot('s16', hourHeader('ЧАС 9', 'ПОХОДКА', 22));

// s17 — «Ты выбрасываешь худи.» снимает худи и бросает в урну
registerShot('s17', { draw(g, t, info) {
  const cam = camAdd({ z: lerp(1.04, 1.12, t / info.dur), x: 0, y: 20 }, drift(t, 3, 5)), { GY, CX, M } = street(g, t, cam, { mood: 'night' }), rim = { color: M.rim, dir: [-0.4, -0.5], w: 5 }, thr = 0.65;
  const binX = CX + 230, binY = GY + 60;
  layer(g, cam, 1, (g) => {
    rr(g, binX - 70, binY - 150, 140, 150, 14); g.fillStyle = '#2f4a3a'; g.fill(); rr(g, binX - 82, binY - 168, 164, 28, 10); g.fillStyle = '#3d5f4b'; g.fill(); g.fillStyle = alpha(M.rim, 0.5); g.fillRect(binX - 70, binY - 150, 5, 150);
    drawFigure(g, { x: CX - 170, y: GY + 60, s: 1.8, facing: 1, outfit: t < thr ? MAX : MAX2, pose: posesAt(t, [[0, POSES.stand], [0.3, POSES.cheer], [thr, POSES.point], [thr + 0.3, POSES.relaxed]]), expr: t < thr ? 'determined' : 'neutral', rim });
    if (t >= thr) { const u = clamp((t - thr) / 0.55), hx = lerp(CX - 120, binX, u), hy = lerp(GY - 200, binY - 160, u) - Math.sin(u * Math.PI) * 220, rot = u * 7;
      if (u < 1) { g.save(); g.translate(hx, hy); g.rotate(rot); rr(g, -34, -30, 68, 60, 14); g.fillStyle = '#d64a33'; g.fill(); seg(g, [[-30, -10], [-62, 14]], 20, '#d64a33'); seg(g, [[30, -10], [62, 14]], 20, '#d64a33'); g.restore(); }
      else { const k = spring(t, thr + 0.55, { freq: 3, damp: 0.5 }); FX.sparkle(g, binX, binY - 170, 40 * (1 - Math.min(1, (t - thr - 0.55) * 3)), '#ffd9b0', 0.8); } }
  });
  hourTag(g, t, 'ЧАС 9', 'ПОХОДКА', 22, 9); FX.dust(g, t, { count: 22, color: '#bcd0ff', a: 0.28 });
} });

// s18 — «Но камеры узнают не только одежду, а ещё и походку.» скелет походки
registerShot('s18', { draw(g, t, info) {
  const cam = camAdd({ z: 1.08, x: 0, y: 10 }, drift(t, 3, 8)), { GY, CX, M } = street(g, t, cam, { mood: 'night' }), rim = { color: M.rim, dir: [-0.4, -0.5], w: 5 };
  const ph = t * 5.2, pose = walkPose(ph), sx = CX, sy = GY + 70, s = 2.0, on = clamp((t - 0.7) / 0.4);
  layer(g, cam, 1, (g) => {
    cctv(g, CX + 330, GY - 600, 1.0, 2.5, t); g.save(); g.fillStyle = 'rgba(255,59,48,.12)'; g.beginPath(); g.moveTo(CX + 260, GY - 590); g.lineTo(sx - 150, sy); g.lineTo(sx + 150, sy); g.closePath(); g.fill(); g.restore();
    drawFigure(g, { x: sx, y: sy, s, facing: 1, outfit: MAX2, pose, expr: 'neutral', rim });
    if (on > 0) skeleton(g, pose, sx, sy, s, 1, '#7fe0ff', on); });
  hourTag(g, t, 'ЧАС 9', 'ПОХОДКА', 22, 9);
  glossBar(g, 80, E.H * 0.7, E.W - 160, 54, 1.0, '#7fe0ff', 'ПОХОДКА', 'совпадение', t, 0.9); pillTag(g, 'ХУДИ НЕ НУЖНО', E.W / 2, E.H * 0.74 + 90, S().ui.gold, t, 2.0, 32);
  FX.dust(g, t, { count: 22, color: '#bcd0ff', a: 0.28 });
} });
registerShot('s19', hourHeader('ПОЛНОЧЬ', 'КРУГ', 240));

function mapBG(g, t, hue) {
  cardBG(g, t, hue); g.save(); g.strokeStyle = 'rgba(150,170,255,.15)'; g.lineWidth = 2; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(0, E.H * (0.16 + i * 0.045)); g.lineTo(E.W, E.H * (0.16 + i * 0.045)); g.stroke(); } for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(E.W * i / 14, E.H * 0.16); g.lineTo(E.W * i / 14, E.H * 0.88); g.stroke(); } g.restore();
  const q = rng(5); g.fillStyle = 'rgba(150,170,255,.18)'; for (let i = 0; i < 34; i++) g.fillRect(q() * E.W, E.H * 0.18 + q() * E.H * 0.68, 40 + q() * 80, 30 + q() * 60);
}
function pin(g, x, y, k) { g.save(); g.translate(x, y); g.scale(k, k); circle(g, 0, -36, 24, '#fff'); g.beginPath(); g.moveTo(-17, -26); g.lineTo(0, 14); g.lineTo(17, -26); g.fillStyle = '#fff'; g.fill(); circle(g, 0, -36, 10, '#d64a33'); g.restore(); }
// s20 — «На карте вокруг тебя круг в тридцать километров.»
registerShot('s20', { draw(g, t, info) {
  mapBG(g, t, 240); const ui = S().ui, cx = E.W / 2, cy = E.H * 0.46, r = 430 * spring(t, 0.4, { freq: 1.8, damp: 0.6 });
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = 'rgba(255,90,70,.15)'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#ff6f61'; g.stroke(); g.restore(); pin(g, cx, cy, spring(t, 0.1, { freq: 2.4, damp: 0.5 }));
  UI.dimension(g, t, { x1: cx, y1: cy, x2: cx + r, y2: cy, str: '30 КМ', start: 1.0 });
  kText(g, t, 'КРУГ ПОИСКА', E.W / 2, E.H * 0.17, { start: 0.2, mode: 'drop', size: 100, color: ui.gold, glow: 36 });
} });
// s21 — «И он сжимается.» круг сжимается, красный пульс
registerShot('s21', { draw(g, t, info) {
  mapBG(g, t, 240); const ui = S().ui, cx = E.W / 2, cy = E.H * 0.46, k = ease.in(prog(t, 0.1, 1.9)), r = lerp(430, 70, k);
  g.save(); g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fillStyle = `rgba(255,70,50,${0.15 + 0.15 * k})`; g.fill(); g.lineWidth = 6 + 4 * k; g.strokeStyle = '#ff5a4a'; g.stroke(); g.restore(); pin(g, cx, cy, 1);
  const km = Math.max(3, Math.round(lerp(30, 3, k))); text(g, km + ' КМ', cx, E.H * 0.17, { size: 130, color: '#ff6f61', glow: 40, font: FONTS.ui, weight: 900 });
  g.fillStyle = `rgba(120,0,0,${0.35 * k * (0.6 + 0.4 * Math.sin(t * 12))})`; g.fillRect(0, 0, E.W, E.H);
  kText(g, t, 'СЖИМАЕТСЯ', E.W / 2, E.H * 0.73, { start: 0.2, mode: 'rise', size: 84, color: ui.cream, glow: 24 });
} });
registerShot('s22', hourHeader('ЧАС 23', 'ШАГИ', 355));

function hall(g, t, o = {}) {
  const M = mood('interiorCool'), GY = E.H * 0.68, CX = E.W / 2;
  g.fillStyle = linGrad(g, 0, 0, 0, GY, [shade(M.wall, -0.5), shade(M.wall, -0.25), shade(M.wall, -0.6)]); g.fillRect(0, 0, E.W, GY + 2);
  g.fillStyle = linGrad(g, 0, GY, 0, E.H, ['#14121c', '#06060a']); g.fillRect(0, GY, E.W, E.H - GY);
  const dw = 380, dh = 760; rr(g, CX - dw / 2 - 20, GY - dh - 20, dw + 40, dh + 20, 8); g.fillStyle = '#0b0a12'; g.fill(); rr(g, CX - dw / 2, GY - dh, dw, dh, 6); g.fillStyle = shade('#3a2c3a', -0.3); g.fill();
  g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 5; for (const [a, b, c, d] of [[CX - 140, GY - dh + 60, 280, 260], [CX - 140, GY - dh + 400, 280, 280]]) g.strokeRect(a, b, c, d);
  return { GY, CX, M, dw, dh };
}
// s23 — «За дверью — шаги.» тени ног под дверью, ручка поворачивается
registerShot('s23', { draw(g, t, info) {
  const { GY, CX, dw, dh } = hall(g, t); hourTag(g, t, 'ЧАС 23', 'ШАГИ', 355, 23);
  glow(g, CX, GY - 4, 360, '#ffd59a', 0.3); g.fillStyle = 'rgba(255,220,160,.9)'; g.fillRect(CX - dw / 2, GY - 6, dw, 6);
  for (let i = 0; i < 2; i++) { const x = CX + Math.sin(t * 2.4 + i * 1.6) * 110 + (i ? 70 : -70), on = clamp((t - 0.3 - i * 0.25) / 0.2); g.fillStyle = `rgba(8,6,12,${on})`; g.beginPath(); g.ellipse(x, GY - 3, 34, 6, 0, 0, 7); g.fill(); }
  const hx = CX + 140, hy = GY - 330, ang = clamp((t - 1.4) / 0.6) * 0.7; g.save(); g.translate(hx, hy); g.rotate(ang); seg(g, [[-6, 0], [-70, 0]], 16, '#b8b0a0'); circle(g, 0, 0, 20, '#8a8272'); g.restore();
  drawFigure(g, { x: CX - 320, y: GY + 190, s: 1.5, facing: 1, outfit: MAX2, pose: POSES.crouch, expr: 'scared', rim: { color: '#ffd59a', dir: [1, -0.2], w: 5 } });
  FX.dust(g, t, { count: 20, color: '#ffd9b0', a: 0.25 });
} });
// s24 — «Они нашли тебя?» лицо Макса, отсвет двери
registerShot('s24', { draw(g, t, info) {
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#07060c', '#120d14']); g.fillRect(0, 0, E.W, E.H); glow(g, E.W * 0.9, E.H * 0.7, 900, '#ffd59a', 0.2);
  bigFace(g, E.W * 0.5, E.H * 0.55 + 6 * Math.sin(t * 2), 320 * (1 + 0.06 * t / info.dur), { outfit: MAX2, expr: 'scared', look: [0.6, 0.3], rimColor: '#ffd59a', rimSide: 1 });
  const sh = impact(t, 0.9, { amp: 10, decay: 8 }); FX.dust(g, t, { count: 18, color: '#ffd9b0', a: 0.25 });
} });
// s25 — «Узнаешь в третьей части.» дверь открывается: свет и силуэт
registerShot('s25', { draw(g, t, info) {
  const { GY, CX, dw, dh } = hall(g, t), a = ease.in(prog(t, 0.2, 0.95)), w = dw * Math.cos(a * 1.35);
  const L = clamp(a); g.save(); g.beginPath(); g.rect(CX - dw / 2, GY - dh, dw, dh); g.clip(); g.fillStyle = linGrad(g, 0, GY - dh, 0, GY, ['#fffbe8', '#ffe9b0']); g.fillRect(CX - dw / 2, GY - dh, dw, dh);
  const sk = spring(t, 0.7, { freq: 2, damp: 0.6 }); drawFigure(g, { x: CX, y: GY, s: 2.7, facing: 1, outfit: FAN, pose: POSES.stand, expr: 'neutral', rim: { color: '#fffbe8', dir: [0, -1], w: 7 }, alpha: clamp(sk), shadow: false }); g.restore();
  rr(g, CX - dw / 2, GY - dh, Math.max(20, w), dh, 6); g.fillStyle = shade('#3a2c3a', -0.3); g.fill();
  glow(g, CX, GY - dh / 2, 900 * L, '#fff4cc', 0.6 * L); const fl = clamp(1 - (t - 0.95) / 0.3) * (t > 0.95 ? 0.35 : 0); if (fl > 0) { g.fillStyle = `rgba(255,255,255,${fl})`; g.fillRect(0, 0, E.W, E.H); }
} });
// s26 — финал: часть 3 + подписка
registerShot('s26', { draw(g, t, info) {
  const ui = S().ui; g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#120a14', '#241220', '#4a1c1c']); g.fillRect(0, 0, E.W, E.H); glow(g, E.W / 2, E.H * 0.98, E.W * 0.7, '#ff6a4a', 0.3); FX.dust(g, t, { count: 26, color: '#ffe2bd', a: 0.3 });
  kText(g, t, 'ЧАСТЬ 3', E.W / 2, E.H * 0.2, { start: 0.1, mode: 'drop', size: 170, color: ui.gold, glow: 40 }); kText(g, t, 'ГДЕ СПРЯТАТЬСЯ', E.W / 2, E.H * 0.2 + 130, { start: 0.5, mode: 'rise', size: 76, color: '#fff', glow: 20 });
  const k1 = spring(t, 0.9, { freq: 2.2, damp: 0.5 }), k2 = spring(t, 1.2, { freq: 2.2, damp: 0.5 }), pulse = 1 + 0.035 * Math.sin(t * 7);
  g.save(); g.translate(E.W / 2 - 330, E.H * 0.5); g.scale(k1, k1); UI.bubble(g, 0, 0, { w: 230, h: 130 }); g.restore();
  g.save(); g.translate(E.W / 2 + 90, E.H * 0.5); g.scale(k2 * pulse, k2 * pulse); rr(g, -250, -62, 500, 124, 62); g.fillStyle = '#e0302a'; g.shadowColor = '#e0302a'; g.shadowBlur = 40; g.fill(); g.shadowBlur = 0; text(g, 'ПОДПИСАТЬСЯ', 18, 4, { size: 50, color: '#fff', font: FONTS.ui, weight: 900 }); g.restore();
  const bell = clamp((t - 1.6) / 0.3); g.save(); g.translate(E.W - 90, E.H * 0.5); g.rotate(Math.sin(t * 12) * 0.2 * bell); g.globalAlpha = bell; circle(g, 0, 8, 28, '#ffd47e'); rr(g, -32, 18, 64, 12, 6); g.fillStyle = '#ffd47e'; g.fill(); circle(g, 0, 38, 9, '#ffd47e'); g.restore();
  drawFigure(g, { x: E.W * 0.5, y: E.H * 0.96, s: 1.6, facing: 1, outfit: MAX2, pose: breathe(POSES.wave, t, 1), expr: 'smile', rim: { color: '#ff9a7a', dir: [0, 1], w: 5 } });
} });

// 05_yard.js — s18–s23: двор и батут, съёмка, просмотры, слава, магазин, реклама.
import { E, V, registerShot, mood, S, layer, blurLayer, veil, ease, prog, clamp, lerp, seg, circle, glow, alpha, shade, mix, rr, text, FONTS, backdrop, linGrad, rng, shake } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { camPath, camAdd, drift, travel, spring, impact, squashAt, fg, kText } from '/engine/motion.js';
import { yard, trampoline } from '../sets/yard.js';
import { shop } from '../sets/shop.js';
import { heart } from '../sets/props.js';
import { MAX, JAKE, ZOE, KID, FAN } from '../cast.js';

// батут: возвращает {h (высота над матом), press 0..1}
function bounce(t, tH, drop = 760) {
  if (t < tH) { const u = (tH - t) / tH; return { h: drop * u * u, press: 0 }; }
  let ts = tH, v = 2100; const G = 6000;
  for (let n = 0; n < 5; n++) {
    const dt = t - ts, flight = 2 * v / G, pressLen = 0.17;
    if (dt < pressLen) return { h: 0, press: Math.sin(clamp(dt / pressLen) * Math.PI) };
    const fd = dt - pressLen * 0.5; if (fd < flight) return { h: v * fd - 0.5 * G * fd * fd, press: 0 };
    ts += pressLen * 0.5 + flight; v *= 0.62;
  }
  return { h: 0, press: 0 };
}

// s18 — «второй этаж и батут.» СМЭШ-КАТ: низкий дом, батут, герой отскакивает
registerShot('s18', { draw(g, t, info) {
  const imp = impact(t, 0.3, { amp: 22, decay: 7 }), cam = { z: 1.0, x: imp.x, y: imp.y, r: imp.r };
  const { GY, M, CX } = yard(g, t, cam), tx = CX + 300, b = bounce(t, 0.3), sag = 70 * b.press, matY = GY - 92 + sag;
  layer(g, cam, 1, (g) => {
    trampoline(g, tx, GY, sag, M);
    squashAt(g, tx, matY, 0.16 * b.press, (g) => drawFigure(g, { x: tx, y: matY - b.h, s: V(1.5, 1.7), facing: 1, outfit: MAX, rot: b.h > 20 ? Math.sin(t * 6) * 0.25 : 0, pose: b.h > 20 ? POSES.jump : POSES.crouch, expr: b.press > 0 || b.h > 20 ? 'surprised' : 'shocked', rim: { color: M.rim, dir: [0, -1], w: 5 }, shadow: false }));
    FX.pool(g, tx, GY + 24, 220 * (1 - Math.min(0.6, b.h / 800)), 30, M.practical, 0.18);
  });
  const top = GY - V(520, 640);
  UI.dimension(g, t, { x1: CX - 120, y1: top, x2: CX - 120, y2: GY, str: '2 ЭТАЖА', start: 0.45 });
  UI.callout(g, t, { at: [tx - 40, GY - 140], to: [tx + 250, GY - 380], str: 'БАТУТ', start: 0.7 });
  FX.dust(g, t, { count: 24, color: '#ffe2bd', a: 0.3 });
} });

function phoneDraw(g, x, y, s, rec, t) {
  g.save(); g.translate(x, y); g.scale(s, s);
  rr(g, -90, -170, 180, 340, 28); g.fillStyle = '#111018'; g.fill(); rr(g, -78, -156, 156, 312, 20); g.fillStyle = '#1b2236'; g.fill();
  if (rec) { const on = Math.sin(t * 6) > -0.2; if (on) circle(g, -50, -128, 9, '#ff3b30'); text(g, 'REC', -20, -128, { size: 24, color: '#ff6b5a', font: FONTS.ui, weight: 900, align: 'left' }); }
  g.restore();
}
// s19 — «Друзья всё снимали.» друзья с телефонами, Макс прыгает
registerShot('s19', { draw(g, t, info) {
  const cam = camAdd({ z: lerp(1.04, 1.12, t / info.dur), x: lerp(0, -80, t / info.dur), y: 0 }, drift(t, 4, 3));
  const { GY, M, CX } = yard(g, t, cam), tx = CX - 220, b = bounce(t + 0.5, 0.3, 0), s = V(1.5, 1.7), rim = { color: M.rim, dir: [0, -1], w: 5 };
  const h = Math.abs(Math.sin(t * 4.6)) * 340, press = h < 30 ? 1 - h / 30 : 0, sag = 60 * press, matY = GY - 92 + sag;
  layer(g, cam, 1, (g) => {
    trampoline(g, tx, GY, sag, M);
    drawFigure(g, { x: tx, y: matY - h, s, facing: 1, outfit: MAX, rot: Math.sin(t * 4.6) * 0.15, pose: h > 20 ? POSES.cheer : POSES.crouch, expr: h > 20 ? 'joy' : 'smile', rim, shadow: false });
    drawFigure(g, { x: CX + 420, y: GY, s, facing: -1, outfit: JAKE, pose: POSES.phone, prop: 'phone', expr: 'happy', rim, blink: (t % 3.2) > 3.1 });
    drawFigure(g, { x: CX + 600, y: GY, s, facing: -1, outfit: ZOE, pose: posesAt(t, [[0, POSES.phone], [0.5, POSES.cheer]]), prop: 'phone', expr: 'joy', rim, blink: (t % 2.9) > 2.8 });
  });
  fg(g, cam, (g) => phoneDraw(g, 280, GY - 40, 2.6, true, t), { depth: 1.8, blur: 12 });
  FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3 });
} });

// s20 — «Видео набрало десять миллионов просмотров.» телефон + счётчик + сердечки
registerShot('s20', { draw(g, t, info) {
  const M = mood('interiorCool'), ui = S().ui; backdrop(g, M.sky); g.fillStyle = alpha('#0a0f20', 0.55); g.fillRect(0, 0, E.W, E.H); glow(g, E.W * 0.3, E.H * 0.5, 700, '#6aa0ff', 0.16);
  const k = spring(t, 0.05, { freq: 2.0, damp: 0.55 }), px = E.W * 0.3, py = E.H * 0.5, w = 380, h = 780;
  g.save(); g.translate(px, py + 18 * Math.sin(t * 1.4)); g.scale(k, k);
  rr(g, -w / 2, -h / 2, w, h, 56); g.fillStyle = '#0d0f17'; g.fill(); rr(g, -w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 44); g.fillStyle = '#1a2036'; g.fill();
  g.save(); rr(g, -w / 2 + 14, -h / 2 + 130, w - 28, 330, 18); g.clip();
  g.fillStyle = linGrad(g, 0, -h / 2 + 130, 0, -h / 2 + 460, [mood('dusk').sky[0], mood('dusk').sky[2], mood('dusk').floor]); g.fillRect(-w / 2, -h / 2 + 130, w, 340);
  g.fillStyle = shade(mood('dusk').wall, -0.4); g.fillRect(-w / 2 + 14, -h / 2 + 250, 130, 210);
  const hh = Math.abs(Math.sin(t * 4.6)) * 120; seg(g, [[60, -h / 2 + 440], [60, -h / 2 + 330 - hh]], 7, '#0f0c14'); circle(g, 60, -h / 2 + 316 - hh, 13, '#0f0c14');
  g.restore();
  g.fillStyle = 'rgba(255,255,255,.2)'; rr(g, -w / 2 + 28, -h / 2 + 490, w - 56, 8, 4); g.fill(); g.fillStyle = '#ff3b30'; rr(g, -w / 2 + 28, -h / 2 + 490, (w - 56) * prog(t, 0, info.dur), 8, 4); g.fill();
  for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(255,255,255,.14)'; rr(g, -w / 2 + 28, -h / 2 + 540 + i * 62, (w - 56) * (i ? 0.7 : 1), 24, 12); g.fill(); }
  g.restore();
  const v = Math.round(10000000 * ease.out(prog(t, 0.25, 1.75))), str = String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  text(g, str, E.W * 0.68, E.H * 0.45, { size: V(150, 110), color: ui.gold, glow: 36, font: FONTS.ui, weight: 900 });
  kText(g, t, 'ПРОСМОТРОВ', E.W * 0.68, E.H * 0.45 + V(130, 100), { start: 0.5, mode: 'rise', size: V(64, 50), color: ui.cream, glow: 18 });
  for (let i = 0; i < 9; i++) { const t0 = 0.4 + i * 0.2, tt = t - t0; if (tt < 0) continue; heart(g, E.W * (0.16 + 0.28 * ((i * 0.37) % 1)) + Math.sin(tt * 4 + i) * 20, py + 250 - tt * 300, 0.9 + 0.3 * ((i * 0.53) % 1), '#ff4d6d', clamp(1 - tt / 1.2)); }
} });

// s21 — «Макс стал знаменитым.» толпа с фотовспышками
registerShot('s21', { draw(g, t, info) {
  const k = travel(t, 0, info.dur), cam = camAdd({ z: lerp(1.08, 1.22, k), x: lerp(-60, 60, k), y: 20 }, drift(t, 4, 7));
  const { GY, M, CX } = yard(g, t, cam), s = V(1.5, 1.7), rim = { color: M.rim, dir: [0, -1], w: 5 };
  layer(g, cam, 1, (g) => {
    FX.pool(g, CX, GY + 26, 300, 44, '#ffe9b8', 0.35);
    const fans = [-620, -430, -250, 260, 440, 640];
    fans.forEach((dx, i) => drawFigure(g, { x: CX + dx, y: GY + (i % 2) * 14, s: s * (0.9 + (i % 3) * 0.06), facing: dx < 0 ? 1 : -1, outfit: FAN, pose: i % 2 ? POSES.phone : POSES.cheer, prop: i % 2 ? 'phone' : undefined, expr: 'awe', rim, shadow: true, blink: (t % (2.6 + i * 0.3)) > 2.5 }));
    drawFigure(g, { x: CX, y: GY, s: s * 1.05, facing: 1, outfit: MAX, pose: breathe(posesAt(t, [[0, POSES.stand], [0.4, POSES.wave]]), t, 0.8), expr: 'joy', rim, blink: (t % 3.3) > 3.2 });
    for (let i = 0; i < 14; i++) { const f = (t * 2.6 + i * 0.37) % 1; if (f < 0.1) FX.sparkle(g, CX + (((i * 197) % 1500) - 750), GY - 120 - ((i * 83) % 330), 90 * (1 - f * 8), '#ffffff', 0.95); }
  });
  FX.lensStreak(g, E.W / 2, E.H * 0.4, E.W, '#ffe9b8', 0.18);
} });

// s22 — «Его узнавали в магазине.» малыш указывает пальцем
registerShot('s22', { draw(g, t, info) {
  const cam = camAdd({ z: lerp(1.05, 1.14, t / info.dur), x: lerp(-40, 40, t / info.dur), y: 10 }, drift(t, 4, 9));
  const { GY, M, CX } = shop(g, t, cam, { mood: 'dusk' }), s = V(1.5, 1.7), rim = { color: M.rim, dir: [0, -1], w: 5 };
  layer(g, cam, 1, (g) => {
    drawFigure(g, { x: CX - 260, y: GY, s, facing: 1, outfit: MAX, pose: breathe(POSES.relaxed, t, 1, 2), expr: 'smile', rim, blink: (t % 3.1) > 3 });
    drawFigure(g, { x: CX + 260, y: GY, s, facing: -1, outfit: KID, pose: posesAt(t, [[0, POSES.stand], [0.25, POSES.pointUp]]), expr: 'surprised', rim });
    const k = spring(t, 0.45, { freq: 2.3, damp: 0.5 }); if (k > 0) { g.save(); g.translate(CX + 250, GY - 470); g.scale(k, k); UI.bubble(g, 0, 0, { w: 110, h: 100, str: '!' }); g.restore(); }
  });
  FX.dust(g, t, { count: 22, color: '#ffe2bd', a: 0.3 });
} });

// s23 — «Ему предлагали рекламу.» рекламный щит, монеты
registerShot('s23', { draw(g, t, info) {
  const k = travel(t, 0, info.dur), cam = camAdd({ z: lerp(1.05, 1.16, k), x: lerp(40, -40, k), y: 20 }, drift(t, 4, 11));
  const { GY, M, CX } = yard(g, t, cam), s = V(1.5, 1.7), rim = { color: M.rim, dir: [0, -1], w: 5 };
  layer(g, cam, 1, (g) => {
    const bx = CX + 260, by = GY - V(640, 700), bw = 700, bh = 380;
    seg(g, [[bx - 220, GY], [bx - 220, by + bh]], 18, shade(M.dark, -0.3)); seg(g, [[bx + 220, GY], [bx + 220, by + bh]], 18, shade(M.dark, -0.3));
    rr(g, bx - bw / 2 - 14, by - 14, bw + 28, bh + 28, 18); g.fillStyle = shade(M.dark, -0.3); g.fill();
    g.save(); rr(g, bx - bw / 2, by, bw, bh, 10); g.clip(); g.fillStyle = linGrad(g, bx - bw / 2, by, bx + bw / 2, by + bh, ['#ffd47e', '#ff9a5a', '#d64a33']); g.fillRect(bx - bw / 2, by, bw, bh);
    g.fillStyle = 'rgba(255,255,255,.14)'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t * 0.2; g.beginPath(); g.moveTo(bx, by + bh); g.arc(bx, by + bh, 700, a, a + 0.13); g.fill(); }
    const kk = spring(t, 0.15, { freq: 2.2, damp: 0.5 }); drawFigure(g, { x: bx, y: by + bh - 8, s: 1.25 * kk, facing: 1, outfit: MAX, pose: POSES.cheer, expr: 'joy', rim: { color: '#fff', dir: [0, -1], w: 4 }, shadow: false });
    g.restore();
    for (const sx of [-1, 1]) glow(g, bx + sx * (bw / 2 + 20), by - 40, 160, '#fff1c8', 0.5);
    drawFigure(g, { x: CX - 300, y: GY, s, facing: 1, outfit: MAX, pose: breathe(POSES.crossArms, t, 1, 4), expr: 'smirk', rim });
  });
  for (let i = 0; i < 10; i++) { const t0 = 0.3 + i * 0.13, tt = t - t0; if (tt < 0) continue; const kk = spring(tt, 0, { freq: 2.4, damp: 0.5 });
    g.save(); g.translate(E.W * (0.52 + 0.26 * ((i * 0.41) % 1)), E.H * 0.55 - tt * 160 - ((i * 53) % 140)); g.scale(kk, kk); g.globalAlpha = clamp(1.2 - tt / 1.2);
    circle(g, 0, 0, 40, '#ffd47e'); g.strokeStyle = '#c8921e'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 40, 0, 7); g.stroke(); text(g, '$', 0, 3, { size: 52, color: '#9a6a12', font: FONTS.ui, weight: 900 }); g.restore(); }
} });

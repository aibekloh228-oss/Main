// 04_days47.js — s19–s26: «ДЕНЬ 4 · ПОИСК», бег, «ДЕНЬ 7 · ПОЛДЕНЬ».
import { E, V, registerShot, mood, S, FONTS, layer, blurLayer, veil, ease, prog, clamp, lerp, seg, circle, ring, rr, glow, alpha, shade, mix, text, backdrop, linGrad, rng, shake } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { camPath, camAdd, drift, travel, spring, impact, kText } from '/engine/motion.js';
import { street } from '../sets/city.js';
import { room } from '../sets/room.js';
import { cardBG, dayTag, pillTag, digital, at } from '../sets/props2.js';
import { headerShot } from './02_day1.js';
import { MAX, FAN } from '../cast.js';

registerShot('s19', headerShot(4, 'ПОИСК', 300));

// s20 — «Ты понимаешь страшную вещь:» шок крупным планом
registerShot('s20', { draw(g, t, info) {
  blurLayer(g, 14, (g) => street(g, t, { z: lerp(1.35, 1.5, t / info.dur), x: 140, y: -80 }, { mood: 'night' })); veil(g, '#08060e', 0.5);
  const M = mood('night'), imp = impact(t, 0.9, { amp: 12, decay: 7 });
  g.save(); g.translate(imp.x, imp.y); bigFace(g, E.W * 0.5, E.H * 0.58, V(320, 340) * (1 + 0.05 * t / info.dur), { outfit: MAX, expr: t < 0.9 ? 'worried' : 'shocked', look: [0, 0.2], rimColor: M.rim, rimSide: -1 }); g.restore();
  FX.dust(g, t, { count: 20, color: '#bcd0ff', a: 0.25 });
} });

// s21 — «прятаться на месте бесполезно:» Макс в тёмной комнате, кольца поиска
registerShot('s21', { draw(g, t, info) {
  const cam = camAdd({ z: lerp(1.02, 1.1, t / info.dur), x: 0, y: 10 }, drift(t, 3, 8));
  const { GY, CX, M, tableX } = room(g, t, cam, { mood: 'interiorCool' }), rim = { color: M.rim, dir: [-0.5, -0.5], w: 5 };
  layer(g, cam, 1, (g) => drawFigure(g, { x: CX + 120, y: GY + 14, s: V(1.5, 1.7), facing: -1, outfit: MAX, pose: breathe(POSES.sit, t, 1.4), expr: 'scared', rim, blink: (t % 2.6) > 2.5 }));
  for (let i = 0; i < 4; i++) { const f = (t * 0.6 + i / 4) % 1; g.save(); g.globalAlpha = (1 - f) * 0.5; g.lineWidth = 6; g.strokeStyle = '#ff6f61'; g.beginPath(); g.arc(CX + 120, GY - 80, 100 + f * 900, 0, 7); g.stroke(); g.restore(); }
  FX.dust(g, t, { count: 22, color: '#bcd0ff', a: 0.25 });
} });

// s22 — «С каждым часом радиус поиска растёт.» карта-чертёж с растущим кругом
registerShot('s22', { draw(g, t, info) {
  cardBG(g, t, 300); dayTag(g, t, 4, 'ПОИСК', 300); const ui = S().ui, [cx, cy] = at(0.34, 0.56, 0.5, 0.36), mw = V(0.68, 1), my0 = V(0.2, 0.14), my1 = V(0.96, 0.62);
  g.save(); g.strokeStyle = 'rgba(190,150,255,.16)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(0, E.H * (my0 + i * (my1 - my0) / 14)); g.lineTo(E.W * mw, E.H * (my0 + i * (my1 - my0) / 14)); g.stroke(); } for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(E.W * mw * i / 16, E.H * my0); g.lineTo(E.W * mw * i / 16, E.H * my1); g.stroke(); } g.restore();
  const q = rng(5); g.fillStyle = 'rgba(190,150,255,.2)'; for (let i = 0; i < 26; i++) g.fillRect(E.W * 0.02 + q() * E.W * (mw - 0.06), E.H * (my0 + 0.04) + q() * E.H * (my1 - my0 - 0.1), 30 + q() * 70, 24 + q() * 50);
  const steps = [[0.15, 120, '5 КМ'], [1.0, V(300, 250), '50 КМ'], [1.85, V(520, 440), '500 КМ']]; let r = 60, label = '5 КМ';
  steps.forEach(([t0, rr0, lb]) => { if (t >= t0) { r = lerp(r, rr0, 1); label = lb; } });
  const rad = steps.reduce((acc, [t0, rr0]) => (t >= t0 ? lerp(acc, rr0, spring(t, t0, { freq: 1.8, damp: 0.6 })) : acc), 60);
  g.save(); g.beginPath(); g.arc(cx, cy, rad, 0, 7); g.fillStyle = 'rgba(255,90,70,.14)'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#ff6f61'; g.stroke(); g.restore();
  const pin = spring(t, 0.05, { freq: 2.4, damp: 0.5 }); g.save(); g.translate(cx, cy); g.scale(pin, pin); circle(g, 0, -34, 22, '#fff'); g.beginPath(); g.moveTo(-15, -24); g.lineTo(0, 12); g.lineTo(15, -24); g.fillStyle = '#fff'; g.fill(); circle(g, 0, -34, 9, '#d64a33'); g.restore();
  const [lx, ly] = at(0.82, 0.4, 0.5, 0.64);
  text(g, 'РАДИУС ПОИСКА', lx, ly, { size: V(46, 40), color: ui.cream, font: FONTS.ui, weight: 900, spacing: 3 });
  const idx = steps.filter(([t0]) => t >= t0).length - 1; if (idx >= 0) { const k = spring(t, steps[idx][0], { freq: 2.4, damp: 0.5 }); g.save(); g.translate(lx, ly + V(0.16 * E.H, 0.075 * E.H)); g.scale(k, k); text(g, steps[idx][2], 0, 0, { size: V(130, 120), color: ui.accent, glow: 34, font: FONTS.ui, weight: 900 }); g.restore(); }
} });

// s23 — «Остаётся только одно — двигаться.» Макс бежит по ночной дороге
registerShot('s23', { draw(g, t, info) {
  const cam = { z: 1.06, x: t * 700, y: 20 }, { GY, CX, M } = street(g, t, cam, { mood: 'night' }), rim = { color: M.rim, dir: [-0.6, -0.5], w: 5 };
  layer(g, cam, 1, (g) => drawFigure(g, { x: CX + t * 700 + 0, y: GY + 50, s: V(1.6, 1.8), facing: 1, outfit: MAX, pose: walkPose(t * 9, { run: true }), expr: 'determined', rim, trail: { count: 4, dx: -48 } }));
  FX.speedLines(g, t, { cx: E.W * 0.7, cy: E.H * 0.55, count: 24, a: 0.14 }); FX.dust(g, t, { count: 24, color: '#bcd0ff', a: 0.3 });
} });

// s24 — «Всё время.» ноги на бегу, крупно
registerShot('s24', { draw(g, t, info) {
  blurLayer(g, 12, (g) => street(g, t, { z: 1.5, x: t * 1400, y: -40 }, { mood: 'night' })); veil(g, '#08060e', 0.45);
  const M = mood('night'), ph = t * 10;
  drawFigure(g, { x: E.W * 0.5, y: E.H * 0.98, s: V(3.6, 3.4), facing: 1, outfit: MAX, pose: walkPose(ph, { run: true }), expr: 'determined', rim: { color: M.rim, dir: [-0.6, -0.4], w: 8 }, shadow: false, trail: { count: 3, dx: -60 } });
  FX.speedLines(g, t, { cx: E.W * 0.6, cy: E.H * 0.6, count: 40, a: 0.2 }); const f = (t * 5) % 1; if (f < 0.2) FX.sparkle(g, E.W * 0.5 + 60, E.H * 0.97, 60 * (1 - f * 4), '#ffd9b0', 0.8);
} });

registerShot('s25', headerShot(7, 'ПОЛДЕНЬ', 355));

// s26 — «До полудня остаётся час.» Макс на холме, обратный отсчёт
registerShot('s26', { draw(g, t, info) {
  const M = mood('night'), ui = S().ui; backdrop(g, M.sky); FX.stars(g, t, { count: 130 }); FX.moon(g, E.W * 0.92, E.H * 0.12, 50);
  FX.skyline(g, { x: -40, y: E.H * 0.82, w: E.W + 80, minH: 100, maxH: 520, color: mix(M.sky[1], M.dark, 0.7), windowColor: alpha(M.practical, 0.7), lit: 0.4, seed: 17, minW: 36, maxW: 100 });
  glow(g, E.W * 0.6, E.H * 0.85, 900, M.practical, 0.2);
  g.fillStyle = shade(M.dark, -0.4); g.beginPath(); g.moveTo(-40, E.H); g.quadraticCurveTo(E.W * 0.22, E.H * 0.7, E.W * 0.46, E.H * 0.98); g.lineTo(E.W * 0.46, E.H + 10); g.closePath(); g.fill();
  const cam = { z: lerp(1.0, 1.1, t / info.dur), x: 0, y: 0 };
  drawFigure(g, { x: E.W * 0.2, y: E.H * 0.78, s: V(1.5, 1.7), facing: 1, outfit: MAX, pose: breathe(POSES.stand, t, 1.2), expr: 'nervous', rim: { color: M.rim, dir: [0.6, -0.6], w: 5 } });
  const s = Math.floor(t * 8); const sec = 59 - (s % 60); digital(g, '00:59:' + String(Math.max(0, sec)).padStart(2, '0'), E.W * 0.62, E.H * 0.2, V(120, 90), ui.accent, { glow: 36 });
  kText(g, t, 'ДО ОХОТЫ', E.W * 0.62, E.H * 0.2 + V(100, 80), { start: 0.3, mode: 'rise', size: V(52, 42), color: ui.cream, glow: 18 });
} });

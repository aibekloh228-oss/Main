// 02_faces.js — лица Макса, друзья, пицца: s05–s09, s13, s24.
import { E, V, registerShot, mood, S, layer, blurLayer, veil, ease, prog, clamp, lerp, seg, circle, glow, alpha, shade, mix, rr, talkAmount, backdrop, linGrad, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { camPath, camAdd, drift, travel, spring, impact, kText, fg } from '/engine/motion.js';
import { roof } from '../sets/roof.js';
import { yard } from '../sets/yard.js';
import { pizza } from '../sets/props.js';
import { MAX, JAKE, ZOE } from '../cast.js';

const R = () => V(300, 330);
function faceShot(g, t, info, o) {                      // универсальный кадр «гигантское лицо» на размытой крыше
  const M = mood('dusk'); const z = lerp(1.35, 1.5, t / info.dur);
  blurLayer(g, 14, (g) => roof(g, t, { z, x: 200, y: -100 })); veil(g, '#120a10', o.veil ?? 0.4);
  const sh = o.imp ? impact(t, o.imp, { amp: 14, decay: 7 }) : { x: 0, y: 0, r: 0, sq: 0 };
  g.save(); g.translate(sh.x, sh.y);
  bigFace(g, o.cx ?? E.W * 0.62, (o.cy ?? E.H * 0.58) + 6 * Math.sin(t * 2.2), R() * (1 + 0.05 * t / info.dur) * (o.sc ?? 1), { outfit: MAX, expr: o.expr, talk: o.talk, blink: o.blink, look: o.look, rimColor: M.rim, rimSide: -1, tilt: o.tilt });
  g.restore(); FX.dust(g, t, { count: 24, color: '#ffe2bd', a: 0.25 });
  return M;
}

// s05 — «Это Макс. И Макс боится высоты.»
registerShot('s05', { draw(g, t, info) {
  faceShot(g, t, info, { expr: t < 1.3 ? 'worried' : 'scared', look: [0.2, 0.55] });
  const ui = S().ui, x = E.W * 0.22;
  kText(g, t, 'МАКС', x, E.H * 0.36, { start: 0.15, mode: 'drop', size: V(160, 120), color: ui.gold, glow: 40 });
  kText(g, t, 'БОИТСЯ ВЫСОТЫ', x, E.H * 0.36 + V(120, 100), { start: 1.05, mode: 'rise', size: V(58, 46), color: ui.accent, glow: 24 });
} });

// s06 — «Друзья поспорили, что он не прыгнет.» друзья указывают, Макс у края
registerShot('s06', { draw(g, t, info) {
  const k = travel(t, 0, info.dur), cam = camAdd({ z: lerp(1.04, 1.16, k), x: lerp(-170, -40, k), y: 40 }, drift(t, 4, 5));
  const { GY, M, ledgeX } = roof(g, t, cam), s = V(1.5, 1.7), rim = { color: M.rim, dir: [-0.2, -1], w: 5 };
  layer(g, cam, 1, (g) => {
    drawFigure(g, { x: ledgeX - 170, y: GY, s, facing: 1, outfit: MAX, pose: breathe(POSES.crossArms, t, 1, 2), expr: 'nervous', rim });
    drawFigure(g, { x: ledgeX - 700, y: GY, s, facing: 1, outfit: JAKE, pose: posesAt(t, [[0, POSES.stand], [0.25, POSES.point]]), expr: 'smirk', rim, blink: (t % 3.1) > 3.0 });
    drawFigure(g, { x: ledgeX - 520, y: GY, s, facing: 1, outfit: ZOE, pose: posesAt(t, [[0, POSES.stand], [0.45, POSES.point]]), expr: t > 0.8 ? 'smirk' : 'surprised', rim, blink: (t % 2.7) > 2.6 });
  });
  FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3 });
} });

// s07 — «Ставка — пицца на месяц.» векторная пицца вращается, кусок вынимается
registerShot('s07', { draw(g, t, info) {
  const M = mood('void'), ui = S().ui; backdrop(g, M.sky);
  glow(g, E.W * 0.3, E.H * 0.5, 620, '#ffb13a', 0.2); FX.rings(g, E.W * 0.3, E.H * 0.5, t, { count: 3, r0: 260, r1: 640, speed: 0.7, color: '#ffcf80', a: 0.25 });
  const k = spring(t, 0.05, { freq: 2.0, damp: 0.5 });
  g.save(); g.translate(E.W * 0.3, E.H * 0.52); g.scale(k, k); pizza(g, 0, 0, V(310, 300), -0.6 + t * 0.35, { slice: 150 * Math.max(0, spring(t, 0.7, { freq: 2.4, damp: 0.5 })) }); g.restore();
  FX.sparkle(g, E.W * 0.3 + 160, E.H * 0.34, 40 + 10 * Math.sin(t * 8), '#fff6dc', 0.8);
  kText(g, t, 'ПИЦЦА', E.W * 0.72, E.H * 0.38, { start: 0.2, mode: 'drop', size: V(170, 130), color: ui.gold, glow: 40 });
  kText(g, t, 'НА МЕСЯЦ', E.W * 0.72, E.H * 0.38 + V(150, 120), { start: 0.85, mode: 'slam', size: V(90, 70), color: ui.accent, glow: 24 });
} });

// s08 — «Макс сглотнул.» крупно, капля пота, толчок на глотке
registerShot('s08', { draw(g, t, info) {
  const M = faceShot(g, t, info, { expr: 'scared', imp: 0.5, cx: E.W * 0.5, look: [0, 0.4], sc: 1.12 });
  const dy = 80 * t * t * 3, a = clamp(1 - t / 1.0);
  g.save(); g.globalAlpha = a; g.fillStyle = '#9fd8ff'; const x = E.W * 0.5 - R() * 0.78, y = E.H * 0.5 + dy;
  g.beginPath(); g.moveTo(x, y - 30); g.quadraticCurveTo(x + 22, y + 6, x, y + 22); g.quadraticCurveTo(x - 22, y + 6, x, y - 30); g.fill(); g.restore();
} });

// s09 — «И сказал: давайте.» говорит, реплика в облаке
registerShot('s09', { draw(g, t, info) {
  faceShot(g, t, info, { expr: 'determined', talk: talkAmount(info.globalT, 12.9, 13.75), cx: E.W * 0.64, look: [-0.2, 0] });
  const k = spring(t, 0.85, { freq: 2.2, damp: 0.5 });
  if (k > 0) { g.save(); g.translate(E.W * 0.26, E.H * 0.3); g.scale(k, k); g.rotate(-0.05); UI.bubble(g, 0, 0, { w: V(560, 480), h: V(190, 170), str: 'ДАВАЙТЕ!' }); g.restore(); }
} });

// s13 — «Он закрыл глаза…» глаза закрыты, медленный наезд
registerShot('s13', { draw(g, t, info) {
  faceShot(g, t, info, { expr: 'sleepy', cx: E.W * 0.5, sc: 1.1, veil: 0.5 });
  glow(g, E.W * 0.5, E.H * 0.5, 700, '#8aa0ff', 0.08);
} });

// s24 — «Но есть проблема.» улыбка гаснет
registerShot('s24', { draw(g, t, info) {
  faceShot(g, t, info, { expr: t < 0.4 ? 'smile' : 'worried', cx: E.W * 0.5, sc: 1.08, look: [0.3, -0.3] });
} });

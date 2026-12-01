// 04_fall.js — s14–s17: прыжок, падение, «вся жизнь пролетела», земля приближается.
import { E, V, registerShot, mood, S, layer, blurLayer, veil, ease, prog, clamp, lerp, seg, circle, glow, alpha, shade, mix, rr, backdrop, linGrad, rng, shake } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, soccerBall } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { camPath, camAdd, drift, travel, spring, impact } from '/engine/motion.js';
import { roof } from '../sets/roof.js';
import { cake, heart, pizza, fallBG } from '../sets/props.js';
import { MAX } from '../cast.js';

// s14 — «…и прыгнул.» разбег, толчок, полёт за край
registerShot('s14', { draw(g, t, info) {
  const cam = camAdd(camPath(t, [[0, { z: 1.25, x: 20, y: 40 }], [info.dur, { z: 1.0, x: 170, y: 150 }]]), drift(t, 3, 4));
  const { GY, M, ledgeX } = roof(g, t, cam), tJ = 0.55, dt = Math.max(0, t - tJ);
  const x0 = ledgeX - 170, x = x0 + 640 * dt, off = -300 * dt + 0.5 * 4400 * dt * dt;
  layer(g, cam, 1, (g) => drawFigure(g, { x, y: GY + off, s: V(1.5, 1.9), facing: 1, outfit: MAX, rot: 0.95 * prog(dt, 0, 0.45),
    pose: posesAt(t, [[0, POSES.stand], [0.28, POSES.ready], [tJ - 0.02, POSES.crouch], [tJ + 0.06, POSES.jump], [tJ + 0.22, POSES.fall]], 0.12),
    expr: t < tJ + 0.1 ? 'sleepy' : 'shocked', rim: { color: M.rim, dir: [-0.2, -1], w: 5 }, trail: dt > 0.1 ? { count: 3, dx: -34 } : undefined }));
  if (dt > 0) FX.speedLines(g, t, { cx: E.W * 0.55, cy: E.H * 0.6, count: 26, a: 0.18 * clamp(dt / 0.2) });
} });

// s15 — «Падал долго.» вертикальное падение вдоль фасада
registerShot('s15', { draw(g, t, info) {
  const [sx, sy] = shake(t, 7, 28, 2); g.save(); g.translate(sx, sy);
  fallBG(g, t + 0.3, 3000);
  const M = mood('dusk'), s = V(1.9, 2.0);
  drawFigure(g, { x: E.W * 0.6, y: E.H * 0.62 + Math.sin(t * 9) * 10, s, facing: 1, outfit: MAX, rot: 0.6 + t * 0.9, pose: POSES.fall, expr: 'shocked', rim: { color: M.rim, dir: [-0.6, -0.6], w: 5 }, shadow: false });
  FX.speedLines(g, t, { cx: E.W * 0.6, cy: E.H * 0.62, count: 40, a: 0.22 });
  g.restore();
} });

// s16 — «Он успел вспомнить всю жизнь.» замедление, пузыри воспоминаний
registerShot('s16', { draw(g, t, info) {
  const M = mood('dusk'), ui = S().ui, CX = E.W / 2, CY = E.H * 0.55;
  backdrop(g, M.sky); g.fillStyle = alpha('#0a0714', 0.5); g.fillRect(0, 0, E.W, E.H);
  glow(g, CX, CY, 760, '#9aa8ff', 0.16); FX.rings(g, CX, CY, t, { count: 3, r0: 120, r1: 520, speed: 0.45, color: '#cfd8ff', a: 0.35 });
  const q = rng(8); g.save(); g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 46; i++) circle(g, q() * E.W, ((q() * E.H) - t * 14 + E.H) % E.H, 2 + q() * 3, 'rgba(255,255,255,.35)'); g.restore();
  drawFigure(g, { x: CX, y: CY + 100 + Math.sin(t * 1.6) * 14, s: V(1.7, 1.9), facing: 1, outfit: MAX, rot: 0.3 + 0.4 * t / info.dur, pose: breathe(POSES.fall, t, 0.6), expr: t < 1.0 ? 'awe' : 'smile', rim: { color: M.rim, dir: [0, -1], w: 5 }, shadow: false });
  const orbs = [[0.22, 0.34, 'cake'], [0.79, 0.3, 'ball'], [0.18, 0.74, 'pizza'], [0.82, 0.72, 'heart']];
  orbs.forEach(([fx, fy, kind], i) => {
    const k = spring(t, 0.15 + i * 0.42, { freq: 2.0, damp: 0.5 }); if (k <= 0) return;
    const x = E.W * fx, y = E.H * fy + Math.sin(t * 1.4 + i) * 12, r = V(150, 130);
    g.save(); g.translate(x, y); g.scale(k, k);
    circle(g, 0, 0, r, 'rgba(255,255,255,.11)'); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke();
    glow(g, 0, 0, r * 1.4, '#cfd8ff', 0.2);
    if (kind === 'cake') cake(g, 0, 28, 1.05, t); else if (kind === 'ball') soccerBall(g, 0, 0, 70, t * 1.2); else if (kind === 'pizza') pizza(g, 0, 0, 80, t * 0.5, { slice: 14 }); else heart(g, 0, 8, 2.4, '#ff4d6d');
    g.restore(); });
  UI.badge(g, { str: '0.25x', color: ui.gold });
} });

// s17 — «А внизу…» земля поднимается, огни растут
registerShot('s17', { draw(g, t, info) {
  const M = mood('dusk'), k = ease.in(prog(t, 0, info.dur)), CX = E.W / 2;
  const [sx, sy] = shake(t, 4 + 12 * k, 30, 5); g.save(); g.translate(sx, sy);
  backdrop(g, M.sky); g.fillStyle = alpha('#0a0714', 0.62); g.fillRect(0, 0, E.W, E.H);
  const gy = E.H * (1.25 - 0.46 * k); g.fillStyle = linGrad(g, 0, gy, 0, E.H, [alpha(M.practical, 0.5), alpha(M.dark, 0.95)]); g.fillRect(0, gy, E.W, E.H - gy + 4);
  glow(g, CX, gy, 700, M.practical, 0.28);
  const q = rng(15); for (let i = 0; i < 140; i++) { const x = q() * E.W, y = gy + q() * (E.H - gy + 80), s = 3 + k * 7 * (0.3 + q()); g.fillStyle = alpha(i % 4 ? M.practical : '#ff7a5a', 0.4 + q() * 0.5); g.fillRect(x, y, s, s); }
  drawFigure(g, { x: CX, y: E.H * 0.42 + 40 * k, s: V(1.6, 1.9), facing: 1, outfit: MAX, rot: 0.35 + t * 0.4, pose: POSES.fall, expr: 'scared', rim: { color: M.rim, dir: [0, 1], w: 5 }, shadow: false });
  FX.speedLines(g, t, { cx: CX, cy: E.H * 0.42, count: 30, a: 0.14 + 0.1 * k });
  g.restore();
} });

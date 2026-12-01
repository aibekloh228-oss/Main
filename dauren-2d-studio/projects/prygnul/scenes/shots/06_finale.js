// 06_finale.js — s25 «С настоящей высоты» (подъём по небоскрёбу) и s26 конечный экран.
import { E, V, registerShot, mood, S, layer, blurLayer, veil, ease, prog, clamp, lerp, seg, circle, glow, alpha, shade, mix, rr, text, FONTS, backdrop, linGrad, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { camPath, camAdd, drift, travel, spring, kText } from '/engine/motion.js';
import { yard } from '../sets/yard.js';
import { tower } from '../sets/props.js';
import { MAX, JAKE, ZOE, CAST } from '../cast.js';

// s25 — «Теперь друзья просят прыгнуть снова. С настоящей высоты.» камера уезжает вверх по башне
registerShot('s25', { draw(g, t, info) {
  const k = travel(t, 0.5, info.dur - 0.1, { accel: 0.3, brake: 0.5 }), cam = { z: lerp(1.1, 0.9, k), x: 0, y: -2500 * k };
  const M = mood('dusk'), GY = E.H * V(0.8, 0.68), CX = E.W / 2, s = V(1.4, 1.6), rim = { color: M.rim, dir: [0, -1], w: 5 };
  layer(g, cam, 0.1, (g) => { backdrop(g, M.sky); });
  g.fillStyle = alpha('#0a1030', 0.6 * k); g.fillRect(0, 0, E.W, E.H);
  layer(g, cam, 0.5, (g) => { for (let i = 0; i < 6; i++) FX.clouds(g, { y: GY - 500 - i * 380, h: 160, color: '#ffd9b0', a: 0.16, seed: 20 + i, count: 4 }); });
  layer(g, cam, 0.85, (g) => FX.skyline(g, { x: -E.W, y: GY, w: E.W * 3, minH: 100, maxH: 420, color: mix(M.sky[1], M.dark, 0.75), windowColor: alpha(M.practical, 0.45), lit: 0.2, seed: 14 }));
  layer(g, cam, 1, (g) => {
    g.fillStyle = linGrad(g, 0, GY, 0, GY + 500, [shade(M.floor, -0.1), shade(M.dark, -0.25)]); g.fillRect(-E.W, GY, E.W * 3, 3000);
    tower(g, CX + 380, GY, 560, 3400, M, t);
    drawFigure(g, { x: CX - 420, y: GY, s, facing: 1, outfit: JAKE, pose: POSES.pointUp, expr: 'happy', rim });
    drawFigure(g, { x: CX - 240, y: GY, s, facing: 1, outfit: ZOE, pose: POSES.pointUp, expr: 'joy', rim });
    drawFigure(g, { x: CX - 20 + Math.sin(t * 40) * 3, y: GY, s, facing: 1, outfit: MAX, pose: breathe(POSES.handsOnHead, t, 1, 5), expr: 'scared', rim });
  });
  FX.dust(g, t, { count: 28, color: '#ffe2bd', a: 0.25 });
} });

// s26 — конечный экран: вопрос, пузырь комментария, кнопка подписки, весь каст
registerShot('s26', { draw(g, t, info) {
  const M = mood('dusk'), ui = S().ui;
  g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#1b1426', '#2a1a2e', '#4a2a2a']); g.fillRect(0, 0, E.W, E.H);
  glow(g, E.W / 2, E.H * 0.98, E.W * 0.5, '#ff9a5a', 0.32); FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3 });
  const a = ease.out(prog(t, 0.15, 0.7)), qs = spring(t, 0.1, { freq: 2.0, damp: 0.55 });
  g.save(); g.translate(E.W / 2, E.H * 0.25); g.scale(0.9 + 0.1 * qs, 0.9 + 0.1 * qs);
  text(g, 'А ты бы прыгнул?', 0, 0, { size: V(160, 100), font: FONTS.serif, weight: 900, italic: true, color: ui.cream, alpha: a, glow: 26, glowColor: 'rgba(255,170,90,.55)' }); g.restore();
  const k1 = spring(t, 0.6, { freq: 2.2, damp: 0.5 }), k2 = spring(t, 0.95, { freq: 2.2, damp: 0.5 }), pulse = 1 + 0.035 * Math.sin(t * 7);
  g.save(); g.translate(E.W / 2 - 330, E.H * 0.5); g.scale(k1, k1); UI.bubble(g, 0, 0, { w: 250, h: 140 }); g.restore();
  g.save(); g.translate(E.W / 2 + 110, E.H * 0.5); g.scale(k2 * pulse, k2 * pulse); rr(g, -270, -66, 540, 132, 66); g.fillStyle = '#e0302a'; g.shadowColor = '#e0302a'; g.shadowBlur = 40; g.fill(); g.shadowBlur = 0;
  text(g, 'ПОДПИСАТЬСЯ', 20, 4, { size: 54, color: '#fff', font: FONTS.ui, weight: 900 }); g.restore();
  const bell = clamp((t - 1.3) / 0.3); g.save(); g.translate(E.W / 2 + 440, E.H * 0.5); g.rotate(Math.sin(t * 12) * 0.2 * bell); g.globalAlpha = bell; circle(g, 0, 8, 30, '#ffd47e'); rr(g, -34, 20, 68, 12, 6); g.fillStyle = '#ffd47e'; g.fill(); circle(g, 0, 40, 9, '#ffd47e'); g.restore();
  CAST.forEach((of, i) => { const k = ease.out(prog(t, 0.3 + i * 0.1, 0.8 + i * 0.1)); drawFigure(g, { x: E.W / 2 + (i - 1) * 300, y: E.H * 0.93 + (1 - k) * 60, s: V(1.7, 1.2), facing: 1, outfit: of, pose: breathe(i === 1 ? POSES.wave : POSES.relaxed, t, 1, i), expr: 'smile', alpha: k, rim: { color: M.rim, dir: [0, 1], w: 5 } }); });
} });

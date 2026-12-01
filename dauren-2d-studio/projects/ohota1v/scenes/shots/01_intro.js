// 01_intro.js — s01–s08: хук (толпа, часы, плакат), 8 млрд, миллиард долларов, неделя.
import { E, V, registerShot, mood, S, FONTS, layer, blurLayer, veil, ease, prog, clamp, lerp, seg, circle, ring, rr, glow, alpha, shade, mix, text, backdrop, linGrad, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose, bigFace } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { camPath, camAdd, drift, travel, spring, impact, kText, fg } from '/engine/motion.js';
import { street } from '../sets/city.js';
import { cardBG, globe, bills, calendar, digital, analogClock, pillTag, at } from '../sets/props2.js';
import { MAX, FAN } from '../cast.js';

const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const faceBG = (g, t, info, mname = 'dusk', z0 = 1.3) => { blurLayer(g, 14, (g) => street(g, t, { z: lerp(z0, z0 + 0.15, t / info.dur), x: 120, y: -80 }, { mood: mname })); veil(g, '#0a0710', 0.4); };

// s01 — «Представь: завтра в полдень…» Макс идёт в толпе, закат
registerShot('s01', { draw(g, t, info) {
  const cam = camAdd(camPath(t, [[0, { z: 1.0, x: -120, y: 30 }], [info.dur, { z: 1.12, x: 80, y: 0 }]]), drift(t, 4, 2));
  const { GY, CX, M } = street(g, t, cam, { mood: 'dusk' }), rim = { color: M.rim, dir: [0, -1], w: 5 };
  const q = rng(4), figs = [];
  for (let i = 0; i < 16; i++) { const dir = q() < 0.5 ? 1 : -1, d = q(), x0 = CX - 1100 + q() * 2200, s = V(1.1, 1.3) * (0.8 + d * 0.4), y = GY + 12 + d * 50; figs.push({ dir, x: x0 + dir * t * 150 * s, y, s, ph: t * 5.6 + q() * 6 }); }
  figs.sort((a, b) => a.y - b.y);
  layer(g, cam, 1, (g) => { figs.forEach((f) => drawFigure(g, { x: f.x, y: f.y, s: f.s, facing: f.dir, outfit: FAN, pose: walkPose(f.ph), expr: 'neutral', rim })); drawFigure(g, { x: CX + t * 150 * 1.3, y: GY + 30, s: V(1.3, 1.5), facing: 1, outfit: MAX, pose: walkPose(t * 5.6), expr: 'neutral', rim }); });
  FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3 }); FX.lensStreak(g, E.W * 0.3, E.H * 0.3, E.W, '#ffe0b0', 0.14);
} });

// s02 — «…завтра в полдень весь мир узнаёт твоё лицо.» часы и плакат «РАЗЫСКИВАЕТСЯ»
registerShot('s02', { draw(g, t, info) {
  cardBG(g, t, 225); const ui = S().ui, k = spring(t, 0.05, { freq: 2.0, damp: 0.55 });
  { const [cx, cy] = at(0.28, 0.54, 0.5, 0.3); g.save(); g.translate(cx, cy); g.scale(k, k); analogClock(g, 0, 0, V(300, 250), 719 + ease.inOut(prog(t, 0.2, 1.5))); g.restore(); }
  { const [zx, zy] = at(0.28, 0.14, 0.5, 0.09); kText(g, t, 'ЗАВТРА', zx, zy, { start: 0.1, mode: 'drop', size: V(110, 90), color: ui.gold, glow: 30 }); }
  const [pxx, pyy] = at(0.7, 0.52, 0.5, 0.63), pS = V(1, 0.78);
  const pk = spring(t, 1.0, { freq: 2.1, damp: 0.5 }), imp = impact(t, 1.0, { amp: 10, decay: 8 });
  g.save(); g.translate(pxx + imp.x, pyy + imp.y); g.rotate(-0.06 + imp.r); g.scale(pk * pS, pk * pS);
  rr(g, -250, -330, 500, 660, 16); g.fillStyle = '#efe4c8'; g.fill(); g.lineWidth = 6; g.strokeStyle = '#8a7a52'; g.stroke();
  text(g, 'РАЗЫСКИВАЕТСЯ', 0, -270, { size: 42, color: '#a3231a', font: FONTS.ui, weight: 900, spacing: 3 });
  g.save(); rr(g, -190, -220, 380, 400, 10); g.clip(); g.fillStyle = '#c9bd9a'; g.fillRect(-190, -220, 380, 400); bigFace(g, 0, 20, 120, { outfit: MAX, expr: 'neutral', rimColor: '#7a6a42', rimSide: -1 }); g.restore();
  text(g, 'ЖИВЫМ', 0, 250, { size: 56, color: '#2a2230', font: FONTS.ui, weight: 900, spacing: 6 }); g.restore();
} });

// s03 — «Восемь миллиардов человек.» глобус и счётчик
registerShot('s03', { draw(g, t, info) {
  cardBG(g, t, 215); const ui = S().ui, k = spring(t, 0.05, { freq: 2, damp: 0.55 });
  { const [gx, gy] = at(0.3, 0.52, 0.5, 0.3); g.save(); g.translate(gx, gy); g.scale(k, k); globe(g, 0, 0, V(340, 290), t); g.restore(); }
  const v = 8e9 * ease.out(prog(t, 0.15, 1.55));
  const [nx, ny] = at(0.69, 0.44, 0.5, 0.56);
  text(g, fmt(v), nx, ny, { size: V(112, 100), color: ui.gold, glow: 36, font: FONTS.ui, weight: 900 });
  kText(g, t, 'ЧЕЛОВЕК', nx, ny + V(100, 90), { start: 0.6, mode: 'rise', size: V(70, 56), color: ui.cream, glow: 18 });
} });

// s04 — «И у каждого — одна цель: найти тебя.» толпа показывает на Макса
registerShot('s04', { draw(g, t, info) {
  const cam = camAdd({ z: lerp(1.0, 1.12, t / info.dur), x: lerp(120, -60, t / info.dur), y: 20 }, drift(t, 4, 6));
  const { GY, CX, M } = street(g, t, cam, { mood: 'dusk' }), rim = { color: M.rim, dir: [0, -1], w: 5 }, q = rng(9);
  layer(g, cam, 1, (g) => {
    for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) { const x = CX - V(1000, 400) + i * V(150, 78) + (r % 2) * V(70, 36) + q() * V(30, 14), s = V(1.3, 1.25) * (0.82 + r * 0.14), y = GY + 10 + r * 34;
      drawFigure(g, { x, y, s, facing: 1, outfit: FAN, pose: posesAt(t, [[0, POSES.stand], [0.2 + i * 0.07 + r * 0.05, POSES.point]]), expr: i % 3 ? 'angry' : 'smirk', rim, blink: (t % 3) > 2.9 }); }
    drawFigure(g, { x: CX + V(700, 360), y: GY + 60, s: V(1.5, 1.5), facing: -1, outfit: MAX, pose: breathe(POSES.ready, t, 1), expr: 'scared', rim });
  });
  FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3 });
} });

// s05 — «Тому, кто найдёт, — миллиард долларов.»
registerShot('s05', { draw(g, t, info) {
  cardBG(g, t, 135); const ui = S().ui, k = spring(t, 0.05, { freq: 2.0, damp: 0.5 });
  { const [bx, by] = at(0.28, 0.7, 0.5, 0.4); g.save(); g.translate(bx, by); g.scale(k * V(2.0, 1.5), k * V(2.0, 1.5)); bills(g, 0, 0, 1, 8); g.restore(); }
  for (let i = 0; i < 12; i++) { const tt = t - 0.3 - i * 0.12; if (tt < 0) continue; g.save(); g.translate(E.W * (V(0.1, 0.2) + V(0.36, 0.6) * ((i * 0.37) % 1)), E.H * V(0.6, 0.42) - tt * 240); g.rotate(tt * 2 + i); g.globalAlpha = clamp(1.2 - tt / 1.3); rr(g, -34, -20, 68, 40, 6); g.fillStyle = '#58bf6b'; g.fill(); g.restore(); }
  const v = 1e9 * ease.out(prog(t, 0.15, 1.6));
  const [mx, my] = at(0.68, 0.44, 0.5, 0.58);
  text(g, '$' + fmt(v), mx, my, { size: V(112, 100), color: ui.gold, glow: 36, font: FONTS.ui, weight: 900 });
  kText(g, t, 'МИЛЛИАРД ДОЛЛАРОВ', mx, my + V(120, 100), { start: 0.7, mode: 'rise', size: V(56, 52), color: ui.cream, glow: 18 });
} });

// s06 — «Но есть шанс: у тебя…» лицо Макса, мысль
registerShot('s06', { draw(g, t, info) {
  faceBG(g, t, info); const M = mood('dusk');
  bigFace(g, E.W * 0.5, E.H * 0.58 + 6 * Math.sin(t * 2), V(310, 330) * (1 + 0.04 * t / info.dur), { outfit: MAX, expr: t < 1.0 ? 'thinking' : 'smile', rimColor: M.rim, rimSide: -1 });
  const k = spring(t, 1.0, { freq: 2.2, damp: 0.5 }); if (k > 0) { glow(g, E.W * 0.5, E.H * 0.16, 260 * k, '#ffe08a', 0.5); }
} });

// s07 — «…неделя, чтобы исчезнуть.» календарь
registerShot('s07', { draw(g, t, info) {
  cardBG(g, t, 38); const ui = S().ui, k = spring(t, 0.05, { freq: 2, damp: 0.55 });
  { const [cx, cy] = at(0.3, 0.52, 0.5, 0.34); g.save(); g.translate(cx, cy); g.scale(k, k); calendar(g, 0, 0, V(640, 620), V(560, 540), t, 0.25); g.restore(); }
  const [wx, wy] = at(0.7, 0.4, 0.5, 0.62);
  kText(g, t, 'НЕДЕЛЯ', wx, wy, { start: 0.2, mode: 'drop', size: V(150, 130), color: ui.gold, glow: 36 });
  kText(g, t, 'ЧТОБЫ ИСЧЕЗНУТЬ', wx, wy + V(130, 120), { start: 1.0, mode: 'rise', size: V(70, 64), color: ui.accent, glow: 24 });
} });

// s08 — «Семь дней. Ни секундой больше.» гигантская семёрка и таймер
registerShot('s08', { draw(g, t, info) {
  cardBG(g, t, 355); const ui = S().ui, sh = impact(t, 0.05, { amp: 24, decay: 6 });
  g.save(); g.translate(sh.x, sh.y); g.rotate(sh.r); glow(g, E.W * 0.5, E.H * 0.48, 800, '#ff5a3a', 0.16);
  kText(g, t, '7', E.W * 0.5, E.H * 0.48, { start: 0, mode: 'slam', size: E.H * 0.7, color: ui.gold, glow: 70 }); g.restore();
  FX.rings(g, E.W * 0.5, E.H * 0.48, t, { count: 3, r0: 120, r1: 760, speed: 1.4, color: '#ffcf80', a: 0.4 * (1 - prog(t, 0, 0.8)) });
  kText(g, t, 'ДНЕЙ', E.W * 0.76, E.H * 0.5, { start: 0.4, mode: 'rise', size: V(110, 80), color: ui.cream, glow: 20 });
  const sec = Math.floor(t * 9), s = 60 - (sec % 60); digital(g, '167:59:' + String(Math.max(0, s - 1)).padStart(2, '0'), E.W * 0.5, E.H * 0.1, V(66, 54), ui.accent, { glow: 24 });
} });

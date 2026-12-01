// 05_finale.js — s27–s30: 12:00, телефоны всего мира, «ОХОТА НАЧАЛАСЬ», конечный экран.
import { E, V, registerShot, mood, S, FONTS, layer, blurLayer, veil, ease, prog, clamp, lerp, seg, circle, ring, rr, glow, alpha, shade, mix, text, backdrop, linGrad, rng, shake } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import * as UI from '/engine/ui2d.js';
import { camPath, camAdd, drift, travel, spring, impact, kText } from '/engine/motion.js';
import { street } from '../sets/city.js';
import { cardBG, digital, pillTag, at } from '../sets/props2.js';
import { MAX, CAST } from '../cast.js';

// s27 — «Двенадцать ноль-ноль.» цифры 12:00:00 бьют по экрану
registerShot('s27', { draw(g, t, info) {
  g.fillStyle = '#07050c'; g.fillRect(0, 0, E.W, E.H); const ui = S().ui, sh = impact(t, 0.08, { amp: 30, decay: 6 });
  g.save(); g.translate(sh.x, sh.y); g.rotate(sh.r); glow(g, E.W / 2, E.H * 0.5, 900, '#ff2a2a', 0.22);
  kText(g, t, '12:00', E.W / 2, E.H * 0.5, { start: 0.05, mode: 'slam', size: V(420, 300), color: '#ff5a4a', glow: 80, glowColor: 'rgba(255,40,40,.8)', font: FONTS.ui, weight: 900 }); g.restore();
  FX.rings(g, E.W / 2, E.H * 0.5, t, { count: 4, r0: 200, r1: 1100, speed: 1.6, color: '#ff6f61', a: 0.5 * (1 - prog(t, 0, 0.9)) });
  const fl = clamp(1 - (t - 0.08) / 0.18) * (t > 0.08 ? 1 : 0); if (fl > 0) { g.fillStyle = `rgba(255,255,255,${fl * 0.6})`; g.fillRect(0, 0, E.W, E.H); }
} });

// s28 — «Восемь миллиардов телефонов вибрируют одновременно.» сетка телефонов загорается волной
registerShot('s28', { draw(g, t, info) {
  g.fillStyle = '#05070f'; g.fillRect(0, 0, E.W, E.H); const cols = V(16, 9), rows = V(9, 16), cw = E.W / cols, ch = E.H / rows, cx0 = cols / 2, cy0 = rows / 2, q = rng(3);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const d = Math.hypot(c - cx0 + 0.5, (r - cy0 + 0.5) * 1.3), on = clamp((t - 0.15 - d * 0.1) / 0.25), vib = on * Math.sin(t * 70 + c * 3 + r) * 3.4 * (t > 0.9 ? 1 : 0.4);
    const x = c * cw + cw / 2 + vib, y = r * ch + ch / 2 + Math.cos(t * 63 + r * 5) * 2.4 * on, w = cw * 0.5, h = ch * 0.74;
    rr(g, x - w / 2, y - h / 2, w, h, 10); g.fillStyle = on > 0.05 ? mix('#0e1424', '#9fd8ff', on) : '#0e1424'; g.fill(); g.lineWidth = 2; g.strokeStyle = on > 0.05 ? 'rgba(160,220,255,.8)' : 'rgba(120,140,190,.3)'; g.stroke();
    if (on > 0.1) { glow(g, x, y, cw * 0.9, '#7fd0ff', 0.28 * on); rr(g, x - w * 0.34, y - h * 0.3, w * 0.68, h * 0.12, 4); g.fillStyle = `rgba(20,40,70,${on})`; g.fill(); } }
  FX.lensStreak(g, E.W / 2, E.H / 2, E.W * 1.3, '#9fd8ff', 0.2 * clamp(t / 1.5), 6);
  { const pk = spring(t, 1.2, { freq: 2.4, damp: 0.55 }); g.save(); g.translate(E.W / 2, E.H * 0.5); g.scale(pk, pk); rr(g, -V(640, 500), -120, V(1280, 1000), 240, 40); g.fillStyle = 'rgba(5,7,15,.82)'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,212,126,.6)'; g.stroke(); g.restore(); }
  kText(g, t, '8 000 000 000', E.W / 2, E.H * 0.5, { start: 1.2, mode: 'slam', size: V(150, 100), color: S().ui.gold, glow: 50, font: FONTS.ui, weight: 900 });
} });

// s29 — «Охота началась.» слэм + красный экран
registerShot('s29', { draw(g, t, info) {
  blurLayer(g, 12, (g) => street(g, t, { z: 1.2, x: 80, y: -50 }, { mood: 'night' })); g.fillStyle = 'rgba(80,0,0,.45)'; g.fillRect(0, 0, E.W, E.H); veil(g, '#0a0204', 0.35);
  const sh = impact(t, 0.05, { amp: 24, decay: 6 }), ui = S().ui; g.save(); g.translate(sh.x, sh.y); g.rotate(sh.r);
  kText(g, t, 'ОХОТА', E.W / 2, E.H * 0.38, { start: 0.0, mode: 'slam', size: V(280, 200), color: '#ff5a4a', glow: 70, glowColor: 'rgba(255,40,40,.8)' });
  kText(g, t, 'НАЧАЛАСЬ', E.W / 2, E.H * 0.65, { start: 0.45, mode: 'slam', size: V(240, 170), color: '#fff', glow: 50 }); g.restore();
  FX.rings(g, E.W / 2, E.H * 0.5, t, { count: 3, r0: 160, r1: 1000, speed: 1.4, color: '#ff6f61', a: 0.35 });
  drawFigure(g, { x: E.W * 0.86 - t * 120, y: E.H * 0.96, s: V(1.1, 1.0), facing: -1, outfit: MAX, pose: walkPose(t * 9, { run: true }), expr: 'scared', rim: { color: '#ff9a7a', dir: [0, -1], w: 4 } });
} });

// s30 — конечный экран: что дальше, подписка
registerShot('s30', { draw(g, t, info) {
  const M = mood('night'), ui = S().ui; g.fillStyle = linGrad(g, 0, 0, 0, E.H, ['#120a14', '#241220', '#4a1c1c']); g.fillRect(0, 0, E.W, E.H);
  glow(g, E.W / 2, E.H * 0.98, E.W * 0.55, '#ff6a4a', 0.3); FX.dust(g, t, { count: 30, color: '#ffe2bd', a: 0.3 });
  kText(g, t, 'ЧАСТЬ 2', E.W / 2, E.H * 0.18, { start: 0.1, mode: 'drop', size: V(150, 110), color: ui.gold, glow: 40 });
  kText(g, t, 'ПЕРВЫЕ СУТКИ ОХОТЫ', E.W / 2, E.H * 0.18 + V(120, 90), { start: 0.5, mode: 'rise', size: V(70, 52), color: '#fff', glow: 20 });
  pillTag(g, 'ЧАСТЬ 3 · ГДЕ СПРЯТАТЬСЯ', E.W * V(0.3, 0.5), E.H * V(0.44, 0.38), '#7fe0ff', t, 1.3, 36); pillTag(g, 'ЧАСТЬ 4 · ФИНАЛ', E.W * V(0.7, 0.5), E.H * V(0.44, 0.44), '#ff6f61', t, 1.6, 36);
  const k1 = spring(t, 0.9, { freq: 2.2, damp: 0.5 }), k2 = spring(t, 1.2, { freq: 2.2, damp: 0.5 }), pulse = 1 + 0.035 * Math.sin(t * 7);
  g.save(); g.translate(E.W / 2 - 330, E.H * 0.6); g.scale(k1, k1); UI.bubble(g, 0, 0, { w: 250, h: 140 }); g.restore();
  g.save(); g.translate(E.W / 2 + 110, E.H * 0.6); g.scale(k2 * pulse, k2 * pulse); rr(g, -270, -66, 540, 132, 66); g.fillStyle = '#e0302a'; g.shadowColor = '#e0302a'; g.shadowBlur = 40; g.fill(); g.shadowBlur = 0; text(g, 'ПОДПИСАТЬСЯ', 20, 4, { size: 54, color: '#fff', font: FONTS.ui, weight: 900 }); g.restore();
  const bell = clamp((t - 1.6) / 0.3); g.save(); g.translate(E.W / 2 + 440, E.H * 0.6); g.rotate(Math.sin(t * 12) * 0.2 * bell); g.globalAlpha = bell; circle(g, 0, 8, 30, '#ffd47e'); rr(g, -34, 20, 68, 12, 6); g.fillStyle = '#ffd47e'; g.fill(); circle(g, 0, 40, 9, '#ffd47e'); g.restore();
  drawFigure(g, { x: E.W * 0.5, y: E.H * 0.97, s: V(1.4, 1.1), facing: 1, outfit: MAX, pose: breathe(POSES.wave, t, 1), expr: 'smile', rim: { color: '#ff9a7a', dir: [0, 1], w: 5 } });
} });

// 02_day1.js — s09–s12: «ДЕНЬ 1 · ТЕЛЕФОН».
import { E, V, registerShot, mood, S, FONTS, layer, blurLayer, veil, ease, prog, clamp, lerp, seg, circle, ring, rr, glow, alpha, shade, mix, text, backdrop, linGrad, rng } from '/engine/core.js';
import { drawFigure, POSES, posesAt, breathe, walkPose } from '/engine/rig2d.js';
import * as FX from '/engine/fx2d.js';
import { camPath, camAdd, drift, travel, spring, impact, kText } from '/engine/motion.js';
import { room } from '../sets/room.js';
import { cardBG, dayTag, pillTag, glossBar, phoneBig, simCard, at } from '../sets/props2.js';
import { MAX } from '../cast.js';

export function headerShot(n, title, hue) {
  return { draw(g, t, info) {
    cardBG(g, t, hue); const ui = S().ui, sh = impact(t, 0.1, { amp: 16, decay: 7 });
    g.save(); g.translate(sh.x, sh.y); glow(g, E.W / 2, E.H * 0.5, 700, `hsl(${hue},85%,55%)`, 0.18);
    kText(g, t, 'ДЕНЬ ' + n, E.W / 2, E.H * 0.34, { start: 0.0, mode: 'drop', size: V(190, 140), color: ui.gold, glow: 50 });
    kText(g, t, title, E.W / 2, E.H * 0.6, { start: 0.3, mode: 'slam', size: V(150, 110), color: '#fff', glow: 30, glowColor: `hsla(${hue},90%,60%,.6)` }); g.restore();
    FX.rings(g, E.W / 2, E.H * 0.5, t, { count: 3, r0: 160, r1: 900, speed: 1.0, color: `hsl(${hue},90%,70%)`, a: 0.3 });
    g.fillStyle = ui.gold; g.fillRect(E.W / 2 - 220 * ease.out(prog(t, 0.4, 0.9)), E.H * 0.72, 440 * ease.out(prog(t, 0.4, 0.9)), 6);
  } };
}
registerShot('s09', headerShot(1, 'ТЕЛЕФОН', 190));

// s10 — «Телефон. Он выдаёт тебя быстрее, чем лицо.» радар сигнала + шкалы
registerShot('s10', { draw(g, t, info) {
  cardBG(g, t, 190); dayTag(g, t, 1, 'ТЕЛЕФОН', 190); const ui = S().ui, k = spring(t, 0.05, { freq: 2, damp: 0.55 }), [cx, cy] = at(0.3, 0.56, 0.5, 0.33);
  for (let i = 0; i < 4; i++) { const f = ((t * 0.5 + i / 4) % 1); g.save(); g.globalAlpha = (1 - f) * 0.5; g.lineWidth = 5; g.strokeStyle = '#7fe0ff'; g.beginPath(); g.arc(cx, cy, 150 + f * 520, 0, 7); g.stroke(); g.restore(); }
  g.save(); g.translate(cx, cy); g.scale(k, k); g.translate(-cx, -cy);
  phoneBig(g, cx, cy, V(270, 230), V(520, 450), { screen: (g, x, y, w, h) => { g.strokeStyle = 'rgba(160,200,255,.25)'; g.lineWidth = 2; for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(x, y + h * i / 7); g.lineTo(x + w, y + h * i / 7); g.stroke(); g.beginPath(); g.moveTo(x + w * i / 7, y); g.lineTo(x + w * i / 7, y + h); g.stroke(); }
    const pk = spring(t, 0.5, { freq: 2.4, damp: 0.5 }); g.save(); g.translate(x + w / 2, y + h * 0.55); g.scale(pk, pk); circle(g, 0, -34, 26, '#ff3b30'); g.beginPath(); g.moveTo(-18, -22); g.lineTo(0, 18); g.lineTo(18, -22); g.fillStyle = '#ff3b30'; g.fill(); circle(g, 0, -34, 10, '#fff'); g.restore(); } });
  g.restore();
  pillTag(g, 'GPS', cx - 300, cy - 260, '#7fe0ff', t, 0.5); pillTag(g, 'WI-FI', cx + 300, cy - 200, '#7fe0ff', t, 0.7); pillTag(g, 'ВЫШКИ', cx - 310, cy + 250, '#7fe0ff', t, 0.9);
  const bx = V(E.W * 0.58, E.W * 0.1), bw = V(E.W * 0.34, E.W * 0.8), b1 = V(E.H * 0.42, E.H * 0.62), b2 = V(E.H * 0.62, E.H * 0.72);
  glossBar(g, bx, b1, bw, 54, 1.0, '#7fe0ff', 'ТЕЛЕФОН', 'мгновенно', t, 0.9);
  glossBar(g, bx, b2, bw, 54, 0.38, '#ff6f61', 'ЛИЦО', 'дольше', t, 1.4);
  pillTag(g, 'телефон выдаёт быстрее', E.W * V(0.75, 0.5), E.H * V(0.78, 0.76), ui.gold, t, 2.0, 32);
} });

// s11 — «Ты выключаешь его,…» экран гаснет
registerShot('s11', { draw(g, t, info) {
  cardBG(g, t, 190); dayTag(g, t, 1, 'ТЕЛЕФОН', 190); const off = t > 1.0, k = spring(t, 0.05, { freq: 2, damp: 0.55 });
  g.save(); g.translate(E.W / 2, E.H * 0.58); g.scale(k * V(1.25, 1.0), k * V(1.25, 1.0)); g.translate(-E.W / 2, -E.H * 0.58);
  phoneBig(g, E.W / 2, E.H * 0.58, 270, 520, { off, screen: (g, x, y, w, h) => { if (off) return; text(g, 'ВЫКЛЮЧИТЬ', x + w / 2, y + h * 0.3, { size: 28, color: '#fff', font: FONTS.ui, weight: 900 }); rr(g, x + w * 0.1, y + h * 0.5, w * 0.8, 70, 35); g.fillStyle = 'rgba(255,255,255,.18)'; g.fill(); circle(g, x + w * 0.1 + 35 + (w * 0.8 - 70) * ease.inOut(prog(t, 0.2, 1.0)), y + h * 0.5 + 35, 28, '#ff5a4a'); } });
  g.restore();
  if (off) { const a = clamp(1 - (t - 1.0) / 0.2); g.fillStyle = `rgba(255,255,255,${a * 0.5})`; g.fillRect(0, 0, E.W, E.H); }
  pillTag(g, 'ВЫКЛ', E.W * 0.7, E.H * 0.4, '#ff6f61', t, 1.05, 52);
} });

// s12 — «…достаёшь симку — и оставляешь дома.» Макс оставляет телефон и уходит
registerShot('s12', { draw(g, t, info) {
  const cam = camAdd({ z: lerp(1.04, 1.1, t / info.dur), x: 0, y: 20 }, drift(t, 3, 3));
  const door = clamp(spring(t, 1.1, { freq: 1.6, damp: 0.8 })), { GY, CX, M, doorX, tableX } = room(g, t, cam, { door }), s = V(1.5, 1.7), rim = { color: M.rim, dir: [-0.4, -0.6], w: 5 };
  const walk = prog(t, 0.95, 1.9), mx = lerp(tableX + 190, doorX + 60, ease.inOut(walk));
  layer(g, cam, 1, (g) => {
    seg(g, [[tableX - 140, GY - 120], [tableX + 140, GY - 120]], 18, '#241c2c'); seg(g, [[tableX - 120, GY - 120], [tableX - 120, GY]], 14, '#241c2c'); seg(g, [[tableX + 120, GY - 120], [tableX + 120, GY]], 14, '#241c2c');
    phoneBig(g, tableX, GY - 135, 90, 150, { off: true, rot: -1.4 });
    const pk = spring(t, 0.45, { freq: 2.4, damp: 0.5 }); if (pk > 0) { simCard(g, tableX - 70, GY - 260 - 40 * pk * (1 - prog(t, 0.9, 1.1)), 0.6 * pk, -0.3); FX.sparkle(g, tableX - 70, GY - 270, 30, '#ffe9a0', 0.7 * (1 - prog(t, 0.6, 1.0))); }
    drawFigure(g, { x: mx, y: GY + 20, s, facing: 1, outfit: MAX, pose: walk > 0 && walk < 1 ? walkPose(t * 5) : breathe(posesAt(t, [[0, POSES.holdFront], [0.7, POSES.stand]]), t, 1), expr: 'neutral', rim, alpha: 1 - prog(t, 1.9, 2.05) });
  });
  FX.dust(g, t, { count: 22, color: '#bcd0ff', a: 0.25 });
} });

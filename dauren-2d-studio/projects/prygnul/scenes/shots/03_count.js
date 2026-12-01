// 03_count.js — s10–s12: обратный отсчёт 3-2-1 на размытой крыше, пульс по низу.
import { E, V, registerShot, mood, S, blurLayer, veil, ease, prog, clamp, lerp, circle, glow, alpha } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';
import { impact, kText } from '/engine/motion.js';
import { roof } from '../sets/roof.js';

function countShot(n, col) {
  return { draw(g, t, info) {
    const M = mood('dusk'), ui = S().ui;
    blurLayer(g, 16, (g) => roof(g, t, { z: 1.3, x: 240, y: -60 + t * 20 })); veil(g, '#0c0710', 0.55);
    const sh = impact(t, 0.04, { amp: 26, decay: 6 }); g.save(); g.translate(sh.x, sh.y); g.rotate(sh.r);
    glow(g, E.W / 2, E.H * 0.5, 800, col, 0.16);
    kText(g, t, String(n), E.W / 2, E.H * 0.5, { start: 0, mode: 'slam', size: E.H * 0.62, color: col, glow: 70, glowColor: alpha(col, 0.7) });
    g.restore();
    FX.rings(g, E.W / 2, E.H * 0.5, t, { count: 3, r0: 120, r1: 800, speed: 1.6, color: col, a: 0.5 * (1 - prog(t, 0, 0.7)) });
    // пульс
    g.save(); g.strokeStyle = alpha(ui.accent, 0.9); g.lineWidth = 5; g.lineCap = 'round'; g.beginPath();
    for (let i = 0; i <= 200; i++) { const u = i / 200, f = ((u * 3 - t * 1.4) % 1 + 1) % 1, s = f < 0.12 ? Math.sin(f / 0.12 * Math.PI) * 90 * (f < 0.06 ? 1 : -0.6) : 0; const x = u * E.W, y = E.H * 0.9 - s; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke(); g.restore();
  } };
}
registerShot('s10', countShot(3, '#ffd47e'));
registerShot('s11', countShot(2, '#ffb05a'));
registerShot('s12', countShot(1, '#ff6f61'));

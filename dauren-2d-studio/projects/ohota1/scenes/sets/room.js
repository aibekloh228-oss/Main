// sets/room.js — тёмная комната с окном; room(g, t, cam, {mood}) → { GY, CX, M, doorX, tableX }
import { E, V, mood, layer, backdrop, rng, seg, rr, linGrad, alpha, shade, mix, glow, circle } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';

export const roomGround = () => E.H * V(0.8, 0.68);
export function room(g, t, cam, o = {}) {
  const M = mood(o.mood || 'interiorCool'), GY = roomGround(), CX = E.W / 2, wall = shade(M.wall, -0.2), dark = shade(M.wall, -0.55);
  const doorX = CX + 620, tableX = CX - 260;
  layer(g, cam, 0.6, (g) => {
    g.fillStyle = linGrad(g, 0, 0, 0, GY, [shade(wall, 0.05), wall, dark]); g.fillRect(-E.W, -E.H, E.W * 3, GY + E.H + 4);
    FX.windowFrame(g, { x: CX - 760, y: GY - V(560, 760), w: 260, h: V(380, 520), cols: 2, rows: 2, frame: dark, bar: 10 }, (g, x, y, w, h) => {
      g.fillStyle = linGrad(g, 0, y, 0, y + h, [M.sky[0], M.sky[Math.min(1, M.sky.length - 1)]]); g.fillRect(x, y, w, h); FX.moon(g, x + w * 0.65, y + h * 0.3, 22); });
    glow(g, CX - 630, GY - V(380, 480), 420, M.rim, 0.14);
    FX.door(g, { x: doorX - 80, y: GY, w: 160, h: V(340, 400), color: dark, open: o.door ?? 0, light: M.practical });
  });
  layer(g, cam, 0.9, (g) => {
    g.fillStyle = linGrad(g, 0, GY, 0, GY + 400, [shade(M.floor, 0.05), shade(M.dark, -0.2)]); g.fillRect(-E.W, GY, E.W * 3, E.H * 2);
    FX.floorLines(g, GY, GY + 600, 'rgba(0,0,0,.28)', 0.08); FX.pool(g, CX - 560, GY + 28, 300, 40, M.rim, 0.18);
  });
  return { GY, CX, M, doorX, tableX };
}

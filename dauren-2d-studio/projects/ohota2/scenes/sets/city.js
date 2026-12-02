// sets/city.js — улица со зданиями, фонарями и дорогой; street(g, t, cam, {mood}) → { GY, CX, M }
import { E, V, mood, layer, backdrop, rng, seg, rr, linGrad, alpha, shade, mix, glow, circle } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';

export const streetGround = () => E.H * V(0.8, 0.68);
export function street(g, t, cam, o = {}) {
  const M = mood(o.mood || 'dusk'), GY = streetGround(), CX = E.W / 2, night = (o.mood === 'night');
  layer(g, cam, 0.1, (g) => { backdrop(g, M.sky); if (night) { FX.stars(g, t, { count: 90 }); FX.moon(g, CX + V(520, 300), GY - V(540, 900), 56); } else FX.sun(g, CX - V(300, 0), GY - V(330, 520), 64, '#fff3dc', M.key, 5); });
  layer(g, cam, 0.3, (g) => FX.skyline(g, { x: -E.W, y: GY - 8, w: E.W * 3, minH: 120, maxH: V(360, 600), color: mix(M.sky[1], M.dark, 0.72), windowColor: alpha(M.practical, 0.5), lit: 0.22, seed: o.seed ?? 12 }));
  layer(g, cam, 0.6, (g) => {
    const r = rng(o.seed ?? 31); let x = CX - 2200;
    while (x < CX + 2200) { const w = 260 + r() * 220, h = V(360, 560) + r() * V(300, 420), c = shade(M.wall, -0.5 - r() * 0.15);
      g.fillStyle = linGrad(g, 0, GY - h, 0, GY, [shade(c, 0.05), c, shade(c, -0.35)]); g.fillRect(x, GY - h, w, h + 4);
      g.fillStyle = alpha(M.rim, 0.25); g.fillRect(x, GY - h, w, 3);
      for (let wy = GY - h + 40; wy < GY - 120; wy += 78) for (let wx = x + 22; wx < x + w - 50; wx += 62) { const lit = r() < 0.4; g.fillStyle = lit ? alpha(M.practical, 0.75) : alpha(M.dark, 0.85); g.fillRect(wx, wy, 34, 48); }
      x += w + 6 + r() * 10; }
  });
  layer(g, cam, 0.9, (g) => {
    g.fillStyle = linGrad(g, 0, GY, 0, GY + 420, [shade(M.floor, -0.1), shade(M.dark, -0.25)]); g.fillRect(-E.W, GY, E.W * 3, E.H * 2);
    g.fillStyle = alpha('#fff', 0.14); for (let x = -E.W; x < E.W * 2; x += 240) g.fillRect(x, GY + 120, 120, 8);
    for (const x of [CX - 900, CX + 20, CX + 940]) { FX.lampPost(g, x, GY, 330, { light: M.practical }); FX.pool(g, x + 40, GY + 20, 200, 34, M.practical, 0.2); }
  });
  return { GY, CX, M };
}

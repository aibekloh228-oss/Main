// sets/yard.js — двор у двухэтажного дома с батутом (дело, ради которого всё). yard(g, t, cam, o) → { GY, CX, M, mat }
import { E, V, mood, layer, backdrop, rng, seg, rr, linGrad, alpha, shade, mix, glow } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';

export const yardGround = () => E.H * V(0.8, 0.68);
export function trampoline(g, cx, GY, sag, M) {
  const w = 460, matY = GY - 92 + sag, c = shade(M.dark, -0.3);
  for (const dx of [-w / 2 + 20, w / 2 - 20]) seg(g, [[cx + dx, matY], [cx + dx * 1.04, GY]], 12, c);
  g.strokeStyle = alpha(M.practical, 0.9); g.lineWidth = 3;
  for (let i = 0; i <= 10; i++) { const x = cx - w / 2 + (w * i) / 10, u = (i / 10) * 2 - 1, y = matY + sag * (1 - u * u) * 0.9; seg(g, [[x, y], [x + 4, y - 14]], 3, '#d9dcec'); }
  g.beginPath(); g.moveTo(cx - w / 2, matY); g.quadraticCurveTo(cx, matY + sag * 1.9, cx + w / 2, matY);
  g.lineWidth = 22; g.lineCap = 'round'; g.strokeStyle = '#26293f'; g.stroke();
  g.lineWidth = 6; g.strokeStyle = alpha(M.rim, 0.85); g.beginPath(); g.moveTo(cx - w / 2, matY - 8); g.quadraticCurveTo(cx, matY + sag * 1.9 - 8, cx + w / 2, matY - 8); g.stroke();
  seg(g, [[cx - w / 2, matY], [cx - w / 2 + 6, matY - 10]], 18, '#3a64d9'); seg(g, [[cx + w / 2, matY], [cx + w / 2 - 6, matY - 10]], 18, '#3a64d9');
  return matY;
}
export function yard(g, t, cam, o = {}) {
  const M = mood('dusk'), GY = yardGround(), CX = E.W / 2, wall = shade(M.wall, -0.2), wallDark = shade(M.wall, -0.55);
  layer(g, cam, 0.1, (g) => { backdrop(g, M.sky); FX.sun(g, CX + V(0, 150), GY - V(300, 480), 70, '#fff3dc', M.key, 5); FX.clouds(g, { y: GY - V(1000, 1500), h: 200, color: '#ffd9b0', a: 0.14, seed: 6 }); });
  layer(g, cam, 0.3, (g) => FX.skyline(g, { x: -E.W, y: GY - 10, w: E.W * 3, minH: 100, maxH: V(300, 520), color: mix(M.sky[1], M.dark, 0.7), windowColor: alpha(M.practical, 0.5), lit: 0.2, seed: 12 }));
  layer(g, cam, 0.6, (g) => {                                     // двухэтажный дом (слева)
    const top = GY - V(520, 640), left = CX - V(1200, 1250), right = CX - V(160, 150);
    g.fillStyle = linGrad(g, 0, top, 0, GY, [shade(wall, 0.05), wall, wallDark]); g.fillRect(left, top, right - left, GY - top + 4);
    g.fillStyle = shade(wall, -0.4); g.fillRect(left - 20, top - 22, right - left + 40, 30);             // парапет — кромка крыши
    g.fillStyle = alpha(M.rim, 0.55); g.fillRect(left - 20, top - 22, right - left + 40, 4);
    for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) { const x = right - 150 - i * 210, y = top + 60 + row * 230; const lit = (i + row) % 3 !== 1;
      g.fillStyle = lit ? alpha(M.practical, 0.8) : alpha(M.dark, 0.9); g.fillRect(x, y, 120, 150); if (lit) glow(g, x + 60, y + 75, 160, M.practical, 0.12); g.fillStyle = alpha(wallDark, 0.8); g.fillRect(x + 56, y, 8, 150); }
    g.fillStyle = shade(M.dark, -0.2); g.fillRect(right - 120, GY - 170, 90, 170);                      // дверь
  });
  layer(g, cam, 0.9, (g) => {                                     // двор
    g.fillStyle = linGrad(g, 0, GY, 0, GY + 700, [shade(M.floor, -0.1), shade(M.dark, -0.25)]); g.fillRect(-E.W, GY, E.W * 3, E.H * 2);
    FX.floorLines(g, GY, GY + 700, 'rgba(0,0,0,.25)', 0.08);
    FX.pool(g, CX + 80, GY + 20, 280, 40, M.practical, 0.2);
  });
  return { GY, CX, M };
}

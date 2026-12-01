// sets/roof.js — крыша высотки на закате. roof(g, t, cam, opts) → { GY, CX, M, ledgeX }
import { E, V, mood, layer, backdrop, rng, linGrad, alpha, shade, mix, glow, circle } from '/engine/core.js';
import * as FX from '/engine/fx2d.js';

export const roofGround = () => E.H * V(0.8, 0.68);
export const ledgeEdge = () => E.W / 2 + V(300, 170);
export function roof(g, t, cam, o = {}) {
  const M = mood('dusk'), GY = roofGround(), CX = E.W / 2, ledgeX = ledgeEdge();
  const wall = shade(M.wall, -0.45), wallDark = shade(M.wall, -0.7);
  layer(g, cam, 0.1, (g) => {                                      // небо + низкое солнце за героем
    backdrop(g, M.sky);
    FX.sun(g, CX - V(0, 30), GY - V(380, 520), 76, '#fff3dc', M.key, 5);
    FX.clouds(g, { y: GY - V(900, 1100), h: 200, color: '#ffd9b0', a: 0.16, seed: 5 });
  });
  layer(g, cam, 0.28, (g) => {                                     // дальний город + тёмная «пропасть» с огоньками
    FX.skyline(g, { x: -E.W, y: GY - 30, w: E.W * 3, minH: 110, maxH: V(300, 560), color: mix(M.sky[1], M.dark, 0.72), windowColor: alpha(M.practical, 0.55), lit: 0.22, seed: 9 });
    g.fillStyle = linGrad(g, 0, GY - 30, 0, GY + 2200, [mix(M.sky[1], M.dark, 0.6), M.dark, shade(M.dark, -0.5)]);
    g.fillRect(-E.W, GY - 30, E.W * 3, 2300);
    const r = rng(41); for (let i = 0; i < 220; i++) { const x = -E.W + r() * E.W * 3, y = GY + 30 + r() ** 1.4 * 1800; g.fillStyle = alpha(i % 5 ? M.practical : '#ff7a5a', 0.25 + r() * 0.5); g.fillRect(x, y, 3 + r() * 3, 3 + r() * 2); }
    FX.fog(g, GY + 160, 500, M.fog, 0.35);
  });
  layer(g, cam, 0.6, (g) => {                                      // соседние крыши, чуть ниже
    FX.skyline(g, { x: -E.W, y: GY + 120, w: E.W * 3, minH: 60, maxH: V(220, 330), color: shade(M.wall, -0.7), windowColor: alpha(M.practical, 0.6), lit: 0.3, seed: 21, minW: 70, maxW: 150 });
  });
  layer(g, cam, 1, (g) => {                                        // крыша + фасад вниз
    g.fillStyle = linGrad(g, 0, GY, 0, GY + 2600, [wall, wallDark, shade(wallDark, -0.4)]);
    g.fillRect(-E.W, GY, ledgeX + E.W, 2800);
    const r = rng(77);
    for (let row = 0; row < 12; row++) for (let col = 0; col < 12; col++) {
      const x = ledgeX - 150 - col * 210, y = GY + 150 + row * 250;
      if (r() < 0.45) { g.fillStyle = alpha(M.practical, 0.75); g.fillRect(x, y, 130, 170); glow(g, x + 65, y + 85, 170, M.practical, 0.12); }
      else { g.fillStyle = alpha(shade(M.dark, -0.2), 0.9); g.fillRect(x, y, 130, 170); }
    }
    g.fillStyle = shade(M.wall, -0.15); g.fillRect(-E.W, GY - 6, ledgeX + E.W, 26);               // лип парапета
    g.fillStyle = alpha(M.rim, 0.5); g.fillRect(-E.W, GY - 6, ledgeX + E.W, 4);                    // подсветка кромки
    g.fillStyle = shade(M.wall, -0.55); g.fillRect(-E.W, GY - 6, 0, 0);
    // силуэты на крыше: вентблок, труба, антенна
    g.fillStyle = shade(M.dark, -0.1); g.fillRect(ledgeX - V(760, 640), GY - 150, 190, 150); g.fillRect(ledgeX - V(900, 800), GY - 260, 54, 260);
    g.fillRect(ledgeX - V(420, 380), GY - 330, 8, 330); g.fillRect(ledgeX - V(470, 430), GY - 300, 108, 6);
  });
  return { GY, CX, M, ledgeX };
}

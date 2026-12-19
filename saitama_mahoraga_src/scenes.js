// ===== Saitama vs Mahoraga (dialogue) =====
const FLOOR = 1880;
function shake(t, a) { return a ? `translate(${Math.sin(t * 63) * a} ${Math.cos(t * 51) * a})` : ''; }
function zoom(k, cx = 540, cy = 960) { return `translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`; }
function mouthFor(c, who, base, open) { return c.talk === who && c.mopen ? open : base; }
const GEST = { sai: ['pockets', 'chest'], meg: ['idle', 'chest'] };
function talker(c, who, x, y, sc, o = {}) { const talking = c.talk === who; const pose = o.pose || (talking ? GEST[who][1] : GEST[who][0]);
  return person(x, y, sc, who, pose, { mouth: mouthFor(c, who, o.mouth || 'neutral', o.open || 'open'), ok: who === 'sai' && !o.serious && !o.excite && !o.cry, serious: o.serious, excite: o.excite, cry: o.cry, shock: o.shock, sweat: o.sweat, flip: o.flip, angry: o.angry }, c.t); }
function closeUp(c, who, o = {}) { return talker(c, who, 540, 3800, 2.2, o); }
function speedBG(t, col = '#fff') { let s = R(0, 0, W, H, '#1a1030'); for (let i = 0; i < 40; i++) { const a = hash(i) * 6.283; const p = (t * 3 + hash(i + 4)) % 1; const r0 = 300 + p * 900; s += L(`M${540 + Math.cos(a) * r0} ${960 + Math.sin(a) * r0} L${540 + Math.cos(a) * (r0 + 300)} ${960 + Math.sin(a) * (r0 + 300)}`, 6 + hash(i) * 10, col, `opacity="${0.5 * (1 - p)}"`); } return s; }
function fist(x, y, sc, a = 0) { return g(`translate(${x} ${y}) rotate(${a}) scale(${sc})`, `<g filter="url(#vol)">` + P('M-80 -70 C-110 -40 -110 50 -70 80 L60 80 C100 60 110 -50 70 -80Z', '#d8262a') + L('M-30 -76 L-30 74 M10 -78 L10 76 M46 -70 L46 70', 4, '#9a1218') + `</g>`); }
const SC = {
summon(c, o) { const k = clamp(c.lt / c.dur); let s = nightCity(c.t) + R(0, 0, W, H, '#14062a', 0, `opacity="${0.3 + 0.4 * k}"`) + `<circle cx="540" cy="1500" r="${300 + 700 * k}" fill="url(#purpleglow)" opacity="${0.5 * k}"/>` + shadowPool(540, 1860, 200 + 400 * k, c.t);
  s += talker(c, 'meg', 540, FLOOR, 0.95, { pose: 'summon', mouth: 'neutral' }) + talker(c, 'sai', 960, FLOOR, 0.6, { flip: 1 });
  return g(zoom(1 + k * 0.08) + ' ' + shake(c.t, k * 3), s); },
mahappear(c, o) { const k = easeOut(clamp(c.lt / 1.2)); let s = nightCity(c.t) + R(0, 0, W, H, '#14062a', 0, 'opacity="0.5"') + `<circle cx="540" cy="1000" r="900" fill="url(#purpleglow)" opacity="${0.4 * (1 - k * 0.5)}"/>` + shadowPool(540, 1880, 560, c.t);
  s += `<clipPath id="mrise"><rect x="0" y="0" width="1080" height="1880"/></clipPath><g clip-path="url(#mrise)"><g transform="translate(0 ${(1 - k) * 1700})">` + mahoraga(540, 1880, 1.0, { wheel: c.t * 60 * (1 - k), glow: 0.5 }, c.t) + `</g></g>`;
  return g(shake(c.t, (1 - k) * 8), s) + card(o.card, c.lt); },
two(c, o) { let s = nightCity(c.t);
  s += mahoraga(560, 1880, 0.95, { wheel: o.after ? 45 : 0 }, c.t);
  s += talker(c, 'meg', 170, FLOOR, 0.84, { pose: c.talk === 'meg' ? 'chest' : 'idle', mouth: 'neutral' });
  s += talker(c, 'sai', 930, FLOOR, 0.84, { flip: 1, pose: o.after ? 'chest' : undefined, excite: o.after });
  return g(zoom(1 + c.k * 0.04), s); },
close(c, o) { const who = o.who; return g(zoom(1 + c.k * 0.05), (o.excite ? rays('#e8a020', c.t) : nightCity(c.t, { moonX: who === 'sai' ? 820 : 260 })) + closeUp(c, who, o)) + (o.mark ? mark(860, 380, o.mark, c.t) : ''); },
punch(c, o) { const hitT = c.dur - 0.55; const hk = clamp((c.lt - hitT) / 0.6); const hit = c.lt > hitT; let s = nightCity(c.t);
  const mx = 800 + easeOut(hk) * 900, my = 1880 - easeOut(hk) * 1400;
  s += g(`translate(${mx} ${my}) rotate(${hk * 200}) translate(${-mx} ${-my})`, mahoraga(mx, my, 0.9, {}, c.t));
  const dash = clamp((c.lt - (hitT - 0.25)) / 0.25);
  s += talker(c, 'sai', lerp(260, 440, easeOut(dash)), FLOOR, 0.88, { pose: dash > 0 ? 'punch' : 'pockets' });
  if (dash > 0 && !hit) s += speedBG(c.t, '#fff').replace(/<rect[^>]*\/>/, '');
  if (hit) s += boom(800, 1000, 600, clamp((c.lt - hitT) / 0.4));
  const fr = c.lt > hitT && c.lt < hitT + 0.08;
  return g(shake(c.t, hit && hk < 0.6 ? 16 : 0), s) + (fr ? R(0, 0, W, H, '#fff', 0, 'opacity="0.9"') : '') + card(o.card, c.lt); },
flyaway(c, o) { const k = clamp(c.lt / 1.0); let s = nightCity(c.t); const y = lerp(700, 200, easeOut(k)), sc = lerp(0.25, 0.03, easeOut(k));
  s += g(`translate(${lerp(700, 820, k)} ${y}) rotate(${c.t * 500}) translate(0 ${sc * 700})`, mahoraga(0, 0, sc, {}, c.t));
  if (k >= 1) s += g(`translate(820 200) scale(${0.6 + 0.5 * Math.abs(Math.sin(c.t * 10))})`, P('M0 -40 L10 -10 L40 0 L10 10 L0 40 L-10 10 L-40 0 L-10 -10Z', '#fff', 0));
  return s + talker(c, 'meg', 300, FLOOR, 0.84, { pose: 'idle', mouth: 'open', sweat: 1 }) + talker(c, 'sai', 800, FLOOR, 0.84, { pose: 'pockets', flip: 1 }); },
farwheel(c, o) { const k = clamp(c.lt / c.dur); let s = R(0, 0, W, H, 'url(#nsky)') + `<circle cx="540" cy="1100" r="160" fill="#ffd0a0" opacity="0.4"/>` + cityLine(1350, -100, 1200, '#1a1030') + R(0, 1350, W, 570, '#1a1028');
  s += mahoraga(540, 1360, 0.14 + 0.05 * k, { wheel: 45 * easeOut(clamp(c.lt / 0.3)), glow: 1 - clamp(c.lt / 0.8) }, c.t);
  s += `<circle cx="540" cy="${1360 - 1420 * (0.14 + 0.05 * k)}" r="${120 * (1 - clamp(c.lt / 0.6))}" fill="url(#sunglow)"/>`;
  return g(zoom(1 + k * 0.3, 540, 1250), s); },
cry(c, o) { return g(shake(c.t, 2), rays('#3a8aff', c.t) + closeUp(c, 'sai', { cry: 1, pose: 'shrug' })); },
burst(c, o) { return g(shake(c.t, c.lt < 0.5 ? 10 : 2), rays(o.col, c.t) + closeUp(c, o.who, { pose: 'shrug', mouth: 'shout', open: 'shout', angry: 1 })) + (o.mark ? mark(860, 380, o.mark, c.t) : ''); },
nod(c, o) { const n = Math.max(0, Math.sin(clamp((c.lt - 0.2) / 0.8) * Math.PI)); return g(zoom(1 + c.k * 0.06), nightCity(c.t) + mahoraga(540, 2600, 1.45, { wheel: 45, nod: n }, c.t)); },
ending(c, o) { const w = clamp((c.lt - 0.8) / (c.dur - 0.8)); let s = nightCity(c.t);
  s += talker(c, 'meg', 170, FLOOR, 0.8, { pose: 'idle', mouth: 'open', shock: 1, sweat: 1 });
  s += mahoraga(lerp(540, 820, w), 1880, 0.82, { apron: 1, bag: 1, wheel: c.t * 20 }, c.t);
  s += talker(c, 'sai', lerp(860, 1140, w), FLOOR, 0.8, { flip: 1, pose: 'pockets', mouth: 'smile' });
  return g(zoom(1 + c.k * 0.03), s); },
ending2(c, o) { let s = nightCity(c.t); for (let i = 0; i < 8; i++) { const p = (c.t * 0.6 + hash(i)) % 1; s += P(`M0 -8 Q10 -14 16 0 Q10 10 0 8Z`, '#8a6a4a', 3, `transform="translate(${lerp(-100, 1180, p)} ${1300 + hash(i + 3) * 500 + Math.sin(c.t * 5 + i) * 30}) rotate(${c.t * 300 + i * 50}) scale(2)"`); }
  s += g(`translate(${lerp(-150, 1250, clamp(c.lt / c.dur))} 1800) rotate(${c.t * 360})`, `<circle r="70" fill="none" stroke="#a88a5a" stroke-width="8"/><circle r="45" fill="none" stroke="#a88a5a" stroke-width="6"/>` + L('M-70 0 L70 0 M0 -70 L0 70', 5, '#a88a5a'));
  s += talker(c, 'meg', 540, FLOOR, 0.9, { pose: 'idle', mouth: 'open', shock: 1, sweat: 1 });
  return g(zoom(1 + c.k * 0.08), s) + R(0, 0, W, H, '#000', 0, `opacity="${clamp((c.lt - (c.dur - 0.5)) / 0.4)}"`); },
};
function cityLine(y, w0, w1, col) { let s = ''; for (let i = 0; i < 16; i++) { const x = i * 72 - 20; const h = 140 + hash(i + 4) * 380; s += R(x, y - h, 62, h, col); for (let r = 0; r < h / 46 - 1; r++) if (hash(i * 13 + r) < 0.4) s += R(x + 14, y - h + 18 + r * 46, 12, 18, '#ffd37a', 0, 'opacity="0.6"'); } return s; }
function boom(x, y, r, k) { let s = `<circle cx="${x}" cy="${y}" r="${r * k}" fill="url(#white)" opacity="${1 - k}"/>`; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += L(`M${x + Math.cos(a) * r * 0.3 * k} ${y + Math.sin(a) * r * 0.3 * k} L${x + Math.cos(a) * r * k} ${y + Math.sin(a) * r * k}`, 10, '#ffc83d', `opacity="${1 - k}"`); } return s; }

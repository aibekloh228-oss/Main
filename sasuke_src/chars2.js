// ======== v2 characters: realistic anime proportions, soft volume ========
const V = s => `<g filter="url(#vol)">${s}</g>`;
function taper(x1, y1, r1, x2, y2, r2, col, sw = 4) { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  return P(`M${x1 + nx * r1} ${y1 + ny * r1} L${x2 + nx * r2} ${y2 + ny * r2} A${r2} ${r2} 0 0 0 ${x2 - nx * r2} ${y2 - ny * r2} L${x1 - nx * r1} ${y1 - ny * r1} A${r1} ${r1} 0 0 0 ${x1 + nx * r1} ${y1 + ny * r1}Z`, col, sw); }
function ik2(sx, sy, tx, ty, l1, l2, bend) { return ik(sx, sy, tx, ty, l1, l2, bend); }
function hand(x, y, a, skin, open = 0) { return g(`translate(${x} ${y}) rotate(${a})`, (open ? P('M-22 -6 C-28 30 -24 70 -6 80 C6 84 20 76 24 50 C26 24 24 4 22 -6Z', skin, 4) + L('M-8 40 L-8 74 M4 42 L6 76', 2.5, '#c89a86') + P('M20 8 Q40 20 36 40 Q28 36 22 28Z', skin, 3) : P('M-22 -6 C-26 24 -20 46 0 50 C20 46 26 24 22 -6Z', skin, 4) + L('M-10 34 Q0 40 10 34', 2.5, '#c89a86'))); }
function face2(o, t) { const skin = o.skin || '#f7dfcf', sh = o.sh || '#e9bfa9'; let s = '';
  s += `<ellipse cx="-74" cy="10" rx="12" ry="20" fill="${skin}" stroke="${OL}" stroke-width="4"/><ellipse cx="74" cy="10" rx="12" ry="20" fill="${skin}" stroke="${OL}" stroke-width="4"/>`;
  s += V(P(o.bald ? 'M-78 -40 C-82 30 -62 84 0 112 C62 84 82 30 78 -40 C82 -160 -82 -160 -78 -40Z' : 'M-78 -40 C-82 30 -62 84 0 112 C62 84 82 30 78 -40 C78 -116 -78 -116 -78 -40Z', skin));
  s += P('M78 -40 C82 30 62 84 0 112 C40 86 60 46 62 0 C64 -20 70 -34 78 -40Z', sh, 0, 'opacity="0.4"');
  const ec = o.eye || '#3a4a6a', gl = o.glow || 0;
  if (o.cry || o.excite) { for (const sx of [-1, 1]) { const x = sx * 30; s += `<ellipse cx="${x}" cy="12" rx="20" ry="22" fill="#fff" stroke="${OL}" stroke-width="4"/><ellipse cx="${x}" cy="16" rx="11" ry="13" fill="${OL}"/><circle cx="${x - 5}" cy="8" r="6" fill="#fff"/><circle cx="${x + 5}" cy="22" r="3" fill="#fff"/>`; if (o.cry) { const w = 8 + 3 * Math.sin(t * 20); s += P(`M${x - 8} 32 Q${x - 14 + Math.sin(t * 9) * 4} 140 ${x - 20} 260 L${x + 4} 260 Q${x + 2} 140 ${x + 8} 32Z`, '#7ad0ff', 3, 'opacity="0.9"'); } } s += L('M-42 -18 L-18 -10 M42 -18 L18 -10', 4, OL); }
  else if (o.ok) { s += `<ellipse cx="-30" cy="14" rx="7" ry="9" fill="${OL}"/><ellipse cx="30" cy="14" rx="7" ry="9" fill="${OL}"/>` + L('M-42 -8 L-20 -8 M20 -8 L42 -8', 4, OL); }
  for (const sx of (o.ok || o.cry || o.excite ? [] : [-1, 1])) { const x = sx * 32, y = 14;
    s += P(`M${x - 22} ${y + 2} Q${x} ${y - 16} ${x + 22} ${y} Q${x} ${y + 12} ${x - 22} ${y + 2}Z`, '#fff', 0);
    s += `<ellipse cx="${x}" cy="${y}" rx="10" ry="12" fill="${ec}"/><ellipse cx="${x}" cy="${y + 4}" rx="6" ry="6" fill="#fff" opacity="0.3"/><circle cx="${x}" cy="${y - 1}" r="5" fill="#0a0a14"/><circle cx="${x - 4}" cy="${y - 5}" r="3" fill="#fff"/>`;
    s += L(`M${x - 25} ${y + 2} Q${x} ${y - 20} ${x + 24} ${y - 2}`, 6, OL);
    s += L(`M${x - 22 * sx * 0 - 22} ${y - 22 + (o.angry ? sx * -4 : 0)} Q${x} ${y - 30} ${x + 22} ${y - 24 + (o.angry ? sx * 6 : 0)}`, 5, o.brow || '#1a1a28');
    if (gl) s += `<circle cx="${x}" cy="${y}" r="${30 + 3 * Math.sin(t * 7)}" fill="url(#purpleglow)" opacity="${0.6 * gl}"/>`; }
  s += L('M4 40 Q10 56 0 62', 3, sh);
  const m = o.mouth || 'neutral';
  if (o.cry) s += P(`M-26 76 Q-12 ${70 + Math.sin(t * 30) * 4} 0 78 Q12 ${70 - Math.sin(t * 30) * 4} 26 76 Q20 110 0 112 Q-20 110 -26 76Z`, '#7a1e2a', 3); else
  s += m === 'open' ? P('M-16 80 Q0 76 16 80 Q12 100 0 102 Q-12 100 -16 80Z', '#7a1e2a', 3) + P('M-12 81 L12 81 L10 86 L-10 86Z', '#fff', 0)
     : m === 'shout' ? P('M-24 76 Q0 70 24 76 Q18 116 0 118 Q-18 116 -24 76Z', '#7a1e2a', 3) + P('M-18 77 L18 77 L16 84 L-16 84Z', '#fff', 0)
     : m === 'smirk' ? L('M-14 86 Q8 90 22 78', 4) : m === 'smile' ? L('M-18 82 Q0 94 18 82', 4) : m === 'frown' ? L('M-14 90 Q0 84 14 90', 4) : L('M-12 86 L12 86', 4);
  if (o.serious) s += L('M-60 40 L-40 60 M60 40 L40 60', 3, sh) + L('M-50 -2 L-12 6 M50 -2 L12 6', 3, OL);
  if (o.shar) for (const sx of [-1, 1]) { const x = sx * 32, y = 14; s += `<circle cx="${x}" cy="${y}" r="10" fill="#d01020"/><circle cx="${x}" cy="${y}" r="4" fill="#0a0a0a"/><circle cx="${x}" cy="${y}" r="7" fill="none" stroke="#0a0a0a" stroke-width="1.5"/>`; for (let k = 0; k < 3; k++) { const a = k * 2.094 + t * 3; s += `<circle cx="${x + Math.cos(a) * 7}" cy="${y + Math.sin(a) * 7}" r="2.6" fill="#0a0a0a"/>`; } s += `<circle cx="${x}" cy="${y}" r="26" fill="url(#redglow)" opacity="${0.5 * o.shar}"/>`; }
  if (o.lines) s += L('M-40 30 L-34 54 M40 30 L34 54', 3, '#7a5a5a');
  if (o.blood) s += P('M-34 26 Q-38 60 -36 90 L-30 90 Q-30 60 -28 26Z M34 26 Q38 60 36 90 L30 90 Q30 60 28 26Z', '#a00010', 0, `opacity="${o.blood}"`);
  if (o.marks) s += P('M-56 26 Q-60 70 -74 100 L-66 102 Q-52 72 -46 28Z M56 26 Q60 70 74 100 L66 102 Q52 72 46 28Z', '#c03040', 0, `opacity="${o.marks}"`);
  if (o.shock) s += L('M-60 -60 L-60 -30 M-40 -66 L-40 -36 M60 -60 L60 -30 M40 -66 L40 -36', 3, '#6a6aa0');
  if (o.sweat) s += P('M86 -50 q12 22 0 32 q-12 -10 0 -32Z', '#bfeaff', 3);
  return s; }
function spikes(cx, cy, n, rIn, rOut, a0, a1, col, seed, jag = 0.35) { let d = '';
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), am = lerp(a0, a1, (i + 0.5) / n); const ro = rOut * (1 - jag / 2 + jag * hash(i * 3.7 + seed));
    const p = [cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn], q = [cx + Math.cos(am) * ro, cy + Math.sin(am) * ro];
    d += (i ? `L${p[0].toFixed(1)} ${p[1].toFixed(1)}` : `M${p[0].toFixed(1)} ${p[1].toFixed(1)}`) + (i < n ? ` Q${(cx + Math.cos(am) * rIn * 1.15).toFixed(1)} ${(cy + Math.sin(am) * rIn * 1.15).toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}` : ''); }
  return d + 'Z'; }
function megHair(front) { const c = '#262840', hl = '#4c5280';
  if (!front) return V(P(spikes(0, -56, 9, 88, 165, Math.PI * 0.88, Math.PI * 2.12, c, 7, 0.25), c)) + L('M-70 -150 L-46 -110 M6 -200 L8 -140 M74 -150 L52 -110', 3, hl);
  return fringe(10, 3, c, 26) + L('M-40 -110 L-36 -70 M30 -112 L26 -74', 3, hl); }
function jwHair(front) { const c = '#16151f', hl = '#3e3c5a';
  if (!front) return V(P(spikes(0, -46, 9, 86, 140, Math.PI * 0.9, Math.PI * 2.1, c, 21, 0.3), c)) + L('M-60 -140 L-40 -100 M50 -150 L34 -100', 3, hl);
  return fringe(8, 11, c, 40) + L('M-30 -108 L-34 -60 M36 -110 L30 -70', 3, hl); }
// full figure: feet at 0, height ~1600. o: who, pose{la:[x,y],ra:[x,y]}, mouth, glow, sweat
function saiHair(front) { if (front) return `<ellipse cx="-28" cy="-104" rx="22" ry="11" fill="#fff" opacity="0.55" transform="rotate(-20 -28 -104)"/>`; return ''; }
function saiHairOld(front) { if (front) return P('M-75 -50 C-76 -112 76 -112 75 -50Z', '#f7dfcf', 0) + `<ellipse cx="-30" cy="-110" rx="22" ry="12" fill="#fff" opacity="0.5" transform="rotate(-20 -30 -110)"/>`; return V(`<ellipse cx="0" cy="-48" rx="80" ry="98" fill="#f7dfcf" stroke="${OL}" stroke-width="4"/>`) + `<ellipse cx="-30" cy="-110" rx="22" ry="12" fill="#fff" opacity="0.5" transform="rotate(-20 -30 -110)"/>`; }
function erenHair(front) { const c = '#4a2e1c', hl = '#7a5034';
  if (!front) return V(P(spikes(0, -40, 11, 84, 140, Math.PI * 0.86, Math.PI * 2.14, c, 77, 0.3), c)) + V(P('M-84 -40 C-96 20 -92 70 -80 96 L-66 40Z M84 -40 C96 20 92 70 80 96 L66 40Z', c));
  return fringe(9, 17, c, 44) + L('M-40 -110 L-30 -60 M30 -110 L36 -64 M-70 -80 L-76 -30', 3, hl); }
function sasHair(front) { const c = '#1c1e34', hl = '#3e4470';
  if (!front) return V(P('M-80 -60 C-90 -150 60 -170 90 -90 L190 -210 L130 -110 L230 -150 L130 -40 L200 -40 L90 10 C80 40 -80 40 -86 -10Z', c)) + V(P(spikes(0, -50, 8, 84, 130, Math.PI * 0.95, Math.PI * 1.7, c, 91, 0.3), c)) + L('M40 -120 L150 -180 M60 -60 L170 -80', 3, hl);
  return fringe(7, 23, c, 50) + V(P('M-84 -50 C-100 20 -96 90 -78 130 L-60 120 C-70 70 -68 20 -66 -30Z M84 -50 C100 20 96 90 78 130 L60 120 C70 70 68 20 66 -30Z', c)) + L('M-30 -100 L-26 -60 M20 -104 L26 -64', 3, hl); }
function itaHair(front) { const c = '#121218', hl = '#34344a';
  if (!front) return V(P('M-86 -50 C-96 -140 96 -140 86 -50 L90 30 L-90 30Z', c)) + V(P('M-20 60 Q-40 180 -10 300 L14 300 Q20 180 20 60Z', c));
  return fringe(6, 31, c, 30) + V(P('M-86 -60 C-104 30 -100 120 -84 170 L-66 150 C-74 90 -72 20 -68 -40Z M86 -60 C104 30 100 120 84 170 L66 150 C74 90 72 20 68 -40Z', c)) + L('M-30 -100 L-26 -70', 3, hl); }
function headband(t) { return g('translate(0 -62)', P('M-88 -18 L88 -18 L86 18 L-86 18Z', '#1e2240', 3) + `<g filter="url(#vol)">` + P('M-52 -22 L52 -22 L52 22 L-52 22Z', '#c8ccd8', 3) + `</g>` + L('M-14 6 Q0 -18 14 4 Q4 12 -2 2 Q-8 -2 -4 -8', 3, '#3a3e58') + `<circle cx="-44" cy="-14" r="3" fill="#8a8ea0"/><circle cx="44" cy="-14" r="3" fill="#8a8ea0"/><circle cx="-44" cy="14" r="3" fill="#8a8ea0"/><circle cx="44" cy="14" r="3" fill="#8a8ea0"/>`); }
const LOOK = {
  sasuke: { cloth: '#262a46', cloth2: '#3a3f6a', pants: '#d8d4cc', shoe: '#2a2a34', hair: sasHair, eye: '#1a1a24', collar: 1, band: 1 },
  itachi: { cloth: '#15151d', cloth2: '#2a2a36', pants: '#15151d', shoe: '#2a2a34', hair: itaHair, eye: '#d01020', collar: 1, band: 1, clouds: 1 },
  eren: { cloth: '#a8784c', cloth2: '#7a5434', pants: '#ebe5d4', shoe: '#4a2e1c', hair: erenHair, eye: '#2aa86a', straps: 1, shirt: 1 },
  sai: { bald: 1, cloth: '#f2c63c', cloth2: '#c99a22', pants: '#f2c63c', shoe: '#d8262a', hair: saiHair, eye: '#222', glove: '#d8262a', cape: 1, belt: 1, boots: 1 },
  meg: { cloth: '#272b4a', cloth2: '#3a4068', pants: '#22253f', shoe: '#7a4a2a', hair: megHair, eye: '#3e5a72', collar: 1, buttons: 1 },
  jw: { cloth: '#23212e', cloth2: '#3a3850', pants: '#1a1922', shoe: '#0c0c10', hair: jwHair, eye: '#9a3cff', coat: 1, trim: '#6a3ac0' },
};
function fig2(x, y, sc, o = {}, t = 0) { const K = LOOK[o.who]; const skin = '#f7dfcf'; let s = '';
  const breathe = Math.sin(t * 2.2) * 4;
  const la = o.la || [-170, -760], ra = o.ra || [170, -760];
  // legs
  for (const sx of [-1, 1]) { const hx = sx * 56, hy = -840, fx = sx * (o.wide ? 120 : 66); const [kx, ky] = ik(hx, hy, fx, -40, 400, 390, sx * 0.25);
    s += V(taper(hx, hy, 66, kx, ky, 52, K.pants) + taper(kx, ky, 52, fx, -40, 44, K.pants) + (K.boots ? taper(lerp(kx, fx, 0.35), lerp(ky, -40, 0.35), 44, fx, -40, 40, K.shoe) : '')) + V(P(`M${fx - 40 * (sx > 0 ? 0.6 : 1.4)} -50 Q${fx} -78 ${fx + 40 * (sx > 0 ? 1.4 : 0.6)} -40 L${fx + 46 * (sx > 0 ? 1.4 : 0.6)} 0 L${fx - 46 * (sx > 0 ? 0.6 : 1.4)} 0Z`, K.shoe)); }
  if (K.cape) s = V(P('M-120 -1290 C-200 -1000 -250 -600 -260 -380 Q0 -330 260 -380 C250 -600 200 -1000 120 -1290Z', '#f4f2f0')) + s;
  // coat tails
  if (K.coat) s += V(P('M-112 -1000 C-140 -800 -170 -600 -190 -440 L-30 -450 L0 -800 L30 -450 L190 -440 C170 -600 140 -800 112 -1000Z', K.cloth)) + L('M-30 -440 L0 -800 L30 -440', 4, K.trim);
  // arms (back)
  const arm = (sx, tg) => { const shx = sx * 122, shy = -1240 + breathe; const [ex, ey, hx, hy] = ik(shx, shy, tg[0], tg[1], 270, 250, sx * (o.elbowIn ? 1 : -1) * 0.9);
    const a = Math.atan2(hy - ey, hx - ex) * 180 / Math.PI - 90;
    return V(taper(shx, shy, 52, ex, ey, 42, K.cloth) + taper(ex, ey, 42, hx, hy, 34, K.cloth)) + P(`M${hx - 30} ${hy - 4} L${hx + 30} ${hy - 4}`, 'none', 0) + R(hx - 30, hy - 14, 60, 18, K.cloth2, 6, `stroke="${OL}" stroke-width="3" transform="rotate(${a} ${hx} ${hy - 5})"`) + hand(hx, hy, a, K.glove || skin, o.open && sx > 0 && !K.glove); };
  // torso
  const tor = V(P(`M-128 ${-1272 + breathe} C-150 -1220 -140 -1060 -112 -880 L-108 -820 L108 -820 L112 -880 C140 -1060 150 -1220 128 ${-1272 + breathe} C80 ${-1312 + breathe} -80 ${-1312 + breathe} -128 ${-1272 + breathe}Z`, K.cloth));
  let det = L('M-90 -1180 Q-60 -1150 -30 -1170 M60 -1060 Q90 -1040 110 -1060 M-100 -960 Q-70 -940 -40 -955', 4, K.cloth2);
  if (K.shirt) det += V(P('M-50 -1300 L50 -1300 L36 -880 L-36 -880Z', '#f2efe6', 3)) + L('M0 -1290 L0 -900', 3, '#c8c4b8');
  if (K.straps) det += L('M-110 -1180 L-30 -880 M110 -1180 L30 -880 M-112 -900 L112 -900', 8, '#2a1e16') + `<circle cx="-60" cy="-1240" r="18" fill="#d8d0c0" stroke="${OL}" stroke-width="3"/>` + L('M-80 -1250 l40 20 M-40 -1250 l-40 20', 3, '#3a5a8a');
  if (K.clouds) for (const [cx, cy] of [[-60, -1150], [70, -1000], [-40, -900], [80, -1220]]) det += P(`M${cx - 30} ${cy} q0 -24 22 -20 q10 -20 30 -6 q22 -6 22 16 q10 18 -10 24 l-56 0 q-20 -4 -8 -14Z`, '#c81e2a', 3);
  if (K.belt) det += R(-112, -870, 224, 44, '#1a1a1e', 6, `stroke="${OL}" stroke-width="3"`) + R(-24, -866, 48, 36, '#e8c040', 4);
  if (K.cape) det += `<circle cx="-112" cy="-1270" r="16" fill="#1a1a1e"/><circle cx="112" cy="-1270" r="16" fill="#1a1a1e"/>` + L('M0 -1300 L0 -880', 3, K.cloth2);
  if (K.buttons) for (let i = 0; i < 4; i++) det += `<circle cx="14" cy="${-1180 + i * 95}" r="8" fill="#e8c040" stroke="${OL}" stroke-width="3"/>`;
  if (K.coat) det += L('M0 -1280 L-10 -830', 4, K.trim) + P(`M-50 -1300 L0 -1200 L50 -1300Z`, '#f7dfcf', 3);
  if (K.collar) det += V(P('M-62 -1350 L62 -1350 L66 -1262 L-66 -1262Z', K.cloth)) + L('M14 -1350 L14 -1262', 3, K.cloth2);
  s += (o.backArm === 0 ? arm(-1, la) : '');
  s += tor + det;
  // neck + head
  if (K.bald) s += V(taper(0, -1385, 34, 0, -1285, 38, skin)) + V(`<ellipse cx="0" cy="-1290" rx="62" ry="20" fill="${K.cloth}" stroke="${OL}" stroke-width="4"/>`) + L('M0 -1272 L0 -1180', 4, '#c9c9c9');
  else if (!K.collar) s += taper(0, -1350, 28, 0, -1280, 32, skin) + V(P('M-70 -1300 L-30 -1340 L0 -1300 L30 -1340 L70 -1300 L50 -1270 L-50 -1270Z', K.cloth));
  const hr = o.headRot || 0;
  s += g(`translate(0 ${(K.bald ? -1470 : -1450) + breathe}) rotate(${hr})`, K.hair(false) + face2({ ...o, eye: o.shar ? '#d01020' : K.eye, bald: K.bald, lines: K.clouds }, t) + K.hair(true) + (K.band ? headband(t) : ''));
  if (K.collar) s += V(P('M-62 -1350 L62 -1350 L66 -1290 L-66 -1290Z', K.cloth)) ;
  s += (o.backArm === 0 ? '' : arm(-1, la)) + arm(1, ra);
  if (o.aura) s = aura(0, -900, 700, t, o.aura) + s;
  return g(`translate(${x} ${y}) scale(${o.flip ? -sc : sc} ${sc})`, s); }
const POSE = { chidori: { la: [-175, -770], ra: [300, -900], open: 1 }, summon: { la: [-20, -1060], ra: [20, -1060], elbowIn: 1 }, wave: { la: [-170, -770], ra: [300, -1500], open: 1 }, punch: { la: [-120, -1050], ra: [650, -1250] }, guard: { la: [-120, -1050], ra: [80, -1150] }, idle: { la: [-175, -770], ra: [175, -770] }, pockets: { la: [-120, -820], ra: [120, -820] }, chest: { la: [-170, -770], ra: [-10, -1020], open: 1 }, point: { la: [-170, -770], ra: [440, -1180], open: 1 }, stop: { la: [-170, -770], ra: [400, -1250], open: 1 }, shrug: { la: [-360, -900], ra: [360, -900], open: 1 }, arise: { la: [-175, -770], ra: [260, -1750], open: 1 }, both: { la: [-380, -1500], ra: [380, -1500], open: 1 } };
function person(x, y, sc, who, pose, o = {}, t = 0) { let p = { ...POSE[pose] }; if (o.flip) { const la = p.la, ra = p.ra; p = { ...p, la: [-ra[0], ra[1]], ra: [-la[0], la[1]], backArm: undefined }; } return fig2(x, y, sc, { who, ...p, ...o, flip: 0, headRot: o.flip ? -(o.headRot || 0) : o.headRot }, t); }
function fringe(n, seed, c, len = 30) { let d = 'M-84 -56 C-86 -128 86 -128 84 -56'; for (let i = n; i >= 0; i--) { const x = -84 + i * 168 / n; d += ` L${x.toFixed(1)} ${(-56 + (i % 2 ? 0 : 1) * (40 + len * hash(i + seed))).toFixed(1)}`; } return V(P(d + 'Z', c)); }

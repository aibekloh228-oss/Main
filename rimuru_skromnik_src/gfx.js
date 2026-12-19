// ===== 2D flat graphics for SCP-096 vs SCP-173 =====
const W = 1080, H = 1920, OL = '#121016';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, easeOut = k => 1 - Math.pow(1 - k, 3);
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const g = (tr, s) => `<g transform="${tr}">${s}</g>`;
const P = (d, f, sw = 7, ex = '') => `<path d="${d}" fill="${f}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${ex}/>`;
const L = (d, w, c = OL, ex = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
const T = (x, y, s, size, fill, w = 900, anchor = 'middle', ex = '') => `<text x="${x}" y="${y}" font-family="Inter" font-weight="${w}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" ${ex}>${s}</text>`;
const R = (x, y, w, h, f, rx = 0, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${ex}/>`;
const limb = (x1, y1, x2, y2, w, col) => L(`M${x1} ${y1} L${x2} ${y2}`, w + 10) + L(`M${x1} ${y1} L${x2} ${y2}`, w, col);
const pol = (x, y, a, l) => [x + Math.sin(a) * l, y + Math.cos(a) * l];
const D = Math.PI / 180;

const DEFS = `<defs>
<radialGradient id="vig" cx="50%" cy="45%" r="75%"><stop offset="50%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity="0.7"/></radialGradient>
<radialGradient id="redglow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ff2a2a" stop-opacity="0.75"/><stop offset="100%" stop-color="#ff2a2a" stop-opacity="0"/></radialGradient>
<radialGradient id="lamp" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ff3a2a" stop-opacity="0.9"/><stop offset="100%" stop-color="#ff1a1a" stop-opacity="0"/></radialGradient>
<radialGradient id="sunglow" cx="50%" cy="50%" r="50%"><stop offset="40%" stop-color="#ffb030" stop-opacity="0.7"/><stop offset="100%" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>
<radialGradient id="blueglow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#6ad8ff" stop-opacity="0.8"/><stop offset="100%" stop-color="#3a8aff" stop-opacity="0"/></radialGradient>
<radialGradient id="purpleglow" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#f0c8ff" stop-opacity="1"/><stop offset="40%" stop-color="#a040ff" stop-opacity="0.8"/><stop offset="100%" stop-color="#5a10c0" stop-opacity="0"/></radialGradient>
<radialGradient id="white" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#fff" stop-opacity="0.85"/><stop offset="100%" stop-color="#fff" stop-opacity="0"/></radialGradient>
<pattern id="tiles" width="150" height="150" patternUnits="userSpaceOnUse"><rect width="150" height="150" fill="#2c2d33"/><rect x="3" y="3" width="144" height="144" rx="6" fill="#323339"/></pattern>
<pattern id="concrete" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="#b9ab92"/><circle cx="8" cy="10" r="2.5" fill="#a0927a"/><circle cx="27" cy="25" r="2" fill="#9a8c74"/><circle cx="33" cy="6" r="1.6" fill="#cbbda4"/></pattern>
<radialGradient id="slimeg" cx="40%" cy="35%" r="70%"><stop offset="0%" stop-color="#bfeaff"/><stop offset="55%" stop-color="#5ec4ff"/><stop offset="100%" stop-color="#2a8ae0"/></radialGradient>
</defs>`;

// ---------- backgrounds ----------
function room(o = {}) {
  let s = R(0, 0, W, H, 'url(#tiles)');
  if (o.dark) s += R(0, 0, W, H, '#000', 0, `opacity="${o.dark}"`);
  s += R(0, 1520, W, 400, '#1c1d22') + R(0, 1520, W, 8, '#2a2b31');
  for (let i = 0; i < 14; i++) s += R(-40 + i * 90 + ((o.scroll || 0) % 90), 1650, 56, 12, '#29a35a', 3);
  return s;
}
function topLabel() { return g('translate(540 70)', R(-330, -26, 660, 52, '#16171b', 8, 'stroke="#e0322f" stroke-width="3"') + T(0, 9, 'ГИПОТЕТИЧЕСКИЙ ЭКСПЕРИМЕНТ · НЕ КАНОН SCP', 24, '#fff', 800)); }
function chip(txt, k = 1, col = '#e0322f', y = 300) { if (!txt) return ''; const sc = 0.8 + 0.2 * easeOut(clamp(k * 4)); const w = txt.length * 26 + 70;
  return g(`translate(540 ${y}) scale(${sc})`, `<g opacity="${clamp(k * 5)}">` + R(-w / 2, -40, w, 80, '#16171b', 10, `stroke="${col}" stroke-width="4"`) + T(0, 16, txt, 44, col === '#e0322f' ? '#ff4a3f' : col, 900) + `</g>`); }
function hud(label, val, k = 1) { return g('translate(890 200)', `<g opacity="${clamp(k * 4)}">` + R(-170, -70, 340, 140, '#16171b', 14, 'stroke="#3a3b42" stroke-width="3"') + T(0, -22, label, 28, '#a8a8b0', 800) + T(0, 42, val, 60, '#ffc83d', 900) + `</g>`); }
function bar(x, y, w, label, val, k = 1, col = '#ffc83d') { return g(`translate(${x} ${y})`, T(0, 0, label, 40, '#e8e8ee', 900, 'start') + T(w, 0, Math.round(val) + '%', 40, col, 900, 'end') + R(0, 20, w, 26, '#16171b', 13, 'stroke="#3a3b42" stroke-width="3"') + R(4, 24, Math.max(0, (w - 8) * val / 100 * clamp(k * 2)), 18, col, 9)); }
function vignette() { return R(0, 0, W, H, 'url(#vig)'); }

// ---------- SCP-096 ----------
// pose: {arms:'down'|'up'|'cover'|'run'|'reach', mouth:0..1, walk:phase, lean:deg, tremble, eyes:true}
function scp096(x, y, sc, p = {}, t = 0) {
  const skin = '#ece6dc', sh = '#cfc6b8';
  const tr = p.tremble ? Math.sin(t * 70) * p.tremble : 0;
  let s = '';
  const hipY = -430, shY = -800, neckY = -850;
  const wk = p.walk || 0; const run = p.arms === 'run';
  // legs
  const la = run ? Math.sin(wk) * 32 * D : Math.sin(wk) * 14 * D, ra = -la;
  for (const [a, dx] of [[la, -28], [ra, 28]]) { const [kx, ky] = pol(dx, hipY, a, 220); const [fx, fy] = pol(kx, ky, a * (run ? -0.4 : 0.3) + (run ? 0.25 : 0), 220); s += limb(dx, hipY, kx, ky, 34, skin) + limb(kx, ky, fx, fy, 30, skin); }
  // torso (thin, ribs)
  s += P(`M-70 ${shY} C-80 ${shY + 120} -50 ${hipY - 60} -42 ${hipY + 20} L42 ${hipY + 20} C50 ${hipY - 60} 80 ${shY + 120} 70 ${shY} C40 ${shY - 30} -40 ${shY - 30} -70 ${shY}Z`, skin);
  for (let i = 0; i < 4; i++) s += L(`M-38 ${shY + 70 + i * 40} Q0 ${shY + 85 + i * 40} 38 ${shY + 70 + i * 40}`, 5, sh);
  // arms (very long)
  const A = { down: [[8, 4], [-8, -4]], up: [[160, 170], [-160, -170]], run: [[Math.sin(wk + 3.14) * 50, 20], [Math.sin(wk) * 50, -20]], reach: [[80, 60], [-80, -60]], cover: [[150, 230], [-150, -230]] }[p.arms || 'down'];
  const arms = [];
  for (const [i, sx] of [[0, -62], [1, 62]]) {
    if (p.arms === 'cover') { // 2-bone IK: hands onto the face
      const tx = sx * 0.25, ty = neckY - 95, dx = tx - sx, dy = ty - (shY + 10), dd = Math.min(590, Math.hypot(dx, dy)), h = Math.sqrt(Math.max(0, 300 * 300 - (dd / 2) ** 2));
      const mx = sx + dx / 2, my = shY + 10 + dy / 2, nx = -dy / Math.hypot(dx, dy), ny = dx / Math.hypot(dx, dy), side = sx < 0 ? 1 : -1;
      const ex = mx + nx * h * side, ey = my + ny * h * side; arms.push([sx, ex, ey, tx, ty]); continue; }
    const [a1, a2] = A[i]; const [ex, ey] = pol(sx, shY + 10, a1 * D, 300); const [hx, hy] = pol(ex, ey, a2 * D, 300); arms.push([sx, ex, ey, hx, hy]); }
  const drawArm = ([sx, ex, ey, hx, hy]) => limb(sx, shY + 10, ex, ey, 26, skin) + limb(ex, ey, hx, hy, 22, skin) + P(`M${hx - 18} ${hy - 6} l36 0 l10 50 l-12 0 l-6 -28 l-6 34 l-12 0 l-2 -34 l-8 30 l-12 -2Z`, skin, 5);
  if (p.arms !== 'cover') s += arms.map(drawArm).join('');
  // neck + head (small)
  s += limb(0, shY - 10, 0, neckY, 26, skin);
  const hy0 = neckY - 85; const m = p.mouth || 0;
  s += g(`translate(0 ${hy0}) rotate(${p.headRot || 0})`, P(`M-62 -60 C-70 -120 70 -120 62 -60 L58 ${30 + m * 90} C40 ${70 + m * 110} -40 ${70 + m * 110} -58 ${30 + m * 90}Z`, skin) +
    (p.eyes === false ? '' : `<ellipse cx="-24" cy="-40" rx="13" ry="${16 + m * 6}" fill="#141214"/><ellipse cx="24" cy="-40" rx="13" ry="${16 + m * 6}" fill="#141214"/>`) +
    (m > 0.05 ? P(`M-30 ${0 + m * 10} Q0 ${-10} 30 ${0 + m * 10} L26 ${20 + m * 150} Q0 ${40 + m * 170} -26 ${20 + m * 150}Z`, '#1a0d10', 5) : L('M-18 10 Q0 16 18 10', 6)) +
    (p.pixel ? pixelFace(0, -20, 80) : ''));
  if (p.arms === 'cover') s += arms.map(drawArm).join('');
  return g(`translate(${x + tr} ${y}) scale(${sc}) rotate(${p.lean || 0})`, s);
}
function pixelFace(x, y, s) { let o = ''; const n = 4; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) o += R(x - s / 2 + i * s / n, y - s / 2 + j * s / n, s / n + 1, s / n + 1, ['#d8d0c0', '#2a2426', '#efe8dc', '#8a8078', '#1a1416'][Math.floor(hash(i * 7 + j * 3) * 5)]); return o; }

// ---------- SCP-173 ----------
function scp173(x, y, sc, p = {}) {
  let s = '';
  // rebar
  s += L('M-60 -560 L-110 -640', 12, '#6a4a3a') + L('M40 -600 L80 -690', 12, '#6a4a3a') + L('M90 -300 L150 -320', 10, '#6a4a3a');
  // body (rounded statue)
  s += P('M-110 0 L-120 -260 C-130 -380 -110 -470 -80 -500 L80 -500 C110 -470 130 -380 120 -260 L110 0Z', 'url(#concrete)', 8);
  s += P('M-120 -420 C-160 -380 -170 -300 -150 -230 L-120 -240 C-128 -300 -120 -360 -100 -400Z', 'url(#concrete)', 7) + P('M120 -420 C160 -380 170 -300 150 -230 L120 -240 C128 -300 120 -360 100 -400Z', 'url(#concrete)', 7);
  // head
  s += P('M-90 -500 C-100 -640 100 -640 90 -500 C70 -470 -70 -470 -90 -500Z', 'url(#concrete)', 8);
  // spray paint face (red + green blotches) and stripes on body
  s += `<ellipse cx="-34" cy="-575" rx="22" ry="16" fill="#c22a2a" opacity="0.9"/><ellipse cx="34" cy="-570" rx="20" ry="15" fill="#c22a2a" opacity="0.9"/><circle cx="-34" cy="-575" r="7" fill="#2a8a3a"/><circle cx="34" cy="-570" r="7" fill="#2a8a3a"/>`;
  s += P('M-40 -525 Q0 -505 40 -527 Q30 -515 0 -512 Q-30 -512 -40 -525Z', '#c22a2a', 3);
  s += L('M-60 -380 Q-20 -360 10 -390 Q50 -410 70 -380', 9, '#2a8a3a', 'opacity="0.85"') + L('M-50 -200 Q0 -230 60 -190', 9, '#c22a2a', 'opacity="0.8"');
  for (let i = 0; i < 6; i++) s += L(`M${-90 + i * 34} ${-150 - (i % 2) * 60} l${6} ${18}`, 4, '#8a7c66');
  if (p.lock) s += g('translate(0 -740)', P('M-36 0 L36 0 L36 56 L-36 56Z', '#ffc83d', 6) + L('M-22 0 L-22 -24 Q0 -50 22 -24 L22 0', 10, '#ffc83d') + L('M-22 0 L-22 -24 Q0 -50 22 -24 L22 0', 4, OL, 'opacity="0"'));
  return g(`translate(${x} ${y}) scale(${sc}) rotate(${p.rot || 0})`, s);
}
// ---------- humans ----------
function human(x, y, sc, o = {}, t = 0) {
  const skin = o.skin || '#f0c29f'; const coat = o.coat || '#f2f2f6'; let s = '';
  const wk = o.walk || 0;
  for (const [a, dx] of [[Math.sin(wk) * 14 * D, -22], [-Math.sin(wk) * 14 * D, 22]]) { const [fx, fy] = pol(dx, -230, a, 230); s += limb(dx, -230, fx, fy, 30, o.pants || '#3a3d4a') + P(`M${fx - 22} ${fy - 6} l44 0 l6 14 l-56 0Z`, '#1a1a1e', 5); }
  s += P('M-70 -460 C-80 -380 -80 -300 -84 -200 L84 -200 C80 -300 80 -380 70 -460 C40 -480 -40 -480 -70 -460Z', coat);
  if (o.coatType === 'lab') s += L('M0 -470 L0 -210', 5, '#c8c8d0') + R(20, -420, 34, 40, '#c8d8f0', 4, `stroke="${OL}" stroke-width="4"`);
  if (o.coatType === 'guard') s += P('M-30 -470 L0 -430 L30 -470Z', '#f2f2f2', 4) + R(-48, -400, 30, 24, '#ffc83d', 4);
  const armA = o.arm || [8, -8];
  for (const [i, sx] of [[0, -74], [1, 74]]) { const [hx, hy] = pol(sx, -450, armA[i] * D, 230); s += limb(sx, -450, hx, hy, 26, coat) + `<circle cx="${hx}" cy="${hy}" r="17" fill="${skin}" stroke="${OL}" stroke-width="5"/>`; }
  if (o.clip) s += g('translate(64 -300) rotate(-10)', R(-36, -50, 72, 96, '#d8b878', 6, `stroke="${OL}" stroke-width="5"`) + R(-26, -36, 52, 70, '#fff', 3));
  s += limb(0, -470, 0, -500, 24, skin);
  const blink = o.eyesClosed ? 1 : 0;
  s += g('translate(0 -570)', `<circle r="78" fill="${skin}" stroke="${OL}" stroke-width="7"/>` + P('M-80 -10 C-90 -90 90 -90 80 -10 C60 -50 -60 -50 -80 -10Z', o.hair || '#3a2a22', 6) +
    (o.cap ? P('M-84 -30 C-80 -100 80 -100 84 -30Z', '#1c2a4a', 6) + P('M20 -34 L110 -30 L84 -18 L20 -22Z', '#1c2a4a', 5) : '') +
    (blink ? L('M-40 10 q14 8 28 0 M12 10 q14 8 28 0', 6) : `<circle cx="-26" cy="8" r="9" fill="${OL}"/><circle cx="26" cy="8" r="9" fill="${OL}"/>`) +
    (o.glasses ? L('M-50 8 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0 M6 8 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0 M-6 8 L6 8', 5) : '') +
    (o.mouth === 'o' ? `<ellipse cx="0" cy="44" rx="12" ry="16" fill="${OL}"/>` : L('M-16 44 Q0 52 16 44', 6)));
  return g(`translate(${x} ${y}) scale(${o.flip ? -sc : sc} ${sc})`, s);
}
function sciTable(x, y) { return g(`translate(${x} ${y})`, R(-200, -250, 400, 24, '#d8d8de', 4, `stroke="${OL}" stroke-width="6"`) + L('M-180 -226 L-180 0 M180 -226 L180 0', 14, OL)); }
function monitor(x, y, sc = 1, t = 0, col = '#4ab0ff') { let s = R(-150, -100, 300, 200, '#0f1218', 12, `stroke="#3a3b42" stroke-width="8"`); let d = 'M-120 30'; for (let i = 0; i <= 12; i++) d += ` L${-120 + i * 20} ${30 - 40 * Math.abs(Math.sin(t * 2 + i * 0.9))}`; s += L(d, 6, col); return g(`translate(${x} ${y}) scale(${sc})`, s); }
function steelDoor(x, y, sc = 1, open = 0) { return g(`translate(${x} ${y}) scale(${sc})`, R(-110, -420, 220, 420, '#15161a', 0) + g(`translate(-110 0) scale(${1 - open * 0.85} 1)`, R(0, -420, 220, 420, '#6a6c74', 6, `stroke="${OL}" stroke-width="8"`) + R(150, -230, 24, 70, '#ffc83d', 4, `stroke="${OL}" stroke-width="4"`) + R(30, -380, 160, 30, '#5a5c64', 4))); }
function foundationLogo(x, y, r, op = 1) { let s = `<circle r="${r}" fill="none" stroke="#bfc0c8" stroke-width="${r * 0.12}"/><circle r="${r * 0.42}" fill="none" stroke="#bfc0c8" stroke-width="${r * 0.12}"/>`; for (let i = 0; i < 3; i++) s += g(`rotate(${i * 120})`, L(`M0 ${-r * 0.42} L0 ${-r * 0.92}`, r * 0.12, '#bfc0c8') + P(`M${-r * 0.16} ${-r * 0.86} L${r * 0.16} ${-r * 0.86} L0 ${-r * 1.06}Z`, '#bfc0c8', 0)); return g(`translate(${x} ${y})`, `<g opacity="${op}">${s}</g>`); }
function eyeIcon(x, y, s, open = 1) { return g(`translate(${x} ${y}) scale(${s})`, P(`M-60 0 Q0 ${-50 * open} 60 0 Q0 ${50 * open} -60 0Z`, '#fff', 6) + (open > 0.2 ? `<circle r="${20 * open}" fill="${OL}"/>` : '')); }

// ---------- Superman-like hero (generic emblem) ----------
// pose: stand | fly | punch | arms_cross | heat | throw | sad | sit
function hero(x, y, sc, p = {}, t = 0) {
  const suit = '#2a5ad8', suitS = '#1c3f9e', red = '#d8282e', skin = '#f2c49b', yel = '#ffd43a';
  const pose = p.pose || 'stand'; let s = '';
  const capeWave = Math.sin(t * 6) * 18;
  // cape
  if (pose === 'fly') s += P(`M-70 -470 C-120 -300 ${-240 + capeWave} -180 ${-340 + capeWave} -60 L-60 -300Z`, red);
  else if (pose !== 'sit') s += P(`M-72 -470 C-110 -320 ${-120 + capeWave * 0.5} -140 ${-100 + capeWave} -10 L${100 + capeWave} -10 C${120 + capeWave * 0.5} -140 110 -320 72 -470Z`, red);
  else s += P(`M-72 -470 C-110 -340 -150 -260 -170 -200 L170 -200 C150 -260 110 -340 72 -470Z`, red);
  // legs
  const legs = { stand: [[4, 0], [-4, 0]], fly: [[70, 60], [80, 70]], punch: [[20, 10], [-25, -10]], arms_cross: [[8, 0], [-8, 0]], heat: [[6, 0], [-6, 0]], throw: [[25, 15], [-20, 0]], sad: [[4, 0], [-4, 0]], sit: [[80, -10], [80, -10]] }[pose];
  for (const [i, dx] of [[0, -26], [1, 26]]) { const [a1, a2] = legs[i]; const [kx, ky] = pol(dx, -230, a1 * D, 120); const [fx, fy] = pol(kx, ky, (a1 + a2) * D, 120);
    s += limb(dx, -230, kx, ky, 40, suit) + limb(kx, ky, fx, fy, 38, red); }
  // torso
  s += P('M-74 -470 C-86 -400 -70 -300 -56 -230 L56 -230 C70 -300 86 -400 74 -470 C40 -492 -40 -492 -74 -470Z', suit);
  s += R(-56, -262, 112, 26, yel, 6, `stroke="${OL}" stroke-width="5"`);
  // emblem: diamond with star (generic)
  s += P('M0 -440 L52 -410 L36 -360 L0 -330 L-36 -360 L-52 -410Z', red, 5) + P('M0 -428 L44 -404 L31 -364 L0 -340 L-31 -364 L-44 -404Z', yel, 0) + P('M0 -412 l7 15 l16 2 l-12 11 l3 16 l-14 -8 l-14 8 l3 -16 l-12 -11 l16 -2z', red, 0);
  // arms
  const arms = { stand: [[10, 10], [-10, -10]], fly: [[175, 180], [170, 175]], punch: [[95, 90], [-20, -60]], arms_cross: [[40, 120], [-40, -120]], heat: [[12, 12], [-12, -12]], throw: [[160, 170], [150, 165]], sad: [[6, 6], [-6, -6]], sit: [[35, 60], [-35, -60]] }[pose];
  for (const [i, sx] of [[0, -78], [1, 78]]) { const [a1, a2] = arms[i]; const [ex, ey] = pol(sx, -455, a1 * D, 125); const [hx, hy] = pol(ex, ey, a2 * D, 115);
    s += limb(sx, -455, ex, ey, 34, suit) + limb(ex, ey, hx, hy, 32, suit) + `<circle cx="${hx}" cy="${hy}" r="${pose === 'punch' && i === 0 ? 30 : 22}" fill="${red}" stroke="${OL}" stroke-width="6"/>`; }
  // head
  s += limb(0, -480, 0, -505, 34, skin);
  const eyeGlow = pose === 'heat';
  s += g(`translate(0 -580) rotate(${p.headRot || 0})`, P('M-68 -10 C-72 -100 72 -100 68 -10 C66 50 30 82 0 84 C-30 82 -66 50 -68 -10Z', skin) +
    P('M-74 -20 C-84 -110 80 -116 76 -24 C66 -60 30 -70 0 -62 C-30 -66 -60 -56 -74 -20Z', '#141018', 6) + P('M-6 -64 C-24 -50 -20 -26 -6 -24 C-14 -34 -10 -48 6 -56Z', '#141018', 4) +
    (eyeGlow ? `<circle cx="-24" cy="2" r="14" fill="#ff3a2a"/><circle cx="24" cy="2" r="14" fill="#ff3a2a"/><circle cx="-24" cy="2" r="40" fill="url(#redglow)"/><circle cx="24" cy="2" r="40" fill="url(#redglow)"/>` :
      (p.eyesClosed ? L('M-36 4 q12 8 24 0 M12 4 q12 8 24 0', 6) : `<circle cx="-24" cy="2" r="8" fill="${OL}"/><circle cx="24" cy="2" r="8" fill="${OL}"/>`)) +
    L(p.mouth === 'sad' ? 'M-16 46 Q0 36 16 46' : p.mouth === 'o' ? 'M-8 42 Q0 56 8 42' : 'M-18 40 Q0 50 18 40', 6) + L('M-40 -22 L-12 -18 M40 -22 L12 -18', 7));
  return g(`translate(${x} ${y}) scale(${p.flip ? -sc : sc} ${sc}) rotate(${p.rot || 0})`, s);
}
function heatBeam(x1, y1, x2, y2, t) { return L(`M${x1} ${y1} L${x2} ${y2}`, 26, '#ff3a2a', 'opacity="0.55"') + L(`M${x1} ${y1} L${x2} ${y2}`, 10, '#ffe08a', `opacity="${0.8 + 0.2 * Math.sin(t * 40)}"`); }
function fire(x, y, sc, t) { let s = ''; for (let i = 0; i < 9; i++) { const ph = t * 6 + i; const h = 120 + 60 * Math.sin(ph); s += P(`M${-60 + i * 15} 0 Q${-70 + i * 15} ${-h * 0.6} ${-55 + i * 15 + Math.sin(ph) * 10} ${-h} Q${-40 + i * 15} ${-h * 0.5} ${-30 + i * 15} 0Z`, i % 2 ? '#ff7a1a' : '#ffc83d', 0, `opacity="0.85"`); } return g(`translate(${x} ${y}) scale(${sc})`, s); }
function space(t, o = {}) { let s = R(0, 0, W, H, '#05060c'); for (let i = 0; i < 120; i++) s += `<circle cx="${hash(i) * W}" cy="${hash(i * 3) * H}" r="${1 + hash(i * 7) * 2.5}" fill="#fff" opacity="${0.4 + 0.6 * Math.abs(Math.sin(t + i))}"/>`; return s; }
function earth(x, y, r) { return g(`translate(${x} ${y})`, `<circle r="${r}" fill="#2a6ad8" stroke="${OL}" stroke-width="6"/>` + P(`M${-r * 0.5} ${-r * 0.3} q${r * 0.3} ${-r * 0.4} ${r * 0.6} ${-r * 0.1} q${r * 0.1} ${r * 0.4} ${-r * 0.2} ${r * 0.5} q${-r * 0.4} ${r * 0.1} ${-r * 0.4} ${-r * 0.4}z`, '#3aa860', 0) + P(`M${r * 0.2} ${r * 0.3} q${r * 0.3} ${-r * 0.1} ${r * 0.4} ${r * 0.2} q${-r * 0.1} ${r * 0.3} ${-r * 0.4} ${r * 0.1}z`, '#3aa860', 0)); }
function sun(x, y, r, t) { return `<circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="url(#sunglow)"/>` + `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffc83d" stroke="#ff8a1a" stroke-width="10"/>`; }
function moonC(x, y, r) { return g(`translate(${x} ${y})`, `<circle r="${r}" fill="#d8d8e0" stroke="${OL}" stroke-width="6"/><circle cx="${-r * 0.3}" cy="${-r * 0.2}" r="${r * 0.18}" fill="#b8b8c4"/><circle cx="${r * 0.35}" cy="${r * 0.25}" r="${r * 0.12}" fill="#b8b8c4"/><circle cx="${r * 0.1}" cy="${-r * 0.45}" r="${r * 0.08}" fill="#b8b8c4"/>`); }
function city(y, t, col = '#22242c') { let s = ''; for (let i = 0; i < 14; i++) { const w = 60 + hash(i) * 60, h = 160 + hash(i + 3) * 360, x = i * 80 - 20; s += R(x, y - h, w, h, col, 0); for (let r = 0; r < h / 50 - 1; r++) for (let c = 0; c < 2; c++) if (hash(i * 31 + r * 7 + c) < 0.35) s += R(x + 12 + c * (w - 36) / 1, y - h + 20 + r * 50, 14, 20, '#ffd37a', 0, 'opacity="0.7"'); } return s; }


// ================= JJK-style characters v2 (fan art) =================
function tuft(x0, y0, x1, y1, tx, ty, bend, col, sw = 5) { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; return P(`M${x0} ${y0} Q${lerp(mx, tx, 0.5) - bend} ${lerp(my, ty, 0.5)} ${tx} ${ty} Q${lerp(mx, tx, 0.5) + bend} ${lerp(my, ty, 0.5)} ${x1} ${y1}Z`, col, sw); }
function faceBase(skin, sh) { return `<ellipse cx="-90" cy="0" rx="16" ry="24" fill="${skin}" stroke="${OL}" stroke-width="6"/><ellipse cx="90" cy="0" rx="16" ry="24" fill="${skin}" stroke="${OL}" stroke-width="6"/>` +
  P('M-92 -40 C-94 -132 94 -132 92 -40 C92 16 82 54 60 84 C40 112 18 128 0 132 C-18 128 -40 112 -60 84 C-82 54 -92 16 -92 -40Z', skin) +
  P('M92 -40 C92 16 82 54 60 84 C40 112 18 128 0 132 C36 104 64 64 70 10 C74 -20 80 -36 92 -40Z', sh, 0, 'opacity="0.55"'); }
function animeEye(x, y, side, iris, o = {}) { // side -1 left, 1 right
  let s = P(`M${x - 34} ${y + 4} Q${x - 6} ${y - 30} ${x + 34} ${y - 2} Q${x + 8} ${y + 24} ${x - 34} ${y + 4}Z`, '#fff', 0);
  s += `<ellipse cx="${x + side * 2}" cy="${y}" rx="15" ry="20" fill="${iris}"/><ellipse cx="${x + side * 2}" cy="${y + 6}" rx="10" ry="12" fill="${o.iris2 || '#fff'}" opacity="0.35"/><ellipse cx="${x + side * 2}" cy="${y - 2}" rx="7" ry="9" fill="${o.pupil || '#0a0a14'}"/><circle cx="${x - 5}" cy="${y - 9}" r="5" fill="#fff"/><circle cx="${x + 7}" cy="${y + 8}" r="2.5" fill="#fff"/>`;
  s += L(`M${x - 38} ${y + 4} Q${x - 6} ${y - 34} ${x + 36} ${y - 4}`, 9, o.lash || OL) + L(`M${x + side * 32} ${y - 6} l${side * 12} -6`, 6, o.lash || OL);
  s += L(`M${x - 24} ${y + 20} Q${x} ${y + 26} ${x + 22} ${y + 14}`, 3, '#8a6a5a', 'opacity="0.6"');
  return s; }

function hairMass(cx, cy, n, rIn, rOut, a0, a1, col, sw, seed, tilt = 0) {
  let d = ''; for (let i = 0; i < n; i++) { const aa = lerp(a0, a1, i / n), ab = lerp(a0, a1, (i + 1) / n), am = (aa + ab) / 2 + tilt;
    const ro = rOut * (0.82 + 0.32 * hash(i * 3.1 + seed));
    const p0 = [cx + Math.cos(aa) * rIn, cy + Math.sin(aa) * rIn], p1 = [cx + Math.cos(ab) * rIn, cy + Math.sin(ab) * rIn], tp = [cx + Math.cos(am) * ro, cy + Math.sin(am) * ro];
    const c1 = [lerp(p0[0], tp[0], 0.55) + Math.cos(aa) * 14, lerp(p0[1], tp[1], 0.55) + Math.sin(aa) * 14], c2 = [lerp(p1[0], tp[0], 0.55) - Math.cos(ab) * 6, lerp(p1[1], tp[1], 0.55) - Math.sin(ab) * 6];
    d += (i ? '' : `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}`) + ` Q${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${tp[0].toFixed(1)} ${tp[1].toFixed(1)} Q${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`; }
  const e0 = [cx + Math.cos(a1) * rIn, cy + Math.sin(a1) * rIn], s0 = [cx + Math.cos(a0) * rIn, cy + Math.sin(a0) * rIn];
  return P(d, col, sw) + P(d + ` A${rIn} ${rIn} 0 0 0 ${s0[0].toFixed(1)} ${s0[1].toFixed(1)} Z`, col, 0);
}
function gojoHead(o = {}, t = 0) {
  const skin = '#f9e0cf', sh = '#ecc3ab', hair = '#f2f5fb', hs = '#c8d0e4'; let s = '';
  s += `<ellipse cx="0" cy="-70" rx="112" ry="96" fill="${hair}" stroke="${OL}" stroke-width="6"/>`;
  s += hairMass(0, -50, 8, 110, 200, Math.PI * 0.95, Math.PI * 2.05, hair, 6, 3, -0.06);
  s += `<ellipse cx="0" cy="-70" rx="106" ry="90" fill="${hair}"/>`;
  s += L('M-60 -150 Q-40 -110 -50 -80 M20 -170 Q30 -130 14 -96 M80 -140 Q70 -110 80 -80', 4, hs);
  s += faceBase(skin, sh);
  if (o.eyes) {
    for (const sx of [-1, 1]) s += animeEye(sx * 40, -8, sx, '#2aa8ff', { iris2: '#bff4ff', pupil: '#0a3a7a', lash: '#f2f5fb' });
    s += `<circle cx="-40" cy="-8" r="54" fill="url(#blueglow)" opacity="0.7"/><circle cx="40" cy="-8" r="54" fill="url(#blueglow)" opacity="0.7"/>`;
    s += L('M-66 -50 Q-40 -60 -14 -50 M66 -50 Q40 -60 14 -50', 7, hair);
  } else {
    s += P('M-100 -44 C-40 -58 40 -58 100 -44 L98 4 C40 -8 -40 -8 -98 4Z', '#14141a', 6);
    s += L('M-96 -18 C-40 -28 40 -28 96 -18', 3, '#2a2a34');
  }
  // front bangs over band
  s += hairMass(0, -150, 5, 50, 130, Math.PI * 0.25, Math.PI * 0.75, hair, 5, 21);
  s += L('M-50 -100 Q-30 -70 -40 -40 M30 -104 Q44 -80 36 -50', 3, hs);
  s += L('M2 34 Q10 50 -2 56', 4, sh);
  const m = o.mouth || 'smile';
  s += m === 'smile' ? L('M-24 86 Q4 100 30 82', 6) : m === 'smirk' ? L('M-20 90 Q10 96 32 78', 6) + L('M32 78 l6 -6', 5) : m === 'eat' ? P('M-14 84 Q0 78 14 84 Q12 100 0 102 Q-12 100 -14 84Z', '#6a1a28', 5) : m === 'shout' ? P('M-30 78 Q0 72 30 78 Q24 124 0 126 Q-24 124 -30 78Z', '#6a1a28', 5) + R(-20, 80, 40, 8, '#fff') : L('M-16 90 L16 90', 6);
  return s;
}
function sukunaHead(o = {}, t = 0) {
  const skin = '#f6d2b8', sh = '#e6ad90', hair = '#f49aa8', hs = '#d8707e'; let s = '';
  s += P('M-100 -10 C-110 -110 -60 -150 0 -152 C60 -150 110 -110 100 -10 C92 -60 70 -90 0 -92 C-70 -90 -92 -60 -100 -10Z', '#241a1e', 6);
  s += `<ellipse cx="0" cy="-80" rx="100" ry="80" fill="${hair}" stroke="${OL}" stroke-width="6"/>`;
  s += hairMass(0, -60, 7, 96, 170, Math.PI * 1.05, Math.PI * 1.95, hair, 6, 5, 0.1);
  s += `<ellipse cx="0" cy="-80" rx="94" ry="74" fill="${hair}"/>`;
  s += L('M-40 -170 Q-20 -130 -30 -100 M30 -180 Q40 -140 26 -110', 4, hs);
  s += faceBase(skin, sh);
  // tattoos
  s += L('M-14 -96 L-14 -76 M14 -96 L14 -76', 7, '#1a1214');
  for (const sx of [-1, 1]) { const x = sx * 40;
    s += P(`M${x - 34} ${-6} Q${x - 4} ${-26} ${x + 34} ${-12} Q${x + 10} ${10} ${x - 34} ${-6}Z`, '#fff', 0) + `<ellipse cx="${x}" cy="-8" rx="11" ry="14" fill="#c8101e"/><ellipse cx="${x}" cy="-8" rx="4" ry="9" fill="#1a0004"/><circle cx="${x - 4}" cy="-14" r="3" fill="#fff"/>`;
    s += L(`M${x - 38} -4 Q${x - 4} -30 ${x + 36} -14`, 10, OL) + L(`M${x - 36} -42 L${x + 30} ${-52 + sx * 0}`, 9, '#2a1a1e');
    s += P(`M${x - 20} 22 Q${x} 12 ${x + 22} 18 Q${x + 4} 30 ${x - 20} 22Z`, '#fff', 4) + `<circle cx="${x + 1}" cy="20" r="5" fill="#c8101e"/>`;
    s += L(`M${sx * 88} 40 L${sx * 52} 44 M${sx * 84} 58 L${sx * 56} 62`, 7, '#1a1214'); }
  s += L('M2 40 Q10 56 -2 62', 4, sh);
  const m = o.mouth || 'grin';
  if (m === 'grin' || m === 'laugh') { const h = m === 'laugh' ? 48 : 20;
    s += P(`M-50 80 Q0 ${92 + h * 0.2} 50 74 Q34 ${88 + h} 0 ${92 + h} Q-34 ${88 + h} -50 80Z`, '#4a0a14', 5);
    for (let i = -4; i <= 4; i++) s += P(`M${i * 10 - 5} ${84 - Math.abs(i) * 1.2} l10 0 l-5 12z`, '#fff', 0);
    if (m === 'laugh') for (let i = -3; i <= 3; i++) s += P(`M${i * 10 - 5} ${86 + h} l10 0 l-5 -10z`, '#fff', 0); }
  else s += L('M-22 90 Q0 84 22 90', 6);
  return s;
}
const UNI = '#1b1d29';
function ik(sx, sy, tx, ty, l1, l2, bend) { const dx = tx - sx, dy = ty - sy, d = Math.min(l1 + l2 - 1, Math.hypot(dx, dy)); const a = Math.atan2(dy, dx); const c = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)); const ex = sx + Math.cos(a + bend * c) * l1, ey = sy + Math.sin(a + bend * c) * l1; return [ex, ey, sx + Math.cos(a) * d, sy + Math.sin(a) * d]; }
// hands: [[lx,ly],[rx,ry]] targets in body coords; feet spread
function animeFig(o, headFn, ho, t) {
  let s = ''; const fs = o.feet || 34;
  for (const sx of [-1, 1]) { const [kx, ky, fx, fy] = ik(sx * 32, -300, sx * fs, -10, 150, 150, sx * 0.3); s += limb(sx * 32, -300, kx, ky, 46, UNI) + limb(kx, ky, fx, fy, 42, UNI) + P(`M${fx - 28} ${fy - 6} l56 0 l10 16 l-74 0Z`, '#0b0b10', 5); }
  if (o.coat) s += P('M-88 -560 C-104 -440 -116 -300 -128 -160 L-20 -160 L0 -300 L20 -160 L128 -160 C116 -300 104 -440 88 -560Z', UNI);
  s += P('M-92 -590 C-104 -470 -86 -380 -72 -290 L72 -290 C86 -380 104 -470 92 -590 C56 -616 -56 -616 -92 -590Z', UNI);
  s += L('M0 -592 L0 -290', 4, '#2e3144') + L('M-60 -440 L-20 -440', 4, '#2e3144');
  if (o.hood) s += P('M-96 -606 C-60 -650 60 -650 96 -606 C62 -586 -62 -586 -96 -606Z', '#b31e2a', 5);
  if (o.collar) s += P('M-56 -600 L56 -600 L50 -660 L-50 -660Z', UNI, 6) + L('M0 -660 L0 -600', 4, '#2e3144');
  const hands = o.hands || [[-110, -300], [110, -300]];
  const drawArm = (sx, i) => { const [tx, ty] = hands[i]; const [ex, ey, hx, hy] = ik(sx * 94, -570, tx, ty, 150, 140, sx * (o.elbowIn ? 1 : -1));
    let a = limb(sx * 94, -570, ex, ey, 40, UNI) + limb(ex, ey, hx, hy, 36, UNI);
    if (!(o.pockets)) a += `<circle cx="${hx}" cy="${hy}" r="22" fill="#f6d6c0" stroke="${OL}" stroke-width="6"/>` + (o.tattoo ? L(`M${hx - 16} ${hy - 26} L${hx + 16} ${hy - 22}`, 6, '#1a1214') : '');
    if (o.fingerUp && i === 1) a += L(`M${hx} ${hy - 18} L${hx} ${hy - 60}`, 14, OL) + L(`M${hx} ${hy - 18} L${hx} ${hy - 58}`, 8, '#f6d6c0');
    return a; };
  const back = o.backArm ?? -1; s = (back === -1 ? drawArm(-1, 0) : '') + s; s += (back === -1 ? '' : drawArm(-1, 0)) + drawArm(1, 1);
  s += g(`translate(0 -760) scale(0.86) rotate(${o.headRot || 0})`, headFn(ho, t));
  return s;
}
function gojo(x, y, sc, p = {}, t = 0) {
  const PO = { pockets: { hands: [[-88, -330], [88, -330]], pockets: true, backArm: 0 }, eat: { hands: [[-88, -330], [60, -760]], backArm: 0 }, purple: { hands: [[-40, -640], [180, -680]], backArm: 0 }, point: { hands: [[-88, -330], [70, -760]], fingerUp: true, backArm: 0 }, unmask: { hands: [[-88, -330], [40, -840]], backArm: 0 }, idle: { hands: [[-120, -300], [120, -300]] } }[p.pose || 'pockets'];
  let s = animeFig({ ...PO, coat: true, collar: true, headRot: p.headRot }, gojoHead, { eyes: p.eyes, mouth: p.mouth }, t);
  if (p.pose === 'eat') s += g('translate(70 -770) rotate(-30)', L('M0 0 L0 -150', 6, '#c8a060') + `<circle cy="-50" r="17" fill="#f4a0b0" stroke="${OL}" stroke-width="4"/><circle cy="-84" r="17" fill="#fff" stroke="${OL}" stroke-width="4"/><circle cy="-118" r="17" fill="#9ad890" stroke="${OL}" stroke-width="4"/>`);
  if (p.pose === 'purple') s += `<circle cx="200" cy="-690" r="${110 + 14 * Math.sin(t * 20)}" fill="url(#purpleglow)"/><circle cx="200" cy="-690" r="40" fill="#e0b0ff" stroke="#8a2aff" stroke-width="6"/>`;
  return g(`translate(${x} ${y}) scale(${p.flip ? -sc : sc} ${sc})`, s);
}
function sukuna(x, y, sc, p = {}, t = 0) {
  const PO = { stand: { hands: [[-120, -300], [120, -300]] }, spread: { hands: [[-260, -520], [260, -520]] }, shrine: { hands: [[-14, -520], [14, -520]], elbowIn: false }, laugh: { hands: [[-200, -360], [200, -360]], headRot: -12 }, slash: { hands: [[-120, -300], [260, -700]] } }[p.pose || 'stand'];
  let s = animeFig({ ...PO, hood: true, tattoo: true, headRot: PO.headRot }, sukunaHead, { mouth: p.mouth || 'grin' }, t);
  return g(`translate(${x} ${y}) scale(${p.flip ? -sc : sc} ${sc})`, s);
}
function bustBody(hood) { return P('M-230 420 C-230 270 -140 210 -80 192 L80 192 C140 210 230 270 230 420Z', UNI) + (hood ? P('M-120 200 C-60 160 60 160 120 200 C60 232 -60 232 -120 200Z', '#b31e2a', 5) : P('M-70 120 L70 120 L66 230 L-66 230Z', UNI, 6) + L('M0 124 L0 420', 4, '#2e3144')); }
function gojoBust(x, y, sc, o = {}, t = 0) { return g(`translate(${x} ${y}) scale(${sc})`, bustBody(false) + g('scale(1.25)', gojoHead(o, t))); }
function sukunaBust(x, y, sc, o = {}, t = 0) { return g(`translate(${x} ${y}) scale(${sc})`, P('M-36 110 L36 110 L40 200 L-40 200Z', '#f6d2b8', 5) + bustBody(true) + g('scale(1.25)', sukunaHead(o, t))); }

// ================= Solo Leveling (fan art) =================
const SHD = '#1a1628', SHD2 = '#2a2340', PUR = '#b45cff';
function jwHead(o = {}, t = 0) {
  const skin = '#f4dccb', sh = '#e2b9a2', hair = '#15131c', hs = '#3a3452'; let s = '';
  s += `<ellipse cx="0" cy="-66" rx="110" ry="94" fill="${hair}" stroke="${OL}" stroke-width="6"/>`;
  s += hairMass(0, -40, 9, 104, 190, Math.PI * 0.92, Math.PI * 2.08, hair, 6, 7, 0.12);
  s += `<ellipse cx="0" cy="-66" rx="104" ry="88" fill="${hair}"/>`;
  s += faceBase(skin, sh);
  const glow = o.glow ?? 1;
  for (const sx of [-1, 1]) s += animeEye(sx * 40, -4, sx, '#9a3cff', { iris2: '#f0d0ff', pupil: '#2a0050' });
  s += L('M-74 -36 L-12 -24 M74 -36 L12 -24', 10, hair);
  if (glow > 0) s += `<circle cx="-40" cy="-4" r="${46 + 6 * Math.sin(t * 7)}" fill="url(#purpleglow)" opacity="${0.5 * glow}"/><circle cx="40" cy="-4" r="${46 + 6 * Math.sin(t * 7 + 1)}" fill="url(#purpleglow)" opacity="${0.5 * glow}"/>`;
  // bangs: sharp strands over forehead
  s += hairMass(0, -170, 7, 46, 168, Math.PI * 0.18, Math.PI * 0.82, hair, 5, 31);
  s += tuft(-70, -120, -30, -120, -66, -10, 8, hair) + tuft(10, -120, 50, -120, 22, 4, 8, hair) + tuft(40, -110, 80, -100, 86, -24, 6, hair);
  s += L('M-40 -150 Q-30 -110 -44 -70 M30 -150 Q40 -110 26 -80', 4, hs);
  s += L('M2 34 Q10 50 -2 56', 4, sh);
  const m = o.mouth || 'neutral';
  s += m === 'smirk' ? L('M-20 90 Q10 94 30 80', 6) : m === 'shout' ? P('M-30 78 Q0 72 30 78 Q24 124 0 126 Q-24 124 -30 78Z', '#3a0a28', 5) + R(-20, 80, 40, 8, '#fff') : m === 'sip' ? L('M-12 90 L12 90', 6) : L('M-18 90 L18 88', 6);
  return s;
}
function aura(x, y, r, t, k = 1) { let s = `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#purpleglow)" opacity="${0.35 * k}"/>`;
  for (let i = 0; i < 10; i++) { const p = (t * 0.9 + hash(i)) % 1; const ax = x + (hash(i * 5) - 0.5) * r * 1.4; s += P(`M${ax - 26} ${y + r * 0.6 - p * r * 1.4} q26 -${70 + 40 * hash(i)} 0 -${150 + 60 * hash(i)} q34 60 26 150Z`, '#8a3aff', 0, `opacity="${0.5 * (1 - p) * k}"`); } return s; }
function dagger(x, y, rot, sc = 1) { return g(`translate(${x} ${y}) rotate(${rot}) scale(${sc})`, P('M-8 0 L8 0 L6 -150 L0 -190 L-6 -150Z', '#d8d4ee', 5) + L('M0 -10 L0 -170', 3, '#8a5aff') + R(-30, -4, 60, 14, '#2a2340', 4, `stroke="${OL}" stroke-width="4"`) + R(-8, 10, 16, 50, '#3a2a20', 4, `stroke="${OL}" stroke-width="4"`)); }
function jinwoo(x, y, sc, p = {}, t = 0) {
  const PO = { stand: { hands: [[-120, -300], [120, -300]] }, arise: { hands: [[-110, -320], [180, -880]], backArm: 0 }, daggers: { hands: [[-190, -400], [190, -400]] }, reach: { hands: [[-100, -320], [300, -520]], backArm: 0 }, strike: { hands: [[-260, -620], [260, -480]], headRot: 8 }, pockets: { hands: [[-88, -330], [88, -330]], pockets: true, backArm: 0 } }[p.pose || 'stand'];
  let s = (p.aura ? aura(0, -500, 520, t, p.aura) : '') + animeFig({ ...PO, coat: true, collar: true, headRot: PO.headRot }, jwHead, { mouth: p.mouth, glow: p.glow }, t);
  if (p.pose === 'daggers') s += dagger(-190, -400, 200) + dagger(190, -400, 160);
  if (p.pose === 'strike') s += dagger(-260, -620, -60) + dagger(260, -480, 100);
  if (p.pose === 'arise') s += `<circle cx="180" cy="-900" r="${80 + 10 * Math.sin(t * 9)}" fill="url(#purpleglow)"/>`;
  return g(`translate(${x} ${y}) scale(${p.flip ? -sc : sc} ${sc})`, s);
}
function jwBust(x, y, sc, o = {}, t = 0) { return g(`translate(${x} ${y}) scale(${sc})`, (o.aura ? aura(0, 0, 420, t, o.aura) : '') + bustBody(false) + L('M-200 330 L-70 200 M200 330 L70 200', 6, '#6a3ac0') + g('scale(1.25)', jwHead(o, t)) + (o.mug ? g('translate(150 250)', R(-50, -70, 100, 120, '#e8e4f0', 14, `stroke="${OL}" stroke-width="6"`) + P('M50 -40 q50 0 50 30 q0 30 -50 30', 'none', 10) + [0, 1, 2].map(i => L(`M${-20 + i * 20} -90 q${12 * Math.sin(t * 3 + i)} -30 0 -60 q-12 -30 0 -60`, 5, '#ffffff', `opacity="${0.5 + 0.3 * Math.sin(t * 2 + i)}"`)).join('')) : '')); }
// shadow soldier (knight)
function knight(x, y, sc, t = 0, o = {}) {
  const r = o.rise ?? 1, sw = o.sword ?? 1, ph = t * 2 + (o.seed || 0); let s = '';
  s += `<ellipse cx="0" cy="0" rx="150" ry="26" fill="#000" opacity="0.6"/>`;
  let b = '';
  for (const sx of [-1, 1]) b += limb(sx * 30, -300, sx * 40, -150, 46, SHD) + limb(sx * 40, -150, sx * 44, -10, 42, SHD) + P(`M${sx * 44 - 30} -24 l60 0 l8 24 l-76 0Z`, SHD2, 5);
  b += P('M-60 -330 L60 -330 L80 -260 L-80 -260Z', SHD2, 6); // skirt
  b += P('M-100 -600 C-110 -480 -80 -380 -66 -320 L66 -320 C80 -380 110 -480 100 -600 C60 -630 -60 -630 -100 -600Z', SHD); // chest
  b += L('M-60 -560 Q0 -520 60 -560 M-50 -480 Q0 -450 50 -480', 5, '#3a3058');
  b += P('M-150 -620 Q-110 -660 -70 -610 L-80 -540 Q-130 -550 -150 -620Z', SHD2, 6) + P('M150 -620 Q110 -660 70 -610 L80 -540 Q130 -550 150 -620Z', SHD2, 6); // pauldrons
  b += limb(-110, -580, -130, -420, 34, SHD) + limb(110, -580, 120, -420, 34, SHD);
  // sword
  b += g(`translate(120 -420) rotate(${lerp(170, 120, sw)})`, P('M-10 0 L10 0 L8 300 L0 340 L-8 300Z', '#2a2440', 5) + L('M0 20 L0 310', 3, PUR) + R(-40, -12, 80, 18, SHD2, 4, `stroke="${OL}" stroke-width="4"`));
  // helmet
  b += g('translate(0 -690)', P('M-70 40 C-80 -60 -50 -96 0 -98 C50 -96 80 -60 70 40 L40 60 L-40 60Z', SHD2) + P('M-10 -96 C-20 -160 30 -190 70 -200 C40 -170 40 -130 20 -96Z', '#3a1a60', 5) + R(-52, -14, 104, 16, '#0a0810', 4) + `<ellipse cx="-24" cy="-6" rx="13" ry="7" fill="#e8c8ff"/><ellipse cx="24" cy="-6" rx="13" ry="7" fill="#e8c8ff"/><circle cx="-24" cy="-6" r="${28 + 4 * Math.sin(ph * 4)}" fill="url(#purpleglow)"/><circle cx="24" cy="-6" r="${28 + 4 * Math.sin(ph * 4)}" fill="url(#purpleglow)"/>`);
  const id = 'kc' + Math.floor(hash(x * 0.37 + y * 0.11 + (o.seed || 0)) * 1e6);
  s += `<clipPath id="${id}"><rect x="-400" y="-1200" width="800" height="1200"/></clipPath><g clip-path="url(#${id})"><g transform="translate(0 ${(1 - r) * 820})">${b}</g></g>`;
  if (r < 1) for (let i = 0; i < 6; i++) { const p = (t * 1.5 + i / 6) % 1; s += P(`M${-90 + i * 36} 0 q14 -${60 + p * 120} -4 -${140 + p * 160}`, 'none', 0) + L(`M${-90 + i * 36} 0 q14 -${60 + p * 120} -4 -${140 + p * 160}`, 12, '#8a3aff', `opacity="${(1 - p) * 0.6}"`); }
  return g(`translate(${x} ${y}) scale(${o.flip ? -sc : sc} ${sc})`, s);
}
function shadowPool(x, y, rx, t, k = 1) { return `<ellipse cx="${x}" cy="${y}" rx="${rx * k}" ry="${rx * 0.18 * k}" fill="#0a0612" stroke="#7a3aff" stroke-width="6" opacity="0.95"/><ellipse cx="${x}" cy="${y}" rx="${rx * 1.3 * k}" ry="${rx * 0.4 * k}" fill="url(#purpleglow)" opacity="${0.35 + 0.1 * Math.sin(t * 5)}"/>`; }
function shadow096(x, y, sc, p = {}, t = 0) { return `<g>` + scp096(x, y, sc, p, t).replace(/#ece6dc/g, '#1c1828').replace(/#cfc6b8/g, '#3a3058').replace(/#141214/g, '#e8c8ff') + `</g>`; }
function tiktokComment(x, y, txt, k) { const sc = 0.85 + 0.15 * easeOut(k); return g(`translate(${x} ${y}) scale(${sc})`, `<g opacity="${clamp(k * 3)}">` + R(-420, -90, 840, 180, '#ffffff', 26, 'filter="drop-shadow(0 8px 16px #0008)"') + `<circle cx="-350" cy="-30" r="34" fill="#7a3aff"/>` + T(-300, -44, 'shadow_fan · 2 ч. назад', 28, '#8a8a92', 700, 'start') + T(-300, 6, txt, 34, '#16171b', 800, 'start') + T(-300, 60, '♡ 14,8 тыс.   Ответить', 28, '#8a8a92', 700, 'start') + `</g>`); }

// ================= Tensura (fan art) =================
const SLM = '#5ec4ff', SLM2 = '#2a8ae0';
function slime(x, y, sc, o = {}, t = 0) { // o.sq squash, o.mouth smile|open|big, o.eyes closed|none
  const sq = o.sq ?? (0.06 * Math.sin(t * 6)); const w = 160 * (1 + sq), h = 150 * (1 - sq); let s = '';
  s += `<ellipse cx="0" cy="0" rx="${w * 1.05}" ry="22" fill="#000" opacity="0.35"/>`;
  s += P(`M${-w} 0 C${-w * 1.12} ${-h * 0.75} ${-w * 0.5} ${-h * 1.05} ${-w * 0.08} ${-h * 1.55} Q0 ${-h * 1.68} ${w * 0.08} ${-h * 1.55} C${w * 0.5} ${-h * 1.05} ${w * 1.12} ${-h * 0.75} ${w} 0 Q0 ${18} ${-w} 0Z`, 'url(#slimeg)', 7);
  s += `<ellipse cx="${-w * 0.42}" cy="${-h * 0.85}" rx="${w * 0.22}" ry="${h * 0.16}" fill="#fff" opacity="0.75" transform="rotate(-40 ${-w * 0.42} ${-h * 0.85})"/><circle cx="${-w * 0.18}" cy="${-h * 1.2}" r="9" fill="#fff" opacity="0.8"/>`;
  const ey = -h * 0.58; const m = o.mouth || 'smile';
  if (o.eyes !== 'none') s += L(`M${-w * 0.36} ${ey} q${w * 0.12} ${-16} ${w * 0.24} 0 M${w * 0.12} ${ey} q${w * 0.12} ${-16} ${w * 0.24} 0`, 7);
  if (m === 'smile') s += L(`M-22 ${ey + 34} Q0 ${ey + 50} 22 ${ey + 34}`, 6);
  else if (m === 'smug') s += L(`M-30 ${ey + 36} Q4 ${ey + 52} 34 ${ey + 28}`, 7) + L(`M34 ${ey + 28} l8 -8`, 6);
  else if (m === 'open') { const r = o.open ?? 1; s += P(`M${-w * 0.7 * r} ${ey + 24} Q0 ${ey + 10} ${w * 0.7 * r} ${ey + 24} Q${w * 0.6 * r} ${ey + 24 + h * 1.1 * r} 0 ${ey + 30 + h * 1.15 * r} Q${-w * 0.6 * r} ${ey + 24 + h * 1.1 * r} ${-w * 0.7 * r} ${ey + 24}Z`, '#0a1a3a', 6); }
  return g(`translate(${x} ${y}) scale(${sc})`, s);
}
function drops(cx, cy, k, t, n = 26, spread = 520) { let s = ''; for (let i = 0; i < n; i++) { const a = hash(i) * 6.28, d = spread * (0.3 + 0.7 * hash(i + 7)) * k; const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.7 + 400 * k * k * hash(i + 3); const r = 14 + hash(i * 3) * 26; s += `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.85}" fill="${SLM}" stroke="${OL}" stroke-width="5"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.25}" fill="#fff" opacity="0.7"/>`; } return s; }
function uiWin(x, y, w, h, title, lines, k, t) { const sc = 0.7 + 0.3 * easeOut(clamp(k * 3)); const shown = Math.floor(clamp(k * 1.5) * lines.join('').length); let used = 0, body = '';
  lines.forEach((ln, i) => { const n = clamp(shown - used, 0, ln.length); used += ln.length; body += T(-w / 2 + 50, -h / 2 + 150 + i * 70, ln.slice(0, n) + (n > 0 && n < ln.length && Math.sin(t * 12) > 0 ? '▌' : ''), 44, i === lines.length - 1 ? '#ffd84a' : '#e8f6ff', 800, 'start'); });
  return g(`translate(${x} ${y}) scale(${sc})`, `<g opacity="${clamp(k * 4)}">` + R(-w / 2, -h / 2, w, h, '#0a1a34', 18, 'stroke="#5ec4ff" stroke-width="5" opacity="0.94"') + R(-w / 2, -h / 2, w, 80, '#1a4a8a', 18) + T(0, -h / 2 + 54, title, 40, '#fff', 900) + body + `</g>`); }
function rimHead(o = {}, t = 0) {
  const skin = '#fbe6dc', sh = '#efc8ba', hair = '#9fd4f2', hs = '#6aa8d8'; let s = '';
  s += P('M-120 -40 C-150 80 -150 260 -110 380 L110 380 C150 260 150 80 120 -40Z', hair, 6); // long back hair
  s += `<ellipse cx="0" cy="-66" rx="112" ry="96" fill="${hair}" stroke="${OL}" stroke-width="6"/>`;
  s += hairMass(0, -50, 8, 106, 176, Math.PI * 0.98, Math.PI * 2.02, hair, 6, 13, 0.04);
  s += `<ellipse cx="0" cy="-66" rx="106" ry="90" fill="${hair}"/>`;
  s += faceBase(skin, sh);
  for (const sx of [-1, 1]) s += animeEye(sx * 40, -2, sx, '#f2b72a', { iris2: '#fff2b0', pupil: '#7a4a00' });
  s += L('M-70 -44 Q-40 -54 -14 -44 M70 -44 Q40 -54 14 -44', 5, hs);
  s += hairMass(0, -160, 6, 48, 150, Math.PI * 0.2, Math.PI * 0.8, hair, 5, 41);
  s += tuft(-100, -60, -70, -80, -112, 120, 10, hair) + tuft(100, -60, 70, -80, 112, 120, 10, hair);
  s += L('M-40 -150 Q-30 -110 -40 -70 M30 -150 Q40 -110 30 -80', 4, hs);
  s += L('M2 34 Q10 50 -2 56', 4, sh);
  const m = o.mouth || 'smile'; s += m === 'smirk' ? L('M-20 88 Q10 96 30 80', 6) : L('M-22 86 Q0 98 22 86', 6);
  return s; }
function rimBust(x, y, sc, o = {}, t = 0) { return g(`translate(${x} ${y}) scale(${sc})`, `<circle cy="0" r="420" fill="url(#blueglow)" opacity="${0.3 * (o.glow ?? 1)}"/>` + P('M-230 420 C-230 270 -140 210 -80 192 L80 192 C140 210 230 270 230 420Z', '#1a2a4a') + P('M-70 192 L0 300 L70 192Z', '#e8eef8', 5) + L('M-200 330 L-70 200 M200 330 L70 200', 6, '#f2b72a') + g('scale(1.25)', rimHead(o, t))); }
function mimic096(x, y, sc, p = {}, t = 0) { return scp096(x, y, sc, p, t).replace(/#ece6dc/g, '#e8f4ff').replace(/#cfc6b8/g, '#9fd4f2'); }

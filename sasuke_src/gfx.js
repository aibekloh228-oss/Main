// ===== 2D flat graphics for SCP-096 vs SCP-173 =====
const W = 1080, H = 1920, OL = '#181430';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, easeOut = k => 1 - Math.pow(1 - k, 3);
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const g = (tr, s) => `<g transform="${tr}">${s}</g>`;
const P = (d, f, sw = 4, ex = '') => `<path d="${d}" fill="${f}" stroke="${OL}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${ex}/>`;
const L = (d, w, c = OL, ex = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`;
const T = (x, y, s, size, fill, w = 900, anchor = 'middle', ex = '') => `<text x="${x}" y="${y}" font-family="Inter" font-weight="${w}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" ${ex}>${s}</text>`;
const R = (x, y, w, h, f, rx = 0, ex = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${ex}/>`;
const limb = (x1, y1, x2, y2, w, col) => L(`M${x1} ${y1} L${x2} ${y2}`, w + 8) + L(`M${x1} ${y1} L${x2} ${y2}`, w, col);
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
<filter id="bgblur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="7"/></filter><linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140a30"/><stop offset="0.6" stop-color="#3a1f6a"/><stop offset="1" stop-color="#6a3a8a"/></linearGradient><linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset="0.5" stop-color="#e8b830"/><stop offset="1" stop-color="#a87810"/></linearGradient><linearGradient id="shadeR" x1="0" y1="0" x2="1" y2="0"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.28"/></linearGradient>
<filter id="vol" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="10" result="b"/><feDiffuseLighting in="b" surfaceScale="9" diffuseConstant="1.14" lighting-color="#ffffff" result="lt"><feDistantLight azimuth="235" elevation="62"/></feDiffuseLighting><feComposite in="lt" in2="SourceAlpha" operator="in" result="lt2"/><feBlend in="SourceGraphic" in2="lt2" mode="multiply" result="sh"/><feDiffuseLighting in="b" surfaceScale="9" diffuseConstant="0.55" lighting-color="#a060ff" result="rim"><feDistantLight azimuth="20" elevation="8"/></feDiffuseLighting><feComposite in="rim" in2="SourceAlpha" operator="in" result="rim2"/><feBlend in="sh" in2="rim2" mode="screen"/></filter>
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
const SHD = '#262038', SHD2 = '#3a3052', PUR = '#b45cff';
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
  b += g('translate(0 -690)', P('M-70 40 C-80 -60 -50 -96 0 -98 C50 -96 80 -60 70 40 L40 60 L-40 60Z', SHD2) + P('M-10 -96 C-20 -160 30 -190 70 -200 C40 -170 40 -130 20 -96Z', o.plume || '#3a1a60', 5) + R(-52, -14, 104, 16, '#0a0810', 4) + `<ellipse cx="-24" cy="-6" rx="13" ry="7" fill="#e8c8ff"/><ellipse cx="24" cy="-6" rx="13" ry="7" fill="#e8c8ff"/><circle cx="-24" cy="-6" r="${28 + 4 * Math.sin(ph * 4)}" fill="url(#purpleglow)"/><circle cx="24" cy="-6" r="${28 + 4 * Math.sin(ph * 4)}" fill="url(#purpleglow)"/>`);
  const id = 'kc' + Math.floor(hash(x * 0.37 + y * 0.11 + (o.seed || 0)) * 1e6);
  s += `<clipPath id="${id}"><rect x="-400" y="-1200" width="800" height="1200"/></clipPath><g clip-path="url(#${id})"><g transform="translate(0 ${(1 - r) * 820})"><g filter="url(#vol)">${b}</g></g></g>`;
  if (r < 1) for (let i = 0; i < 6; i++) { const p = (t * 1.5 + i / 6) % 1; s += P(`M${-90 + i * 36} 0 q14 -${60 + p * 120} -4 -${140 + p * 160}`, 'none', 0) + L(`M${-90 + i * 36} 0 q14 -${60 + p * 120} -4 -${140 + p * 160}`, 12, '#8a3aff', `opacity="${(1 - p) * 0.6}"`); }
  return g(`translate(${x} ${y}) scale(${o.flip ? -sc : sc} ${sc})`, s);
}
function shadowPool(x, y, rx, t, k = 1) { return `<ellipse cx="${x}" cy="${y}" rx="${rx * k}" ry="${rx * 0.18 * k}" fill="#0a0612" stroke="#7a3aff" stroke-width="6" opacity="0.95"/><ellipse cx="${x}" cy="${y}" rx="${rx * 1.3 * k}" ry="${rx * 0.4 * k}" fill="url(#purpleglow)" opacity="${0.35 + 0.1 * Math.sin(t * 5)}"/>`; }
function shadow096(x, y, sc, p = {}, t = 0) { return `<g>` + scp096(x, y, sc, p, t).replace(/#ece6dc/g, '#1c1828').replace(/#cfc6b8/g, '#3a3058').replace(/#141214/g, '#e8c8ff') + `</g>`; }
const AVA = "data:image/png;base64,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";
function tiktokComment(x, y, txt, k) { const sc = 0.85 + 0.15 * easeOut(k); return g(`translate(${x} ${y}) scale(${sc})`, `<g opacity="${clamp(k * 3)}">` + R(-440, -100, 880, 200, '#ffffff', 28, 'filter="drop-shadow(0 8px 16px #0008)"') + `<clipPath id="avc"><circle cx="-360" cy="-28" r="44"/></clipPath><image href="${AVA}" x="-404" y="-72" width="88" height="88" clip-path="url(#avc)"/>` + T(-296, -46, 'Артемий', 32, '#6a6a72', 700, 'start') + T(-296, 8, txt, 38, '#16171b', 700, 'start') + T(-296, 66, '1 ч.     Ответить', 28, '#8a8a92', 700, 'start') + `</g>`); }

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

// ================= Dialogue format (v11) =================
function nightCity(t, o = {}) { let s = R(0, 0, W, H, 'url(#nsky)');
  for (let i = 0; i < 60; i++) s += `<circle cx="${hash(i) * W}" cy="${hash(i + 9) * 700}" r="${1.5 + hash(i * 3) * 2}" fill="#fff" opacity="${0.5 + 0.5 * Math.sin(t * 2 + i)}"/>`;
  s += `<circle cx="${o.moonX ?? 300}" cy="420" r="190" fill="#f4ecd8"/><circle cx="${(o.moonX ?? 300) - 60}" cy="380" r="40" fill="#d8ccb4"/><circle cx="${(o.moonX ?? 300) + 70}" cy="470" r="28" fill="#d8ccb4"/><circle cx="${(o.moonX ?? 300) + 30}" cy="330" r="18" fill="#d8ccb4"/>`;
  const bl = (y0, col, n, seed, hmin, hmax, win) => { let r = ''; for (let i = 0; i < n; i++) { const w = 1080 / n + 30, x = i * (1080 / n) - 15, h = hmin + hash(i + seed) * (hmax - hmin); r += R(x, y0 - h, w, h + 400, col); for (let yy = y0 - h + 40; yy < y0 + 300; yy += 70) for (let xx = x + 20; xx < x + w - 40; xx += 60) if (hash(xx * 0.7 + yy * 1.3 + seed) < win) r += R(xx, yy, 34, 44, hash(xx + yy) < 0.5 ? '#ffb84a' : '#ffd27a', 3, `opacity="${0.75 + 0.25 * hash(xx * yy)}"`); } return r; };
  s += bl(1150, '#2a1a4a', 7, 3, 250, 600, 0.3) + bl(1350, '#1e1238', 5, 17, 300, 800, 0.45);
  s += g('translate(780 1180)', R(-150, -60, 300, 120, 'none', 18, `stroke="#ff6ad8" stroke-width="10" opacity="${0.8 + 0.2 * Math.sin(t * 9)}"`) + T(0, 26, 'РАМЕН', 70, '#ffd0f4', 900));
  for (let i = 0; i < 18; i++) s += `<circle cx="${hash(i * 5) * W}" cy="${1300 + hash(i * 7) * 400}" r="${20 + hash(i) * 40}" fill="${['#ffb84a', '#ff6ad8', '#6ad8ff'][i % 3]}" opacity="0.35"/>`;
  s += R(0, 1640, W, 280, '#2a1838') + R(0, 1640, W, 12, '#5a3a7a');
  return `<g filter="url(#bgblur)">${s}</g>`; }
function rays(col, t) { let s = R(0, 0, W, H, col); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283 + t * 0.3; s += P(`M540 960 L${540 + Math.cos(a) * 2000} ${960 + Math.sin(a) * 2000} L${540 + Math.cos(a + 0.13) * 2000} ${960 + Math.sin(a + 0.13) * 2000}Z`, '#ffffff', 0, 'opacity="0.18"'); } return s + `<circle cx="540" cy="960" r="700" fill="url(#white)" opacity="0.5"/>`; }
function mark(x, y, s, t) { const b = Math.abs(Math.sin(t * 6)) * 14; return T(x, y - b, s, 120, '#ffffff', 900, 'middle', `stroke="${OL}" stroke-width="12" paint-order="stroke"`); }
function card(lines, k) { if (!lines) return ''; const x = lerp(-500, 40, easeOut(clamp(k * 3))); return g(`translate(${x} 150)`, R(0, 0, 520, 130, '#140c2a', 10, 'stroke="#9a6aff" stroke-width="4" opacity="0.92"') + R(0, 0, 10, 130, '#9a6aff') + T(30, 42, lines[0], 26, '#b8a8e0', 800, 'start') + T(30, 104, lines[1], 52, '#ffffff', 900, 'start')); }
function megHead(o = {}, t = 0) {
  const skin = '#f6dccb', sh = '#e4b8a0', hair = '#1c1e2c', hs = '#3a3e58'; let s = '';
  s += hairMass(0, -60, 15, 98, 190, Math.PI * 0.85, Math.PI * 2.15, hair, 6, 51, 0.0);
  s += `<ellipse cx="0" cy="-70" rx="108" ry="92" fill="${hair}"/>`;
  s += faceBase(skin, sh);
  for (const sx of [-1, 1]) s += animeEye(sx * 40, -2, sx, '#2a4a5e', { iris2: '#8ab8c8', pupil: '#0a141c' });
  s += L('M-70 -40 L-14 -34 M70 -40 L14 -34', 8, hair);
  s += hairMass(0, -160, 7, 40, 150, Math.PI * 0.15, Math.PI * 0.85, hair, 5, 61);
  s += tuft(-90, -90, -50, -110, -84, 20, 8, hair) + tuft(50, -110, 90, -90, 84, 10, 8, hair);
  s += L('M-30 -150 Q-20 -110 -34 -70 M40 -150 Q48 -110 34 -80', 4, hs) + L('M2 34 Q10 50 -2 56', 4, sh);
  if (o.sweat) s += P('M100 -60 q14 24 0 34 q-14 -10 0 -34Z', '#bfeaff', 4);
  const m = o.mouth || 'neutral';
  s += m === 'open' ? P('M-22 80 Q0 76 22 80 Q16 108 0 110 Q-16 108 -22 80Z', '#5a1020', 5) : m === 'laugh' ? P('M-34 78 Q0 74 34 78 Q24 120 0 122 Q-24 120 -34 78Z', '#5a1020', 5) + R(-24, 80, 48, 8, '#fff') : m === 'frown' ? L('M-18 92 Q0 84 18 92', 6) : L('M-16 90 L16 90', 6);
  return s; }
function megumi(x, y, sc, p = {}, t = 0) {
  const PO = { stand: { hands: [[-120, -300], [120, -300]] }, point: { hands: [[-120, -300], [300, -620]], backArm: 0 }, hands: { hands: [[-30, -470], [30, -470]] }, stop: { hands: [[-120, -300], [260, -700]], backArm: 0 } }[p.pose || 'stand'];
  let s = animeFig({ ...PO, collar: true }, megHead, { mouth: p.mouth, sweat: p.sweat }, t);
  for (let i = 0; i < 4; i++) s += `<circle cx="10" cy="${-560 + i * 60}" r="7" fill="#e8c040" stroke="${OL}" stroke-width="3"/>`;
  return g(`translate(${x} ${y}) scale(${p.flip ? -sc : sc} ${sc})`, s); }
function megBust(x, y, sc, o = {}, t = 0) { return g(`translate(${x} ${y}) scale(${sc})`, bustBody(false) + [0, 1, 2].map(i => `<circle cx="8" cy="${250 + i * 60}" r="8" fill="#e8c040" stroke="${OL}" stroke-width="3"/>`).join('') + g('scale(1.25)', megHead(o, t))); }
function mahWheel(x, y, r, ang, glow = 0) { let s = `<circle r="${r}" fill="none" stroke="${OL}" stroke-width="${r * 0.2}"/><circle r="${r}" fill="none" stroke="url(#gold)" stroke-width="${r * 0.13}"/>`;
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; s += L(`M0 0 L${Math.cos(a) * r} ${Math.sin(a) * r}`, r * 0.09, OL) + L(`M0 0 L${Math.cos(a) * r} ${Math.sin(a) * r}`, r * 0.05, '#e8b830') + `<circle cx="${Math.cos(a) * r * 1.22}" cy="${Math.sin(a) * r * 1.22}" r="${r * 0.17}" fill="url(#gold)" stroke="${OL}" stroke-width="5"/>`; }
  s += `<circle r="${r * 0.22}" fill="url(#gold)" stroke="${OL}" stroke-width="5"/>`;
  return g(`translate(${x} ${y})`, (glow ? `<circle r="${r * 2.4}" fill="url(#sunglow)" opacity="${glow}"/>` : '') + g(`rotate(${ang})`, s)); }
function mahHead(o = {}, t = 0) { const wc = '#f4f2ee', ws = '#c4c2cc'; let s = '';
  if (!o.bald) for (const sx of [-1, 1]) for (let k = 3; k >= 0; k--) { const ang = sx * (22 + k * 16), len = 330 - k * 30;
    s += g(`translate(${sx * 34} -30) rotate(${ang})`, P(`M0 0 C34 -60 36 ${-len * 0.7} 0 ${-len} C-36 ${-len * 0.7} -34 -60 0 0Z`, wc, 4) + L(`M0 -10 L0 ${-len + 20}`, 3, ws) + L(`M0 ${-len * 0.4} l-14 -20 M0 ${-len * 0.6} l14 -20`, 2.5, ws)); }
  s += `<g filter="url(#vol)">` + P('M-62 -50 C-70 -130 70 -130 62 -50 L60 40 C50 84 -50 84 -60 40Z', '#f6f4f0') + `</g>`;
  if (!o.ok) { s += P('M-70 -36 C-30 -66 30 -66 70 -36 L64 -4 C30 -26 -30 -26 -64 -4Z', wc, 4) + L('M-50 -30 L50 -30', 2.5, ws); }
  else s += `<ellipse cx="-24" cy="-22" rx="7" ry="9" fill="${OL}"/><ellipse cx="24" cy="-22" rx="7" ry="9" fill="${OL}"/>` + L('M-38 -44 L-14 -44 M14 -44 L38 -44', 4) + `<ellipse cx="-24" cy="-100" rx="18" ry="9" fill="#fff" opacity="0.8"/>`;
  if (o.ok) s += L('M-14 40 L14 40', 5); else { s += P('M-46 14 Q0 4 46 14 L42 52 Q0 64 -42 52Z', '#fbfaf6', 4); for (let i = -4; i <= 4; i++) s += L(`M${i * 10} ${10 + Math.abs(i) * 0.6} L${i * 10} ${56 - Math.abs(i) * 0.8}`, 3); s += L('M-44 33 Q0 38 44 33', 3); }
  return s; }
function mahoraga(x, y, sc, p = {}, t = 0) { const wh = '#eeede8', sh = '#c8c6cc', V2 = z => `<g filter="url(#vol)">${z}</g>`; let s = '';
  for (const sx of [-1, 1]) s += V2(P(`M${sx * 14} -480 L${sx * 165} -480 Q${sx * 200} -260 ${sx * 185} -70 L${sx * 30} -70Z`, '#34363a', 4)) + L(`M${sx * 80} -450 Q${sx * 96} -270 ${sx * 90} -100 M${sx * 130} -440 Q${sx * 150} -260 ${sx * 150} -100`, 3, '#4a4c52') + V2(P(`M${sx * 40} -76 L${sx * 175} -76 L${sx * 190} 0 L${sx * 30} 0Z`, wh, 4));
  s += V2(R(-170, -520, 340, 54, wh, 8, `stroke="${OL}" stroke-width="4"`)) + V2(R(54, -520, 40, 150, wh, 6, `stroke="${OL}" stroke-width="4"`)) + R(-30, -506, 60, 26, '#1a1a1e', 4);
  s += V2(P('M-175 -940 C-205 -820 -170 -640 -140 -520 L140 -520 C170 -640 205 -820 175 -940 C100 -990 -100 -990 -175 -940Z', wh));
  s += L('M-110 -830 Q-55 -790 0 -830 Q55 -790 110 -830 M0 -830 L0 -540 M-62 -730 Q0 -715 62 -730 M-58 -650 Q0 -636 58 -650 M-52 -580 Q0 -568 52 -580', 4, '#a8a6b0');
  for (let i = 0; i < 16; i++) s += `<circle cx="${-140 + i * 19}" cy="${-915 + i * 24}" r="10" fill="#1a1a1e"/>`;
  for (const sx of [-1, 1]) { const up = p.armUp && sx > 0; const ex = sx * 235, ey = -730, hx = sx * (up ? 300 : 240), hy = up ? -1050 : -560;
    s += V2(taper(sx * 170, -910, 62, ex, ey, 52, wh) + taper(ex, ey, 52, hx, hy, 44, wh)) + V2(taper(lerp(ex, hx, 0.15), lerp(ey, hy, 0.15), 56, lerp(ex, hx, 0.6), lerp(ey, hy, 0.6), 50, '#d4d2da')) + L(`M${lerp(ex, hx, 0.3) - 40} ${lerp(ey, hy, 0.3)} l80 0 M${lerp(ex, hx, 0.45) - 40} ${lerp(ey, hy, 0.45)} l80 0`, 3, '#9a98a4') + V2(`<circle cx="${hx}" cy="${hy}" r="40" fill="${wh}" stroke="${OL}" stroke-width="4"/>`);
    if (sx > 0) s += g(`translate(${hx} ${hy}) rotate(${up ? 170 : 12})`, P('M-10 20 L10 20 L8 300 L0 330 L-8 300Z', '#dcdce8', 4) + L('M0 30 L0 300', 2, '#a8a8b8')); }
  s += V2(taper(0, -940, 46, 0, -1010, 44, wh));
  s += g(`translate(0 ${-1090 + (p.nod || 0) * 40}) scale(1.1)`, mahHead(p, t));
  if (p.apron) s += `<g filter="url(#vol)">` + P('M-120 -860 L120 -860 L150 -420 L-150 -420Z', '#f6a6c0', 4) + `</g>` + L('M-120 -860 L-160 -960 M120 -860 L160 -960', 6, '#f6a6c0') + `<circle cx="0" cy="-640" r="40" fill="#fff" opacity="0.6"/>`;
  if (p.bag) s += g('translate(-260 -520)', P('M-70 0 L70 0 L60 180 L-60 180Z', '#e8d8b0', 4) + L('M-40 0 Q0 -70 40 0', 6, '#a89870') + `<circle cx="-20" cy="-10" r="40" fill="#7ad05a" stroke="${OL}" stroke-width="4"/><circle cx="30" cy="0" r="34" fill="#9ae07a" stroke="${OL}" stroke-width="4"/>`);
  s += mahWheel(0, (p.bald ? -1340 : -1420) + (p.nod || 0) * 40, 105, p.wheel || 0, p.glow || 0);
  return g(`translate(${x} ${y}) scale(${sc})`, s); }
function beru(x, y, sc, t = 0, o = {}) { const r = o.rise ?? 1; let b = '';
  for (const sx of [-1, 1]) b += P(`M${sx * 20} -700 C${sx * 300} -900 ${sx * 380} -600 ${sx * 120} -560Z`, '#6a4aa8', 4, `opacity="${0.45 + 0.1 * Math.sin(t * 30)}"`);
  for (const sx of [-1, 1]) b += limb(sx * 40, -380, sx * 70, -180, 40, SHD) + limb(sx * 70, -180, sx * 60, -10, 34, SHD) + limb(sx * 90, -680, sx * 190, -520, 32, SHD) + limb(sx * 190, -520, sx * 150, -380, 28, SHD) + P(`M${sx * 150} -380 l${sx * 30} 40 l${-sx * 30} 0Z`, '#3a3058', 4);
  b += P('M-70 -700 C-110 -580 -80 -420 -50 -370 L50 -370 C80 -420 110 -580 70 -700 C40 -730 -40 -730 -70 -700Z', SHD) + L('M-60 -620 L60 -620 M-56 -540 L56 -540 M-50 -460 L50 -460', 5, '#3a3058');
  b += g('translate(0 -800)', P('M-60 40 C-80 -40 -40 -90 0 -92 C40 -90 80 -40 60 40 C30 70 -30 70 -60 40Z', SHD2) + L('M-20 -86 Q-60 -160 -110 -170 M20 -86 Q60 -160 110 -170', 8, SHD2) + `<path d="M-50 -10 L-12 0 L-46 12Z M50 -10 L12 0 L46 12Z" fill="#e8c8ff"/><circle cx="-30" cy="0" r="28" fill="url(#purpleglow)"/><circle cx="30" cy="0" r="28" fill="url(#purpleglow)"/>` + P('M-30 50 L-10 80 L-4 50 M30 50 L10 80 L4 50', '#e8e8f0', 3));
  const id = 'bc' + Math.floor(hash(x + y) * 1e6);
  return g(`translate(${x} ${y}) scale(${sc})`, `<clipPath id="${id}"><rect x="-500" y="-1200" width="1000" height="1200"/></clipPath><g clip-path="url(#${id})"><g transform="translate(0 ${(1 - r) * 950})"><g filter="url(#vol)">${b}</g></g></g>`); }
function shards(x, y, k, col = SHD2, n = 16) { let s = ''; for (let i = 0; i < n; i++) { const a = hash(i) * 6.28, d = 500 * k * (0.4 + hash(i + 2)); s += P(`M0 -30 L26 10 L-20 24Z`, col, 4, `transform="translate(${x + Math.cos(a) * d} ${y + Math.sin(a) * d * 0.6 + 600 * k * k}) rotate(${k * 400 * hash(i + 5)}) scale(${1.5 + hash(i) * 2})" opacity="${1 - k}"`); } return s; }

// ======= Eren video assets =======
function titan(x, y, sc, p = {}, t = 0) { const sk = '#d89a78', sh = '#b87458', mu = '#c0705a', V2 = z => `<g filter="url(#vol)">${z}</g>`; let s = '';
  const br = Math.sin(t * 1.8) * 6;
  for (const sx of [-1, 1]) s += V2(taper(sx * 70, -820, 80, sx * 100, -420, 62, sk) + taper(sx * 100, -420, 62, sx * 110, -30, 50, sk)) + L(`M${sx * 70} -760 Q${sx * 110} -600 ${sx * 92} -460`, 4, sh) + V2(P(`M${sx * 70} -40 L${sx * 170} -40 L${sx * 175} 0 L${sx * 60} 0Z`, sk, 4));
  s += V2(P(`M-190 ${-1420 + br} C-230 -1250 -170 -1000 -130 -820 L130 -820 C170 -1000 230 -1250 190 ${-1420 + br} C110 ${-1480 + br} -110 ${-1480 + br} -190 ${-1420 + br}Z`, sk));
  s += L('M-120 -1330 Q-60 -1290 0 -1330 Q60 -1290 120 -1330 M0 -1330 L0 -880 M-70 -1180 Q0 -1160 70 -1180 M-64 -1080 Q0 -1064 64 -1080 M-58 -980 Q0 -968 58 -980', 5, sh);
  const ra = p.roar ? -40 : 0;
  for (const sx of [-1, 1]) { const ex = sx * 260, ey = -1180 + (sx > 0 ? ra * 6 : 0), hx = sx * (p.armUp && sx > 0 ? 300 : 250), hy = p.armUp && sx > 0 ? -1650 : -880;
    s += V2(taper(sx * 190, -1400, 70, ex, ey, 58, sk) + taper(ex, ey, 58, hx, hy, 50, sk)) + V2(`<circle cx="${hx}" cy="${hy}" r="52" fill="${sk}" stroke="${OL}" stroke-width="4"/>`); }
  s += V2(taper(0, -1440, 60, 0, -1520, 58, sk));
  // head
  let h = '';
  h += V2(P('M-120 -40 C-150 40 -150 220 -120 320 L-80 120Z M120 -40 C150 40 150 220 120 320 L80 120Z', '#3a2418', 4));
  h += V2(P('M-90 -40 C-96 60 -70 120 0 140 C70 120 96 60 90 -40 C90 -150 -90 -150 -90 -40Z', sk));
  h += V2(P('M-96 -40 C-80 -150 80 -150 96 -40 C60 -90 -60 -90 -96 -40Z', '#3a2418', 4));
  h += P('M-100 0 L-130 -40 L-104 30Z M100 0 L130 -40 L104 30Z', sk, 4);
  for (const sx of [-1, 1]) h += P(`M${sx * 20} -4 L${sx * 66} -14 L${sx * 60} 6 L${sx * 22} 10Z`, '#1a1210', 3) + `<ellipse cx="${sx * 42}" cy="0" rx="8" ry="6" fill="#7aff9a"/><circle cx="${sx * 42}" cy="0" r="${22 + 3 * Math.sin(t * 6)}" fill="#7aff9a" opacity="0.25"/>` + L(`M${sx * 14} -24 L${sx * 74} -36`, 7, '#1a1210');
  const jaw = p.roar ? 30 : 0;
  h += P(`M-56 ${60} Q0 ${50} 56 60 L50 ${110 + jaw} Q0 ${124 + jaw} -50 ${110 + jaw}Z`, mu, 4);
  for (let i = -5; i <= 5; i++) h += P(`M${i * 9 - 4} 64 l8 0 l-1 14 l-6 0Z`, '#f4efe4', 1.5) + P(`M${i * 9 - 4} ${106 + jaw} l8 0 l-1 -14 l-6 0Z`, '#f4efe4', 1.5);
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) h += L(`M${sx * (58 + k * 3)} ${60 + k * 14} L${sx * (86 + k * 2)} ${52 + k * 16}`, 3, '#8a3a30');
  s += g(`translate(0 -1640) scale(1.25) rotate(${p.headRot || 0})`, h);
  return g(`translate(${x} ${y}) scale(${sc})`, s); }
function steam(x, y, w, t, k = 1, n = 14) { let s = ''; for (let i = 0; i < n; i++) { const p = (t * 0.35 + hash(i)) % 1; const px = x + (hash(i * 3) - 0.5) * w + Math.sin(t + i) * 30, py = y - p * 900; const r = 60 + p * 160; s += `<circle cx="${px}" cy="${py}" r="${r}" fill="#f4f0f0" opacity="${0.55 * (1 - p) * k}"/>`; } return `<g filter="url(#bgblur)">${s}</g>`; }
function bolt(x1, y1, x2, y2, t, w = 14) { let d = `M${x1} ${y1}`; const n = 8; for (let i = 1; i < n; i++) { const k = i / n; d += ` L${lerp(x1, x2, k) + (hash(i + Math.floor(t * 20)) - 0.5) * 160} ${lerp(y1, y2, k)}`; } d += ` L${x2} ${y2}`; return L(d, w * 3, '#ffe08a', 'opacity="0.35"') + L(d, w, '#fff6c8'); }
function wallTown(t, o = {}) { let s = `<linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a4a"/><stop offset="0.45" stop-color="#c8603a"/><stop offset="0.7" stop-color="#f4b060"/></linearGradient>` + R(0, 0, W, H, 'url(#dusk)');
  s += `<circle cx="760" cy="900" r="140" fill="#ffe6a0" opacity="0.9"/>`;
  s += R(0, 760, W, 520, '#8a6a5a') + R(0, 760, W, 30, '#a88a78'); for (let i = 0; i < 12; i++) s += L(`M${i * 100} 790 L${i * 100} 1280`, 3, '#7a5a4a'); for (let j = 0; j < 8; j++) s += L(`M0 ${820 + j * 60} L1080 ${820 + j * 60}`, 2, '#7a5a4a');
  for (let i = 0; i < 9; i++) { const x = i * 130 - 30, h = 260 + hash(i + 2) * 200; s += R(x, 1500 - h, 120, h + 200, ['#d8c8a8', '#c8b090', '#e0d0b0'][i % 3], 0, `stroke="${OL}" stroke-width="3"`) + P(`M${x - 14} ${1500 - h} L${x + 60} ${1500 - h - 90} L${x + 134} ${1500 - h}Z`, ['#a8443a', '#8a3a30', '#b8543a'][i % 3], 3); for (let r = 0; r < 3; r++) s += R(x + 22 + (r % 2) * 50, 1540 - h + r * 70, 26, 34, '#3a2a20', 2); }
  for (let i = 0; i < 6; i++) { const bx = ((t * 40 + hash(i) * 1200) % 1300) - 100, by = 300 + hash(i + 4) * 250; s += L(`M${bx - 14} ${by} q14 -12 14 0 q0 -12 14 0`, 3, '#2a1a2a'); }
  s += R(0, 1640, W, 280, '#6a4a3a') + R(0, 1640, W, 10, '#8a6a5a');
  return `<g filter="url(#bgblur)">${s}</g>`; }
function hudRing(x, y, val, label, frac, col = '#5cff9a') { const r = 62, c = 2 * Math.PI * r; return g(`translate(${x} ${y})`, `<circle r="${r + 14}" fill="#0a1418" opacity="0.75"/><circle r="${r}" fill="none" stroke="#2a3a40" stroke-width="10"/><circle r="${r}" fill="none" stroke="${col}" stroke-width="10" stroke-dasharray="${c * clamp(frac)} ${c}" transform="rotate(-90)"/>` + T(0, 12, val, 36, '#fff', 900) + T(0, r + 48, label, 22, '#cfe', 800)); }
function xbg() { return R(0, 0, W, H, '#04121a') + `<circle cx="540" cy="960" r="900" fill="url(#blueglow)" opacity="0.25"/>` + Array.from({ length: 20 }, (_, i) => L(`M0 ${i * 100} L1080 ${i * 100}`, 1, '#1a4a5a')).join('') + Array.from({ length: 11 }, (_, i) => L(`M${i * 108} 0 L${i * 108} 1920`, 1, '#1a4a5a')).join(''); }
function xglow(s) { return `<g style="filter:drop-shadow(0 0 12px #3af0ff)">${s}</g>`; }
function xBody(x, y, sc, t, o = {}) { const c = '#7af6ff'; let s = '';
  s += P('M-90 -1330 C-140 -1260 -170 -1100 -150 -880 L-110 -400 L-90 0 L-20 0 L0 -560 L20 0 L90 0 L110 -400 L150 -880 C170 -1100 140 -1260 90 -1330Z', c, 4, 'fill-opacity="0.12" stroke="#7af6ff"');
  s += `<ellipse cx="0" cy="-1440" rx="80" ry="100" fill="${c}" fill-opacity="0.12" stroke="${c}" stroke-width="4"/>`;
  s += `<ellipse cx="0" cy="-1450" rx="60" ry="74" fill="#e8f6ff" opacity="0.85"/><ellipse cx="-22" cy="-1450" rx="14" ry="12" fill="#04121a"/><ellipse cx="22" cy="-1450" rx="14" ry="12" fill="#04121a"/>`;
  s += L('M0 -1360 L0 -720', 14, '#e8f6ff'); for (let i = 0; i < 6; i++) s += L(`M0 ${-1260 + i * 50} Q${-110} ${-1240 + i * 50} ${-90} ${-1200 + i * 50} M0 ${-1260 + i * 50} Q110 ${-1240 + i * 50} 90 ${-1200 + i * 50}`, 7, '#e8f6ff');
  s += P('M-90 -760 Q0 -700 90 -760 L70 -640 Q0 -600 -70 -640Z', '#e8f6ff', 0);
  for (const sx of [-1, 1]) s += L(`M${sx * 50} -660 L${sx * 70} -330 L${sx * 60} -20 M${sx * 110} -1290 L${sx * 150} -1000 L${sx * 160} -760`, 9, '#e8f6ff');
  if (o.heart) { const b = 1 + 0.18 * Math.max(0, Math.sin(t * 9)); s += g(`translate(20 -1120) scale(${b})`, P('M0 30 C-60 -20 -50 -70 -10 -60 C0 -58 0 -50 0 -40 C0 -50 0 -58 10 -60 C50 -70 60 -20 0 30Z', '#ff4a6a', 3)) + `<circle cx="20" cy="-1130" r="${80 * b}" fill="#ff4a6a" opacity="0.2"/>`; }
  return g(`translate(${x} ${y}) scale(${sc})`, xglow(s)); }
// animals
function deer(x, y, sc, t, o = {}) { const k = o.ant ?? 1, b = '#b0784a', V2 = z => `<g filter="url(#vol)">${z}</g>`; let s = '';
  const st = Math.sin(t * 2) * 4;
  for (const [lx, ph] of [[-150, 0], [-110, 1], [110, 2], [150, 3]]) s += V2(taper(lx, -320, 20, lx + Math.sin(t * 2 + ph) * 6, -30, 14, b)) + P(`M${lx - 12} -30 l24 0 l-4 30 l-16 0Z`, '#3a2418', 3);
  s += V2(P('M-200 -440 C-220 -300 -160 -260 -60 -270 L150 -280 C220 -300 230 -420 170 -460 C60 -500 -120 -500 -200 -440Z', b)) + P('M-170 -330 C-100 -290 60 -290 160 -330 C120 -290 -100 -280 -170 -330Z', '#f0e0c8', 0, 'opacity="0.8"');
  let h = V2(taper(0, 0, 40, 70, -170, 30, b)) + V2(P('M40 -220 C40 -270 130 -270 150 -220 L190 -170 C200 -150 170 -140 150 -150 L80 -160 C50 -170 40 -190 40 -220Z', b)) + `<circle cx="110" cy="-215" r="8" fill="#1a1210"/><circle cx="190" cy="-162" r="9" fill="#1a1210"/>` + P('M60 -250 L40 -300 L76 -262Z', b, 3);
  const ant = (sx) => { let a = `M${70 + sx * 10} -255`; const segs = [[sx * 20, -60], [sx * 30, -50], [sx * 10, -60]]; let cx = 70 + sx * 10, cy = -255, d = a; for (const [dx, dy] of segs) { cx += dx * k; cy += dy * k; d += ` L${cx} ${cy}`; } return L(d, 12, OL) + L(d, 7, '#e8d8b8') + L(`M${70 + sx * 10 + sx * 20 * k} ${-255 - 60 * k} l${sx * 40 * k} ${-20 * k} M${70 + sx * 10 + sx * 50 * k} ${-255 - 110 * k} l${sx * 36 * k} ${-6 * k}`, 6, '#e8d8b8'); };
  h += ant(-1) + ant(1);
  s += g(`translate(170 ${-420 + st}) rotate(-10)`, h);
  return g(`translate(${x} ${y}) scale(${sc})`, s); }
function giraffe(x, y, sc, t) { const b = '#e8b05a', sp = '#a8602a', V2 = z => `<g filter="url(#vol)">${z}</g>`; let s = '';
  for (const [lx, ph] of [[-120, 0], [-80, 1], [90, 2], [130, 3]]) s += V2(taper(lx, -560, 22, lx + Math.sin(t * 1.5 + ph) * 8, -30, 16, b)) + P(`M${lx - 14} -30 l28 0 l-4 30 l-20 0Z`, '#3a2418', 3);
  s += V2(P('M-170 -700 C-190 -560 -130 -520 -40 -530 L140 -540 C200 -560 210 -680 150 -720 C40 -760 -100 -760 -170 -700Z', b));
  s += V2(P('M90 -700 L170 -1300 L230 -1290 L170 -680Z', b));
  for (let i = 0; i < 14; i++) s += P(`M${-150 + (i % 5) * 70 + (Math.floor(i / 5) % 2) * 30} ${-690 + Math.floor(i / 5) * 50} l30 -6 l14 24 l-26 14 l-22 -10Z`, sp, 0);
  for (let i = 0; i < 7; i++) s += P(`M${110 + i * 9} ${-760 - i * 80} l24 -6 l8 20 l-22 10Z`, sp, 0);
  s += g(`translate(200 -1320) rotate(${Math.sin(t) * 6})`, V2(P('M-40 0 C-40 -50 40 -60 90 -30 L110 0 C110 20 80 30 60 20 L-20 20 C-40 20 -40 10 -40 0Z', b)) + `<circle cx="30" cy="-20" r="8" fill="#1a1210"/>` + L('M-10 -40 L-14 -80 M10 -44 L10 -84', 8, '#a8602a') + `<circle cx="-14" cy="-84" r="9" fill="#3a2418"/><circle cx="10" cy="-88" r="9" fill="#3a2418"/>`);
  return g(`translate(${x} ${y}) scale(${sc})`, s); }
function axolotl(x, y, sc, t, o = {}) { const b = '#f6b8c8', V2 = z => `<g filter="url(#vol)">${z}</g>`; let s = ''; const sw = Math.sin(t * 3) * 10;
  s += V2(P(`M-260 0 C-240 -70 -120 -90 0 -80 C120 -90 200 -60 230 -10 C250 30 200 60 120 60 L-120 60 C-200 70 -330 ${40 + sw} -400 ${20 + sw} C-330 ${-10 + sw} -280 -20 -260 0Z`, b));
  const leg = (lx, ly, gr = 1) => V2(taper(lx, ly, 16, lx - 10, ly + 70 * gr, 12 * Math.max(0.3, gr), b)) + (gr > 0.6 ? `<circle cx="${lx - 10}" cy="${ly + 70 * gr}" r="12" fill="${b}" stroke="${OL}" stroke-width="3"/>` : '');
  s += leg(-150, 40) + leg(100, 40) + leg(140, 40, o.regrow ?? 1);
  if (o.regrow < 1) s += `<circle cx="140" cy="${60 + 40 * o.regrow}" r="${40 * (1 - o.regrow)}" fill="#7affc8" opacity="0.5"/>`;
  s += V2(P('M120 -80 C140 -150 300 -150 330 -60 C350 0 300 40 200 40 L140 30Z', b));
  for (const [gy, a] of [[-130, -30], [-100, -50], [-70, -70]]) for (const sx of [0]) s += g(`translate(170 ${gy}) rotate(${a + Math.sin(t * 4 + gy) * 8})`, P('M0 0 C-30 -40 -50 -80 -40 -110 C-20 -80 0 -50 10 0Z', '#ff6a9a', 3) + L('M-10 -30 l-14 -8 M-20 -60 l-14 -6', 3, '#ff3a7a'));
  s += `<circle cx="270" cy="-80" r="10" fill="#1a1210"/><circle cx="266" cy="-84" r="3" fill="#fff"/>` + L('M240 -20 Q280 0 320 -24', 4);
  return g(`translate(${x} ${y}) scale(${sc})`, s); }
// ===== Sasuke assets =====
function konoha(t, o = {}) { let s = `<linearGradient id="kn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0a22"/><stop offset="0.6" stop-color="#2a1a4a"/><stop offset="1" stop-color="#4a2a5a"/></linearGradient>` + R(0, 0, W, H, 'url(#kn)');
  for (let i = 0; i < 50; i++) s += `<circle cx="${hash(i) * W}" cy="${hash(i + 5) * 700}" r="${1.5 + hash(i * 3) * 2}" fill="#fff" opacity="${0.4 + 0.5 * Math.sin(t * 2 + i)}"/>`;
  s += `<circle cx="820" cy="380" r="150" fill="#f6ecd4"/><circle cx="820" cy="380" r="300" fill="#f6ecd4" opacity="0.08"/>`;
  s += P('M-50 1000 Q100 760 260 800 Q330 700 420 780 Q500 690 600 770 Q690 690 780 780 Q880 720 980 820 Q1060 800 1130 900 L1130 1100 L-50 1100Z', '#3a2a3a', 0);
  for (let i = 0; i < 4; i++) { const x = 300 + i * 160; s += `<ellipse cx="${x}" cy="${820 - (i % 2) * 20}" rx="52" ry="64" fill="#4a3848"/>` + L(`M${x - 22} ${810} l14 0 M${x + 8} 810 l14 0`, 4, '#2a1a2a'); }
  for (let i = 0; i < 10; i++) { const x = i * 120 - 40, h = 200 + hash(i + 1) * 220; s += R(x, 1500 - h, 110, h + 200, ['#5a3a3a', '#6a4a40', '#4a3a48'][i % 3], 0, `stroke="${OL}" stroke-width="3"`) + P(`M${x - 20} ${1500 - h} L${x + 55} ${1500 - h - 60} L${x + 130} ${1500 - h}Z`, ['#8a2a2a', '#2a4a6a', '#6a2a3a'][i % 3], 3); for (let r = 0; r < 3; r++) if (hash(i * 7 + r) < 0.6) s += R(x + 20 + (r % 2) * 46, 1530 - h + r * 60, 28, 32, '#ffc860', 3, 'opacity="0.85"'); }
  for (let i = 0; i < 6; i++) { const x = 90 + i * 180; s += `<ellipse cx="${x}" cy="${1150 + (i % 2) * 40}" rx="22" ry="30" fill="#ff5a3a"/><ellipse cx="${x}" cy="${1150 + (i % 2) * 40}" rx="60" ry="70" fill="#ff8a4a" opacity="0.2"/>`; }
  s += R(0, 1640, W, 280, '#2a1e2a') + R(0, 1640, W, 10, '#4a3a4a');
  return `<g filter="url(#bgblur)">${s}</g>`; }
function rain(t, n = 120, op = 0.5) { let s = ''; for (let i = 0; i < n; i++) { const x = hash(i) * 1200 - 60, sp = 1400 + hash(i + 3) * 900, y = ((hash(i + 7) * 2200 + t * sp) % 2200) - 200, l = 40 + hash(i + 9) * 60; s += `<line x1="${x}" y1="${y}" x2="${x - 8}" y2="${y + l}" stroke="#cfe4ff" stroke-width="${1.5 + hash(i) * 2}" opacity="${op * (0.4 + hash(i + 1) * 0.6)}"/>`; } return s; }
function chidori(x, y, r, t) { let s = `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="url(#blueglow)" opacity="0.8"/><circle cx="${x}" cy="${y}" r="${r}" fill="#e8f8ff" opacity="0.9"/>`; for (let i = 0; i < 10; i++) { const a = hash(i + Math.floor(t * 24)) * 6.283, l = r * (1.5 + hash(i * 3 + Math.floor(t * 24)) * 2.5); let d = `M${x} ${y}`; for (let k = 1; k <= 4; k++) d += ` L${x + Math.cos(a) * l * k / 4 + (hash(i * k + Math.floor(t * 30)) - 0.5) * 40} ${y + Math.sin(a) * l * k / 4 + (hash(i + k * 7 + Math.floor(t * 30)) - 0.5) * 40}`; s += L(d, 8, '#6ad8ff', 'opacity="0.5"') + L(d, 3, '#ffffff'); } return s; }
function dragonfly(x, y, sc, t) { const V2 = z => `<g filter="url(#vol)">${z}</g>`; let s = ''; const f = Math.sin(t * 60);
  for (const [wy, ph] of [[-20, 0], [20, 1.5]]) for (const sx of [-1, 1]) s += g(`translate(0 ${wy}) rotate(${sx * (8 + f * 14 * (ph ? -1 : 1))})`, P(`M0 0 C${sx * 80} -30 ${sx * 300} -40 ${sx * 340} -6 C${sx * 300} 26 ${sx * 80} 20 0 0Z`, '#cfeaff', 3, 'fill-opacity="0.45"') + L(`M0 0 L${sx * 320} -8`, 2, '#7ab0d0'));
  s += V2(P('M-14 -60 C-20 0 -14 260 0 420 C14 260 20 0 14 -60Z', '#2a9a7a')); for (let i = 0; i < 8; i++) s += L(`M-10 ${40 + i * 44} L10 ${40 + i * 44}`, 3, '#1a5a4a');
  s += V2(`<ellipse cx="0" cy="-50" rx="34" ry="40" fill="#3ab08a" stroke="${OL}" stroke-width="4"/>`) + `<ellipse cx="-30" cy="-96" rx="34" ry="30" fill="#c83a5a" stroke="${OL}" stroke-width="4"/><ellipse cx="30" cy="-96" rx="34" ry="30" fill="#c83a5a" stroke="${OL}" stroke-width="4"/>`;
  for (let i = 0; i < 30; i++) s += `<circle cx="${(i % 2 ? 30 : -30) + (hash(i) - 0.5) * 44}" cy="${-96 + (hash(i + 3) - 0.5) * 40}" r="3" fill="#ff8aa0" opacity="0.6"/>`;
  return g(`translate(${x} ${y}) scale(${sc}) rotate(-90)`, s); }
function macaque(x, y, sc, t, o = {}) { const fur = '#a88a6a', face = '#e8a8a0', V2 = z => `<g filter="url(#vol)">${z}</g>`; let s = '';
  const arm = o.arm ?? Math.sin(t * 3);
  s += V2(P('M-90 -380 C-120 -260 -100 -120 -70 -40 L70 -40 C100 -120 120 -260 90 -380 C60 -420 -60 -420 -90 -380Z', fur));
  for (const sx of [-1, 1]) s += V2(taper(sx * 50, -60, 30, sx * 60, 0, 24, fur));
  s += V2(taper(-80, -340, 26, -170, -200, 22, fur)) + `<circle cx="-170" cy="-200" r="22" fill="${face}" stroke="${OL}" stroke-width="3"/>`;
  const hx = 160 + arm * 40, hy = -420 - arm * 120; s += V2(taper(80, -340, 26, hx, hy, 22, fur)) + `<circle cx="${hx}" cy="${hy}" r="22" fill="${face}" stroke="${OL}" stroke-width="3"/>`;
  s += g('translate(0 -470)', V2(`<circle r="92" fill="${fur}" stroke="${OL}" stroke-width="4"/>`) + V2(P('M-60 -10 C-64 -60 64 -60 60 -10 C60 50 30 80 0 80 C-30 80 -60 50 -60 -10Z', face)) + `<circle cx="-24" cy="-16" r="9" fill="#1a1210"/><circle cx="24" cy="-16" r="9" fill="#1a1210"/>` + L('M-8 30 L-4 34 M8 30 L4 34', 3) + L('M-20 52 Q0 62 20 52', 4) + `<circle cx="-90" cy="0" r="22" fill="${face}" stroke="${OL}" stroke-width="3"/><circle cx="90" cy="0" r="22" fill="${face}" stroke="${OL}" stroke-width="3"/>`);
  return g(`translate(${x} ${y}) scale(${o.flip ? -sc : sc} ${sc})`, s); }
function eel(x, y, sc, t, zap = 1) { const V2 = z => `<g filter="url(#vol)">${z}</g>`; let d = 'M-500 0'; const pts = []; for (let i = 0; i <= 20; i++) { const px = -500 + i * 50, py = Math.sin(t * 3 + i * 0.5) * 40; pts.push([px, py]); }
  let top = 'M' + pts.map(([px, py], i) => `${px} ${py - 40 * (0.3 + 0.7 * Math.sin(Math.PI * i / 20))}`).join(' L'); let bot = pts.slice().reverse().map(([px, py], j) => { const i = 20 - j; return `${px} ${py + 40 * (0.3 + 0.7 * Math.sin(Math.PI * i / 20))}`; }).join(' L');
  let s = V2(P(top + ' L' + bot + 'Z', '#4a5a3a')) + P(top.replace(/(\-?\d+\.?\d*) (\-?\d+\.?\d*)/g, (m, a, b) => `${a} ${+b + 10}`), 'none', 0);
  const [hx, hy] = pts[20]; s += V2(`<ellipse cx="${hx + 20}" cy="${hy}" rx="60" ry="42" fill="#5a6a44" stroke="${OL}" stroke-width="4"/>`) + `<circle cx="${hx + 44}" cy="${hy - 12}" r="7" fill="#1a1210"/>` + L(`M${hx + 50} ${hy + 14} L${hx + 76} ${hy + 10}`, 4);
  if (zap) for (let i = 0; i < 6; i++) { const [px, py] = pts[3 + i * 3]; s += L(`M${px} ${py} l${(hash(i + Math.floor(t * 20)) - 0.5) * 120} ${-80 - hash(i) * 120} l${(hash(i * 3 + Math.floor(t * 20)) - 0.5) * 100} -60`, 5, '#ffe86a', `opacity="${0.5 + 0.5 * hash(i + Math.floor(t * 25))}"`); }
  return g(`translate(${x} ${y}) scale(${sc})`, s); }

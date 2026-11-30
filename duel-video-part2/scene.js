import { W, H, RULE, CHARS, growth, fmt } from './script.js';

const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const FONT = '"Inter","Nunito","Liberation Sans","DejaVu Sans",sans-serif';
const INK = '#2b2840';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const eo = k => 1 - Math.pow(1 - clamp(k), 3);
const back = k => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const seg = (t, a, b) => clamp((t - a) / (b - a));

// раскладка по реальным длительностям озвучки (out/events.json ← voiceover.py)
const EV = await (await fetch('./out/events.json')).json();
const DURATION = EV.duration, POPUPS = EV.popups, DAY_AT = EV.days; window.__DURATION = DURATION;
// субтитры: фразы делят реальное время реплики пропорционально длине
const CHUNKS = EV.lines.flatMap(l => {
  const parts = l.sub.split('|'), tot = parts.reduce((a, p) => a + p.length + 4, 0); let c = l.t;
  return parts.map((p, k) => { const d = l.dur * (p.length + 4) / tot, o = { text: p, t: c, end: c + d + (k === parts.length - 1 ? .3 : 0), who: l.who }; c += d; return o; });
});
const activeLine = (who, t) => EV.lines.find(x => x.who === who && t >= x.t && t < x.end);
const speaking = (who, t) => activeLine(who, t) ? .5 + .5 * Math.sin(t * 19) : 0;
const moodAt = (who, t) => { const m = (EV.mood[who] || []).find(([a, b]) => t >= a && t < b); return m ? { expr: m[2], since: t - m[0] } : { expr: 'smile', since: t }; };

// ---------- помощники рисования ----------
function outline(g, w = 7) { g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = w; }
function rr(g, x, y, w, h, r, fill, stroke = true, lw = 7) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { outline(g, lw); g.stroke(); } }
function limb(g, pts, w, col) { // контур, затем заливка
  g.lineJoin = 'round'; g.lineCap = 'round';
  [[w + 14, INK], [w, col]].forEach(([lw, c]) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); });
}

// ---------- персонажи ----------
const LOOKS = {
  lyosha: { skin: '#f6c9a0', hair: '#5a3420', style: 'curly', hoodie: '#ffc83d', hoodie2: '#e8a91f', pants: '#3a3f5c', shoes: '#f4f4f4', dir: 1 },
  danil: { skin: '#f6c9a0', hair: '#f2c34a', style: 'spiky', hoodie: '#e8504d', hoodie2: '#c63a38', pants: '#2f4a7a', shoes: '#f4f4f4', dir: -1, shades: true },
};
function kid(who, x, y, t, mood, mouth) {
  const g = ctx, L = LOOKS[who], d = L.dir, expr = mood.expr, since = mood.since, talking = !!activeLine(who, t);
  const laugh = expr === 'laugh', excited = expr === 'excited', bob = Math.sin(t * (laugh ? 18 : 2.4)) * (laugh ? 9 : 4);
  // въезд героев + реакции
  const ent = back(t / .7), enterX = -d * (1 - Math.min(ent, 1)) * 420;
  const jump = excited ? -Math.abs(Math.sin(since * 9)) * Math.exp(-since * 1.4) * 60 : 0;
  const recoil = expr === 'shock' ? -d * Math.exp(-since * 6) * -46 : 0;
  const sy = 1 + .06 * Math.exp(-since * 6) * Math.cos(since * 22), sx = 1 / sy;
  g.save(); g.translate(x + enterX + recoil, y + bob * .6 + jump); g.scale(.9 * sx, .9 * sy);
  // тень
  g.fillStyle = 'rgba(40,30,80,.14)'; g.beginPath(); g.ellipse(0, 6 - bob * .6, 190, 26, 0, 0, 7); g.fill();
  // ноги + кроссовки
  [-1, 1].forEach(s => { rr(g, s * 62 - 48, -250, 96, 215, 36, L.pants); g.fillStyle = L.shoes; g.beginPath(); g.ellipse(s * 66, -32, 68, 34, 0, 0, 7); g.fill(); outline(g); g.stroke(); g.strokeStyle = '#d5d5e6'; g.lineWidth = 6; g.beginPath(); g.moveTo(s * 66 - 54, -16); g.lineTo(s * 66 + 54, -16); g.stroke(); });
  // руки позади
  const arms = (() => {
    const S = [[-128, -480], [128, -480]];
    let pose = 'pocket'; if (laugh) pose = 'belly'; else if (excited) pose = 'cheer'; else if (expr === 'shock') pose = 'up'; else if (expr === 'give') pose = 'give'; else if (talking && expr !== 'angry' && expr !== 'flustered') pose = 'talk'; else if (expr === 'angry' || expr === 'flustered') pose = 'hips'; else if (expr === 'determined') pose = 'fist';
    const w = Math.sin(t * 14) * 14;
    const P = { pocket: [[[-185, -400], [-96, -300]], [[185, -400], [96, -300]]], belly: [[[-190, -360 + w], [-50, -330]], [[190, -360 - w], [50, -330]]],
      up: [[[-220, -470], [-250, -640 + w]], [[220, -470], [250, -640 - w]]], hips: [[[-250, -420], [-120, -320]], [[250, -420], [120, -320]]],
      fist: [[[-190, -380], [-96, -300]], [[230, -470], [210, -610]]],
      cheer: [[[-230, -470], [-262, -650 + w]], [[230, -470], [262, -650 - w]]],
      give: d === 1 ? [[[-185, -400], [-96, -300]], [[250, -470], [380, -450]]] : [[[-250, -470], [-380, -450]], [[185, -400], [96, -300]]],
      talk: d === 1 ? [[[-185, -400], [-96, -300]], [[235, -440], [250, -560 + w * 1.6]]] : [[[-235, -440], [-250, -560 + w * 1.6]], [[185, -400], [96, -300]]] };
    return { S, P: P[pose], pose };
  })();
  // торс
  g.beginPath(); g.roundRect(-150, -540, 300, 320, [90, 90, 46, 46]); g.fillStyle = L.hoodie; g.fill(); outline(g); g.stroke();
  g.fillStyle = L.hoodie2; g.beginPath(); g.ellipse(0, -520, 122, 46, 0, 0, 7); g.fill(); outline(g, 6); g.stroke();
  g.strokeStyle = '#fff'; g.lineWidth = 8; g.lineCap = 'round'; [-34, 34].forEach(s => { g.beginPath(); g.moveTo(s, -480); g.lineTo(s * 1.1, -400); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(s * 1.1, -392, 9, 0, 7); g.fill(); });
  rr(g, -112, -340, 224, 96, 34, L.hoodie2, true, 6);
  // руки
  [0, 1].forEach(i => { const S = arms.S[i], [E, Hd] = arms.P[i]; limb(g, [S, E, Hd], 70, L.hoodie);
    if (arms.pose !== 'pocket') { g.fillStyle = L.skin; g.beginPath(); g.arc(Hd[0], Hd[1], 38, 0, 7); g.fill(); outline(g, 6); g.stroke(); } });
  // голова (наклон вокруг шеи)
  const tilt = Math.sin(t * 1.3 + d) * .025 + (talking ? Math.sin(t * 8) * .03 : 0) + (laugh ? -d * .1 * Math.sin(t * 16) : 0) + (excited ? d * .06 * Math.sin(t * 12) : 0);
  g.save(); g.translate(0, -520); g.rotate(tilt); g.translate(0, 520);
  g.fillStyle = L.skin; [-1, 1].forEach(s => { g.beginPath(); g.arc(s * 166, -640, 36, 0, 7); g.fill(); outline(g); g.stroke(); });
  g.beginPath(); g.ellipse(0, -650, 172, 152, 0, 0, 7); g.fillStyle = L.skin; g.fill(); outline(g); g.stroke();
  // волосы
  g.fillStyle = L.hair;
  if (L.style === 'curly') {
    for (let i = 0; i < 8; i++) { const a = Math.PI * (1.04 + i * .13), px = Math.cos(a) * 160, py = -650 + Math.sin(a) * 138; g.beginPath(); g.arc(px, py, 54, 0, 7); g.fill(); outline(g, 6); g.stroke(); }
    g.beginPath(); g.ellipse(0, -690, 160, 98, 0, Math.PI, 0); g.fill();
    g.beginPath(); g.moveTo(-158, -690); g.quadraticCurveTo(-60, -640, 20, -705); g.quadraticCurveTo(100, -640, 158, -690); g.lineTo(158, -740); g.lineTo(-158, -740); g.fill();
  } else {
    g.beginPath(); g.moveTo(-170, -660); for (let i = 0; i <= 8; i++) { const a = Math.PI + i * Math.PI / 8; g.lineTo(Math.cos(a) * 176, -650 + Math.sin(a) * 160 - (i % 2 ? 0 : 52)); } g.lineTo(170, -660);
    g.quadraticCurveTo(60, -700, -20, -690); g.quadraticCurveTo(-110, -700, -170, -660); g.fill(); outline(g, 6); g.stroke();
    if (L.shades) { g.fillStyle = '#23233a'; [-1, 1].forEach(s => { g.beginPath(); g.roundRect(s * 62 - 48, -820, 96, 46, 18); g.fill(); outline(g, 5); g.stroke(); }); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(-14, -800); g.lineTo(14, -800); g.stroke(); }
  }
  // лицо
  const lookx = -d * 8, ey = -640, blink = ((t + (d > 0 ? 0 : 1.3)) % 3.4) < .13;
  const wideEye = expr === 'shock' ? 1.25 : excited ? 1.12 : 1, lid = expr === 'smug' || expr === 'bored' ? .45 : 0;
  [-1, 1].forEach(s => {
    const ex = s * 62;
    if (laugh) { g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.arc(ex, ey + 8, 28, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
    else if (blink) { g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.arc(ex, ey - 6, 26, .15 * Math.PI, .85 * Math.PI); g.stroke(); }
    else {
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, ey, 34 * wideEye, 42 * wideEye, 0, 0, 7); g.fill(); outline(g, 6); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.arc(ex + lookx, ey + 4, expr === 'shock' ? 11 : 17, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + lookx + 6, ey - 4, 5, 0, 7); g.fill();
      if (lid) { g.fillStyle = L.skin; g.beginPath(); g.rect(ex - 40, ey - 46, 80, 46 * (lid + .35)); g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(ex - 36, ey - 46 + 46 * (lid + .35)); g.lineTo(ex + 36, ey - 46 + 46 * (lid + .35)); g.stroke(); }
    }
    // брови
    g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); let by = ey - 70, inner = 0, outer = 0;
    if (expr === 'worried' || expr === 'nervous' || expr === 'sad' || expr === 'give') { inner = -16; outer = 6; } else if (expr === 'angry' || expr === 'determined' || expr === 'flustered') { inner = 16; outer = -6; } else if (expr === 'shock') { by -= 14; } else if (expr === 'smug') { by -= (s === d ? 12 : 0); }
    g.moveTo(ex - s * 36, by + outer); g.lineTo(ex + s * 36 * -1 + (s * 0), by + inner); g.stroke();
  });
  g.fillStyle = 'rgba(255,110,130,.45)'; [-1, 1].forEach(s => { g.beginPath(); g.ellipse(s * 112, -590, 30, 17, 0, 0, 7); g.fill(); });
  g.strokeStyle = 'rgba(120,60,40,.5)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-8, -612); g.quadraticCurveTo(0, -596, 10, -612); g.stroke();
  // рот
  const my = -552, mo = Math.max(mouth, 0);
  g.fillStyle = '#7a1f2b'; g.strokeStyle = INK; g.lineWidth = 7;
  if (excited) { g.beginPath(); g.moveTo(-62, my - 16); g.quadraticCurveTo(0, my + 64, 62, my - 16); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(0, my + 18, 28, 14, 0, 0, 7); g.fill(); }
  else if (laugh) { g.beginPath(); g.moveTo(-70, my - 14); g.quadraticCurveTo(0, my + 40 + 40 * (.5 + .5 * Math.sin(t * 18)), 70, my - 14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(0, my + 26, 34, 18, 0, 0, 7); g.fill(); }
  else if (expr === 'shock') { g.beginPath(); g.ellipse(0, my + 6, 26, 36, 0, 0, 7); g.fill(); g.stroke(); }
  else if (mo > .05) { g.beginPath(); g.ellipse(0, my, 38, 8 + 30 * mo, 0, 0, 7); g.fill(); g.stroke(); }
  else if (expr === 'smug') { g.beginPath(); g.moveTo(-44, my + 4); g.quadraticCurveTo(10, my + 34, 56, my - 10); g.stroke(); }
  else if (expr === 'sad' || expr === 'give') { g.beginPath(); g.moveTo(-40, my + 18); g.quadraticCurveTo(0, my - 16, 40, my + 18); g.stroke(); }
  else if (expr === 'worried' || expr === 'nervous') { g.beginPath(); g.moveTo(-40, my + 14); g.quadraticCurveTo(-20, my - 6, 0, my + 12); g.quadraticCurveTo(20, my + 30, 40, my + 8); g.stroke(); }
  else if (expr === 'angry' || expr === 'flustered') { g.beginPath(); g.moveTo(-44, my + 16); g.quadraticCurveTo(0, my - 14, 44, my + 16); g.stroke(); }
  else if (expr === 'bored') { g.beginPath(); g.moveTo(-34, my + 6); g.lineTo(34, my + 6); g.stroke(); }
  else { g.beginPath(); g.arc(0, my - 24, 56, .2 * Math.PI, .8 * Math.PI); g.stroke(); }
  if (expr === 'sad' || expr === 'give') { const ty = (t * 160) % 120; g.fillStyle = '#8fd8ff'; [-1, 1].forEach(sd => { g.beginPath(); g.moveTo(sd * 62, -600 + ty * .5); g.quadraticCurveTo(sd * 62 - 16, -570 + ty * .5, sd * 62, -556 + ty * .5); g.quadraticCurveTo(sd * 62 + 16, -570 + ty * .5, sd * 62, -600 + ty * .5); g.fill(); outline(g, 4); g.stroke(); }); }
  g.restore();
  if (expr === 'nervous' || expr === 'flustered') { const sy = ((t * 120) % 90); g.fillStyle = '#8fd8ff'; g.beginPath(); g.moveTo(d * -150, -770 + sy * .5); g.quadraticCurveTo(d * -178, -730 + sy * .5, d * -150, -716 + sy * .5); g.quadraticCurveTo(d * -122, -730 + sy * .5, d * -150, -770 + sy * .5); g.fill(); outline(g, 5); g.stroke(); }
  g.restore();
}

// ---------- иконки ----------
function fillS(g, c) { g.fillStyle = c; g.fill(); outline(g, 6); g.stroke(); }
const ICONS = {
  banknote(g) { g.beginPath(); g.roundRect(-85, -50, 170, 100, 14); fillS(g, '#5bd17f'); g.beginPath(); g.arc(0, 0, 30, 0, 7); fillS(g, '#9af0b4'); g.fillStyle = INK; g.font = `900 40px ${FONT}`; g.textAlign = 'center'; g.fillText('₽', 0, 14); },
  wrap(g) { g.save(); g.rotate(-.4); g.beginPath(); g.roundRect(-40, -78, 80, 150, 30); fillS(g, '#f3d9a4'); g.beginPath(); g.ellipse(0, -78, 40, 16, 0, 0, 7); fillS(g, '#7ed957'); g.beginPath(); g.ellipse(0, -82, 26, 9, 0, 0, 7); fillS(g, '#ff8a6b'); g.beginPath(); g.roundRect(-40, 8, 80, 64, [0, 0, 30, 30]); fillS(g, '#ffffff'); g.restore(); },
  coin(g) { g.beginPath(); g.arc(0, 0, 62, 0, 7); fillS(g, '#ffd24a'); g.beginPath(); g.arc(0, 0, 44, 0, 7); g.strokeStyle = '#d99a14'; g.lineWidth = 6; g.stroke(); g.fillStyle = INK; g.font = `900 56px ${FONT}`; g.textAlign = 'center'; g.fillText('₽', 0, 20); },
  ps5(g) { g.beginPath(); g.roundRect(-98, -34, 196, 76, 38); fillS(g, '#e9ebff'); [[-58, 6], [58, 6]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 20, 0, 7); fillS(g, '#4b5cff'); }); g.beginPath(); g.roundRect(-22, -12, 44, 14, 7); fillS(g, '#2a2a40'); g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(-70, -22); g.lineTo(-86, -52); g.moveTo(70, -22); g.lineTo(86, -52); g.stroke(); },
  headphones(g) { g.strokeStyle = INK; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.arc(0, 8, 62, Math.PI, 0); g.stroke(); g.strokeStyle = '#ff7a9c'; g.lineWidth = 12; g.beginPath(); g.arc(0, 8, 62, Math.PI, 0); g.stroke(); [-62, 62].forEach(x => { g.beginPath(); g.roundRect(x - 24, 0, 48, 68, 20); fillS(g, '#ffffff'); }); },
  phone(g) { g.beginPath(); g.roundRect(-46, -84, 92, 168, 20); fillS(g, '#2a2a40'); g.beginPath(); g.roundRect(-36, -70, 72, 136, 10); fillS(g, '#8fd8ff'); g.beginPath(); g.arc(-18, -52, 9, 0, 7); fillS(g, '#2a2a40'); g.beginPath(); g.arc(8, -52, 9, 0, 7); fillS(g, '#2a2a40'); },
  scooter(g) { [[-70, 52], [70, 52]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 26, 0, 7); fillS(g, '#2a2a40'); }); g.beginPath(); g.roundRect(-86, 26, 172, 20, 10); fillS(g, '#ff8a4a'); g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.moveTo(66, 30); g.lineTo(46, -64); g.lineTo(78, -70); g.stroke(); g.strokeStyle = '#ffb27a'; g.lineWidth = 7; g.beginPath(); g.moveTo(66, 30); g.lineTo(46, -64); g.lineTo(78, -70); g.stroke(); },
  car(g) { g.beginPath(); g.roundRect(-96, -10, 192, 60, 24); fillS(g, '#f5f5ff'); g.beginPath(); g.moveTo(-58, -8); g.lineTo(-34, -56); g.lineTo(34, -56); g.lineTo(62, -8); g.closePath(); fillS(g, '#f5f5ff'); g.beginPath(); g.moveTo(-42, -12); g.lineTo(-26, -46); g.lineTo(26, -46); g.lineTo(46, -12); g.closePath(); fillS(g, '#8fd8ff'); [[-56, 52], [56, 52]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 22, 0, 7); fillS(g, '#2a2a40'); }); },
  trophy(g) { g.beginPath(); g.moveTo(-52, -70); g.lineTo(52, -70); g.quadraticCurveTo(52, 10, 0, 22); g.quadraticCurveTo(-52, 10, -52, -70); fillS(g, '#ffd24a'); [-1, 1].forEach(s => { g.beginPath(); g.arc(s * 62, -44, 22, 0, 7); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(); }); g.beginPath(); g.roundRect(-12, 20, 24, 34, 4); fillS(g, '#ffd24a'); g.beginPath(); g.roundRect(-46, 52, 92, 22, 8); fillS(g, '#e8a91f'); g.fillStyle = INK; g.font = `900 34px ${FONT}`; g.textAlign = 'center'; g.fillText('1', 0, -22); },
  house(g) { g.beginPath(); g.roundRect(-70, -10, 140, 90, 8); fillS(g, '#fff3d6'); g.beginPath(); g.moveTo(-90, -8); g.lineTo(0, -80); g.lineTo(90, -8); g.closePath(); fillS(g, '#e8504d'); g.beginPath(); g.roundRect(-18, 30, 36, 50, 6); fillS(g, '#8a5cf6'); g.beginPath(); g.roundRect(-58, 8, 28, 28, 4); fillS(g, '#8fd8ff'); g.beginPath(); g.roundRect(30, 8, 28, 28, 4); fillS(g, '#8fd8ff'); },
  calc(g) { g.beginPath(); g.roundRect(-62, -86, 124, 172, 18); fillS(g, '#dfe3f5'); g.beginPath(); g.roundRect(-48, -72, 96, 40, 8); fillS(g, '#5bd17f'); g.fillStyle = INK; g.font = `900 17px ${FONT}`; g.textAlign = 'right'; g.fillText('3761582', 44, -46); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { g.beginPath(); g.roundRect(-46 + c * 33, -16 + r * 34, 27, 26, 6); fillS(g, r === 2 && c === 2 ? '#ff8a4a' : '#ffffff'); } },
  chart(g) { g.beginPath(); g.roundRect(-96, -76, 192, 152, 18); fillS(g, '#ffffff'); g.strokeStyle = '#5bd17f'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(-70, 50); g.quadraticCurveTo(-10, 40, 20, -10); g.quadraticCurveTo(40, -44, 72, -56); g.stroke(); g.fillStyle = '#5bd17f'; g.beginPath(); g.moveTo(84, -62); g.lineTo(56, -66); g.lineTo(70, -40); g.closePath(); g.fill(); outline(g, 6); g.stroke(); },
  pc(g) { g.beginPath(); g.roundRect(-98, -72, 196, 116, 14); fillS(g, '#2a2a40'); const gr = g.createLinearGradient(-84, -60, 84, 30); gr.addColorStop(0, '#ff5ec4'); gr.addColorStop(1, '#5e8bff'); g.beginPath(); g.roundRect(-86, -60, 172, 92, 8); g.fillStyle = gr; g.fill(); g.beginPath(); g.roundRect(-18, 44, 36, 24, 4); fillS(g, '#2a2a40'); g.beginPath(); g.roundRect(-56, 66, 112, 14, 7); fillS(g, '#2a2a40'); },
};
function popup(p, t) {
  const [a, b, icon, label, where] = p; if (t < a || t > b) return;
  const g = ctx, k = back((t - a) / .28) * (1 - eo((t - (b - .18)) / .18)), bob = Math.sin(t * 5) * 6;
  const x = where === 'left' ? 272 : where === 'right' ? 808 : 540, y = icon === 'plateRed' || icon === 'plate' ? 520 : icon === 'plateDark' ? 600 : 690;
  g.save(); g.translate(x, y + bob); g.scale(Math.max(k, .001), Math.max(k, .001));
  if (icon.startsWith('plate')) {
    const dark = icon === 'plateDark', red = icon === 'plateRed', yel = icon === 'plate';
    const lines = dark ? label.split('|') : [label]; const fs = dark ? 62 : 34, w = dark ? 780 : yel ? 760 : 560, h = dark ? 190 : 78;
    g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 24); g.fillStyle = dark ? '#16162e' : red ? '#ff4d57' : '#ffd84a'; g.fill(); outline(g, 7); g.stroke();
    g.fillStyle = dark ? '#ffd84a' : red ? '#fff' : INK; g.font = `900 ${fs}px ${FONT}`; g.textAlign = 'center';
    lines.forEach((s, i) => g.fillText(s, 0, (dark ? -6 : 12) + i * 76));
  } else {
    g.save(); g.scale(1.25, 1.25); ICONS[icon](g); g.restore();
    g.font = `900 34px ${FONT}`; const w = g.measureText(label).width + 56; g.beginPath(); g.roundRect(-w / 2, 120, w, 62, 20); g.fillStyle = '#fff'; g.fill(); outline(g, 6); g.stroke();
    g.fillStyle = INK; g.textAlign = 'center'; g.fillText(label, 0, 164);
  }
  g.restore();
}

// ---------- карточки и календарь ----------
const dayAt = t => { let cur = DAY_AT[0]; for (const e of DAY_AT) if (t >= e[0]) cur = e; return cur; };
function cards(t) {
  const g = ctx, [dt, day] = dayAt(t), prevIdx = Math.max(0, DAY_AT.findIndex(e => e[0] === dt) - 1), prev = DAY_AT[prevIdx][1];
  const tween = seg(t, dt, dt + .8), unk = day === null;
  const val = unk ? null : lerp(growth(prev ?? 0), growth(day), eo(tween)), pulse = unk ? 0 : Math.sin(Math.PI * tween) * .08;
  [[36, CHARS.lyosha, unk ? '???' : fmt(val) + ' ₽', '+' + RULE.ratePct + '% КАЖДЫЙ ДЕНЬ', pulse], [574, CHARS.danil, fmt(RULE.lump) + ' ₽', 'НА РУКАХ', 0]].forEach(([x, c, v, rule, pu]) => {
    g.save(); g.translate(x + 235, 128); g.scale(1 + pu, 1 + pu);
    g.fillStyle = 'rgba(60,40,120,.14)'; g.beginPath(); g.roundRect(-235, -76 + 8, 470, 152, 36); g.fill();
    g.beginPath(); g.roundRect(-235, -76, 470, 152, 36); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = c.card; g.lineWidth = 8; g.stroke();
    g.textAlign = 'center'; g.font = `900 25px ${FONT}`; g.fillStyle = c.card; g.fillText(c.name, 0, -38);
    let fs = 78; g.font = `900 ${fs}px ${FONT}`; while (g.measureText(v).width > 420) { fs -= 4; g.font = `900 ${fs}px ${FONT}`; }
    g.fillStyle = '#1a1830'; g.fillText(v, 0, 32); g.font = `800 22px ${FONT}`; g.fillStyle = c.card; g.fillText(rule, 0, 62); g.restore();
  });
  if (day !== null && dt > 0 && tween < 1) { g.save(); g.translate(36 + 235, 128); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 1, r = 150 + 130 * eo(tween), sz = 16 * (1 - tween); g.fillStyle = i % 2 ? '#ffd24a' : '#5bd17f'; g.save(); g.translate(Math.cos(a) * r * 1.5, Math.sin(a) * r * .5); g.rotate(a); g.beginPath(); for (let k = 0; k < 8; k++) { const rr2 = k % 2 ? sz * .35 : sz; g.lineTo(Math.cos(k * Math.PI / 4) * rr2, Math.sin(k * Math.PI / 4) * rr2); } g.closePath(); g.fill(); g.restore(); } g.restore(); }
  // календарь по центру
  const flip = seg(t, dt, dt + .4), sy = dt === 0 ? 1 : Math.abs(Math.cos(flip * Math.PI / 2 * (flip < 1 ? 1 : 0))) * 0 + (flip < .5 ? 1 - flip * 2 : (flip - .5) * 2);
  g.save(); g.translate(540, 330); g.scale(1, dt === 0 || flip >= 1 ? 1 : Math.max(.05, sy));
  g.fillStyle = 'rgba(60,40,120,.14)'; g.beginPath(); g.roundRect(-110, -90 + 8, 220, 196, 26); g.fill();
  g.beginPath(); g.roundRect(-110, -90, 220, 196, 26); g.fillStyle = '#fff'; g.fill(); outline(g, 7); g.stroke();
  g.beginPath(); g.roundRect(-110, -90, 220, 60, [26, 26, 0, 0]); g.fillStyle = '#ff4d57'; g.fill(); outline(g, 7); g.stroke();
  [-60, 60].forEach(x => { g.beginPath(); g.roundRect(x - 9, -112, 18, 44, 9); g.fillStyle = '#e9e9f5'; g.fill(); outline(g, 5); g.stroke(); });
  g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `900 30px ${FONT}`; g.fillText('ДЕНЬ', 0, -50);
  g.fillStyle = INK; g.font = `900 ${unk ? 100 : 106}px ${FONT}`; g.fillText(unk ? '???' : String(day), 0, 56); g.fillStyle = '#8a86a8'; g.font = `800 24px ${FONT}`; g.fillText('из ' + RULE.days, 0, 94); g.restore();
}

function subtitle(t) {
  const c = CHUNKS.find(c => t >= c.t && t < c.end); if (!c) return; const g = ctx;
  const k = back((t - c.t) / .16), col = c.who === 'lyosha' ? '#ffffff' : c.who === 'danil' ? '#ffffff' : '#fff7c2';
  let fs = 70; g.font = `900 ${fs}px ${FONT}`; while (g.measureText(c.text).width > 960 && fs > 40) { fs -= 3; g.font = `900 ${fs}px ${FONT}`; }
  g.save(); g.translate(540, 1500); g.scale(lerp(.9, 1, Math.min(k, 1)), lerp(.9, 1, Math.min(k, 1))); g.textAlign = 'center'; g.lineJoin = 'round';
  g.lineWidth = 16; g.strokeStyle = INK; g.strokeText(c.text, 0, 0); g.fillStyle = col; g.fillText(c.text, 0, 0); g.restore();
}

// ---------- фон ----------
function bg(t) {
  const g = ctx, gr = g.createLinearGradient(0, 0, W, 0);
  gr.addColorStop(0, '#c4f2cf'); gr.addColorStop(.44, '#d9f6e4'); gr.addColorStop(.56, '#e3defd'); gr.addColorStop(1, '#c6b9fa'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(255,255,255,.35)'); v.addColorStop(.7, 'rgba(255,255,255,0)'); v.addColorStop(1, 'rgba(60,40,120,.10)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 14; i++) { const x = (i * 211 + t * 12) % (W + 80) - 40, y = 420 + (i * 137) % 1100, r = 8 + (i * 7) % 18; g.beginPath(); g.arc(x, y + Math.sin(t + i) * 10, r, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(120,90,200,.10)'; g.beginPath(); g.ellipse(540, 1740, 560, 60, 0, 0, 7); g.fill();
}

function confetti(t) {
  const p = POPUPS.find(p => p[2] === 'trophy'); if (!p || t < p[0] || t > p[1] + 1.5) return; const k = t - p[0], g = ctx;
  for (let i = 0; i < 70; i++) { const r = n => { const x = Math.sin((i + 1) * 91.7 + n * 17.3) * 43758.5; return x - Math.floor(x); };
    const x = 540 + (r(1) - .5) * 1000 + Math.sin(k * 3 + i) * 30, y = -40 + k * (500 + r(2) * 600) % 2100 - 40 + k * 0;
    g.save(); g.translate(x, ((k * (380 + r(2) * 520) + r(3) * 500) % 2200) - 150); g.rotate(k * (3 + r(4) * 6) + i); g.fillStyle = ['#ffd24a', '#ff4d57', '#5bd17f', '#8a5cf6', '#4db5ff'][i % 5]; g.fillRect(-9, -5, 18, 10); g.restore(); }
}
window.renderFrame = function (t) {
  t = clamp(t, 0, DURATION - 1e-3); const g = ctx;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H);
  bg(t);
  const lm = moodAt('lyosha', t), dm = moodAt('danil', t);
  kid('lyosha', 272, 1730, t, lm, speaking('lyosha', t));
  kid('danil', 808, 1730, t, dm, speaking('danil', t));
  POPUPS.forEach(p => popup(p, t));
  confetti(t);
  cards(t); subtitle(t);
  if (t < .35) { g.fillStyle = `rgba(255,255,255,${1 - t / .35})`; g.fillRect(0, 0, W, H); }
  if (t > DURATION - .5) { g.fillStyle = `rgba(20,16,40,${(t - (DURATION - .5)) / .5})`; g.fillRect(0, 0, W, H); }
};

import * as THREE from 'three';
import * as Wd from './world.js';
import { danceKF, kfPose, applyPose, robotPose } from './dances.js';
const { mocapPose, mocapRobot, scene, camera, renderer, makeChar, dance, resetPose, makeRobot, building, tree, cloud, skyTex, box, at, rnd, clamp, lerp, ease, easeOut, glow, textPlane, canvasTex, mat } = Wd;

const VALID = { s5: [0.2, 13.9], s2: [2.3, 14.6], s3: [0.4, 44.4], s6: [0.05, 10.2] };
const RATE = { s5: 135.0, s2: 124.25, s3: 103.5, s6: 134.75 };
const BEATFROM = (clip, n) => ({ s5: 0.09259259259259259, s2: 0.26156941649899396, s3: 0.024154589371980676, s6: 0.03710575139146567 })[clip] + n * 60 / RATE[clip];
export function ct(clip, sec) { const [a, b] = VALID[clip]; const L = b - a; let x = sec; if (x < a) x = a + ((x - a) % L + L) % L; if (x > b) x = a + ((x - a) % L); return x; }
// play clip retimed to another song's bpm (bpm), starting at clip second `from`, x = seconds into section
const MX = (clip, x, bpm, from) => ct(clip, from + x * bpm / RATE[clip]);
// ---------- shared characters ----------
export const CH = {
  hero: makeChar({ shirt: '#ff7a2a', hood: true, pants: '#2a2f45', shoes: '#f4f4f4', hat: 'hair', hairCol: '#1c1420', face: 'neutral', skin: '#f2c49b' }),
  dad: makeChar({ shirt: '#b83a3a', stripe: '#8a2a2a', pants: '#3a4a6a', shoes: '#4a3020', hat: 'hair', hairCol: '#5a4030', face: 'happy', skin: '#e8b48c', extra: { glasses: true, mustache: '#5a4030' } }),
  dancer: makeChar({ shirt: '#f4f4f4', pants: '#b8a888', shoes: '#222', hat: 'cap', hairCol: '#d22a3a', face: 'happy', skin: '#c88a62' }),
  chef1: makeChar({ shirt: '#ffffff', apron: '#e6e6e6', pants: '#2a2a2a', hat: 'chef', face: 'laugh', skin: '#f0c29f' }),
  chef2: makeChar({ shirt: '#ffffff', apron: '#e6e6e6', pants: '#2a2a2a', hat: 'chef', face: 'happy', skin: '#a86b4f', extra: { mustache: '#2a1a14' } }),
  guard: makeChar({ shirt: '#2a3560', pants: '#1c2340', hat: 'guard', badge: '#f2c14e', face: 'happy', skin: '#e0a07a', extra: { shades: true } }),
  judge: makeChar({ shirt: '#1a1a1a', robe: '#141414', hat: 'wig', face: 'laugh', skin: '#f0c8a8', extra: { glasses: true } }),
};
const crowdCols = ['#e2283e', '#2a8ad0', '#f2b632', '#3aa860', '#9a4ad0', '#ff7a2a', '#20b0b0', '#e85aa0'];
const skins = ['#f2c49b', '#c88a62', '#8a5a3c', '#e0a07a', '#f6d0b4', '#a86b4f'];
export const CROWD = [];
for (let i = 0; i < 16; i++) CROWD.push(makeChar({ shirt: crowdCols[i % 8], pants: ['#2a2a3a', '#3a4a6a', '#5a4a3a', '#222'][i % 4], hat: ['hair', 'cap', 'beanie', 'hair'][i % 4], hairCol: ['#1c1420', '#e2283e', '#3a6ad0', '#6a4428', '#f2c14e'][i % 5], face: ['happy', 'laugh', 'smile'][i % 3], skin: skins[i % 6] }));
const ROB = makeRobot();

// ---------- sets ----------
const SETS = {};
function set(name, build) { const g = new THREE.Group(); g.visible = false; scene.add(g); SETS[name] = { g, ...build(g) }; }
let active = null;
function use(name) { if (active === name) return SETS[name]; for (const k in SETS) SETS[k].g.visible = (k === name); active = name; const s = SETS[name]; scene.background = s.bg; scene.fog = s.fog || null; return s; }
function put(g, obj) { if (obj.parent !== g) g.add(obj); return obj; }
function sunLight(g, col, int, pos, size = 60) { const l = new THREE.DirectionalLight(col, int); l.position.set(...pos); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 600 }); l.shadow.bias = -0.0005; g.add(l); g.add(l.target); return l; }

// CITY (day sunset + night toggle)
function buildCity(g, night) {
  const bg = night ? skyTex('#060818', '#1a1a48', '#3a2a5a') : skyTex('#5a7ad0', '#f0a88a', '#ffd8b0');
  g.add(new THREE.HemisphereLight(night ? '#6a7aff' : '#ffe8d8', night ? '#1a1030' : '#5a4a6a', night ? 0.55 : 1.15));
  const sun = sunLight(g, night ? '#8aa0ff' : '#ffd0a0', night ? 0.9 : 2.6, night ? [-40, 80, 30] : [40, 50, 60], 120);
  const ground = box(800, 1, 800, night ? '#2a2838' : '#9a8a78', { sharp: true, cast: false }); ground.position.y = -0.5; g.add(ground);
  const road = box(16, 0.1, 800, night ? '#1a1a24' : '#3a3a44', { sharp: true, cast: false }); road.position.y = 0.03; g.add(road);
  const cross = box(800, 0.1, 16, night ? '#1a1a24' : '#3a3a44', { sharp: true, cast: false }); at(cross, 0, 0.03, -60); g.add(cross);
  for (let z = -380; z < 300; z += 8) { const m = box(0.5, 0.06, 3, '#e8d8a0', { sharp: true, cast: false }); at(m, 0, 0.09, z); g.add(m); }
  for (const s of [-1, 1]) { const sw = box(6, 0.4, 800, night ? '#4a4658' : '#c8bca8', { sharp: true, cast: false }); at(sw, s * 11, 0.2, 0); g.add(sw); }
  const cols = night ? ['#4a4a6a', '#3a4060', '#5a4a6a', '#40384a'] : ['#e0c8b0', '#b8c8d8', '#e8d0a8', '#c8b8d0', '#d8a898'];
  for (let i = 0; i < 70; i++) { const side = i % 2 ? 1 : -1; const row = Math.floor(i / 2); const w = 10 + rnd(i) * 8, h = 14 + rnd(i + 3) * (row > 6 ? 70 : 30);
    const b = building(w, h, 12, cols[i % cols.length], i + (night ? 500 : 0), night); b.position.set(side * (22 + rnd(i * 2) * 6 + (row % 3) * 18), 0, 40 - row * 15 - (row % 2) * 4); g.add(b); }
  for (let i = 0; i < 24; i++) { const t = tree(1.1); t.position.set((i % 2 ? 1 : -1) * 15, 0, 30 - i * 9); g.add(t); }
  if (!night) for (let i = 0; i < 9; i++) { const c = cloud(3.5); c.position.set(-200 + i * 50, 110 + rnd(i) * 40, -280 - rnd(i + 1) * 60); g.add(c); }
  else { for (let i = 0; i < 80; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.6, 6, 4), new THREE.MeshBasicMaterial({ color: '#fff' })); s.position.set(-300 + rnd(i) * 600, 120 + rnd(i + 9) * 150, -400); g.add(s); } const moon = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 12), new THREE.MeshBasicMaterial({ color: '#fff4d6' })); moon.position.set(120, 190, -390); g.add(moon); const mg = glow('#fff4d6', 90); mg.position.copy(moon.position); g.add(mg); }
  // streetlights
  for (let i = 0; i < 10; i++) { const p = box(0.4, 8, 0.4, '#3a3a44'); at(p, (i % 2 ? 1 : -1) * 9.5, 4, 20 - i * 18); g.add(p); const l = box(1.6, 0.4, 0.8, '#ddd', { em: night ? '#ffd890' : '#000' }); at(l, (i % 2 ? 1 : -1) * 8.8, 8, 20 - i * 18); g.add(l); if (night && i < 6) { const pl = new THREE.PointLight('#ffcf80', 60, 30, 1.5); pl.position.set((i % 2 ? 1 : -1) * 8.8, 7.5, 20 - i * 18); g.add(pl); const gg = glow('#ffcf80', 6); gg.position.copy(pl.position); g.add(gg); } }
  return { bg, sun };
}
set('city', g => buildCity(g, false));
set('cityN', g => { const r = buildCity(g, true); const f = new THREE.PointLight('#ffd0a0', 300, 40, 1.4); f.position.set(0, 10, 16); g.add(f); const f2 = new THREE.PointLight('#a07aff', 200, 40, 1.4); f2.position.set(-8, 6, 10); g.add(f2); return r; });

// BUS STOP (part of a day street close-up set)
set('bus', g => {
  const r = buildCity(g, false);
  const sh = new THREE.Group(); sh.position.set(-11, 0.4, 0); g.add(sh);
  sh.add(at(box(9, 0.3, 4, '#3a3a44'), 0, 6, 0)); sh.add(at(box(0.3, 6, 0.3, '#3a3a44'), -4.3, 3, 1.7)); sh.add(at(box(0.3, 6, 0.3, '#3a3a44'), 4.3, 3, 1.7));
  const gl = box(8.6, 5, 0.15, '#9fd8ff', { op: 0.35, rough: 0.1 }); at(gl, 0, 3, -1.8); sh.add(gl);
  sh.add(at(box(6, 0.4, 1.2, '#8a5a3a'), 0, 1.4, -1)); const sign = textPlane('ОСТАНОВКА', 4, 1, { size: 90, bg: '#1e60c8', color: '#fff' }); at(sign, 0, 7, 0.4); sh.add(sign);
  const ban = textPlane('ТАНЦЫ\nЗАПРЕЩЕНЫ', 3, 2.2, { size: 80, bg: '#c8323f', color: '#fff', ph: 380 }); at(ban, 3, 3.4, -1.7); sh.add(ban);
  return r;
});

// WINDOWS facade
set('windows', g => {
  const bg = skyTex('#2a2a5a', '#e0907a', '#ffc8a0');
  g.add(new THREE.HemisphereLight('#ffe0d0', '#4a3a5a', 0.9)); sunLight(g, '#ffb890', 1.4, [20, 30, 40], 30);
  const wall = box(40, 30, 1, '#d8b898', { sharp: true }); at(wall, 0, 15, -1); g.add(wall);
  const wins = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { const x = -11 + c * 11, y = 7 + r * 11;
    const room = box(8, 8, 0.2, '#ffd890', { em: '#ffb050', ei: 0.6, sharp: true }); at(room, x, y, -5); g.add(room);
    const fr = new THREE.Group(); fr.position.set(x, y, -0.4); g.add(fr);
    for (const [w, h, dx, dy] of [[8.6, 0.6, 0, 4], [8.6, 0.6, 0, -4], [0.6, 8.6, -4, 0], [0.6, 8.6, 4, 0], [0.4, 8, 0, 0]]) fr.add(at(box(w, h, 1.4, '#f4f0e8', { sharp: true }), dx, dy, 0));
    const pl = new THREE.PointLight('#ffb060', 40, 14, 1.5); pl.position.set(x, y, -2); g.add(pl);
    wins.push([x, y]); }
  // cut holes: draw wall as frame pieces instead (simple: hide wall where windows)
  g.remove(wall);
  const pieces = [[40, 2.5, 0, 1.25], [40, 3, 0, 12.5], [40, 9, 0, 25.5], [3, 30, -18.5, 15], [3, 30, 18.5, 15], [3, 30, -5.5, 15], [3, 30, 5.5, 15]];
  for (const [w, h, x, y] of pieces) g.add(at(box(w, h, 1, '#d8b898', { sharp: true }), x, y, -0.2));
  for (const c of [-1, 0, 1]) { const ps = box(10, 0.6, 2, '#a88a6a'); at(ps, c * 11, 2.6, 0.6); g.add(ps); }
  return { bg, wins };
});

// FREEZER
set('freezer', g => {
  const bg = new THREE.Color('#a8d8f0'); const fog = new THREE.Fog('#c8ecff', 18, 60);
  g.add(new THREE.HemisphereLight('#dff4ff', '#6aa0c8', 1.2)); sunLight(g, '#cfefff', 1.2, [5, 20, 10], 20);
  g.add(at(box(30, 0.5, 30, '#d8eef8', { sharp: true }), 0, -0.25, 0)); g.add(at(box(30, 16, 0.5, '#b8e0f4', { sharp: true }), 0, 8, -8));
  for (const s of [-1, 1]) g.add(at(box(0.5, 16, 30, '#c0e4f6', { sharp: true }), s * 10, 8, 0));
  for (let i = 0; i < 5; i++) { const hk = box(0.15, 2, 0.15, '#888'); at(hk, -7 + i * 3.5, 12, -5); g.add(hk); const meat = box(1.6, 3, 1.2, i % 2 ? '#c84a4a' : '#d86a5a', { r: 0.4 }); at(meat, -7 + i * 3.5, 9.5, -5); g.add(meat); const fat = box(1.65, 0.4, 1.25, '#f4e0d0'); at(fat, -7 + i * 3.5, 9.9, -5); g.add(fat); }
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { const sh = box(1.8, 0.2, 8, '#e8f4fa'); at(sh, s * 8.9, 2 + k * 3, 0); g.add(sh); for (let j = 0; j < 4; j++) { const bx = box(1.4, 1.2, 1.4, ['#f4f4f4', '#ffd8a0', '#a0c8ff'][j % 3]); at(bx, s * 8.9, 2.75 + k * 3, -3 + j * 2); g.add(bx); } }
  const frost = textPlane('-25°C', 3, 1.4, { size: 120, bg: '#1e3a5a', color: '#9fe8ff', glow: true }); at(frost, 0, 13, -7.7); g.add(frost);
  return { bg, fog };
});

// VAULT
set('vault', g => {
  const bg = new THREE.Color('#2a2a30');
  g.add(new THREE.HemisphereLight('#fff0d0', '#3a3020', 0.7)); sunLight(g, '#ffe0a0', 1.6, [6, 20, 12], 20);
  g.add(at(box(40, 0.5, 40, '#5a5a66', { sharp: true }), 0, -0.25, 0)); g.add(at(box(40, 20, 0.5, '#6a6a76', { sharp: true, metal: 0.4 }), 0, 10, -9));
  for (const s of [-1, 1]) g.add(at(box(0.5, 20, 40, '#5e5e6a', { sharp: true }), s * 12, 10, 0));
  const door = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 1.2, 48), mat('#9a9aa8', { metal: 0.8, rough: 0.3 })); door.rotation.x = Math.PI / 2; door.position.set(0, 8, -8.2); door.castShadow = true; g.add(door);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(2, 0.3, 12, 32), mat('#c8c8d0', { metal: 0.9, rough: 0.2 })); wheel.position.set(0, 8, -7.4); g.add(wheel);
  for (let k = 0; k < 3; k++) { const sp = box(4, 0.3, 0.3, '#c8c8d0', { metal: 0.9 }); sp.position.set(0, 8, -7.4); sp.rotation.z = k * Math.PI / 3; g.add(sp); }
  const goldM = mat('#f2b632', { metal: 0.9, rough: 0.25, em: '#6a4000', ei: 0.4 });
  let n = 0; for (let lvl = 0; lvl < 5; lvl++) for (let x = -5 + lvl; x <= 5 - lvl; x += 1.1) for (let z = -2 + lvl * 0.5; z <= 2 - lvl * 0.5; z += 1.4) { const b = box(1, 0.5, 1.3, null, { material: goldM, r: 0.05 }); at(b, x, 0.25 + lvl * 0.5, z, rnd(n++) * 0.2); g.add(b); }
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const st = box(3, 0.5, 1.4, null, { material: goldM }); at(st, s * 9, 0.25 + k * 0.5, -4, 0.2 * s); g.add(st); }
  const pl = new THREE.PointLight('#ffcf60', 120, 20, 1.4); pl.position.set(0, 5, 4); g.add(pl);
  return { bg };
});

// COURTROOM
set('court', g => {
  const bg = new THREE.Color('#2a1a14');
  g.add(new THREE.HemisphereLight('#ffe8d0', '#3a2018', 0.8)); sunLight(g, '#ffe0b8', 1.8, [8, 24, 16], 22);
  g.add(at(box(40, 0.5, 40, '#6a4028', { sharp: true }), 0, -0.25, 0));
  const wall = box(40, 22, 0.5, '#8a5a38', { sharp: true }); at(wall, 0, 11, -10); g.add(wall);
  for (let i = -4; i <= 4; i++) g.add(at(box(0.5, 22, 0.8, '#6a4028', { sharp: true }), i * 4.5, 11, -9.6));
  const emb = new THREE.Mesh(new THREE.CircleGeometry(2.4, 32), mat('#f2c14e', { metal: 0.7, rough: 0.3 })); emb.position.set(0, 15, -9.4); g.add(emb);
  const bench = box(14, 5, 3, '#5a3420'); at(bench, 0, 2.5, -4); g.add(bench); g.add(at(box(14.6, 0.5, 3.6, '#7a4a2c'), 0, 5.2, -4));
  const plaque = textPlane('СУД', 3, 1, { size: 100, bg: '#2a1a10', color: '#f2c14e' }); at(plaque, 0, 3.2, -2.45); g.add(plaque);
  for (const s of [-1, 1]) { const pole = box(0.25, 9, 0.25, '#c8a040'); at(pole, s * 9, 4.5, -8); g.add(pole); const fl = box(2.6, 3.4, 0.1, s > 0 ? '#2a5ac8' : '#c83a3a'); at(fl, s * 9 + 1.4 * s, 7, -8); g.add(fl); }
  const doc = textPlane('ПРИГОВОР:\n10 ЛЕТ', 2, 1.4, { size: 70, bg: '#f4efe2', color: '#c8323f', ph: 360 }); doc.rotation.x = -Math.PI / 2; at(doc, 3, 5.47, -3.6); doc.rotation.x = -Math.PI / 2; g.add(doc);
  return { bg };
});

// HERO ROOM (night)
set('room', g => {
  const bg = new THREE.Color('#141428');
  g.add(new THREE.HemisphereLight('#8a9aff', '#2a1a30', 0.6)); sunLight(g, '#ffd8a0', 1.0, [6, 14, 10], 15);
  g.add(at(box(30, 0.5, 30, '#6a4a3a', { sharp: true }), 0, -0.25, 0)); g.add(at(box(30, 14, 0.5, '#4a5a8a', { sharp: true }), 0, 7, -6));
  g.add(at(box(0.5, 14, 30, '#42527e', { sharp: true }), -9, 7, 0));
  const bed = box(7, 1.6, 4, '#3a4a7a'); at(bed, -1, 0.8, -3.5); g.add(bed); g.add(at(box(7, 0.6, 4, '#e8e8f0'), -1, 1.9, -3.5)); g.add(at(box(2, 0.6, 3, '#f4f4f4'), -3.6, 2.4, -3.5));
  const win = box(5, 4, 0.2, '#1a2050', { em: '#2a3a8a', ei: 0.6, sharp: true }); at(win, 3.5, 8, -5.7); g.add(win);
  for (const [w, h, x, y] of [[5.4, 0.3, 3.5, 10], [5.4, 0.3, 3.5, 6], [0.3, 4.3, 1, 8], [0.3, 4.3, 6, 8], [0.2, 4, 3.5, 8]]) g.add(at(box(w, h, 0.4, '#e8e0d0', { sharp: true }), x, y, -5.6));
  const eyeG = glow('#ff3020', 4); eyeG.position.set(4.5, 8.6, -5.5); g.add(eyeG);
  const poster = textPlane('ТАНЦЫ =\nТЮРЬМА', 3, 3.6, { size: 80, bg: '#c8323f', color: '#fff', ph: 600 }); at(poster, -8.7, 8, 0, Math.PI / 2); g.add(poster);
  const lamp = new THREE.PointLight('#ffcf80', 50, 16, 1.6); lamp.position.set(-5, 6, 2); g.add(lamp);
  const photo = textPlane('', 1.6, 2, { bg: '#e8d8b8' }); at(photo, -2, 6.5, -5.7); g.add(photo);
  return { bg };
});

// GARAGE (exterior + interior)
set('garageExt', g => {
  const bg = skyTex('#0a0c24', '#2a2050', '#5a3a6a');
  g.add(new THREE.HemisphereLight('#8a9aff', '#2a2040', 1.0)); sunLight(g, '#aac0ff', 1.3, [-20, 40, 30], 40);
  g.add(at(box(200, 1, 200, '#3a4a3a', { sharp: true }), 0, -0.5, 0)); g.add(at(box(14, 0.1, 30, '#4a4a52', { sharp: true }), 0, 0.03, 10));
  const house = box(16, 10, 12, '#c8b8a0', { sharp: true }); at(house, -14, 5, -6); g.add(house);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(12, 6, 4), mat('#6a3a3a')); roof.rotation.y = Math.PI / 4; roof.position.set(-14, 13, -6); roof.castShadow = true; g.add(roof);
  for (const x of [-18, -10]) g.add(at(box(3, 3, 0.2, '#ffd890', { em: '#ffb050', ei: 0.8, sharp: true }), x, 6, 0.05));
  const gar = box(14, 8, 12, '#b8a890', { sharp: true }); at(gar, 4, 4, -6); g.add(gar);
  g.add(at(box(15, 0.8, 13, '#5a3030', { sharp: true }), 4, 8.4, -6));
  const door = box(10, 6, 0.3, '#d8d0c0', { sharp: true }); at(door, 4, 3.2, 0.1); g.add(door);
  for (let k = 0; k < 5; k++) g.add(at(box(10, 0.1, 0.35, '#b0a898', { sharp: true }), 4, 0.8 + k * 1.2, 0.2));
  const slit = box(10, 0.18, 0.2, '#ffe8a0', { em: '#ffd070', ei: 3, sharp: true }); at(slit, 4, 0.25, 0.25); g.add(slit);
  const sg = new THREE.PointLight('#ffd070', 40, 10, 1.5); sg.position.set(4, 0.4, 1.5); g.add(sg);
  for (let i = 0; i < 4; i++) { const t = tree(1.2); t.position.set(-30 + i * 22, 0, -22); g.add(t); }
  for (let i = 0; i < 60; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.4, 6, 4), new THREE.MeshBasicMaterial({ color: '#fff' })); s.position.set(-150 + rnd(i) * 300, 60 + rnd(i + 9) * 100, -200); g.add(s); }
  return { bg, door };
});
set('garage', g => {
  const bg = new THREE.Color('#1a1418');
  g.add(new THREE.HemisphereLight('#ffe8d0', '#2a1a20', 0.55));
  const top = new THREE.SpotLight('#ffe8c0', 600, 40, 0.8, 0.5, 1.4); top.position.set(0, 12, 2); top.target.position.set(0, 0, 0); top.castShadow = true; top.shadow.mapSize.set(1024, 1024); g.add(top, top.target);
  g.add(at(box(30, 0.5, 30, '#5a5a60', { sharp: true }), 0, -0.25, 0));
  g.add(at(box(30, 14, 0.5, '#8a7a6a', { sharp: true }), 0, 7, -8)); for (const s of [-1, 1]) g.add(at(box(0.5, 14, 30, '#7a6a5a', { sharp: true }), s * 11, 7, 0));
  g.add(at(box(30, 0.5, 30, '#5a4a40', { sharp: true }), 0, 13, 0));
  // car
  const car = new THREE.Group(); car.position.set(-5, 0, -3); car.rotation.y = 0.5; g.add(car);
  car.add(at(box(4, 1.6, 8, '#3a6ad0', { r: 0.4, metal: 0.3, rough: 0.4 }), 0, 1.4, 0)); car.add(at(box(3.6, 1.4, 4, '#2a4aa0', { r: 0.4 }), 0, 2.8, -0.5));
  car.add(at(box(3.4, 1.1, 0.1, '#9fd8ff', { op: 0.7 }), 0, 2.9, 1.55));
  for (const [x, z] of [[-2, 2.6], [2, 2.6], [-2, -2.6], [2, -2.6]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.6, 16), mat('#111')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.8, z); car.add(w); }
  const bench = box(6, 3, 2, '#7a5030'); at(bench, 6, 1.5, -6.5); g.add(bench);
  for (let i = 0; i < 5; i++) g.add(at(box(0.3, 1.6, 0.1, '#9a9aa8', { metal: 0.7 }), 3.8 + i * 1, 6, -7.7));
  // window to the outside (for the eye)
  const win = box(5, 3.4, 0.2, '#0a0c24', { sharp: true }); at(win, 5, 8, -7.7); g.add(win);
  for (const [w, h, x, y] of [[5.4, 0.3, 5, 9.7], [5.4, 0.3, 5, 6.3], [0.3, 3.7, 2.5, 8], [0.3, 3.7, 7.5, 8], [0.2, 3.4, 5, 8]]) g.add(at(box(w, h, 0.4, '#c8c0b0', { sharp: true }), x, y, -7.6));
  // disco ball + colored lights
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 1), mat('#e8e8f0', { metal: 1, rough: 0.15 })); ball.position.set(0, 11, 0); g.add(ball);
  const dl = [new THREE.PointLight('#ff3aa0', 60, 20, 1.5), new THREE.PointLight('#3ad0ff', 60, 20, 1.5)]; dl[0].position.set(-4, 8, 3); dl[1].position.set(4, 8, 3); g.add(...dl);
  const eye = new THREE.Group(); eye.position.set(5, 8, -16); g.add(eye);
  const eb = new THREE.Mesh(new THREE.SphereGeometry(3.2, 32, 16), new THREE.MeshStandardMaterial({ color: '#ff3020', emissive: '#ff2010', emissiveIntensity: 3 })); eye.add(eb);
  const eg = glow('#ff3a20', 18); eg.position.z = 2; eye.add(eg);
  const el = new THREE.PointLight('#ff3020', 0, 40, 1.2); el.position.set(5, 8, -6); g.add(el);
  const claw = new THREE.Group(); claw.position.set(0, 30, 0); g.add(claw);
  const arm = box(4, 18, 4, '#8a92a6', { metal: 0.4, rough: 0.45 }); arm.position.y = 9; claw.add(arm);
  const cb = box(5, 2.5, 5, '#161b30'); claw.add(cb);
  const fingers = []; for (let f = 0; f < 3; f++) { const fg = new THREE.Group(); const a = (f / 3) * Math.PI * 2; fg.position.set(Math.cos(a) * 1.8, -1, Math.sin(a) * 1.8); fg.rotation.y = -a; const seg = box(1, 4, 1, '#8a92a6', { metal: 0.6 }); seg.position.y = -2; fg.add(seg); const tip = box(0.9, 2, 0.9, '#f2b632'); tip.position.set(-0.6, -4.2, 0); tip.rotation.z = 0.6; fg.add(tip); claw.add(fg); fingers.push(fg); }
  return { bg, ball, dl, top, eye, eb, el, claw, fingers };
});

// DANCE HALL inside robot
set('hall', g => {
  const bg = new THREE.Color('#0c0a1a');
  g.add(new THREE.HemisphereLight('#a08aff', '#1a1030', 0.5));
  const tiles = []; for (let x = -6; x < 6; x++) for (let z = -6; z < 4; z++) { const m = new THREE.MeshStandardMaterial({ color: '#222', emissive: '#ff3aa0', emissiveIntensity: 0.6 }); const t = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.3, 2.9), m); t.position.set(x * 3 + 1.5, -0.15, z * 3 + 1.5); t.receiveShadow = true; g.add(t); tiles.push(t); }
  g.add(at(box(40, 18, 0.5, '#1a1630', { sharp: true }), 0, 9, -18));
  const sign = textPlane('ВНУТРИ РОБОТА\nТАНЦЕВАЛЬНЫЙ ЗАЛ', 12, 3, { size: 70, bg: '#1e1a40', color: '#7afff0', glow: true, pw: 1024, ph: 256 }); at(sign, 0, 13, -17.6); g.add(sign);
  const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6, 1), mat('#e8e8f0', { metal: 1, rough: 0.12 })); ball.position.set(0, 14, -4); g.add(ball);
  const spots = []; for (let i = 0; i < 4; i++) { const s = new THREE.SpotLight(['#ff3aa0', '#3ad0ff', '#f2c14e', '#7aff7a'][i], 900, 50, 0.35, 0.6, 1.3); s.position.set(-12 + i * 8, 16, 6); s.target.position.set(0, 0, -4); s.castShadow = i < 2; g.add(s, s.target); spots.push(s); }
  return { bg, tiles, ball, spots };
});

// ---------- overlay helpers (SVG) ----------
const OV = document.getElementById('ov');
function stampCard(title, sub, k, opt = {}) {
  const sc = 0.6 + 0.4 * easeOut(clamp(k)); const op = clamp(k * 3);
  return `<g transform="translate(540 ${opt.y || 760}) rotate(${opt.rot ?? -4}) scale(${sc})" opacity="${op}">
   <rect x="-330" y="-230" width="660" height="460" rx="12" fill="#f4efe2" stroke="#1a1018" stroke-width="6"/>
   <text x="0" y="-150" font-family="Inter" font-weight="900" font-size="46" text-anchor="middle" fill="#1a1018">${title}</text>
   ${[0, 1, 2, 3].map(i => `<rect x="-250" y="${-110 + i * 38}" width="${500 - i * 60}" height="14" rx="7" fill="#c8c0b0"/>`).join('')}
   ${sub ? `<g transform="translate(60 120) rotate(-12) scale(${lerp(2, 1, easeOut(clamp((k - 0.35) * 4)))})" opacity="${clamp((k - 0.35) * 6)}"><rect x="-230" y="-62" width="460" height="124" rx="10" fill="none" stroke="#d22a3a" stroke-width="12"/><text x="0" y="30" font-family="Inter" font-weight="900" font-size="84" text-anchor="middle" fill="#d22a3a">${sub}</text></g>` : ''}
  </g>`;
}
function counterCard(label, num, k) { const op = clamp(k * 4); const digits = String(num).split('');
  return `<g transform="translate(540 360)" opacity="${op}"><rect x="-300" y="-200" width="600" height="360" rx="24" fill="#3a2418" stroke="#1a0c08" stroke-width="10"/><text x="0" y="-110" font-family="Inter" font-weight="900" font-size="48" text-anchor="middle" fill="#f4e0c0">${label}</text>
  ${digits.map((d, i) => `<g transform="translate(${(i - (digits.length - 1) / 2) * 116} 40)"><rect x="-50" y="-80" width="100" height="160" rx="10" fill="#f4efe2"/><line x1="-50" y1="0" x2="50" y2="0" stroke="#3a2418" stroke-width="4"/><text x="0" y="40" font-family="Inter" font-weight="900" font-size="120" text-anchor="middle" fill="#1a1018">${d}</text></g>`).join('')}</g>`; }
function blueprint(k, t, goal) { const op = clamp(k * 4); const dr = clamp(k * 1.6);
  const L = (d) => `<path d="${d}" fill="none" stroke="#e8f4ff" stroke-width="6" stroke-dasharray="3000" stroke-dashoffset="${3000 * (1 - dr)}" stroke-linejoin="round"/>`;
  let grid = ''; for (let i = 0; i < 22; i++) grid += `<line x1="${i * 50}" y1="0" x2="${i * 50}" y2="1920" stroke="#5a8ad8" stroke-width="1.5" opacity="0.5"/>`; for (let i = 0; i < 40; i++) grid += `<line x1="0" y1="${i * 50}" x2="1080" y2="${i * 50}" stroke="#5a8ad8" stroke-width="1.5" opacity="0.5"/>`;
  return `<g opacity="${op}"><rect width="1080" height="1920" fill="#1e4a9a"/>${grid}
   <text x="80" y="200" font-family="Inter" font-weight="900" font-size="64" fill="#e8f4ff">ПРОЕКТ «UNIT 40»</text>
   <text x="80" y="270" font-family="Inter" font-weight="700" font-size="40" fill="#bfe0ff">высота: 40 этажей</text>
   ${L('M390 420 L690 420 L690 640 L390 640 Z M440 470 L640 470 L640 590 L440 590 Z')}<circle cx="540" cy="530" r="${36 * dr}" fill="#ff5a4a"/>
   ${L('M300 660 L780 660 L800 1080 L280 1080 Z M240 680 L160 1000 L190 1180 M840 680 L920 1000 L890 1180 M380 1080 L380 1500 L320 1540 M700 1080 L700 1500 L760 1540')}
   <rect x="80" y="1560" width="920" height="${goal ? 250 : 130}" rx="16" fill="#0e2a66" stroke="#e8f4ff" stroke-width="4"/>
   <text x="120" y="1645" font-family="Inter" font-weight="900" font-size="52" fill="#ffd84a">ГЛ. ИНЖЕНЕР: ПАПА</text>
   ${goal ? `<text x="120" y="1740" font-family="Inter" font-weight="900" font-size="44" fill="#7affb0" opacity="${clamp((k - 0.3) * 5)}">ЦЕЛЬ: НАЙТИ ТАНЦОРА ЛУЧШЕ МЕНЯ</text>` : ''}</g>`; }

// ---------- camera helpers ----------
function camAt(p, l, shake = 0, t = 0) { camera.position.set(p[0] + Math.sin(t * 31) * shake, p[1] + Math.sin(t * 27 + 1) * shake, p[2]); camera.lookAt(l[0], l[1], l[2]); }
function camLerp(a, b, la, lb, k, shake = 0, t = 0) { camAt([lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)], [lerp(la[0], lb[0], k), lerp(la[1], lb[1], k), lerp(la[2], lb[2], k)], shake, t); }
function orbit(cx, cy, cz, r, h, ang, ly) { camera.position.set(cx + Math.sin(ang) * r, h, cz + Math.cos(ang) * r); camera.lookAt(cx, ly, cz); }
function place(c, g, x, z, ry = 0, s = 1) { put(g, c.root); c.root.position.set(x, 0, z); c.root.rotation.set(0, ry, 0); c.root.scale.setScalar(s); c.root.visible = true; }
function robotWalk(rob, t, speed = 1) { rob.pose({ armZ: [0.2, 0.2], armX: [Math.sin(t * 2 * speed) * 0.3, -Math.sin(t * 2 * speed) * 0.3] }); rob.legs.forEach((l, i) => { const ph = Math.sin(t * 2 * speed + i * Math.PI); l.rotation.x = ph * 0.25; l.position.y = 34 + Math.max(0, ph) * 3; }); rob.body.position.y = 34 + Math.abs(Math.sin(t * 2 * speed)) * 1; }
const stomp = (t, speed = 1) => { const p = (t * 2 * speed) % Math.PI; return p < 0.25 ? (0.25 - p) * 2.4 : 0; };

// ---------- shots ----------
// ctx: {t, lt, dur, k, beat(sec) }
export const SHOTS = {
  intro(c) { const s = use('city'); put(s.g, ROB.root); ROB.root.position.set(0, 0, -120); ROB.root.rotation.y = 0; ROB.setEye('#ff3020'); mocapRobot(ROB, 's3', MX('s3', c.x, 80, 9.3));
    camLerp([0, 3, 40], [0, 6, 26], [0, 34, -100], [0, 42, -110], ease(c.k), 0, c.t); return ''; },
  city_stamp(c) { const s = use('city'); put(s.g, ROB.root); ROB.root.position.set(0, 0, -130); mocapRobot(ROB, 's3', MX('s3', c.x, 80, 9.3));
    camLerp([60, 120, 90], [50, 110, 70], [0, 20, -60], [0, 20, -70], c.k); return stampCard('ПРИГОВОР № 0421', '10 ЛЕТ', c.lt / 0.9, { y: 820 }); },
  robot_dance_day(c) { const s = use('city'); put(s.g, ROB.root); ROB.root.position.set(0, 0, -90); ROB.setEye('#ff3020'); mocapRobot(ROB, 's3', MX('s3', c.x, 80, 9.3));
    camLerp([4, 6, 48], [0, 10, 36], [0, 38, -90], [0, 44, -90], c.k); return ''; },
  robot_low(c) { const s = use('city'); put(s.g, ROB.root); ROB.root.position.set(0, 0, -60); mocapRobot(ROB, 's3', MX('s3', c.x, 80, 9.3));
    camLerp([6, 1.5, 10], [4, 2, 4], [0, 50, -60], [0, 62, -60], ease(c.k)); return ''; },
  eye_close(c) { const s = use('city'); put(s.g, ROB.root); ROB.root.position.set(0, 0, -60); ROB.pose({ look: Math.sin(c.t * 1.5) * 0.15 }); ROB.setEye('#ff3020');
    const ey = new THREE.Vector3(); ROB.eye.getWorldPosition(ey);
    camLerp([ey.x + 4, ey.y + 1, ey.z + 30], [ey.x + 1, ey.y + 0.5, ey.z + 16], [ey.x, ey.y, ey.z], [ey.x, ey.y, ey.z], ease(c.k)); return ''; },
  scan(c) { const s = use('city'); put(s.g, ROB.root); ROB.root.position.set(0, 0, -120); ROB.pose({ look: Math.sin(c.lt * 1.2) * 0.6, nod: 0.35 });
    if (!s.scanL) { s.scanL = new THREE.SpotLight('#ff2a1a', 4000, 260, 0.12, 0.5, 1.2); s.scanL.castShadow = false; s.g.add(s.scanL, s.scanL.target); }
    const ey = new THREE.Vector3(); ROB.eye.getWorldPosition(ey); s.scanL.position.copy(ey); s.scanL.target.position.set(Math.sin(c.lt * 1.2) * 30, 0, -20 + Math.cos(c.lt) * 20); s.scanL.visible = true;
    camLerp([-26, 70, -78], [-22, 66, -70], [0, 8, -20], [0, 6, -10], c.k); return ''; },
  busstop(c) { const s = use('bus'); if (s.scanL) s.scanL.visible = false; const D = CH.dancer; place(D, s.g, -8, 5, 0.15);
    const grabT = c.dur - 1.5; const b = c.beat;
    if (c.lt < grabT) { danceKF(D, 'bug', b); D.setFace('happy'); mocapPose(D, 's2', ct('s2', c.song), { noYaw: true }); } else { resetPose(D); DANCES_shock(D); D.setFace('shock'); }
    put(s.g, ROB.root); ROB.root.position.set(-30, 0, -70); ROB.pose({ look: 0.5, nod: 0.3, armX: [0, -1.1], armZ: [0.15, 0.15], elX: [-0.4, -0.6] }); ROB.setEye('#ff3020');
    if (!s.claw) { s.claw = SETS.garage.claw.clone(true); s.g.add(s.claw); }
    const gk = clamp((c.lt - grabT) / 1.0); s.claw.visible = c.lt > grabT - 0.6; s.claw.position.set(-8, lerp(30, 9.5, easeOut(clamp((c.lt - grabT + 0.6) / 0.7))) + (gk > 0.6 ? (gk - 0.6) * 40 : 0), 5);
    if (gk > 0.6) D.root.position.y = (gk - 0.6) * 40;
    camLerp([-8, 3.8, 22], [-8, 4.2, 19], [-8, 3.6, 3], [-8, 5, 3], c.k, c.lt > grabT ? 0.15 : 0, c.t); return ''; },
  windows(c) { const s = use('windows'); const ppl = [CROWD[0], CROWD[1], CROWD[2], CROWD[3], CROWD[4], CROWD[5]];
    ppl.forEach((p, i) => { const [x, y] = s.wins[i]; place(p, s.g, x, -2.5, 0, 0.9); p.root.position.y = y - 4.4; mocapPose(p, 's2', ct('s2', c.song), { noYaw: true }); });
    camLerp([0, 12, 34], [0, 12, 28], [0, 12, 0], [0, 12, 0], c.k); return ''; },
  freezer(c) { const s = use('freezer'); place(CH.chef1, s.g, -2.4, 0, 0.25); place(CH.chef2, s.g, 2.4, -0.5, -0.25); mocapPose(CH.chef1, 's2', ct('s2', c.song), { noYaw: true }); mocapPose(CH.chef2, 's2', ct('s2', c.song), { noYaw: true });
    CH.chef1.setFace('laugh'); orbit(0, 0, 0, 24, 6, lerp(-0.3, 0.25, c.k), 3.6); return ''; },
  vault(c) { const s = use('vault'); place(CH.guard, s.g, 0, 0, 0); CH.guard.root.position.y = 2.4; mocapPose(CH.guard, 's2', ct('s2', c.song), { noYaw: true });
    camLerp([0, 4, 26], [4, 6, 21], [0, 5, 0], [0, 5.5, 0], ease(c.k)); return ''; },
  court(c) { const s = use('court'); place(CH.judge, s.g, 0, -6.5, 0); mocapPose(CH.judge, 's2', ct('s2', c.song), { noYaw: true }); CH.judge.root.position.y = 3.6;
    camLerp([0, 8, 15], [-1.5, 8.5, 12], [0, 8, -6], [0, 8.5, -6], c.k); return ''; },
  room_sad(c) { const s = use('room'); const h = CH.hero; place(h, s.g, -1, -2, 0.2); resetPose(h); h.setFace('sad'); h.hips.position.y = 1.2; h.legL.rotation.x = -1.4; h.legR.rotation.x = -1.4; h.torso.rotation.x = 0.25; h.neck.rotation.x = 0.35; h.armL.rotation.x = -0.6; h.armR.rotation.x = -0.6; h.root.position.y = 1.4;
    camLerp([4, 6, 20], [3, 6, 17], [-1, 4, -2], [-1, 4.2, -2], c.k); return counterCard('ДНЕЙ БЕЗ ТАНЦЕВ:', '5844', (c.lt - 0.5) / 0.4); },
  blueprint(c) { const s = use('room'); camAt([0, 6, 12], [0, 5, 0]); return blueprint(c.lt / 1.2, c.t, false); },
  garage_ext(c) { const s = use('garageExt'); const d = CH.dad; place(d, s.g, lerp(-4, 4, clamp(c.k * 1.4)), lerp(10, 1.5, clamp(c.k * 1.4)), lerp(-0.6, Math.PI, clamp(c.k * 1.4 - 0.5)) ); if (c.k < 0.75) dance(d, 'walk', c.t); else resetPose(d); d.setFace('smile');
    if (s.crackL) s.crackL.visible = false; camLerp([-10, 7, 34], [-6, 6, 30], [2, 4, 0], [3, 4, 0], c.k); return ''; },
  peek(c) { const s = use('garageExt'); const h = CH.hero; place(h, s.g, 6, 6, 0.25); dance(h, 'idle', c.t); h.setFace('amazed'); h.torso.rotation.x = 0.12; CH.dad.root.visible = false;
    if (!s.crackL) { s.crackL = new THREE.SpotLight('#ffcf70', 140, 14, 0.2, 0.85, 1.2); s.crackL.position.set(6.6, 5.0, 11); s.crackL.target.position.set(6.1, 4.6, 6); s.g.add(s.crackL, s.crackL.target); }
    s.crackL.visible = true;
    camLerp([7.6, 4.9, 14.5], [7.1, 4.8, 12.5], [6.1, 4.5, 6], [6.1, 4.6, 6], c.k); return ''; },
  dad_dance(c) { const s = use('garage'); const d = CH.dad; place(d, s.g, 0, 0, 0); CH.hero.root.visible = false; mocapPose(d, 's3', ct('s3', c.song), { noYaw: true }); d.setFace('happy');
    s.ball.rotation.y = c.t * 2; s.dl[0].intensity = 60 + 40 * Math.sin(c.t * 8); s.dl[1].intensity = 60 + 40 * Math.cos(c.t * 8); s.eye.visible = false; s.el.intensity = 0; s.claw.visible = false;
    orbit(0, 0, 0, 18, 5, lerp(-0.45, 0.45, c.k), 3.8); return ''; },
  shake(c) { const s = use('garage'); const d = CH.dad; place(d, s.g, 0, 0, 0); dance(d, 'shock', c.t); d.setFace('scared'); s.eye.visible = false; s.claw.visible = false;
    s.ball.rotation.y = c.t * 2; s.ball.position.x = Math.sin(c.t * 20) * 0.3; camLerp([2, 5, 16], [1, 5, 15], [0, 4, 0], [0, 4, 0], c.k, 0.35, c.t); return ''; },
  eye_window(c) { const s = use('garage'); const d = CH.dad; place(d, s.g, 0, 0, -0.4); dance(d, 'shock', c.t); d.setFace('scared'); d.neck.rotation.y = -0.6; s.claw.visible = false;
    s.eye.visible = true; s.eye.position.set(5, 8, lerp(-14, -10.5, easeOut(clamp(c.lt / 0.8)))); s.el.intensity = lerp(0, 220, clamp(c.lt / 0.8)); s.top.intensity = 250;
    camLerp([-5, 5, 16], [-4, 6, 12], [3, 6, -6], [4, 7, -7], ease(c.k), 0.08, c.t); return ''; },
  claw(c) { const s = use('garage'); const d = CH.dad; place(d, s.g, 0, 0, 0); dance(d, 'shield', c.t); d.setFace('scared'); s.eye.visible = true; s.el.intensity = 220;
    s.claw.visible = true; s.claw.position.set(0, lerp(26, 10.5, easeOut(clamp(c.lt / 1.4))), 0); s.fingers.forEach(f => f.rotation.z = 0.55);
    camLerp([4, 3, 17], [3.5, 3, 15], [0, 7, 0], [0, 8, 0], c.k, 0.12, c.t); return ''; },
  hero_step(c) { const s = use('garage'); const h = CH.hero, d = CH.dad; place(d, s.g, 0, -2, 0); dance(d, 'shock', c.t); d.setFace('scared'); place(h, s.g, lerp(5, 0.4, easeOut(clamp(c.lt / 0.9))), 1.5, Math.PI); if (c.lt < 0.9) dance(h, 'walk', c.t); else dance(h, 'idle', c.t); h.setFace('determined');
    s.claw.visible = true; s.claw.position.set(0, 10.5, -1); s.el.intensity = 220;
    camLerp([3, 8, 17], [2.5, 8, 15], [0, 4.5, -1], [0, 5, -1], c.k); return ''; },
  hero_dance(c) { const s = use('garage'); const h = CH.hero, d = CH.dad; place(d, s.g, -3, -3, 0.4); dance(d, 'shock', c.t); d.setFace('amazed'); place(h, s.g, 0.4, 1.5, 0); mocapPose(h, 's5', ct('s5', c.song), { noYaw: true }); h.setFace(c.lt < 2.5 ? 'determined' : 'happy');
    s.claw.visible = true; s.claw.position.set(0, 12, -1); s.el.intensity = 160; s.ball.rotation.y = c.t * 3; s.dl[0].intensity = 80 + 60 * Math.sin(c.t * 8); s.dl[1].intensity = 80 + 60 * Math.cos(c.t * 8);
    orbit(0.4, 0, 1.5, lerp(19, 15, c.k), lerp(3.5, 4.5, c.k), lerp(-0.4, 0.4, c.k), 3.6); return ''; },
  eye_green(c) { const s = use('city'); put(s.g, ROB.root); ROB.root.position.set(0, 0, -60); ROB.pose({ nod: 0.3 }); const bl = c.lt > 1.2 && c.lt < 1.45; const g = c.lt > 1.7;
    ROB.setEye(g ? '#30ff70' : '#ff3020'); ROB.eye.scale.y = bl ? 0.05 : 1; scene.background = SETS.cityN.bg;
    const ey = new THREE.Vector3(); ROB.eye.getWorldPosition(ey); camLerp([ey.x, ey.y - 1, ey.z + 22], [ey.x, ey.y - 0.5, ey.z + 15], [ey.x, ey.y, ey.z], [ey.x, ey.y, ey.z], ease(c.k)); ROB.eye.scale.y = bl ? 0.05 : 1; return ''; },
  robot_dance(c) { const s = use('cityN'); put(s.g, ROB.root); ROB.eye.scale.y = 1; ROB.root.position.set(0, 0, -80); ROB.setEye('#30ff70'); mocapRobot(ROB, 's5', ct('s5', c.song));
    camLerp([0, 5, 70], [8, 10, 52], [0, 38, -80], [0, 44, -80], c.k, 0, c.t); return ''; },
  dad_goal(c) { use('room'); camAt([0, 6, 12], [0, 5, 0]); return blueprint(Math.min(1, 0.62 + c.lt * 0.25), c.t, true); },
  hall(c) { const s = use('hall'); s.tiles.forEach((t, i) => { const on = ((i + Math.floor(c.beat)) % 3) === 0; t.material.emissive.set(['#ff3aa0', '#3ad0ff', '#f2c14e', '#7aff7a'][(i + Math.floor(c.beat / 2)) % 4]); t.material.emissiveIntensity = on ? 1.4 : 0.15; });
    s.ball.rotation.y = c.t; s.spots.forEach((sp, i) => sp.target.position.set(Math.sin(c.t * 1.3 + i) * 8, 0, -4 + Math.cos(c.t + i) * 5));
    const ppl = [CH.dancer, ...CROWD.slice(0, 9)]; ppl.forEach((p, i) => { place(p, s.g, (i % 5 - 2) * 4.2, -2 - Math.floor(i / 5) * 5 + (i % 2), 0); const cl = ['s6', 's2', 's6'][i % 3]; mocapPose(p, cl, MX(cl, c.x, 113.25, BEATFROM(cl, cl === 's6' ? 0 : 8)), { noYaw: true }); });
    camLerp([0, 7, 26], [4, 8, 21], [0, 3.5, -4], [0, 3.5, -4], c.k); return ''; },
  party(c) { const s = use('cityN'); put(s.g, ROB.root); ROB.root.position.set(0, 0, -110); ROB.setEye('#30ff70'); mocapRobot(ROB, 's6', MX('s6', c.x, 113.25, BEATFROM('s6', 0)));
    const ppl = CROWD.slice(0, 14); ppl.forEach((p, i) => { place(p, s.g, (i % 7 - 3) * 3.4 + (Math.floor(i / 7) % 2) * 1.5, 6 - Math.floor(i / 7) * 5, 0); mocapPose(p, 's6', MX('s6', c.x, 113.25, BEATFROM('s6', 0)), { noYaw: true }); });
    camLerp([0, 4, 32], [0, 7, 26], [0, 10, -20], [0, 22, -40], ease(c.k)); return ''; },
  finale(c) { const s = use('cityN'); put(s.g, ROB.root); ROB.root.position.set(0, 0, -110); mocapRobot(ROB, 's6', MX('s6', c.x, 113.25, BEATFROM('s6', 0)));
    CROWD.forEach(p => p.root.visible = false); const h = CH.hero, d = CH.dad; place(h, s.g, 2.2, 6, -0.3); place(d, s.g, -2.2, 6, 0.3);
    const half = c.lt < c.dur * 0.5; mocapPose(h, 's6', MX('s6', c.x, 113.25, BEATFROM('s6', 0)), { noYaw: true }); mocapPose(d, 's6', MX('s6', c.x, 113.25, BEATFROM('s6', 0)), { noYaw: true }); h.setFace('happy'); d.setFace(half ? 'happy' : 'smirk');
    camLerp([0, 5, 30], [0, 5.5, 25], [0, 4.5, 6], [0, 5, 6], c.k); return ''; },
};
function DANCES_shock(c) { c.armL.rotation.z = -0.8; c.armR.rotation.z = 0.8; c.armL.rotation.x = -0.6; c.armR.rotation.x = -0.6; }
export function hideAll() { for (const c of [...Object.values(CH), ...CROWD]) c.root.visible = false; }

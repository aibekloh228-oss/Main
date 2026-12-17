import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const W = 1080, H = 1920;
export const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(38, W / H, 0.1, 3000);

// ---------- helpers ----------
const geoCache = {};
export function rbox(w, h, d, r = 0.08) { const k = `${w}_${h}_${d}_${r}`; return geoCache[k] || (geoCache[k] = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) )); }
const matCache = {};
export function mat(color, o = {}) { const k = color + JSON.stringify(o); if (matCache[k]) return matCache[k];
  return matCache[k] = new THREE.MeshStandardMaterial({ color, roughness: o.rough ?? 0.75, metalness: o.metal ?? 0, emissive: o.em || '#000', emissiveIntensity: o.ei ?? 1, transparent: !!o.op, opacity: o.op ?? 1 }); }
export function box(w, h, d, color, o = {}) { const m = new THREE.Mesh(o.sharp ? new THREE.BoxGeometry(w, h, d) : rbox(w, h, d, o.r ?? 0.06), o.material || mat(color, o)); m.castShadow = o.cast ?? true; m.receiveShadow = true; return m; }
export function at(m, x, y, z, ry = 0) { m.position.set(x, y, z); m.rotation.y = ry; return m; }
export function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
export const easeOut = k => 1 - Math.pow(1 - k, 3);

// ---------- faces ----------
const faceCache = {};
export function faceTex(skin, ex = 'smile', extra = {}) {
  const key = skin + ex + JSON.stringify(extra); if (faceCache[key]) return faceCache[key];
  return faceCache[key] = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = skin; g.fillRect(0, 0, w, h);
    const eye = (x, y, closed, wide) => {
      if (closed) { g.strokeStyle = '#1a1018'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.arc(x, y + 6, 16, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); return; }
      g.fillStyle = '#1a1018'; g.beginPath(); g.ellipse(x, y, wide ? 17 : 13, wide ? 22 : 19, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 4, y - 7, wide ? 6 : 5, 0, Math.PI * 2); g.fill();
    };
    const brow = (x, y, a) => { g.strokeStyle = extra.browCol || '#2a1a14'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 20, y + a); g.lineTo(x + 20, y - a); g.stroke(); };
    const closed = ex === 'happy' || ex === 'laugh' || ex === 'sleep';
    const wide = ex === 'shock' || ex === 'scared' || ex === 'amazed';
    eye(88, 118, closed, wide); eye(168, 118, closed, wide);
    const ba = { angry: -8, sad: 8, scared: 8, shock: 0, determined: -6 }[ex] ?? 0;
    const by = wide ? 72 : 82;
    brow(88, by, ba); brow(168, by, -ba);
    if (extra.glasses) { g.strokeStyle = '#2a2a2a'; g.lineWidth = 7; g.beginPath(); g.arc(88, 118, 30, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(168, 118, 30, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(118, 118); g.lineTo(138, 118); g.stroke(); }
    if (extra.shades) { g.fillStyle = '#111'; g.fillRect(52, 98, 72, 40); g.fillRect(132, 98, 72, 40); g.fillRect(120, 108, 16, 8); }
    g.fillStyle = 'rgba(255,110,110,0.35)'; g.beginPath(); g.ellipse(64, 160, 18, 10, 0, 0, 7); g.ellipse(192, 160, 18, 10, 0, 0, 7); g.fill();
    if (extra.mustache) { g.fillStyle = extra.mustache; g.beginPath(); g.ellipse(108, 172, 26, 12, 0.2, 0, 7); g.ellipse(148, 172, 26, 12, -0.2, 0, 7); g.fill(); }
    g.strokeStyle = '#3a1a1a'; g.lineWidth = 8; g.lineCap = 'round'; g.fillStyle = '#5a1a24';
    const mo = {
      smile: () => { g.beginPath(); g.arc(128, 168, 30, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); },
      happy: () => { g.beginPath(); g.moveTo(92, 168); g.quadraticCurveTo(128, 222, 164, 168); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(100, 168, 56, 9); },
      laugh: () => { g.beginPath(); g.moveTo(88, 166); g.quadraticCurveTo(128, 236, 168, 166); g.closePath(); g.fill(); g.fillStyle = '#e8687a'; g.beginPath(); g.ellipse(128, 198, 18, 9, 0, 0, 7); g.fill(); },
      sad: () => { g.beginPath(); g.arc(128, 210, 28, 1.2 * Math.PI, 1.8 * Math.PI); g.stroke(); },
      shock: () => { g.beginPath(); g.ellipse(128, 190, 16, 22, 0, 0, 7); g.fill(); },
      scared: () => { g.beginPath(); g.ellipse(128, 192, 22, 16, 0, 0, 7); g.fill(); },
      amazed: () => { g.beginPath(); g.ellipse(128, 188, 14, 18, 0, 0, 7); g.fill(); },
      angry: () => { g.beginPath(); g.moveTo(100, 192); g.lineTo(156, 186); g.stroke(); },
      determined: () => { g.beginPath(); g.moveTo(104, 186); g.quadraticCurveTo(128, 180, 156, 182); g.stroke(); },
      neutral: () => { g.beginPath(); g.moveTo(108, 186); g.lineTo(148, 186); g.stroke(); },
      sleep: () => { g.beginPath(); g.moveTo(108, 186); g.lineTo(148, 186); g.stroke(); },
      smirk: () => { g.beginPath(); g.moveTo(104, 190); g.quadraticCurveTo(140, 196, 160, 174); g.stroke(); },
    };
    (mo[ex] || mo.smile)();
  });
}

// ---------- characters (R6-like, rounded) ----------
// opts: skin, shirt, pants, shoes, hat:'chef'|'cop'|'wig'|'cap'|'hair'|'beanie'|'none', hairCol, face, extra(face), badge, apron, coat, robe
export function makeChar(o = {}) {
  const skin = o.skin || '#f2c49b';
  const root = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 2; root.add(hips);
  const torso = new THREE.Group(); hips.add(torso);
  const tb = box(2, 2, 1, o.shirt || '#3a6ad0', { r: 0.12 }); tb.position.y = 1; torso.add(tb);
  if (o.badge) { const b = box(0.36, 0.42, 0.08, o.badge, { metal: 0.6, rough: 0.3 }); b.position.set(-0.5, 1.4, 0.52); torso.add(b); }
  if (o.apron) { const a = box(1.6, 1.9, 0.08, o.apron); a.position.set(0, 0.95, 0.53); torso.add(a); }
  if (o.stripe) { const a = box(2.02, 0.3, 1.02, o.stripe); a.position.set(0, 0.9, 0); torso.add(a); }
  if (o.tie) { const a = box(0.25, 1.2, 0.06, o.tie); a.position.set(0, 1.25, 0.53); torso.add(a); }
  if (o.robe) { const a = box(2.3, 3.6, 1.3, o.robe, { r: 0.15 }); a.position.set(0, 0.3, 0); torso.add(a); }
  if (o.hood) { const a = box(1.5, 0.5, 0.7, o.shirt, { r: 0.2 }); a.position.set(0, 1.95, -0.35); torso.add(a); }
  const neck = new THREE.Group(); neck.position.y = 2; torso.add(neck);
  const headM = [mat(skin), mat(skin), mat(skin), mat(skin), new THREE.MeshStandardMaterial({ map: faceTex(skin, o.face || 'smile', o.extra || {}), roughness: 0.8 }), mat(skin)];
  const head = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), headM); head.castShadow = true; head.position.y = 0.65; neck.add(head);
  const hat = o.hat || 'hair', hc = o.hairCol || '#3a2416';
  const hg = new THREE.Group(); hg.position.y = 0.65; neck.add(hg);
  if (hat === 'hair') { const a = box(1.3, 0.38, 1.3, hc, { r: 0.12 }); a.position.y = 0.55; hg.add(a); const b = box(1.3, 0.7, 0.3, hc, { r: 0.1 }); b.position.set(0, 0.25, -0.55); hg.add(b); }
  if (hat === 'grandpa') { const a = box(1.28, 0.25, 1.28, hc, { r: 0.1 }); a.position.set(0, 0.2, -0.05); hg.add(a); }
  if (hat === 'chef') { const a = box(1.25, 0.3, 1.25, '#fff'); a.position.y = 0.7; hg.add(a); const b = box(1.4, 0.9, 1.4, '#fafafa', { r: 0.3 }); b.position.y = 1.2; hg.add(b); }
  if (hat === 'cop' || hat === 'guard') { const a = box(1.4, 0.35, 1.4, o.hatCol || '#1c2340'); a.position.y = 0.72; hg.add(a); const b = box(1.3, 0.08, 0.5, '#111'); b.position.set(0, 0.56, 0.75); hg.add(b); const c = box(0.25, 0.25, 0.06, '#f2c14e', { metal: 0.6 }); c.position.set(0, 0.75, 0.71); hg.add(c); }
  if (hat === 'wig') { for (let i = 0; i < 7; i++) { const a = box(0.42, 0.42, 0.42, '#f4f0e8', { r: 0.2 }); const ang = (i / 6) * Math.PI; a.position.set(Math.cos(ang) * 0.68, 0.35 - Math.sin(ang) * -0.4 + (i % 2) * 0.05, -0.1); hg.add(a); } const t = box(1.3, 0.35, 1.3, '#f4f0e8', { r: 0.15 }); t.position.y = 0.62; hg.add(t); for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const a = box(0.36, 0.36, 0.36, '#f4f0e8', { r: 0.17 }); a.position.set(s * 0.74, 0.2 - k * 0.36, -0.15); hg.add(a); } }
  if (hat === 'beanie') { const a = box(1.32, 0.55, 1.32, hc, { r: 0.2 }); a.position.y = 0.55; hg.add(a); }
  if (hat === 'cap') { const a = box(1.32, 0.4, 1.32, hc, { r: 0.15 }); a.position.y = 0.6; hg.add(a); const b = box(1.2, 0.08, 0.6, hc); b.position.set(0, 0.45, 0.8); hg.add(b); }
  const mkLimb = (x, y, col, isArm) => { const p = new THREE.Group(); p.position.set(x, y, 0);
    const j = new THREE.Group(); p.add(j);
    if (isArm) { const up = box(0.95, 1.1, 1, col, { r: 0.12 }); up.position.y = -0.2; p.add(up); j.position.y = -0.8;
      const lo = box(0.9, 0.85, 0.95, col, { r: 0.12 }); lo.position.y = -0.35; j.add(lo); const hnd = box(0.88, 0.42, 0.88, skin, { r: 0.16 }); hnd.position.y = -0.95; j.add(hnd); }
    else { const up = box(0.98, 1.05, 1, col, { r: 0.12 }); up.position.y = -0.5; p.add(up); j.position.y = -1.0;
      const lo = box(0.96, 0.75, 0.98, col, { r: 0.12 }); lo.position.y = -0.38; j.add(lo); const sh = box(1.02, 0.32, 1.15, o.shoes || '#222', { r: 0.1 }); sh.position.set(0, -0.84, 0.08); j.add(sh); }
    p.userData.j = j; return p; };
  const sleeve = o.sleeve || o.shirt || '#3a6ad0';
  const armL = mkLimb(-1.48, 1.7, sleeve, true), armR = mkLimb(1.48, 1.7, sleeve, true);
  torso.add(armL, armR);
  const legL = mkLimb(-0.5, 0, o.pants || '#2a2a3a', false), legR = mkLimb(0.5, 0, o.pants || '#2a2a3a', false);
  hips.add(legL, legR);
  const c = { root, hips, torso, neck, head, armL, armR, legL, legR, elbowL: armL.userData.j, elbowR: armR.userData.j, kneeL: legL.userData.j, kneeR: legR.userData.j, faceMat: headM[4], skin, extra: o.extra || {}, face: o.face || 'smile' };
  c.setFace = (ex) => { if (c.face !== ex) { c.face = ex; headM[4].map = faceTex(skin, ex, c.extra); headM[4].needsUpdate = true; } };
  return c;
}
export function resetPose(c) { for (const p of [c.hips, c.torso, c.neck, c.armL, c.armR, c.legL, c.legR, c.elbowL, c.elbowR, c.kneeL, c.kneeR]) p.rotation.set(0, 0, 0); c.hips.position.set(0, 2, 0); }
// ---------- motion capture playback ----------
export const MOCAP = {};
export async function loadMocap(name, url) { MOCAP[name] = await (await fetch(url)).json(); }
const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
function mfr(name, sec) { const M = MOCAP[name]; const n = M.frames.length; const x = Math.max(0, Math.min(n - 1.001, sec * 30)); const i = Math.floor(x); return [M.frames[i], M.frames[Math.min(n - 1, i + 1)], x - i]; }
const JOINTS = ['hips', 'torso', 'neck', 'armL', 'elbowL', 'armR', 'elbowR', 'legL', 'kneeL', 'legR', 'kneeR'];
export function mocapPose(c, name, sec, o = {}) {
  resetPose(c); const [A, B, f] = mfr(name, sec);
  JOINTS.forEach((j, k) => { _q.set(...A[k]); _q2.set(...B[k]); _q.slerp(_q2, f); c[j].quaternion.copy(_q); });
  if (o.noYaw) { const e = new THREE.Euler().setFromQuaternion(c.hips.quaternion, 'YXZ'); e.y *= 0.25; c.hips.quaternion.setFromEuler(e); }
  const hy = A[11] * (1 - f) + B[11] * f; c.hips.position.y = Math.min(2.05, hy + 0.02);
}
export function mocapRobot(rob, name, sec) {
  const [A, B, f] = mfr(name, sec); const R = (k) => { _q.set(...A[k]); _q2.set(...B[k]); return _q.clone().slerp(_q2, f); };
  rob.pose({}); rob.body.quaternion.copy(R(1)); const hq = new THREE.Euler().setFromQuaternion(R(0), 'YXZ'); rob.root.userData.yaw = hq.y * 0.3;
  rob.arms[0].sh.quaternion.copy(R(3)); rob.arms[0].el.quaternion.copy(R(4)); rob.arms[1].sh.quaternion.copy(R(5)); rob.arms[1].el.quaternion.copy(R(6));
  rob.neck.quaternion.copy(R(2));
  rob.legs[0].quaternion.copy(R(7)); rob.legs[1].quaternion.copy(R(9));
  const hy = A[11] * (1 - f) + B[11] * f; rob.body.position.y = 34 - (2 - Math.min(2, hy)) * 6;
  rob.legs.forEach(l => { l.position.y = 34; });
}

// ---------- dances ----------
const S = Math.sin, C = Math.cos;
export const DANCES = {
  idle(c, t) { c.torso.rotation.x = S(t * 1.5) * 0.02; c.armL.rotation.z = -0.08; c.armR.rotation.z = 0.08; c.hips.position.y = 2 + S(t * 3) * 0.02; },
  sad(c, t) { c.neck.rotation.x = 0.35; c.torso.rotation.x = 0.12; c.armL.rotation.z = -0.05; c.armR.rotation.z = 0.05; },
  groove(c, t, b) { const p = t * b * Math.PI / 60; c.hips.position.y = 2 - Math.abs(S(p)) * 0.25; c.torso.rotation.z = S(p) * 0.12; c.neck.rotation.x = Math.abs(S(p)) * 0.2 - 0.05; c.armL.rotation.x = S(p) * 0.9; c.armR.rotation.x = -S(p) * 0.9; c.armL.rotation.z = -0.3; c.armR.rotation.z = 0.3; c.legL.rotation.x = Math.max(0, S(p)) * 0.4; c.legR.rotation.x = Math.max(0, -S(p)) * 0.4; },
  floss(c, t, b) { const p = t * b * Math.PI / 60; c.hips.rotation.z = S(p) * 0.15; c.hips.position.x = S(p) * 0.3; c.armL.rotation.z = -0.4 + S(p) * 0.6; c.armR.rotation.z = 0.4 + S(p) * 0.6; c.armL.rotation.x = (S(p * 0.5) > 0 ? 0.4 : -0.4); c.armR.rotation.x = (S(p * 0.5) > 0 ? -0.4 : 0.4); c.hips.position.y = 2 - Math.abs(C(p)) * 0.12; },
  disco(c, t, b) { const p = t * b * Math.PI / 60; const up = S(p) > 0; c.armR.rotation.z = up ? 2.6 : 0.6; c.armR.rotation.x = up ? -0.2 : 0.5; c.armL.rotation.z = -0.5; c.armL.rotation.x = 0.6; c.hips.rotation.z = S(p) * 0.18; c.torso.rotation.z = -S(p) * 0.1; c.legL.rotation.z = -0.15; c.legR.rotation.z = 0.15 + Math.max(0, S(p)) * 0.3; c.hips.position.y = 2 - Math.abs(S(p)) * 0.15; c.neck.rotation.z = S(p) * 0.15; },
  robot(c, t, b) { const p = Math.floor(t * b / 60 * 2); const ph = p % 4; c.armL.rotation.x = [-1.57, 0, -1.57, -0.8][ph]; c.armR.rotation.x = [0, -1.57, -0.8, -1.57][ph]; c.armL.rotation.z = [0, -0.6, 0, -1.2][ph]; c.armR.rotation.z = [0.6, 0, 1.2, 0][ph]; c.torso.rotation.y = [0.3, -0.3, 0.3, -0.3][ph]; c.neck.rotation.y = [-0.4, 0.4, 0, 0][ph]; c.hips.position.y = 2 - (ph % 2) * 0.15; },
  shuffle(c, t, b) { const p = t * b * Math.PI / 60; c.hips.position.y = 2 + Math.abs(S(p)) * 0.35; c.legL.rotation.x = S(p) * 0.7; c.legR.rotation.x = -S(p) * 0.7; c.legL.rotation.z = -0.2; c.legR.rotation.z = 0.2; c.armL.rotation.z = -0.9 - S(p) * 0.3; c.armR.rotation.z = 0.9 - S(p) * 0.3; c.armL.rotation.x = -0.6; c.armR.rotation.x = -0.6; c.torso.rotation.y = S(p) * 0.25; },
  hype(c, t, b) { const p = t * b * Math.PI / 60; const j = Math.abs(S(p)); c.hips.position.y = 2 + j * 0.8; c.armL.rotation.z = -2.4 - j * 0.4; c.armR.rotation.z = 2.4 + j * 0.4; c.legL.rotation.z = -j * 0.3; c.legR.rotation.z = j * 0.3; c.neck.rotation.x = -0.2; c.root.rotation.y += 0; },
  twist(c, t, b) { const p = t * b * Math.PI / 60; c.hips.rotation.y = S(p) * 0.6; c.torso.rotation.y = -S(p) * 0.9; c.hips.position.y = 2 - 0.3 - S(p * 0.25) * 0.2; c.legL.rotation.x = -0.4; c.legR.rotation.x = -0.4; c.legL.rotation.z = -0.15; c.legR.rotation.z = 0.15; c.armL.rotation.z = -1.2; c.armR.rotation.z = 1.2; c.armL.rotation.x = S(p) * 0.6; c.armR.rotation.x = -S(p) * 0.6; },
  griddy(c, t, b) { const p = t * b * Math.PI / 60; const s = S(p) > 0 ? 1 : -1; c.hips.position.y = 2 - 0.25 + Math.abs(S(p)) * 0.2; c.torso.rotation.x = 0.35; c.legL.rotation.x = s > 0 ? -0.9 : 0.2; c.legR.rotation.x = s < 0 ? -0.9 : 0.2; c.armL.rotation.x = -0.4 + s * 0.5; c.armR.rotation.x = -0.4 - s * 0.5; c.armL.rotation.z = -0.5; c.armR.rotation.z = 0.5; c.neck.rotation.x = -0.3; },
  wave(c, t, b) { const p = t * b * Math.PI / 60; c.armL.rotation.z = -1.6 + S(p) * 0.6; c.armR.rotation.z = 1.6 + S(p + 1.2) * 0.6; c.torso.rotation.z = S(p + 0.6) * 0.15; c.neck.rotation.z = S(p + 1.8) * 0.2; c.hips.position.y = 2 - Math.abs(S(p)) * 0.1; c.hips.rotation.z = -S(p) * 0.08; },
  peek(c, t) { c.torso.rotation.x = 0.25; c.neck.rotation.x = 0.1; c.armL.rotation.x = -1.2; c.armR.rotation.x = -1.2; c.hips.position.y = 1.8; },
  shock(c, t) { c.armL.rotation.z = -0.8; c.armR.rotation.z = 0.8; c.armL.rotation.x = -0.6; c.armR.rotation.x = -0.6; c.torso.rotation.x = -0.15; c.hips.position.y = 2 + Math.abs(S(t * 40)) * 0.03; },
  walk(c, t) { const p = t * 6; c.legL.rotation.x = S(p) * 0.6; c.legR.rotation.x = -S(p) * 0.6; c.armL.rotation.x = -S(p) * 0.5; c.armR.rotation.x = S(p) * 0.5; c.hips.position.y = 2 + Math.abs(C(p)) * 0.08; },
  shield(c, t) { c.armL.rotation.z = -1.5; c.armR.rotation.z = 1.5; c.torso.rotation.x = -0.05; c.legL.rotation.z = -0.2; c.legR.rotation.z = 0.2; },
  hang(c, t) { c.armL.rotation.z = -2.8 + S(t * 4) * 0.1; c.armR.rotation.z = 2.8 - S(t * 4) * 0.1; c.legL.rotation.x = S(t * 5) * 0.4; c.legR.rotation.x = -S(t * 5) * 0.4; },
  gavel(c, t, b) { const p = t * b * Math.PI / 60; c.armR.rotation.x = -1.2 - Math.abs(S(p)) * 1.2; c.armL.rotation.z = -0.8 - S(p) * 0.5; c.hips.rotation.z = S(p) * 0.2; c.hips.position.y = 2 - Math.abs(S(p)) * 0.2; c.neck.rotation.z = S(p) * 0.25; },
};
export function dance(c, name, t, bpm = 110) { resetPose(c); (DANCES[name] || DANCES.idle)(c, t, bpm); }

// ---------- glow sprite ----------
const glowTex = canvasTex(128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
export function glow(color, size) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.set(size, size, 1); return s; }

// ---------- giant robot ----------
export function makeRobot() {
  const R = new THREE.Group();
  const navy = '#24305e', yel = '#f2b632', steel = '#8a92a6', dark = '#161b30';
  const hazard = canvasTex(64, 64, (g) => { g.fillStyle = '#f2b632'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#1a1a1a'; for (let i = -64; i < 128; i += 24) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 12, 0); g.lineTo(i - 52, 64); g.lineTo(i - 64, 64); g.fill(); } });
  hazard.wrapS = hazard.wrapT = THREE.RepeatWrapping; hazard.repeat.set(4, 1);
  const hz = new THREE.MeshStandardMaterial({ map: hazard, roughness: 0.6 });
  const legs = []; for (const s of [-1, 1]) { const leg = new THREE.Group(); leg.position.set(s * 9, 34, 0);
    const up = box(8, 16, 8, navy, { r: 0.8 }); up.position.y = -8; leg.add(up);
    const band = box(8.4, 2, 8.4, null, { material: hz, r: 0.3 }); band.position.y = -14; leg.add(band);
    const lo = box(9, 16, 9, navy, { r: 0.8 }); lo.position.y = -24; leg.add(lo);
    for (let k = 0; k < 4; k++) { const st = box(9.3, 0.8, 9.3, yel, { r: 0.2 }); st.position.y = -18 - k * 3.5; leg.add(st); }
    const foot = box(12, 4, 15, dark, { r: 0.8 }); foot.position.set(0, -32, 2); leg.add(foot);
    R.add(leg); legs.push(leg); }
  const body = new THREE.Group(); body.position.y = 34; R.add(body);
  const pelvis = box(24, 6, 12, dark, { r: 1 }); pelvis.position.y = 2; body.add(pelvis);
  const chest = box(28, 22, 16, navy, { r: 1.5 }); chest.position.y = 16; body.add(chest);
  for (let k = 0; k < 5; k++) { const st = box(28.6, 1.2, 16.6, k % 2 ? '#e8e2d0' : yel, { r: 0.3 }); st.position.y = 8 + k * 3.6; body.add(st); }
  const plate = box(10, 6, 1, '#d8d0bc', { r: 0.3 }); plate.position.set(0, 18, 8.3); body.add(plate);
  const plateTex = canvasTex(256, 160, (g) => { g.fillStyle = '#d8d0bc'; g.fillRect(0, 0, 256, 160); g.fillStyle = '#2a2a2a'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.fillText('UNIT 40', 128, 90); g.font = '700 26px Inter'; g.fillText('ТАНЦЫ ЗАПРЕЩЕНЫ', 128, 135); });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(9.4, 5.6), new THREE.MeshStandardMaterial({ map: plateTex })); pl.position.set(0, 18, 8.85); body.add(pl);
  const neck = new THREE.Group(); neck.position.y = 27; body.add(neck);
  const nk = box(6, 3, 6, steel, { metal: 0.5, rough: 0.4 }); nk.position.y = 1; neck.add(nk);
  const head = box(16, 12, 13, '#c9a27a', { r: 1.2 }); head.position.y = 8; neck.add(head);
  const visor = box(14, 9, 1, dark, { r: 0.5 }); visor.position.set(0, 8, 6.6); neck.add(visor);
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#ff3020', emissive: '#ff2010', emissiveIntensity: 3 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.7, 12, 32), mat('#2a2a2a', { metal: 0.7, rough: 0.3 })); ring.position.set(0, 8, 7.2); neck.add(ring);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(3, 32, 16), eyeMat); eye.position.set(0, 8, 6.4); eye.scale.z = 0.5; neck.add(eye);
  const eyeGlow = glow('#ff3a20', 22); eyeGlow.position.set(0, 8, 9); neck.add(eyeGlow);
  const eyeLight = new THREE.PointLight('#ff3020', 400, 80, 1.6); eyeLight.position.set(0, 8, 12); neck.add(eyeLight);
  const ant = box(0.8, 6, 0.8, steel); ant.position.set(5, 17, 0); neck.add(ant);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 8), new THREE.MeshStandardMaterial({ color: '#3a8aff', emissive: '#3a8aff', emissiveIntensity: 3 })); bulb.position.set(5, 20.5, 0); neck.add(bulb);
  const bulbG = glow('#4a9aff', 8); bulbG.position.copy(bulb.position); neck.add(bulbG);
  const arms = []; for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(s * 16.5, 24, 0); body.add(sh);
    const sp = box(7, 7, 9, yel, { r: 1 }); sh.add(sp);
    const ua = box(5, 14, 5, navy, { r: 0.6 }); ua.position.y = -9; sh.add(ua);
    const el = new THREE.Group(); el.position.y = -16; sh.add(el);
    const fa = box(5.6, 13, 5.6, steel, { metal: 0.4, rough: 0.45 }); fa.position.y = -6; el.add(fa);
    const claw = new THREE.Group(); claw.position.y = -13; el.add(claw);
    const cb = box(6, 3, 6, dark, { r: 0.5 }); claw.add(cb);
    const fingers = []; for (let f = 0; f < 3; f++) { const fg = new THREE.Group(); const a = (f / 3) * Math.PI * 2; fg.position.set(Math.cos(a) * 2, -1.2, Math.sin(a) * 2); fg.rotation.y = -a; const seg = box(1.2, 5, 1.2, steel, { metal: 0.6, rough: 0.35 }); seg.position.y = -2.5; fg.add(seg); const tip = box(1.1, 2.5, 1.1, yel); tip.position.set(-0.8, -5.2, 0); tip.rotation.z = 0.6; fg.add(tip); claw.add(fg); fingers.push(fg); }
    arms.push({ sh, el, claw, fingers }); }
  const rob = { root: R, body, neck, legs, arms, eye, eyeMat, eyeGlow, eyeLight, bulb };
  rob.setEye = (col) => { eyeMat.color.set(col); eyeMat.emissive.set(col); eyeGlow.material.color.set(col); eyeLight.color.set(col); };
  rob.pose = (o = {}) => { body.rotation.set(0, 0, 0); neck.rotation.set(0, o.look || 0, 0); neck.rotation.x = o.nod || 0; body.position.y = 34;
    for (const [i, a] of arms.entries()) { const s = i ? 1 : -1; a.sh.rotation.set(o.armX?.[i] ?? 0.1, 0, (o.armZ?.[i] ?? 0.15) * s); a.el.rotation.set(o.elX?.[i] ?? -0.4, 0, 0); for (const f of a.fingers) f.rotation.z = o.open ?? 0.3; }
    legs.forEach((l, i) => { l.rotation.set(0, 0, 0); l.position.y = 34; });
    for (let i = 0; i < 2; i++) for (const f of arms[i].fingers) { f.rotation.x = 0; } };
  rob.dance = (t, bpm = 110) => { const p = t * bpm * Math.PI / 60; rob.pose({ armZ: [1.2 + Math.sin(p) * 0.8, 1.2 - Math.sin(p) * 0.8], armX: [Math.sin(p) * 0.5, -Math.sin(p) * 0.5], elX: [-1.2, -1.2], look: Math.sin(p * 0.5) * 0.3 }); body.rotation.z = Math.sin(p) * 0.08; body.position.y = 34 - Math.abs(Math.sin(p)) * 2.5; neck.rotation.z = Math.sin(p) * 0.15; legs.forEach((l, i) => { l.position.y = 34 + (i ? Math.max(0, Math.sin(p)) : Math.max(0, -Math.sin(p))) * 2; }); };
  rob.pose();
  return rob;
}

// ---------- environment pieces ----------
export function windowTex(base, lit, seed = 1, cols = 4, rows = 8, night = false) {
  return canvasTex(256, 512, (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const on = rnd(seed * 100 + r * 13 + c) < (night ? 0.45 : 0.15);
      const x = 18 + c * (w - 36) / cols, y = 20 + r * (h - 40) / rows, ww = (w - 36) / cols - 16, hh = (h - 40) / rows - 18;
      g.fillStyle = on ? lit : (night ? '#1c2440' : '#9cc4e4'); g.fillRect(x, y, ww, hh); g.fillStyle = 'rgba(255,255,255,0.25)'; if (!night) g.fillRect(x, y, ww * 0.4, hh); } });
}
export function building(w, h, d, base, seed, night) { const g = new THREE.Group(); const t = windowTex(base, night ? '#ffd27a' : '#fff6c8', seed, Math.max(2, Math.round(w / 3)), Math.max(3, Math.round(h / 3.5)), night); t.wrapS = THREE.RepeatWrapping;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, emissive: night ? '#ffd27a' : '#000', emissiveMap: night ? t : null, emissiveIntensity: night ? 0.55 : 0 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [m, m, mat(base), mat(base), m, m]); b.castShadow = b.receiveShadow = true; b.position.y = h / 2; g.add(b);
  const roof = box(w + 0.6, 0.8, d + 0.6, '#5a5060', { sharp: true }); roof.position.y = h + 0.4; g.add(roof); return g; }
export function tree(s = 1) { const g = new THREE.Group(); const tr = box(0.8 * s, 3 * s, 0.8 * s, '#6a4428'); tr.position.y = 1.5 * s; g.add(tr); const c = box(3.4 * s, 3 * s, 3.4 * s, '#3f8f3a', { r: 0.8 * s }); c.position.y = 4.2 * s; g.add(c); const c2 = box(2.4 * s, 2 * s, 2.4 * s, '#4caa48', { r: 0.6 * s }); c2.position.y = 6 * s; g.add(c2); return g; }
export function cloud(s = 1) { const g = new THREE.Group(); for (let i = 0; i < 6; i++) { const c = box((3 + rnd(i) * 3) * s, (2 + rnd(i + 3) * 2) * s, (3 + rnd(i + 5) * 2) * s, '#fff4ec', { r: 0.9 * s, cast: false }); c.position.set((i - 2.5) * 2.2 * s, rnd(i + 9) * 1.5 * s, rnd(i + 7) * 2 * s); g.add(c); } return g; }
export function skyTex(top, mid, bot) { return canvasTex(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(0.55, mid); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); }
export function textPlane(txt, w, h, o = {}) { const t = canvasTex(o.pw || 512, o.ph || Math.round(512 * h / w), (g, cw, ch) => { g.fillStyle = o.bg || '#1e2747'; g.fillRect(0, 0, cw, ch); if (o.border) { g.strokeStyle = o.border; g.lineWidth = 10; g.strokeRect(8, 8, cw - 16, ch - 16); } g.fillStyle = o.color || '#f2c14e'; g.font = `900 ${o.size || 80}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; const lines = txt.split('\n'); lines.forEach((l, i) => g.fillText(l, cw / 2, ch / 2 + (i - (lines.length - 1) / 2) * (o.size || 80) * 1.1)); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, emissive: o.glow ? '#fff' : '#000', emissiveMap: o.glow ? t : null, emissiveIntensity: o.glow ? 0.8 : 0 })); return m; }

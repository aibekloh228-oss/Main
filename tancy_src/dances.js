// Keyframed dances reconstructed from the user's reference videos.
// Pose: aL/aR = [forward deg, side-out deg], lL/lR = [forward deg, side-out deg],
// tp = torso pitch fwd, tr = torso roll (+ = lean left), ty = torso yaw, hp/hr/hy_ = head pitch/roll/yaw,
// y = hips height offset, x = hips side shift
const D2R = Math.PI / 180;
export const KF = {
  // "About Damn Time" parking-lot dance (must-have)
  adt: [
    { aL: [10, -25], aR: [10, 30], lL: [0, 20], lR: [0, 0], tr: 15, y: -0.35, x: -0.3, hr: 10 },
    { aL: [10, 30], aR: [10, -25], lL: [0, 0], lR: [0, 20], tr: -15, y: -0.35, x: 0.3, hr: -10 },
    { aL: [10, 150], aR: [10, 150], lL: [0, 4], lR: [0, 4], tp: 5, y: 0.05, hp: -10 },
    { aL: [70, -22], aR: [70, -22], lL: [0, 4], lR: [0, 4], y: -0.3, hp: 8 },
    { aL: [95, 15], aR: [95, 15], lL: [8, 6], lR: [8, 6], tp: -10, y: 0.05, hr: 12, hp: -8 },
    { aL: [108, 18], aR: [108, 18], lL: [0, 6], lR: [0, 6], y: -0.2, hr: -6 },
    { aL: [5, 12], aR: [5, 12], lL: [0, 16], lR: [0, 16], y: -0.42 },
    { aL: [5, 12], aR: [5, 12], lL: [0, 16], lR: [0, 16], y: -0.12, hp: 6 },
  ],
  // "Buggin" jersey-club dance
  bug: [
    { aL: [85, -28], aR: [85, -28], lL: [30, 0], lR: [0, 0], tp: 10, y: -0.3 },
    { aL: [0, 45], aR: [0, 45], lL: [0, 0], lR: [30, 0], tp: -5, y: 0.3 },
    { aL: [85, -28], aR: [85, -28], lL: [30, 0], lR: [0, 0], tp: 10, y: -0.3 },
    { aL: [0, 45], aR: [0, 45], lL: [0, 0], lR: [30, 0], tp: -5, y: 0.3 },
    { aL: [20, 95], aR: [0, 6], lL: [0, 22], lR: [0, 22], tr: 15, y: -0.45, hr: 12 },
    { aL: [0, 6], aR: [20, 95], lL: [0, 22], lR: [0, 22], tr: -15, y: -0.45, hr: -12 },
    { aL: [150, 10], aR: [150, 10], lL: [0, 2], lR: [0, 2], y: 0.28, hp: -12 },
    { aL: [20, 10], aR: [20, 10], lL: [0, 12], lR: [0, 12], tp: 20, y: -0.45, hp: 10 },
  ],
  // "Stayin' Alive" disco
  stay: [
    { aL: [10, 45], aR: [20, 140], lL: [0, 15], lR: [0, 15], tr: 15, y: -0.2, x: 0.3, hr: -12, hy_: -20 },
    { aL: [10, 45], aR: [20, 140], lL: [0, 15], lR: [0, 15], tr: 12, y: -0.08, x: 0.3, hr: -12, hy_: -20 },
    { aL: [20, 140], aR: [10, 45], lL: [0, 15], lR: [0, 15], tr: -15, y: -0.2, x: -0.3, hr: 12, hy_: 20 },
    { aL: [20, 140], aR: [10, 45], lL: [0, 15], lR: [0, 15], tr: -12, y: -0.08, x: -0.3, hr: 12, hy_: 20 },
    { aL: [90, -35], aR: [90, -35], lL: [0, 3], lR: [0, 3], y: -0.35 },
    { aL: [0, 90], aR: [0, 90], lL: [0, 3], lR: [0, 3], y: 0.1 },
    { aL: [30, 6], aR: [-30, 6], lL: [35, 0], lR: [0, 0], ty: 20, y: 0.05 },
    { aL: [-30, 6], aR: [30, 6], lL: [0, 0], lR: [35, 0], ty: -20, y: 0.05 },
  ],
  // finale "Everybody dance now" hype
  every: [
    { aL: [30, 150], aR: [30, 150], lL: [0, 14], lR: [0, 14], y: 0.45, hp: -15 },
    { aL: [10, 40], aR: [10, 40], lL: [0, 14], lR: [0, 14], y: -0.35 },
    { aL: [40, 150], aR: [0, 10], lL: [0, 10], lR: [25, 10], tr: -10, y: 0.2, hr: -10 },
    { aL: [10, 40], aR: [10, 40], lL: [0, 14], lR: [0, 14], y: -0.35 },
    { aL: [0, 10], aR: [40, 150], lL: [25, 10], lR: [0, 10], tr: 10, y: 0.2, hr: 10 },
    { aL: [10, 40], aR: [10, 40], lL: [0, 14], lR: [0, 14], y: -0.35 },
    { aL: [90, -30], aR: [90, -30], lL: [0, 6], lR: [0, 6], ty: 25, y: -0.1 },
    { aL: [90, -30], aR: [90, -30], lL: [0, 6], lR: [0, 6], ty: -25, y: -0.1 },
  ],
};
const K = ['aL', 'aR', 'lL', 'lR'];
function get(p, k) { return p[k] ?? (K.includes(k) ? [0, 4] : 0); }
const sm = k => k * k * (3 - 2 * k);
export function kfPose(name, beat) {
  const arr = KF[name]; const n = arr.length; const b = ((beat % n) + n) % n; const i = Math.floor(b), f = b - i;
  // hit the pose quickly (first 55% of the beat), then hold
  const k = sm(Math.min(1, f / 0.55));
  const A = arr[i], B = arr[(i + 1) % n]; const P = {};
  // we are moving from previous pose to current pose at the start of the beat
  const Pv = arr[(i - 1 + n) % n];
  for (const key of new Set([...Object.keys(A), ...Object.keys(Pv), ...K])) {
    const a = get(Pv, key), c = get(A, key);
    P[key] = Array.isArray(c) ? [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k] : a + (c - a) * k;
  }
  P.bounce = Math.sin(f * Math.PI) * 0.06;
  return P;
}
export function applyPose(c, P) {
  c.armL.rotation.x = -P.aL[0] * D2R; c.armL.rotation.z = -P.aL[1] * D2R;
  c.armR.rotation.x = -P.aR[0] * D2R; c.armR.rotation.z = P.aR[1] * D2R;
  c.legL.rotation.x = -P.lL[0] * D2R; c.legL.rotation.z = -P.lL[1] * D2R;
  c.legR.rotation.x = -P.lR[0] * D2R; c.legR.rotation.z = P.lR[1] * D2R;
  c.torso.rotation.set((P.tp || 0) * D2R, (P.ty || 0) * D2R, (P.tr || 0) * D2R);
  c.neck.rotation.set((P.hp || 0) * D2R, (P.hy_ || 0) * D2R, (P.hr || 0) * D2R);
  c.hips.position.set(P.x || 0, 2 + (P.y || 0) - (P.bounce || 0), 0); c.hips.rotation.set(0, 0, 0);
  // legs compensate squat: bend look via slight outward when hips go down
}
export function danceKF(c, name, beat) { applyPose(c, kfPose(name, beat)); }
// map the same pose onto the giant robot
export function robotPose(rob, P) {
  rob.pose({});
  rob.arms.forEach((a, i) => { const s = i ? 1 : -1; const v = i ? P.aR : P.aL; a.sh.rotation.x = -v[0] * D2R; a.sh.rotation.z = s * v[1] * D2R; a.el.rotation.x = -0.25; for (const f of a.fingers) f.rotation.z = 0.5; });
  rob.body.rotation.set((P.tp || 0) * D2R * 0.6, (P.ty || 0) * D2R * 0.6, (P.tr || 0) * D2R * 0.6);
  rob.body.position.y = 34 + (P.y || 0) * 6 - (P.bounce || 0) * 10;
  rob.neck.rotation.set((P.hp || 0) * D2R, (P.hy_ || 0) * D2R, (P.hr || 0) * D2R);
  rob.legs.forEach((l, i) => { const v = i ? P.lR : P.lL; l.rotation.x = -v[0] * D2R * 0.6; l.rotation.z = (i ? 1 : -1) * v[1] * D2R * 0.6; l.position.y = 34; });
}

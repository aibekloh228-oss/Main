/* 3D-матрас: процедурная модель на Three.js. Собирается в mattress3d.js (IIFE) → window.M3D */
import * as THREE from 'three';
import { field } from './field.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const CM = 0.01; // 1 см в метрах сцены

function cssv(name, def) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || def;
}

/* ---------- состав слоёв снизу вверх, высоты в см ---------- */
export function layers(id, H) {
  const spr = /standart|zimaleto|terapia|elit/.test(id);
  const cok = /zimaleto|ppuk1|tkok/.test(id) ? 1 : /terapia|elit|ppuk2/.test(id) ? 2 : 0;
  if (id === 'tsimple') return [['q', H]];
  const q = Math.min(2.2, Math.max(0.8, H * 0.09));
  const L = [['q', q]];
  if (spr) {
    const core = Math.max(8, H - 2 * q - 1.6 * cok - 1.4);
    const sp = Math.min(16, core * 0.72);
    const foam = (core - sp) / 2;
    if (cok === 2) L.push(['k', 1.6]);
    if (foam > 0.3) L.push(['p', foam]);
    L.push(['f', 0.7]); L.push(['s', sp]); L.push(['f', 0.7]);
    if (foam > 0.3) L.push(['p', foam]);
  } else {
    if (cok === 2) L.push(['k', 1.6]);
    const rest = H - 2 * q - 1.6 * cok;
    if (rest > 0.15) L.push(['p', rest]);
  }
  if (cok >= 1) L.push(['k', 1.6]);
  L.push(['q', q]);
  const s = L.reduce((a, x) => a + x[1], 0);
  return L.map(x => [x[0], x[1] / s * H]);
}

/* ---------- процедурные текстуры ---------- */
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function quiltTextures(qs, fab, pat) {
  // одна плитка = ромб стёжки qs см; map (цвет) и bump (рельеф)
  // fab: syn — синтетика (белая), jac — жаккард (слоновая кость с узором pat 1..3), vis — вискоза (светлый трикотаж)
  const N = 256, cm = canvas(N, N), cb = canvas(N, N);
  const m = cm.getContext('2d'), b = cb.getContext('2d');
  m.fillStyle = { jac: '#efe6d4', vis: '#e8ebee' }[fab] || '#f7f5f0'; m.fillRect(0, 0, N, N);
  if (fab === 'vis') for (let yy = 0; yy < N; yy += 3) { m.fillStyle = `rgba(0,0,0,${yy % 6 ? .025 : .05})`; m.fillRect(0, yy, N, 1); }
  if (pat) {
    // узоры 1–3 у каждой ткани: овалы, цветок, волна
    const ink = { jac: '150,120,70', syn: '120,140,170', vis: '110,110,120' }[fab] || '150,120,70';
    m.strokeStyle = `rgba(${ink},.3)`; m.fillStyle = `rgba(${ink},.16)`; m.lineWidth = 2;
    for (let yy = 32; yy < N; yy += 64) for (let xx = 32; xx < N; xx += 64) {
      m.beginPath();
      if (pat === 2) { for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; m.moveTo(xx, yy); m.quadraticCurveTo(xx + Math.cos(a + .5) * 16, yy + Math.sin(a + .5) * 16, xx + Math.cos(a) * 20, yy + Math.sin(a) * 20); } m.stroke(); }
      else if (pat === 3) { m.moveTo(xx - 26, yy); for (let k = -26; k <= 26; k += 4) m.lineTo(xx + k, yy + Math.sin(k / 5) * 6); m.stroke(); }
      else { m.ellipse(xx, yy, 14, 9, Math.PI / 4, 0, 7); m.fill(); }
    }
  }
  b.fillStyle = '#000'; b.fillRect(0, 0, N, N);
  const centers = [[N / 2, N / 2], [0, 0], [N, 0], [0, N], [N, N]];
  centers.forEach(([x, y]) => {
    const g = b.createRadialGradient(x, y, 0, x, y, N * 0.62);
    g.addColorStop(0, '#fff'); g.addColorStop(0.55, '#9a9a9a'); g.addColorStop(1, '#000');
    b.fillStyle = g; b.beginPath(); b.arc(x, y, N * 0.62, 0, Math.PI * 2); b.fill();
    const g2 = m.createRadialGradient(x - 14, y - 14, 0, x, y, N * 0.55);
    g2.addColorStop(0, 'rgba(255,255,255,.9)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
    m.fillStyle = g2; m.beginPath(); m.arc(x, y, N * 0.55, 0, Math.PI * 2); m.fill();
  });
  // линии стёжки — ромб
  const seam = (ctx, col, w, dash) => {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash);
    ctx.beginPath(); ctx.moveTo(N / 2, 0); ctx.lineTo(N, N / 2); ctx.lineTo(N / 2, N); ctx.lineTo(0, N / 2); ctx.closePath(); ctx.stroke();
  };
  seam(b, '#000', 22, []);
  seam(m, 'rgba(110,100,90,.30)', 12, []);
  seam(m, 'rgba(90,80,70,.55)', 2, [6, 5]);
  // мелкая фактура ткани
  const r = rnd(7);
  for (let i = 0; i < 2600; i++) { m.fillStyle = `rgba(0,0,0,${0.012 + r() * 0.02})`; m.fillRect(r() * N, r() * N, 1, 2); }
  // пуговка
  m.fillStyle = 'rgba(80,70,60,.5)'; m.beginPath(); m.arc(N / 2, N / 2, 2.5, 0, 7); m.fill();
  const tm = new THREE.CanvasTexture(cm), tb = new THREE.CanvasTexture(cb);
  [tm, tb].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / qs, 1 / qs); t.anisotropy = 8; });
  tm.colorSpace = THREE.SRGBColorSpace;
  return { map: tm, bump: tb };
}

function sideTexture(H, brand) {
  // по высоте — вся боковина: кант-стёжка сверху и снизу, посередине полоса 3D-сетки цвета бренда
  const W = 128, Hp = 512, c = canvas(W, Hp), x = c.getContext('2d');
  x.fillStyle = '#f2efe9'; x.fillRect(0, 0, W, Hp);
  const r = rnd(3);
  for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(0,0,0,${0.015 + r() * 0.02})`; x.fillRect(r() * W, r() * Hp, 2, 1); }
  if (H > 7) {
    const bandH = Math.min(0.34, 7 / H) * Hp, y0 = (Hp - bandH) / 2;
    x.fillStyle = brand; x.globalAlpha = 0.92; x.fillRect(0, y0, W, bandH); x.globalAlpha = 1;
    // ячейки сетки
    x.fillStyle = 'rgba(255,255,255,.16)';
    for (let yy = y0 + 4; yy < y0 + bandH - 4; yy += 8) for (let xx = (yy / 8 % 2) * 4; xx < W; xx += 8) { x.beginPath(); x.arc(xx, yy, 1.8, 0, 7); x.fill(); }
    x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, y0, W, 2); x.fillRect(0, y0 + bandH - 2, W, 2);
  }
  // строчки у краёв
  x.strokeStyle = 'rgba(80,70,60,.45)'; x.lineWidth = 2; x.setLineDash([7, 5]);
  const e = Math.min(0.12, 2.5 / H) * Hp;
  [e, Hp - e].forEach(yy => { x.beginPath(); x.moveTo(0, yy); x.lineTo(W, yy); x.stroke(); });
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.repeat.set(1 / 10, 1 / H); t.offset.set(0, 1 - 1 / H);
  return t;
}

function fillTexture(kind) {
  const N = 256, c = canvas(N, N), x = c.getContext('2d'), r = rnd(kind.charCodeAt(0) * 31);
  const base = { p: '#f2e6c6', h: '#e6dcc0', m: '#f4f3ef', l: '#f0dcb2', k: '#8e4b22', f: '#6f6a65' }[kind] || '#ddd';
  x.fillStyle = base; x.fillRect(0, 0, N, N);
  if (kind === 'k') {
    for (let i = 0; i < 900; i++) {
      x.strokeStyle = r() > 0.5 ? 'rgba(60,32,12,.55)' : 'rgba(200,150,95,.5)'; x.lineWidth = 1 + r() * 1.5;
      const a = r() * Math.PI, l = 8 + r() * 26, px = r() * N, py = r() * N;
      x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + Math.cos(a + 1) * l / 2, py + Math.sin(a + 1) * l / 2, px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
    }
  } else if (kind === 'l') {
    // латекс: перфорация
    for (let yy = 8; yy < N; yy += 16) for (let xx = (yy / 16 % 2) * 8 + 4; xx < N; xx += 16) { x.fillStyle = 'rgba(120,80,30,.35)'; x.beginPath(); x.arc(xx, yy, 2.4, 0, 7); x.fill(); }
  } else if (kind === 'f') {
    // войлок: тёмные и светлые волокна
    for (let i = 0; i < 5000; i++) { x.fillStyle = r() > 0.5 ? `rgba(255,255,255,${r() * 0.18})` : `rgba(0,0,0,${r() * 0.25})`; x.save(); x.translate(r() * N, r() * N); x.rotate(r() * 3.14); x.fillRect(0, 0, 4 + r() * 5, 1); x.restore(); }
  } else {
    for (let i = 0; i < 2600; i++) { x.fillStyle = r() > 0.5 ? 'rgba(0,0,0,.08)' : 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(r() * N, r() * N, r() * 1.8 + 0.3, 0, 7); x.fill(); }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(1 / 24, 1 / 24);
  return t;
}

/* ---------- геометрия ---------- */
function roundRect(W, L, r) {
  const s = new THREE.Shape(), x0 = -W / 2, y0 = -L / 2;
  r = Math.min(r, W / 2 - 0.1, L / 2 - 0.1);
  s.moveTo(x0 + r, y0); s.lineTo(x0 + W - r, y0); s.quadraticCurveTo(x0 + W, y0, x0 + W, y0 + r);
  s.lineTo(x0 + W, y0 + L - r); s.quadraticCurveTo(x0 + W, y0 + L, x0 + W - r, y0 + L);
  s.lineTo(x0 + r, y0 + L); s.quadraticCurveTo(x0, y0 + L, x0, y0 + L - r);
  s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  return s;
}
function slab(W, L, h, r, curve = 3) {
  const g = new THREE.ExtrudeGeometry(roundRect(W, L, r), { depth: h, bevelEnabled: false, curveSegments: curve });
  g.rotateX(-Math.PI / 2); // форма XY → XZ, выдавливание вверх по Y
  return g;
}
function pipe(W, L, r, y, rad) {
  const pts = roundRect(W, L, r).getSpacedPoints(160).map(p => new THREE.Vector3(p.x, y, -p.y));
  const curve = new THREE.CatmullRomCurve3(pts, true);
  return new THREE.TubeGeometry(curve, 240, rad, 8, true);
}
function coilGeometry(h, rad, turns, barrel) {
  const pts = [];
  const n = turns * 20;
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = t * turns * Math.PI * 2;
    const k = barrel ? 0.72 + 0.28 * Math.sin(t * Math.PI) : 1;
    pts.push(new THREE.Vector3(Math.cos(a) * rad * k, t * h, Math.sin(a) * rad * k));
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, 0.13, 4, false);
}

/* ---------- модель ---------- */
function buildMattress(o, low) {
  const { W, L, H, line } = o;
  const brand = cssv('--mr-pipe', '#2d6fe0');
  const root = new THREE.Group();
  const disposables = [];
  const keep = x => (disposables.push(x), x);
  const R = Math.min(6, W / 10, L / 10);
  const L0 = o.layers || layers(line, H);

  // внутренние слои
  const inner = [];
  let z = 0;
  L0.forEach(([t, h], i) => {
    const g = new THREE.Group(); g.userData = { z0: z, h, t, i };
    if (t === 'q') {
      // слои чехла: верх/низ стёганого полотна
      const mat = keep(new THREE.MeshPhysicalMaterial({ color: 0xf4f1ea, roughness: 0.9, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xffffff) }));
      g.add(new THREE.Mesh(keep(slab(W - 0.4, L - 0.4, h, R)), mat));
    } else if (t === 's') {
      // независимый пружинный блок: пружины в белых тканевых карманах, по периметру — еврокаркас из поролона
      const fw = Math.min(6, Math.max(3, W * 0.035)), inW = W - 2 * fw - 1, inL = L - 2 * fw - 1;
      const spacing = low ? 8.5 : 6.6, cols = Math.max(2, Math.floor(inW / spacing)), rows = Math.max(2, Math.floor(inL / spacing));
      const pg = keep(new THREE.CylinderGeometry(spacing * 0.47, spacing * 0.47, h - 0.3, low ? 10 : 14, 1, false));
      pg.translate(0, (h - 0.3) / 2, 0);
      const pmat = keep(new THREE.MeshStandardMaterial({ color: 0xf3f0ea, roughness: 0.95 }));
      const pock = new THREE.InstancedMesh(pg, pmat, cols * rows);
      const m4 = new THREE.Matrix4(), dx = inW / cols, dz = inL / rows;
      let k = 0;
      for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) {
        m4.makeTranslation(-inW / 2 + dx * (a + 0.5), 0.15, -inL / 2 + dz * (b + 0.5));
        pock.setMatrixAt(k, m4); k++;
      }
      g.add(pock);
      const fmap = keep(fillTexture('p'));
      const fmat = keep(new THREE.MeshStandardMaterial({ map: fmap, roughness: 0.95 }));
      [[W, fw, 0, -L / 2 + fw / 2], [W, fw, 0, L / 2 - fw / 2], [fw, L - 2 * fw, -W / 2 + fw / 2, 0], [fw, L - 2 * fw, W / 2 - fw / 2, 0]].forEach(([bw, bl, x0, z0]) => {
        const bx = new THREE.Mesh(keep(new THREE.BoxGeometry(bw, h, bl)), fmat); bx.position.set(x0, h / 2, z0); g.add(bx);
      });
    } else {
      const map = keep(fillTexture(t));
      const mat = keep(new THREE.MeshStandardMaterial({ map, roughness: t === 'l' ? 0.75 : 0.95, color: 0xffffff }));
      g.add(new THREE.Mesh(keep(slab(W - 1.2, L - 1.2, h, R)), mat));
    }
    g.position.y = z * CM; g.scale.setScalar(CM);
    root.add(g); inner.push(g);
    z += h;
  });

  // оболочка: боковина, верх, кант
  const shell = new THREE.Group();
  const sideMap = keep(sideTexture(H, brand));
  const sideMat = keep(new THREE.MeshPhysicalMaterial({ map: sideMap, roughness: 0.88, sheen: 0.8, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffffff), transparent: true }));
  const capMat = keep(new THREE.MeshBasicMaterial({ visible: false }));
  const side = new THREE.Mesh(keep(slab(W, L, H, R, 6)), [capMat, sideMat]);
  shell.add(side);
  const qs = Math.max(12, Math.min(22, Math.min(W, L) / 7));
  const qt = quiltTextures(qs, o.fab, o.pat); keep(qt.map); keep(qt.bump);
  const topMat = keep(new THREE.MeshPhysicalMaterial({ map: qt.map, bumpMap: qt.bump, bumpScale: 9, roughness: 0.86, sheen: 1, sheenRoughness: 0.55, sheenColor: new THREE.Color(0xffffff), transparent: true }));
  const topG = keep(new THREE.ShapeGeometry(roundRect(W, L, R), 6)); topG.rotateX(-Math.PI / 2);
  const top = new THREE.Mesh(topG, topMat); top.position.y = H + 0.02;
  const pipeMat = keep(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(brand), roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color(0xffffff), transparent: true }));
  const pTop = new THREE.Mesh(keep(pipe(W, L, R, H, Math.max(0.55, Math.min(0.9, H / 28)))), pipeMat);
  const pBot = new THREE.Mesh(keep(pipe(W, L, R, 0, Math.max(0.55, Math.min(0.9, H / 28)))), pipeMat);
  const lid = new THREE.Group(); lid.add(top, pTop);
  shell.add(lid, pBot);
  shell.scale.setScalar(CM);
  root.add(shell);

  // мягкая тень
  const sc = canvas(128, 128), sx = sc.getContext('2d'), gg = sx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gg.addColorStop(0, 'rgba(10,15,25,.55)'); gg.addColorStop(0.55, 'rgba(10,15,25,.22)'); gg.addColorStop(1, 'rgba(10,15,25,0)');
  sx.fillStyle = gg; sx.fillRect(0, 0, 128, 128);
  const shT = keep(new THREE.CanvasTexture(sc));
  const shM = keep(new THREE.MeshBasicMaterial({ map: shT, transparent: true, depthWrite: false }));
  const shadow = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 1)), shM);
  shadow.rotation.x = -Math.PI / 2; shadow.scale.set((W + 50) * CM * 1.25, (L + 50) * CM * 1.25, 1); shadow.position.y = -0.002;
  root.add(shadow);

  return {
    root, H, W, L,
    explode(t) {
      // t: 0 — собран, 1 — разобран по слоям
      const gap = Math.max(6, Math.min(14, H * 0.6)) * t;
      const vis = t > 0.02;
      inner.forEach(g => { g.visible = vis; g.position.y = (g.userData.z0 + gap * g.userData.i) * CM; });
      const lift = gap * (inner.length + 1.2);
      lid.position.y = lift;
      sideMat.opacity = Math.max(0, 1 - t * 1.6); side.visible = sideMat.opacity > 0.01;
      pBot.visible = t < 0.4;
      return (H + gap * (inner.length + 1.2)) ;
    },
    assemble(t) {
      // t: 0 — пусто, 1 — собран. Слои прилетают от пружин наружу, последним надевается чехол.
      const n = inner.length;
      let iS = inner.findIndex(g => g.userData.t === 's'); if (iS < 0) iS = Math.floor((n - 1) / 2);
      const R = inner.reduce((m, g) => Math.max(m, Math.abs(g.userData.i - iS)), 0), steps = R + 2;
      const cl = v => Math.max(0, Math.min(1, v)), ease = v => 1 - Math.pow(1 - v, 3);
      inner.forEach(g => {
        const r = Math.abs(g.userData.i - iS), p = cl(t * steps - r), e = ease(p);
        const dir = g.userData.i >= iS ? 1 : -1;
        g.visible = p > 0.001;
        g.position.y = (g.userData.z0 + (1 - e) * (H * 0.9 + 18) * dir) * CM;
      });
      const p = cl(t * steps - (R + 1)), e = ease(p);
      sideMat.opacity = p; side.visible = p > 0.01;
      topMat.opacity = p; pipeMat.opacity = Math.min(1, p * 1.5);
      lid.position.y = (1 - e) * (H + 26); lid.visible = p > 0.01;
      pBot.visible = p > 0.3;
      return H;
    },
    dispose() { disposables.forEach(d => d.dispose && d.dispose()); }
  };
}

/* ---------- сцена ---------- */
function webglOk() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
}

export function mount(cv, opts) {
  if (!webglOk()) return null;
  const low = (navigator.hardwareConcurrency || 4) <= 4 || matchMedia('(max-width: 700px)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, low ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.82;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose(); scene.environmentIntensity = 0.75;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 0.5));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(2, 4, 3); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffffff, 0.7); rim.position.set(-3, 2, -2); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(28, 1, 0.05, 50);
  const pivot = new THREE.Group(); scene.add(pivot);

  const st = Object.assign({ line: 'standart', W: 160, L: 200, H: 22, auto: true, yaw: -0.65, pitch: 0.3, sway: false, zoom: 1 }, opts || {});
  let model = null, ex = 0, exTarget = 0, yaw = st.yaw, vel = 0, drag = false, lastX = 0, visible = true, dirty = true, t0 = performance.now(), raf = 0;
  let fitH = 0, Rw = 1, ext = null, cur = null, asm = null, asmT = null;

  function rebuild() {
    if (model) { pivot.remove(model.root); model.dispose(); }
    model = buildMattress({ W: st.W, L: st.L, H: st.H, line: st.line, layers: st.layers, fab: st.fab, pat: st.pat }, low);
    pivot.add(model.root);
    model.root.position.set(0, 0, 0);
    fitH = asm != null ? (model.assemble(asm), st.H * 1.5) : model.explode(ex);
    dirty = true; kick();
  }
  function fit() {
    const w = cv.clientWidth || 600, h = cv.clientHeight || 400;
    renderer.setSize(w, h, false); cam.aspect = w / h;
    // радиус описанной сферы (с учётом разборки) → дистанция
    const hh = Math.max(st.H, fitH) * CM, R = 0.5 * Math.sqrt((st.W * CM) ** 2 + (st.L * CM) ** 2 + hh * hh);
    const vf = THREE.MathUtils.degToRad(cam.fov) / 2, hf = Math.atan(Math.tan(vf) * cam.aspect);
    const d = R / Math.sin(Math.min(vf, hf)) * 0.9 / st.zoom;
    Rw = R; cam.position.set(0, hh / 2 + Math.sin(st.pitch) * d, Math.cos(st.pitch) * d);
    cam.lookAt(0, hh * 0.42, 0);
    cam.near = d / 50; cam.far = d * 6; cam.updateProjectionMatrix();
    dirty = true;
  }
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - t0) / 1000); t0 = now;
    let moving = false;
    if (asmT != null && Math.abs(asmT - asm) > 0.0005) { asm += (asmT - asm) * (reduce ? 1 : Math.min(1, dt * 8)); model.assemble(asm); moving = true; }
    if (asm == null && Math.abs(exTarget - ex) > 0.001) { ex += (exTarget - ex) * (reduce ? 1 : Math.min(1, dt * 6)); fitH = model.explode(ex); fit(); moving = true; }
    if (!drag) {
      if (Math.abs(vel) > 0.0005) { yaw += vel; vel *= 0.92; moving = true; }
      else if (st.auto && !reduce) { yaw += dt * 0.22; moving = true; }
      else if (st.sway && !reduce) { yaw = st.yaw + Math.sin(now / 2600) * 0.32; moving = true; }
    }
    if (ext) {
      if (!cur) cur = Object.assign({}, ext);
      const k = reduce ? 1 : Math.min(1, dt * 7);
      for (const key in ext) { const dlt = ext[key] - cur[key]; if (Math.abs(dlt) > 0.0008) { cur[key] += dlt * k; moving = true; } else cur[key] = ext[key]; }
      pivot.rotation.y = cur.yaw; pivot.rotation.x = cur.tilt; pivot.rotation.z = cur.roll || 0;
      pivot.position.set(cur.x * Rw, cur.y * Rw, 0); pivot.scale.setScalar(cur.s);
      if (Math.abs(cur.ex - ex) > 0.001 || Math.abs(ex - exTarget) > 0.001) { exTarget = cur.ex; }
    } else pivot.rotation.y = yaw;
    renderer.render(scene, cam); dirty = false;
    if ((moving || drag) && visible) kick();
  }
  function kick() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  // вращение мышью/пальцем: только по горизонтали, вертикальный скролл страницы не блокируем
  cv.style.touchAction = 'pan-y';
  cv.addEventListener('pointerdown', e => { drag = true; lastX = e.clientX; vel = 0; st.auto = false; st.sway = false; cv.setPointerCapture(e.pointerId); cv.classList.add('grabbing'); kick(); });
  cv.addEventListener('pointermove', e => { if (!drag) return; const dx = (e.clientX - lastX) / (cv.clientWidth || 600) * 4; lastX = e.clientX; yaw += dx; vel = dx * 0.6; kick(); });
  const up = () => { drag = false; cv.classList.remove('grabbing'); kick(); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { yaw += e.key === 'ArrowLeft' ? -0.2 : 0.2; st.auto = false; kick(); e.preventDefault(); } });

  new ResizeObserver(() => { fit(); kick(); }).observe(cv);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) { t0 = performance.now(); kick(); } }).observe(cv);

  rebuild(); fit();
  return {
    set(o) { const ch = ['line', 'W', 'L', 'H', 'fab', 'pat'].some(k => o[k] != null && o[k] !== st[k]) || (o.layers && JSON.stringify(o.layers) !== JSON.stringify(st.layers)); Object.assign(st, o); if (ch) { rebuild(); fit(); } },
    pose(o) { ext = Object.assign({ yaw: 0, tilt: 0, roll: 0, x: 0, y: 0, s: 1, ex: 0 }, o); st.auto = false; if (!cur) cur = Object.assign({}, ext); kick(); },
    explode(t) { exTarget = Math.max(0, Math.min(1, t)); kick(); },
    assemble(t) {
      t = Math.max(0, Math.min(1, t));
      if (asm == null) { asm = t; model.explode(0); model.assemble(t); fitH = st.H * 1.5; fit(); }
      asmT = t; kick();
    },
    get exploded() { return exTarget; },
    layers: () => layers(st.line, st.H)
  };
}

window.M3D = { mount, layers, field, ok: webglOk };

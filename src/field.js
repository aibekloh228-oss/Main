/* Поле частиц для первого экрана: тысячи мягких «хлопьев» волной уходят к горизонту,
   расступаются под курсором. Один draw call (THREE.Points), вся анимация в вершинном шейдере.
   Цвета берутся из CSS: --fx-a (акцент бренда), --fx-b (второй оттенок). */
import * as THREE from 'three';

function cssv(name, d) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || d;
}

const VS = `
uniform float uT; uniform vec2 uM; uniform float uMI; uniform float uPx; uniform float uScroll;
attribute vec3 aR;            // x: случайный 0..1, y: тип цвета, z: размер
varying float vA; varying float vC; varying float vRot; varying float vR;
void main(){
  vec3 p = position;
  float t = uT;
  // волна и «долина» посередине, края поднимаются как холмы
  p.y += 0.32*sin(p.x*0.38 + t*0.35 + aR.x*0.6) + 0.26*sin(p.z*0.42 - t*0.28);
  p.y += 0.022*p.x*p.x;
  // курсор: частицы расступаются и приседают
  vec2 d = p.xz - uM; float dd = dot(d,d);
  float push = exp(-dd/2.2) * uMI;
  p.xz += normalize(d + 1e-4) * push * 0.9;
  p.y -= push * 0.55;
  // лёгкое покачивание каждой частицы
  p.x += 0.05*sin(t*0.9 + aR.x*40.0);
  p.y += 0.04*sin(t*1.3 + aR.x*25.0);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  float depth = -mv.z;
  gl_PointSize = aR.z * uPx * (260.0 / depth);
  vA = smoothstep(34.0, 9.0, depth) * smoothstep(0.4, 1.6, depth);
  vC = aR.y; vRot = aR.x*6.2831 + t*(aR.x-0.5)*0.6; vR = aR.x;
}`;

const FS = `
precision mediump float;
uniform vec3 uA; uniform vec3 uB; uniform vec3 uW;
varying float vA; varying float vC; varying float vRot; varying float vR;
void main(){
  vec2 q = gl_PointCoord*2.0 - 1.0;
  float r = length(q);
  float a = atan(q.y, q.x) + vRot;
  float petal = 0.5 + 0.5*cos(5.0*a);
  float edge = 0.42 + 0.5*petal;
  float m = 1.0 - smoothstep(edge-0.16, edge, r);
  if (m < 0.02) discard;
  vec3 white = uW;
  vec3 col = vC < 0.66 ? white : (vC < 0.86 ? mix(white, uA, 0.55) : mix(white, uB, 0.5));
  col *= 0.78 + 0.22*(1.0 - r);                 // светлее к центру
  col = mix(col, col*1.25, smoothstep(0.35, 0.0, r));
  gl_FragColor = vec4(col, m * vA);
}`;

export function field(cv, opts = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: true, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  renderer.setClearColor(0x000000, 0);
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const N = opts.count || (small ? 6500 : 15000);
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(48, 1, 0.1, 80);

  const pos = new Float32Array(N * 3), rnd = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    // гуще у зрителя, реже к горизонту
    const z = 6 - Math.pow(Math.random(), 0.75) * 36;
    const spread = 9 + (6 - z) * 0.55;
    pos[i * 3] = (Math.random() * 2 - 1) * spread;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 0.25;
    pos[i * 3 + 2] = z;
    rnd[i * 3] = Math.random();
    rnd[i * 3 + 1] = Math.random();
    rnd[i * 3 + 2] = 0.55 + Math.pow(Math.random(), 2.2) * 1.3;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aR', new THREE.BufferAttribute(rnd, 3));
  const U = {
    uT: { value: 0 }, uM: { value: new THREE.Vector2(0, -2) }, uMI: { value: 0 },
    uPx: { value: 1 }, uScroll: { value: 0 },
    uA: { value: new THREE.Color(cssv('--fx-a', '#2ea873')) },
    uB: { value: new THREE.Color(cssv('--fx-b', '#9fd8ff')) },
    uW: { value: new THREE.Color(cssv('--fx-w', '#eef2f4')) },
  };
  const mat = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: U, transparent: true, depthWrite: false });
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  scene.add(pts);

  // звёзды над горизонтом
  const SN = small ? 160 : 320, sp = new Float32Array(SN * 3), sr = new Float32Array(SN * 3);
  for (let i = 0; i < SN; i++) {
    sp[i * 3] = (Math.random() * 2 - 1) * 40; sp[i * 3 + 1] = 3 + Math.random() * 14; sp[i * 3 + 2] = -32 - Math.random() * 6;
    sr[i * 3] = Math.random(); sr[i * 3 + 1] = 0; sr[i * 3 + 2] = 0.25 + Math.random() * 0.35;
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  sg.setAttribute('aR', new THREE.BufferAttribute(sr, 3));
  const stars = new THREE.Points(sg, new THREE.ShaderMaterial({
    uniforms: { uT: U.uT, uPx: U.uPx },
    vertexShader: `uniform float uT; uniform float uPx; attribute vec3 aR; varying float vA;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*mv;
      gl_PointSize = aR.z*uPx*6.0; vA = 0.35 + 0.65*(0.5+0.5*sin(uT*(0.6+aR.x*1.8) + aR.x*50.0)); }`,
    fragmentShader: `precision mediump float; varying float vA;
      void main(){ float r = length(gl_PointCoord*2.0-1.0); float m = 1.0 - smoothstep(0.2, 1.0, r); gl_FragColor = vec4(vec3(0.9), m*vA*0.8); }`,
    transparent: true, depthWrite: false,
  }));
  stars.frustumCulled = false;
  scene.add(stars);

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true, raf = 0, last = performance.now(), t = Math.random() * 20;
  const mouse = { x: 0, y: -2, i: 0, tx: 0, ty: -2, ti: 0 };
  let scroll = 0;

  function fit() {
    const w = cv.clientWidth || 1, h = cv.clientHeight || 1, dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    cam.aspect = w / h; cam.fov = w < h ? 62 : 48; cam.updateProjectionMatrix();
    U.uPx.value = dpr * (w < h ? 0.85 : 1) * Math.min(1.25, Math.max(0.7, h / 900));
  }
  function place() {
    cam.position.set(0, 2.1 + scroll * 0.6, 7 - scroll * 3.2);
    cam.lookAt(0, 0.5 - scroll * 0.4, -10);
  }
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), nv = new THREE.Vector2();
  function onMove(e) {
    if (!cv.isConnected) { api.destroy(); return; }   // страницу заменили (однофайловая версия)
    const r = cv.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom) { mouse.ti = 0; return; }
    nv.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(nv, cam);
    if (ray.ray.intersectPlane(plane, hit)) { mouse.tx = hit.x; mouse.ty = hit.z; mouse.ti = 1; } else mouse.ti = 0;
    kick();
  }
  function onLeave() { mouse.ti = 0; kick(); }
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!reduce) t += dt;
    const k = 1 - Math.pow(0.002, dt);
    mouse.x += (mouse.tx - mouse.x) * k; mouse.y += (mouse.ty - mouse.y) * k; mouse.i += (mouse.ti - mouse.i) * k * 0.6;
    U.uT.value = t; U.uM.value.set(mouse.x, mouse.y); U.uMI.value = mouse.i;
    place();
    renderer.render(scene, cam);
    if (visible && (!reduce || Math.abs(mouse.ti - mouse.i) > 0.01)) kick();
  }
  function kick() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);
  new ResizeObserver(() => { fit(); kick(); }).observe(cv);
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) { last = performance.now(); kick(); } }).observe(cv);
  fit(); place(); kick();
  const api = {
    scroll(v) { scroll = Math.max(0, Math.min(1, v)); kick(); },
    destroy() { window.removeEventListener('pointermove', onMove); document.removeEventListener('pointerleave', onLeave); cancelAnimationFrame(raf); renderer.dispose(); },
  };
  return api;
}

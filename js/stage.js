/* The two 3D models: a cold plate that acts out each problem, and a quick disconnect to plug and unplug.
   Loaded only when a stage is near the screen. Draws only while something moves. */
import * as THREE from './vendor/three.min.js';

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const ease = (t) => t * t * (3 - 2 * t);

/* ---------- shared stage: renderer, light, drag to turn ---------- */
function makeStage(el, { fov = 30, dist = 9, yaw = 0.6, pitch = 0.5, minPitch = -0.2, maxPitch = 1.35, wide = 1.12 }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.localClippingEnabled = true;
  const canvas = renderer.domElement;
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', el.dataset.label);
  el.prepend(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 60);
  const root = new THREE.Group();
  scene.add(root);

  // a small studio for the metal to reflect
  const room = new THREE.Scene();
  const panel = (w, h, x, y, z, c, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  };
  room.add(new THREE.Mesh(new THREE.SphereGeometry(20, 24, 12), new THREE.MeshBasicMaterial({ color: '#7f949d', side: THREE.BackSide })));
  panel(11, 9, 0, 9, -3, '#ffffff', 3.4);
  panel(2.5, 9, -9, 2, 4, '#dbeeff', 5);
  panel(2, 8, 9, 1, -2, '#ffe0c8', 4);
  panel(8, 1.2, 0, 1, 10, '#ffffff', 2.4);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(room, 0.03).texture;
  pm.dispose();
  const key = new THREE.DirectionalLight('#ffffff', 1.6);
  key.position.set(3, 6, 4);
  scene.add(key, new THREE.HemisphereLight('#ffffff', '#5a4638', 0.9));

  const s = { yaw, pitch, vy: 0, vp: 0, drag: null, dirty: true, spin: REDUCED ? 0 : 5, seen: false, last: 0 };
  const ticks = [];
  const place = () => {
    const d = dist * s.fit;
    camera.position.set(Math.sin(s.yaw) * Math.cos(s.pitch) * d, Math.sin(s.pitch) * d, Math.cos(s.yaw) * Math.cos(s.pitch) * d);
    camera.lookAt(0, 0, 0);
  };
  const size = () => {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    s.fit = Math.max(1, wide / camera.aspect);
    camera.updateProjectionMatrix();
    s.dirty = true; wake();
  };
  s.fit = 1;

  let raf = 0;
  const frame = (now) => {
    raf = 0;
    const dt = Math.min(0.05, (now - s.last) / 1000 || 0.016);
    s.last = now;
    let busy = false;
    if (!s.drag) {
      if (Math.abs(s.vy) + Math.abs(s.vp) > 0.002) {
        s.yaw += s.vy * dt; s.pitch += s.vp * dt; s.vy *= 0.94; s.vp *= 0.94; busy = true;
      } else if (s.spin > 0) { // a short turn on arrival, then it rests
        s.yaw += 0.35 * dt * Math.min(1, s.spin); s.spin -= dt; busy = true;
      }
    }
    s.pitch = Math.max(minPitch, Math.min(maxPitch, s.pitch));
    for (const t of ticks) busy = t(dt, now / 1000) || busy;
    place();
    renderer.render(scene, camera);
    if (s.seen && (busy || s.drag)) wake();
  };
  function wake() { if (!raf && s.seen) raf = requestAnimationFrame(frame); }

  canvas.addEventListener('pointerdown', (e) => {
    s.drag = [e.clientX, e.clientY]; s.spin = 0; s.vy = s.vp = 0;
    canvas.setPointerCapture(e.pointerId); el.classList.add('held'); wake();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!s.drag) return;
    const dx = e.clientX - s.drag[0], dy = e.clientY - s.drag[1];
    s.drag = [e.clientX, e.clientY];
    s.yaw -= dx * 0.009; s.vy = -dx * 0.35;
    if (e.pointerType === 'mouse') { s.pitch += dy * 0.007; s.vp = dy * 0.25; }
    wake();
  });
  const drop = () => { s.drag = null; el.classList.remove('held'); if (REDUCED) s.vy = s.vp = 0; wake(); };
  canvas.addEventListener('pointerup', drop);
  canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.14], ArrowDown: [0, -0.14] }[e.key];
    if (!k) return;
    e.preventDefault(); s.spin = 0; s.yaw += k[0]; s.pitch += k[1]; wake();
  });

  new ResizeObserver(size).observe(el);
  new IntersectionObserver(([e]) => { s.seen = e.isIntersecting; s.last = performance.now(); wake(); }).observe(el);
  size();
  el.classList.add('live');
  return { THREE, root, scene, s, wake, ticks };
}

/* moves numbers toward targets */
function tween(st, vals, speed = 1.5) {
  const from = { ...vals }, to = { ...vals };
  let t = 1;
  st.ticks.push((dt) => {
    if (t >= 1) return false;
    t = REDUCED ? 1 : Math.min(1, t + dt * speed);
    for (const k in vals) vals[k] = from[k] + (to[k] - from[k]) * ease(t);
    return true;
  });
  return (next) => { Object.assign(from, vals); Object.assign(to, next); t = 0; st.wake(); };
}

const metal = (color, rough = 0.32, extra = {}) => new THREE.MeshStandardMaterial({ color, metalness: 0.93, roughness: rough, ...extra });
const roundRect = (w, h, r) => {
  const p = new THREE.Shape(), x = -w / 2, y = -h / 2;
  p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  p.lineTo(x + w, y + h - r); p.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  p.lineTo(x + r, y + h); p.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  p.lineTo(x, y + r); p.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return p;
};
const slab = (shape, depth, mat, bevel = 0.03) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 12 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
  return new THREE.Mesh(g, mat);
};
const lathe = (pts, mat, seg = 72) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), mat);

/* ---------- cold plate ---------- */
function buildPlate() {
  const g = new THREE.Group();
  const copper = metal('#d07a4a', 0.28), steel = metal('#cfd8dc', 0.3), dark = metal('#26343a', 0.5);
  const lidMat = metal('#dd8a58', 0.22, { transparent: true });
  const braze = new THREE.MeshStandardMaterial({ color: '#f0d9b0', metalness: 0.9, roughness: 0.4, emissive: '#ff8a3c', emissiveIntensity: 0 });

  // base with a pocket, and fins in the pocket
  const outer = roundRect(3.4, 3.4, 0.28);
  outer.holes.push(new THREE.Path(roundRect(2.7, 2.7, 0.16).getPoints(10)));
  const base = new THREE.Group();
  const floor = slab(roundRect(3.4, 3.4, 0.28), 0.14, copper); floor.position.y = -0.12;
  base.add(floor, slab(outer, 0.34, copper));
  const N = 34, fins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.028, 0.24, 2.0), copper, N);
  const m = new THREE.Matrix4();
  for (let i = 0; i < N; i++) fins.setMatrixAt(i, m.makeTranslation(-1.0 + i * (2.0 / (N - 1)), 0.14, 0));
  base.add(fins);

  // braze line round the pocket
  const ring = roundRect(3.04, 3.04, 0.22).getPoints(16).map((p) => new THREE.Vector3(p.x, 0, p.y));
  const seam = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true, 'centripetal'), 220, 0.035, 8, true), braze);
  seam.position.y = 0.35;

  // lid, screws, fittings and hoses
  const lid = new THREE.Group();
  const top = slab(roundRect(3.4, 3.4, 0.28), 0.16, lidMat);
  lid.add(top);
  for (const [x, z] of [[-1.45, -1.45], [1.45, -1.45], [-1.45, 1.45], [1.45, 1.45]]) {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 6), steel); b.position.set(x, 0.2, z); lid.add(b);
  }
  const fits = [-0.75, 0.75].map((x, i) => {
    const f = new THREE.Group();
    f.add(lathe([[0.1, 0], [0.3, 0], [0.3, 0.1], [0.22, 0.14], [0.22, 0.3], [0.27, 0.32], [0.27, 0.42], [0.18, 0.46], [0.18, 0.62], [0.1, 0.62]], steel));
    const c = new THREE.CatmullRomCurve3([[0, 0.5, 0], [0, 0.95, 0], [x * 0.25, 1.35, -0.25], [x * 0.7, 1.55, -0.95], [x * 0.9, 1.5, -1.7]].map((p) => new THREE.Vector3(...p)));
    const hose = new THREE.Mesh(new THREE.TubeGeometry(c, 60, 0.15, 18), new THREE.MeshStandardMaterial({ color: i ? '#c8432f' : '#2f7fd6', roughness: 0.55, metalness: 0.1 }));
    const end = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.3, 24), steel);
    end.position.copy(c.getPoint(1)); end.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), c.getTangent(1)); f.add(end);
    f.add(hose); f.position.set(x, 0.14, 0); lid.add(f);
    return f;
  });

  // chip underneath
  const chip = new THREE.Group();
  const board = slab(roundRect(2.9, 2.9, 0.1), 0.09, new THREE.MeshStandardMaterial({ color: '#1d4a45', roughness: 0.7, metalness: 0.2 }), 0.01);
  const die = slab(roundRect(1.5, 1.5, 0.05), 0.12, dark, 0.01); die.position.y = 0.09;
  chip.add(board, die);
  g.add(chip, base, seam, lid);
  return { g, base, seam, lid, fits, chip, lidMat, braze };
}

function plateStage(el) {
  const st = makeStage(el, { dist: 11.8, yaw: 0.65, pitch: 0.6, minPitch: 0.05 });
  const A = buildPlate(), B = buildPlate();
  st.root.add(A.g, B.g);
  const v = { gap: 0, glow: 0, pull: 0, pair: 0, clear: 0, leak: 0, scan: 0 };
  const go = tween(st, v);
  const STATES = {
    approval: { gap: 0, glow: 0, pull: 0, pair: 0, clear: 0, leak: 0, scan: 1 },
    supplier: { gap: 0, glow: 0, pull: 0, pair: 1, clear: 0, leak: 0, scan: 0 },
    ocp: { gap: 1, glow: 0, pull: 0, pair: 0, clear: 0, leak: 0, scan: 0 },
    joints: { gap: 0.3, glow: 1, pull: 1, pair: 0, clear: 0, leak: 0, scan: 0 },
    failure: { gap: 0, glow: 0, pull: 0, pair: 0, clear: 1, leak: 1, scan: 0 },
  };

  // drips from one fitting, and the light that sweeps the part
  const drops = [...Array(7)].map(() => {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), new THREE.MeshStandardMaterial({ color: '#58b4ff', emissive: '#1668c9', emissiveIntensity: 0.6, roughness: 0.1 }));
    d.visible = false; A.g.add(d); return d;
  });
  const spot = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.03, 10, 48), new THREE.MeshBasicMaterial({ color: '#ff5a44', transparent: true }));
  spot.rotation.x = Math.PI / 2; spot.position.set(0.75, 0.56, 0); A.g.add(spot);
  const sweep = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 1.5), new THREE.MeshBasicMaterial({ color: '#7fd0ff', transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }));
  st.root.add(sweep);

  let live = 0;
  st.ticks.push((dt, now) => {
    live = Math.max(0, live - dt);
    for (const [p, sign] of [[A, -1], [B, 1]]) {
      const k = v.gap;
      p.g.position.set(sign * 1.75 * v.pair, -0.7 - 0.35 * k, 0);
      p.g.scale.setScalar(1 - 0.3 * v.pair - 0.14 * k);
      p.lid.position.y = 0.38 + 1.25 * k;
      p.seam.position.y = 0.36 + 0.55 * k;
      p.chip.position.y = -0.36 - 0.85 * k;
      p.fits.forEach((f, i) => { f.position.y = 0.14 + 0.5 * v.pull + 0.35 * k * (v.pull ? 0 : 1); });
      p.braze.emissiveIntensity = v.glow * (1.7 + (live && !REDUCED ? Math.sin(now * 4) * 0.7 : 0));
      p.lidMat.opacity = 1 - 0.72 * v.clear;
      p.lidMat.depthWrite = v.clear < 0.5;
    }
    B.g.visible = v.pair > 0.01;
    spot.visible = v.leak > 0.01;
    spot.material.opacity = v.leak;
    spot.scale.setScalar(1 + (live && !REDUCED ? 0.18 * Math.sin(now * 5) : 0));
    drops.forEach((d, i) => {
      const t = ((now * 0.55 + i / drops.length) % 1);
      d.visible = v.leak > 0.6 && (live > 0 || i < 2);
      const a = 0.5 + i * 0.35, r = 0.3 + (REDUCED || !live ? 0.35 + i * 0.4 : t * 1.35);
      const over = Math.max(0, r - 1.0);
      d.position.set(0.75 + Math.cos(a - 1) * r * 0.75, 0.58 - over * over * 5, Math.sin(a) * r * 1.5);
    });
    const go = v.scan * (live > 0 && !REDUCED ? 1 : 0);
    sweep.visible = go > 0.02;
    sweep.material.opacity = 0.28 * go;
    sweep.position.set(0, 0.2, Math.sin(now * 1.5) * 1.9);
    return live > 0;
  });

  const set = (name) => {
    if (!STATES[name] || el.dataset.now === name) return;
    el.dataset.now = name; live = REDUCED ? 0 : 5; go(STATES[name]);
  };
  st.wake();
  return { set };
}

/* ---------- quick disconnect ---------- */
function couplingStage(el) {
  const st = makeStage(el, { dist: 10.5, yaw: 0.35, pitch: 0.32, minPitch: -0.6, maxPitch: 1.1, wide: 1.5 });
  const cut = new THREE.Plane(new THREE.Vector3(0, 0, -1), 9);
  const opt = { side: THREE.DoubleSide, clippingPlanes: [cut] };
  const plum = metal('#a65fc0', 0.34, opt), steel = metal('#cfd8dc', 0.26, opt), seal = new THREE.MeshStandardMaterial({ color: '#1c262b', roughness: 0.8, ...opt });
  const axis = new THREE.Group(); axis.rotation.z = -Math.PI / 2; st.root.add(axis); // lathe axis points right

  // socket on the left
  const S = new THREE.Group();
  S.add(lathe([[0.3, -2.9], [0.52, -2.9], [0.52, -2.2], [0.8, -2.15], [0.8, -1.75], [1.02, -1.68], [1.02, -0.1], [0.95, 0], [0.72, 0], [0.72, -1.3], [0.3, -1.34], [0.3, -2.9]], plum));
  const ribs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.05, 1.0, 0.05), plum, 48), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; ribs.setMatrixAt(i, M.compose(new THREE.Vector3(Math.cos(a) * 1.03, -0.85, Math.sin(a) * 1.03), Q.setFromAxisAngle(Y, -a), new THREE.Vector3(1, 1, 1))); }
  const sv = lathe([[0, -1.2], [0.27, -1.2], [0.27, -0.95], [0.16, -0.75], [0, -0.75]], steel); // spring valve
  const o1 = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.05, 12, 60), seal); o1.rotation.x = Math.PI / 2; o1.position.y = -0.35;
  S.add(ribs, sv, o1);
  // plug on the right
  const P = new THREE.Group();
  const th = []; for (let i = 0; i < 6; i++) th.push([0.56, 1.25 + i * 0.16], [0.66, 1.33 + i * 0.16]);
  P.add(lathe([[0.3, 0], [0.62, 0], [0.64, 0.05], [0.64, 0.72], [0.86, 0.76], [0.98, 0.84], [0.98, 1.16], [0.86, 1.22], ...th, [0.56, 2.25], [0.5, 2.3], [0.5, 2.9], [0.3, 2.9], [0.3, 0]], steel));
  const pv = lathe([[0, 0.02], [0.27, 0.02], [0.27, 0.3], [0, 0.3]], plum);
  const o2 = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.045, 12, 60), seal); o2.rotation.x = Math.PI / 2; o2.position.y = 0.4;
  P.add(pv, o2);
  axis.add(S, P);

  // coolant beads in the bore, and one drip
  const nB = 170, bead = new THREE.InstancedMesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshStandardMaterial({ color: '#6cc0ff', emissive: '#1f7fe0', emissiveIntensity: 1.1 }), nB);
  axis.add(bead);
  const seed = [...Array(nB)].map((_, i) => [(i * 0.618) % 1, Math.sqrt((i * 0.377) % 1) * 0.24, i * 2.39996]);
  const drip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshStandardMaterial({ color: '#6cc0ff', emissive: '#1668c9', emissiveIntensity: 0.6, roughness: 0.1 }));
  drip.visible = false; st.root.add(drip);

  const v = { join: 0, open: 0 };
  const go = tween(st, v, 2.4);
  let flow = 0, fall = 9;
  st.ticks.push((dt, now) => {
    const j = v.join, gap = 1.9 * (1 - j);
    S.position.y = -gap / 2 + 0.35 * j; P.position.y = gap / 2 - 0.8 * j + 0.35 * j;
    const press = Math.max(0, (j - 0.7) / 0.3); // the two valves push each other open
    sv.position.y = -0.22 * press; pv.position.y = 0.28 * press;
    cut.constant = 9 - 9 * v.open; // in front of the axis when closed, through it when open
    flow = Math.max(0, flow - dt);
    const run = j > 0.97;
    bead.visible = v.open > 0.5;
    for (let i = 0; i < nB; i++) {
      const [a, r, w] = seed[i];
      let y = run ? ((a + (REDUCED ? 0 : now * 0.32)) % 1) * 5.4 - 2.7 : -2.8 + a * 1.25;
      const wide = run && y > -1.0 && y < 0.2 ? 0.27 : 0; // around the open valves
      M.makeTranslation(Math.cos(w) * (r + wide), y + (run ? 0 : S.position.y), Math.sin(w) * (r + wide));
      bead.setMatrixAt(i, M);
    }
    bead.instanceMatrix.needsUpdate = true;
    fall += dt;
    drip.visible = fall < 0.9 && !REDUCED;
    drip.position.set(-0.1, -0.75 - fall * fall * 3.4, 0.2);
    return (run && flow > 0 && bead.visible) || fall < 0.9;
  });
  cut.normal.set(0, 0, -1);
  let was = 0;
  const join = (x) => {
    if (x < 0.5 && was >= 0.97) fall = -0.25;
    if (x >= 0.97) flow = 6;
    was = x < 0.5 ? 0 : Math.max(was, x);
    go({ join: x }); st.s.spin = 0;
  };
  return { join, open: (on) => { go({ open: on ? 1 : 0 }); if (on) flow = 6; } };
}

export const mount = (el) => (el.dataset.stage === 'coupling' ? couplingStage(el) : plateStage(el));

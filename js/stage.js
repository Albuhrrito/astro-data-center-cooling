/* The 3D stage every model shares: studio light, drag to turn, X-ray shells, flowing water, name tags.
   The five models themselves are in models.js. Loaded only when a stage comes near the screen. */
import * as THREE from './vendor/three.min.js';
import { MODELS } from './models.js';

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

/* ---------- water ----------
   One material for all coolant. Each vertex knows how long the water took to get there (aT), so the
   pattern moves at the true speed of the flow: faster where the gap is narrow. aH is heat, 0 cool to 1 hot.
   aC places the vertex across the stream. Behind a shut valve the water keeps slowly turning over. */
function makeWater(o = {}) {
  return new THREE.ShaderMaterial({
    transparent: true, side: THREE.DoubleSide, depthWrite: true,
    uniforms: {
      uP: { value: 0 }, uE: { value: 0 }, uA: { value: o.alpha ?? 0.94 }, uK: { value: o.k ?? 1.5 },
      cA: { value: new THREE.Color(o.cool || '#1d7fe0') }, cM: { value: new THREE.Color(o.mid || '#9a6fc4') }, cB: { value: new THREE.Color(o.hot || '#ee4a33') },
    },
    vertexShader: `attribute float aT; attribute float aH; attribute vec2 aC;
      varying float vT, vH; varying vec2 vC; varying vec3 vN, vP;
      void main(){ vT=aT; vH=aH; vC=aC; vN=normalMatrix*normal; vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p; }`,
    fragmentShader: `uniform float uP,uE,uA,uK; uniform vec3 cA,cM,cB; varying float vT,vH; varying vec2 vC; varying vec3 vN,vP;
      float h(vec3 p){ p=fract(p*.3183099+vec3(.1,.2,.3)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float n(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){
        float turn=(.5-vC.x)*2.;                       // slow turnover: out along the middle, back along the wall
        float s=vT*uK-uP-uE*turn;
        vec2 c=vC*vec2(5.,5.);
        float wob=n(vec3(s*.8,c*.6))*1.3;
        float a=n(vec3(s*1.1+wob,c*1.4+wob)), b=n(vec3(s*2.6+7.,c*2.9+wob));
        float st=a*.62+b*.38;
        float heat=clamp(vH+(st-.5)*.16*step(.001,vH)*step(vH,.999),0.,1.);
        vec3 col=heat<.5?mix(cA,cM,heat*2.):mix(cM,cB,heat*2.-1.);
        vec3 N=normalize(vN), E=normalize(-vP); if(dot(N,E)<0.)N=-N;
        float lit=.62+.38*clamp(dot(N,normalize(vec3(.35,.8,.5))),0.,1.);
        col*=lit*(.62+.75*st);
        col+=vec3(.75,.9,1.)*smoothstep(.60,.78,st)*.42;          // bright threads that show the direction
        col+=vec3(.8,.95,1.)*pow(1.-clamp(dot(N,E),0.,1.),3.)*.28;
        gl_FragColor=vec4(col,uA);
        #include <colorspace_fragment>
      }`,
  });
}
const setWater = (g, fT, fH, fC) => {
  const p = g.attributes.position, n = p.count, T = new Float32Array(n), H = new Float32Array(n), C = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), c = fC(x, y, z, i);
    T[i] = fT(x, y, z, i); H[i] = fH(x, y, z, i); C[i * 2] = c[0]; C[i * 2 + 1] = c[1];
  }
  g.setAttribute('aT', new THREE.BufferAttribute(T, 1)); g.setAttribute('aH', new THREE.BufferAttribute(H, 1)); g.setAttribute('aC', new THREE.BufferAttribute(C, 2));
  return g;
};
/* water in a box-shaped passage; fT and fH take x, y, z */
const waterBox = (mat, [x0, y0, z0], [x1, y1, z1], fT, fH, seg = [12, 4, 12], across) => {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0, ...seg); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return new THREE.Mesh(setWater(g, fT, fH, across || ((x, y, z) => [(z - z0) / (z1 - z0) * 1.7 + (x - x0) * 0.9, (y - y0) / (y1 - y0) + (x + z) * 0.35])), mat);
};
/* water in a pipe along a curve */
const waterTube = (mat, curve, r, { t0 = 0, scale = 1, heat = 0, heat1 = heat, seg = 90, ends = true } = {}) => {
  const L = curve.getLength(), R = 18, g = new THREE.TubeGeometry(curve, seg, r, R), ringOf = (i) => Math.floor(i / (R + 1)) / seg;
  setWater(g, (x, y, z, i) => t0 + ringOf(i) * L * scale, (x, y, z, i) => mix(heat, heat1, ringOf(i)),
    (x, y, z, i) => { const a = (i % (R + 1)) / R * Math.PI * 2; return [0.5 + 0.5 * Math.cos(a), 0.5 + 0.5 * Math.sin(a)]; });
  const m = new THREE.Mesh(g, mat);
  if (ends) for (const e of [0, 1]) {
    const c = setWater(new THREE.CircleGeometry(r, 20), () => t0 + e * L * scale, () => (e ? heat1 : heat), (x, y) => [0.5 + x / r / 2, 0.5 + y / r / 2]);
    const k = new THREE.Mesh(c, mat); k.position.copy(curve.getPointAt(e)); k.quaternion.setFromUnitVectors(V(0, 0, 1), curve.getTangentAt(e)); m.add(k);
  }
  m.userData.t1 = t0 + L * scale;
  return m;
};

/* ---------- metal, plastic and X-ray shells ---------- */
const metal = (color, roughness = 0.3, o = {}) => new THREE.MeshStandardMaterial({ color, metalness: 0.95, roughness, ...o });
const matte = (color, roughness = 0.6, o = {}) => new THREE.MeshStandardMaterial({ color, metalness: 0.05, roughness, ...o });
/* a copy that turns to glass in X-ray view: clear face-on, bright at the edges */
function shell(base, xr, clear = 0.05, rim = 0.55) {
  const m = base.clone();
  m.transparent = true;
  m.onBeforeCompile = (s) => {
    s.uniforms.uX = xr;
    s.fragmentShader = 'uniform float uX;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
      float eg=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.2);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(gl_FragColor.rgb,vec3(.62,.84,.95),.7),uX);
      gl_FragColor.a=mix(1.,${clear.toFixed(3)}+eg*${rim.toFixed(3)},uX);`);
  };
  m.customProgramCacheKey = () => 'shell' + clear + rim;
  m.userData.shell = true;
  return m;
}

/* ---------- shapes ---------- */
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
const roundRect = (w, h, r) => {
  const p = new THREE.Shape(), x = -w / 2, y = -h / 2;
  p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  p.lineTo(x + w, y + h - r); p.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  p.lineTo(x + r, y + h); p.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  p.lineTo(x, y + r); p.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return p;
};
const hole = (s, x, y, r) => { const h = new THREE.Path(); h.absarc(x, y, r, 0, Math.PI * 2, true); s.holes.push(h); return s; };
/* flat plate lying in x-z, sitting on y = 0 */
const plate = (shape, t, mat, bevel = 0.02) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.001, t - bevel * 2), bevelEnabled: bevel > 0, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 14 });
  g.rotateX(-Math.PI / 2); g.translate(0, bevel, 0);
  return new THREE.Mesh(g, mat);
};
const box = (w, h, d, mat, x = 0, y = 0, z = 0) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z);
/* box with softened edges, centred */
const block = (w, h, d, mat, x = 0, y = 0, z = 0, r = 0.04) => {
  const g = new THREE.ExtrudeGeometry(roundRect(w, h, Math.min(r * 1.6, w / 2.1, h / 2.1)), { depth: d - r * 2, bevelEnabled: true, bevelSize: r, bevelOffset: -r, bevelThickness: r, bevelSegments: 2, curveSegments: 6 });
  g.translate(0, 0, -d / 2 + r);
  return mesh(g, mat, x, y, z);
};
const cyl = (r, h, mat, x = 0, y = 0, z = 0, seg = 40) => mesh(new THREE.CylinderGeometry(r, r, h, seg), mat, x, y, z);

/* turned part with crisp edges. pts = closed outline [radius, height]. from/len pick an arc. */
function turned(pts, from = 0, len = Math.PI * 2, seg = 72) {
  let A = 0; for (let i = 0; i < pts.length; i++) { const [a, b] = pts[i], [c, d] = pts[(i + 1) % pts.length]; A += a * d - c * b; }
  const P = A < 0 ? [...pts].reverse() : pts, pos = [], nor = [], idx = [], n = Math.max(6, Math.round(seg * len / (Math.PI * 2)));
  for (let i = 0; i < P.length; i++) {
    const [r0, y0] = P[i], [r1, y1] = P[(i + 1) % P.length], l = Math.hypot(r1 - r0, y1 - y0);
    if (l < 1e-6 || (r0 < 1e-6 && r1 < 1e-6)) continue;
    const nr = (y1 - y0) / l, ny = -(r1 - r0) / l, b = pos.length / 3;
    for (let k = 0; k <= n; k++) {
      const a = from + len * k / n, s = Math.sin(a), c = Math.cos(a);
      pos.push(r0 * s, y0, r0 * c, r1 * s, y1, r1 * c); nor.push(nr * s, ny, nr * c, nr * s, ny, nr * c);
    }
    for (let k = 0; k < n; k++) { const q = b + k * 2; idx.push(q, q + 2, q + 1, q + 2, q + 3, q + 1); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}
/* turned part whose front third turns to glass, showing a true cut face behind it */
const WEDGE = { mid: -0.35, half: 1.12 };
function cutaway(pts, mat, cutMat, glass) {
  const g = new THREE.Group(), a = WEDGE.mid - WEDGE.half, b = WEDGE.mid + WEDGE.half;
  g.add(new THREE.Mesh(turned(pts, b, Math.PI * 2 - WEDGE.half * 2), mat));
  const w = new THREE.Mesh(turned(pts, a, WEDGE.half * 2), glass); w.renderOrder = 6; g.add(w);
  const s = new THREE.ShapeGeometry(new THREE.Shape(pts.map(([r, y]) => new THREE.Vector2(r, y))));
  for (const f of [a, b]) { const c = new THREE.Mesh(s, cutMat); c.rotation.y = f - Math.PI / 2; g.add(c); }
  return g;
}
const inWedge = (a) => Math.abs(Math.atan2(Math.sin(a - WEDGE.mid), Math.cos(a - WEDGE.mid))) < WEDGE.half;
/* coil spring along y; userData.len(L) stretches the coil without fattening the wire */
const spring = (r, wire, turns, mat) => {
  const N = turns * 28, p = [];
  for (let i = 0; i <= N; i++) { const t = i / N, a = t * turns * Math.PI * 2; p.push(V(Math.cos(a) * r, t, Math.sin(a) * r)); }
  const pos = [], nor = [], idx = [];
  for (let i = 0; i <= N; i++) for (let k = 0; k <= 8; k++) { const a = i / N * turns * Math.PI * 2, q = k / 8 * Math.PI * 2, c = Math.cos(q), s = Math.sin(q); pos.push(Math.cos(a) * (r + wire * c), s * wire, Math.sin(a) * (r + wire * c)); nor.push(Math.cos(a) * c, s, Math.sin(a) * c); if (i < N && k < 8) { const b = i * 9 + k; idx.push(b, b + 9, b + 1, b + 1, b + 9, b + 10); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false;
  m.userData.len = (L) => { const a = g.attributes.position; for (let i = 0; i <= N; i++) for (let k = 0; k <= 8; k++) a.setY(i * 9 + k, i / N * L + Math.sin(k / 8 * Math.PI * 2) * wire); a.needsUpdate = true; };
  m.userData.len(1);
  return m;
};
const ring = (R, r, mat, y = 0) => { const m = new THREE.Mesh(new THREE.TorusGeometry(R, r, 12, 72), mat); m.rotation.x = Math.PI / 2; m.position.y = y; return m; };
const hexBolt = (r, h, mat) => { const g = new THREE.Group(); g.add(cyl(r, h, mat, 0, h / 2, 0, 6), cyl(r * 1.25, h * 0.2, mat, 0, 0, 0, 28)); return g; };
const sockScrew = (r, h, mat, dark) => { const g = new THREE.Group(); g.add(cyl(r, h, mat, 0, h / 2, 0, 32), cyl(r * 0.52, 0.01, dark, 0, h + 0.002, 0, 6)); return g; };
const many = (geo, mat, list) => { // list of [x, y, z, turn?]
  const m = new THREE.InstancedMesh(geo, mat, list.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = V(0, 1, 0), one = V(1, 1, 1);
  list.forEach(([x, y, z, ry = 0], i) => m.setMatrixAt(i, M.compose(V(x, y, z), Q.setFromAxisAngle(Y, ry), one)));
  return m;
};
/* pipe route through points with rounded bends */
function route(pts, r = 0.3) {
  const P = pts.map((p) => V(...p)), c = new THREE.CurvePath();
  let at = P[0];
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i].clone().sub(P[i - 1]), b = P[i + 1].clone().sub(P[i]), q = Math.min(r, a.length() / 2.02, b.length() / 2.02);
    const s = P[i].clone().addScaledVector(a.normalize(), -q), e = P[i].clone().addScaledVector(b.normalize(), q);
    c.add(new THREE.LineCurve3(at, s)); c.add(new THREE.QuadraticBezierCurve3(s, P[i], e)); at = e;
  }
  c.add(new THREE.LineCurve3(at, P[P.length - 1]));
  return new THREE.CatmullRomCurve3(c.getSpacedPoints(Math.max(24, Math.round(c.getLength() * 14))), false, 'centripetal');
}
const tube = (curve, r, mat, seg = 90) => new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 22), mat);
/* print something small on a face */
const decal = (w, h, px, draw) => {
  const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); draw(c.getContext('2d'), c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
};

const kit = { THREE, V, clamp, smooth, mix, setWater, waterBox, waterTube, metal, matte, mesh, roundRect, hole, plate, box, block, cyl, turned, cutaway, inWedge, WEDGE, spring, ring, hexBolt, sockScrew, many, route, tube, decal };

/* ---------- one renderer for every model ----------
   Each stage is a plain 2D canvas; the shared renderer draws a model and copies the picture across.
   One graphics context instead of five, and one place to recover if the browser takes it away. */
let shared = null;
function studio() {
  if (shared) return shared;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { throw Object.assign(new Error(e.message), { name: 'NoWebGL' }); }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  // a room for the metal to reflect: soft boxes under a graded sky
  const room = new THREE.Scene();
  const soft = (w, h, x, y, z, c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  const sky = new THREE.SphereGeometry(20, 32, 16), sc = [];
  for (let i = 0; i < sky.attributes.position.count; i++) { const c = new THREE.Color('#3a464c').lerp(new THREE.Color('#aebcc3'), smooth(-14, 16, sky.attributes.position.getY(i))); sc.push(c.r, c.g, c.b); }
  sky.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3));
  room.add(new THREE.Mesh(sky, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  soft(12, 7, 0, 10, -1, '#ffffff', 3.6); soft(3, 11, -10, 2, 5, '#e2f0ff', 4.6); soft(2.2, 10, 10, 1, 2, '#fff0e2', 4.4); soft(11, 1.4, 0, 2.5, 11, '#ffffff', 2.6);
  shared = { renderer, stages: new Set(), lost: false, light() { const pm = new THREE.PMREMGenerator(renderer); this.env = pm.fromScene(room, 0.02).texture; pm.dispose(); for (const s of this.stages) s.relight(this.env); } };
  shared.light();
  const gl = renderer.domElement;
  gl.addEventListener('webglcontextlost', (e) => { e.preventDefault(); shared.lost = true; });
  gl.addEventListener('webglcontextrestored', () => { shared.lost = false; shared.light(); });
  return shared;
}

/* ---------- the stage ---------- */
export async function mount(el, startValue) {
  const S = studio(), { renderer } = S;
  el.querySelectorAll('canvas, .tags').forEach((x) => x.remove()); // left over from a failed try
  const canvas = document.createElement('canvas'), pen = canvas.getContext('2d');
  canvas.tabIndex = 0;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', el.dataset.label);
  el.prepend(canvas);

  const scene = new THREE.Scene(), root = new THREE.Group();
  scene.add(root);
  scene.environment = S.env;
  const key = new THREE.DirectionalLight('#fff6ea', 2.1); key.position.set(4.5, 9, 6.5); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 26 });
  const fill = new THREE.DirectionalLight('#cfe6ff', 0.5); fill.position.set(-6, 3, 4);
  scene.add(key, fill);

  const xr = { value: 0 }, waters = [];
  const model = MODELS[el.dataset.stage]({ ...kit, xr, glass: (m, c, r) => shell(m, xr, c, r),
    water: (o) => { const m = makeWater(o); m.userData = { speed: 1, flow: 1 }; waters.push(m); return m; } });
  root.add(model.group);
  const shells = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    if (o.material.isShaderMaterial) { o.renderOrder = o.renderOrder || 2; return; }
    if (o.material.userData.shell) { shells.push(o); o.renderOrder = o.renderOrder || 5; }
    if (!o.userData.flat) o.castShadow = o.receiveShadow = true;
  });

  // name tags with leader lines
  const tags = document.createElement('div'); tags.className = 'tags'; tags.setAttribute('aria-hidden', 'true');
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); tags.append(svg);
  const labels = model.tags.map(([text, at, dx, dy, minor]) => {
    const line = document.createElementNS(NS, 'line'), dot = document.createElementNS(NS, 'circle'), s = document.createElement('span');
    dot.setAttribute('r', 3.5); s.textContent = text; svg.append(line, dot); tags.append(s);
    return { at, dx, dy, minor, line, dot, s };
  });
  el.append(tags);

  const view = { x: 0, y: 0, z: 0, ...model.view }, { fov = 26, yaw, pitch, minPitch = -0.35, maxPitch = 1.3, wide = 1.45 } = view;
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.5, 80);
  const st = { yaw, pitch, vy: 0, vp: 0, drag: null, fit: 1, seen: false, held: REDUCED, last: 0, x: 0, v: startValue, vTo: startValue, w: 1, h: 1 };

  const tmp = V(0, 0, 0);
  const placeTags = () => {
    if (!tags.classList.contains('on')) return;
    const k = clamp(st.w / 900, 0.42, 1);
    for (const l of labels) {
      const off = l.minor && st.w < 560; // fewer tags on phones
      l.s.hidden = off; l.line.style.display = l.dot.style.display = off ? 'none' : '';
      if (off) continue;
      const p = typeof l.at === 'function' ? tmp.copy(l.at()) : model.group.localToWorld(tmp.copy(l.at));
      p.project(camera);
      const X = (p.x * 0.5 + 0.5) * st.w, Y = (-p.y * 0.5 + 0.5) * st.h, lw = l.s.offsetWidth, lh = l.s.offsetHeight;
      const tx = clamp(X + l.dx * k - lw / 2, 6, st.w - lw - 6), ty = clamp(Y + l.dy * k - lh / 2, 6, st.h - lh - 6);
      l.s.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px)`;
      l.dot.setAttribute('cx', X); l.dot.setAttribute('cy', Y);
      l.line.setAttribute('x1', X); l.line.setAttribute('y1', Y);
      l.line.setAttribute('x2', tx + lw / 2); l.line.setAttribute('y2', ty + lh / 2);
    }
  };
  let raf = 0, ratio = Math.min(devicePixelRatio, 2), slow = 0, drawn = false;
  const draw = () => {
    if (S.lost || renderer.getContext().isContextLost()) return false;
    const w = Math.max(1, Math.round(st.w * ratio)), h = Math.max(1, Math.round(st.h * ratio)), src = renderer.domElement;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    if (src.width !== w || src.height !== h) renderer.setSize(w, h, false);
    renderer.render(scene, camera);
    pen.clearRect(0, 0, w, h); pen.drawImage(src, 0, 0);
    return true;
  };
  const frame = (now) => { raf = 0; try { paint(now); } catch (e) { console.warn('3D frame:', e.message); setTimeout(wake, 500); } };
  const paint = (now) => {
    const dt = Math.min(0.05, (now - st.last) / 1000 || 0.016); st.last = now;
    if (!st.drag) {
      st.yaw += st.vy * dt; st.pitch += st.vp * dt;
      const f = Math.exp(-dt * 4); st.vy *= f; st.vp *= f;
    }
    st.pitch = clamp(st.pitch, minPitch, maxPitch);
    st.v += (st.vTo - st.v) * (REDUCED ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(st.vTo - st.v) < 0.0005) st.v = st.vTo;
    xr.value += (st.x - xr.value) * (REDUCED ? 1 : 1 - Math.exp(-dt * 5)); if (Math.abs(st.x - xr.value) < 0.002) xr.value = st.x;
    for (const s of shells) { s.material.depthWrite = xr.value < 0.4; s.castShadow = xr.value < 0.4; }
    const run = st.held ? 0 : dt;
    // on a machine that cannot keep up, trade sharpness for smoothness
    slow = run ? Math.max(0, slow + (dt > 0.03 ? 1 : -1)) : 0;
    if (slow > 45 && ratio > 1) { slow = 0; ratio = Math.max(1, ratio - 0.35); }
    for (const w of waters) { // steady flow, and the slow turnover behind a shut valve
      const u = w.uniforms, d = w.userData;
      u.uP.value += run * 1.9 * d.speed * d.flow; u.uE.value += run * 0.62 * (1 - d.flow);
    }
    model.group.updateMatrixWorld();
    model.update(st.v, run, view); // a model may move the camera's aim as its slider moves
    const d = view.dist * st.fit;
    camera.position.set(Math.sin(st.yaw) * Math.cos(st.pitch) * d + view.x, Math.sin(st.pitch) * d + view.y, Math.cos(st.yaw) * Math.cos(st.pitch) * d + view.z);
    camera.lookAt(view.x, view.y, view.z);
    drawn = draw(); placeTags();
    if (!drawn) { setTimeout(wake, 250); return; } // context away for a moment: keep asking
    if (!st.held || st.drag || Math.abs(st.vy) + Math.abs(st.vp) > 0.004 || st.v !== st.vTo || xr.value !== st.x) wake();
  };
  function wake() { if (!raf && st.seen) raf = requestAnimationFrame(frame); }
  const size = () => {
    st.w = el.clientWidth; st.h = el.clientHeight; if (!st.w || !st.h) return;
    camera.aspect = st.w / st.h; st.fit = Math.max(1, wide / camera.aspect); camera.updateProjectionMatrix(); wake();
  };

  canvas.addEventListener('pointerdown', (e) => { st.drag = [e.clientX, e.clientY]; st.vy = st.vp = 0; canvas.setPointerCapture(e.pointerId); el.classList.add('held'); wake(); });
  canvas.addEventListener('pointermove', (e) => {
    if (!st.drag) return;
    const dx = e.clientX - st.drag[0], dy = e.clientY - st.drag[1]; st.drag = [e.clientX, e.clientY];
    st.yaw -= dx * 0.008; st.vy = REDUCED ? 0 : -dx * 0.28;
    if (e.pointerType === 'mouse') { st.pitch += dy * 0.006; st.vp = REDUCED ? 0 : dy * 0.2; }
    wake();
  });
  const drop = () => { st.drag = null; el.classList.remove('held'); wake(); };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('keydown', (e) => {
    const k = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.14], ArrowDown: [0, -0.14] }[e.key];
    if (!k) return; e.preventDefault(); st.yaw += k[0]; st.pitch += k[1]; wake();
  });
  new ResizeObserver(size).observe(el);
  new IntersectionObserver(([e]) => { st.seen = e.isIntersecting; st.last = performance.now(); wake(); }).observe(el);
  size();
  S.stages.add({ relight: (env) => { scene.environment = env; wake(); } });
  // draw once now, and make sure there is a picture before calling it loaded
  if (renderer.compileAsync && renderer.extensions.has('KHR_parallel_shader_compile')) await renderer.compileAsync(scene, camera);
  for (let i = 0; ; i++) {
    st.last = performance.now(); paint(st.last);
    const t = document.createElement('canvas'); t.width = t.height = 24; const x = t.getContext('2d', { willReadFrequently: true });
    if (drawn) { x.drawImage(canvas, 0, 0, 24, 24); if (x.getImageData(0, 0, 24, 24).data.some((v, k) => k % 4 === 3 && v > 40)) break; }
    if (i === 8) throw new Error('nothing was drawn');
    await new Promise((r) => { setTimeout(r, 120); });
  }
  el.classList.add('live');
  return {
    held: st.held,
    set: (v) => { st.vTo = v; wake(); },
    xray: (on) => { st.x = on ? 1 : 0; tags.classList.toggle('on', on); wake(); },
    hold: (on) => { st.held = on; wake(); },
  };
}

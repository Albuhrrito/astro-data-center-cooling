/* The five models. Each returns { group, view, tags, update(v, dt) } where v is the slider, 0 to 1.
   Proportions follow how the real parts are built; they are simplified and not to a maker's drawing. */

/* ================= quick disconnect, on a rack manifold =================
   Turned parts share one axis (y in the axis group, pointing right on screen). Socket face at y = 0.
   Socket: fixed stem and a spring-loaded sleeve valve. Plug: a spring-loaded poppet. Both faces are flush. */
function coupling(k) {
  const { THREE, V, clamp, smooth, mix, metal, matte, glass, cutaway, inWedge, WEDGE, spring, ring, many, cyl, box, mesh, turned, water, setWater, waterTube, waterBox, route, tube } = k;
  const group = new THREE.Group(), ax = new THREE.Group(); ax.rotation.z = -Math.PI / 2; ax.position.x = 0.1; group.add(ax);
  const steel = metal('#c9d1d5', 0.24), steelG = glass(steel), cut = metal('#e9eef0', 0.6, { side: THREE.DoubleSide, metalness: 0.5 });
  const plum = metal('#9a48b5', 0.3), plumG = glass(plum), plumC = metal('#c98ade', 0.6, { side: THREE.DoubleSide, metalness: 0.4 });
  const bright = metal('#eef2f4', 0.16), brass = metal('#d9b25a', 0.26), rubber = matte('#15191b', 0.55), wire = metal('#aab4b9', 0.25);
  const IN = 1.1; // how far the plug goes in

  /* socket body, bore 0.72 */
  ax.add(cutaway([[0.72, 0], [0.86, 0], [0.88, -0.03], [0.88, -1.72], [0.94, -1.76], [0.94, -2.02], [0.83, -2.08], [0.83, -2.6], [0.52, -2.68], [0.52, -3.3], [0.3, -3.3], [0.3, -2.56], [0.72, -2.26]], steel, cut, steelG));
  // wrench flats and thread into the manifold
  ax.add(mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.42, 6), steelG, 0, -2.36, 0));
  /* locking sleeve with grip ribs: slides back to take the plug, then springs forward */
  const lock = new THREE.Group(); ax.add(lock);
  lock.add(cutaway([[0.9, 0.03], [1.04, 0.03], [1.1, -0.04], [1.1, -0.2], [1.06, -0.24], [1.06, -1.28], [1.1, -1.32], [1.1, -1.5], [1.05, -1.55], [0.9, -1.55]], plum, plumC, plumG));
  const ribs = [[], []]; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2; ribs[+inWedge(a)].push([Math.sin(a) * 1.07, -0.76, Math.cos(a) * 1.07, a]); }
  const rib = new THREE.CylinderGeometry(0.034, 0.034, 0.98, 8);
  lock.add(many(rib, plum, ribs[0]), many(rib, plumG, ribs[1]));
  /* locking balls */
  const balls = new THREE.Group(); ax.add(balls);
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.2; const b = mesh(new THREE.SphereGeometry(0.075, 18, 14), bright); b.userData.a = a; balls.add(b); }
  /* fixed stem, held at the back by a four-leg spider the water passes through */
  ax.add(new THREE.Mesh(turned([[0, -0.02], [0.4, -0.02], [0.42, -0.04], [0.42, -0.36], [0.16, -0.64], [0.16, -2.24], [0, -2.32]]), brass), ring(0.405, 0.03, rubber, -0.2));
  for (let i = 0; i < 4; i++) { const l = box(0.62, 0.09, 0.07, brass); l.position.set(Math.sin(i * Math.PI / 2 + 0.5) * 0.42, -2.12, Math.cos(i * Math.PI / 2 + 0.5) * 0.42); l.rotation.y = i * Math.PI / 2 + 0.5 - Math.PI / 2; ax.add(l); }
  /* sleeve valve and its spring */
  const slide = new THREE.Group(); ax.add(slide);
  slide.add(cutaway([[0.435, 0], [0.7, 0], [0.7, -0.44], [0.64, -0.5], [0.5, -0.5], [0.435, -0.44]], bright, cut, glass(bright)), ring(0.69, 0.028, rubber, -0.22));
  const s1 = spring(0.6, 0.032, 7, wire); ax.add(s1);
  ax.add(ring(0.72, 0.035, rubber, -0.62)); // seals round the plug nose

  /* plug */
  const plug = new THREE.Group(); ax.add(plug);
  plug.add(cutaway([[0.43, 0], [0.68, 0], [0.7, 0.03], [0.7, 0.72], [0.63, 0.75], [0.63, 0.86], [0.7, 0.9], [0.7, 1.2], [0.98, 1.2], [1.0, 1.23], [1.0, 1.42], [0.98, 1.45], [0.74, 1.47], [0.74, 2.12], [0.5, 2.18], [0.5, 2.3], [0.54, 2.32], [0.47, 2.5], [0.54, 2.52], [0.47, 2.7], [0.54, 2.72], [0.47, 2.9], [0.46, 3.2], [0.3, 3.2], [0.3, 2.3], [0.57, 2.06], [0.57, 0.52], [0.43, 0.36]], steel, cut, steelG));
  plug.add(mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.44, 6), steelG, 0, 1.78, 0));
  const poppet = new THREE.Group(); plug.add(poppet);
  poppet.add(new THREE.Mesh(turned([[0, 0], [0.4, 0], [0.42, 0.02], [0.42, 0.2], [0.3, 0.32], [0.12, 0.42], [0.12, 0.98], [0, 1.0]]), brass), ring(0.405, 0.028, rubber, 0.11));
  const s2 = spring(0.27, 0.028, 7, wire); plug.add(s2);
  for (let i = 0; i < 3; i++) { const l = box(0.46, 0.08, 0.06, brass), a = i * Math.PI * 2 / 3 + 0.9; l.position.set(Math.sin(a) * 0.34, 2.0, Math.cos(a) * 0.34); l.rotation.y = a - Math.PI / 2; plug.add(l); }
  plug.add(new THREE.Mesh(turned([[0.13, 1.95], [0.22, 1.95], [0.22, 2.05], [0.13, 2.05]]), brass));
  /* hose with crimp collar */
  const hoseG = glass(matte('#22282b', 0.75, { side: THREE.DoubleSide }), 0.04, 0.4);
  const path = new THREE.CatmullRomCurve3([V(0, 2.25, 0), V(0, 3.2, 0), V(0.18, 4.1, 0), V(0.85, 4.85, 0), V(1.9, 5.2, 0)]);
  plug.add(tube(path, 0.6, hoseG, 80));
  plug.add(mesh(new THREE.CylinderGeometry(0.67, 0.67, 0.62, 48, 1, true), glass(metal('#b9c2c6', 0.3, { side: THREE.DoubleSide })), 0, 2.72, 0));
  for (const y of [2.52, 2.72, 2.92]) plug.add(ring(0.672, 0.02, steelG, y));

  /* rack manifold: square stainless tube, always flowing */
  const man = new THREE.Group(); man.position.y = -4.0; ax.add(man);
  const side = (w, h, d, x, y, z) => box(w, h, d, glass(steel, 0.05, 0.35), x, y, z);
  man.add(side(5.6, 0.1, 1.5, 0, -0.7, 0), side(5.6, 1.5, 0.1, 0, 0, -0.75), side(5.6, 1.5, 0.1, 0, 0, 0.75));
  // front wall in pieces so the port is a real opening
  man.add(side(2.42, 0.1, 1.5, 1.59, 0.7, 0), side(2.42, 0.1, 1.5, -1.59, 0.7, 0), side(0.76, 0.1, 0.37, 0, 0.7, 0.565), side(0.76, 0.1, 0.37, 0, 0.7, -0.565));
  const boss = new THREE.Mesh(turned([[0.52, 0.72], [0.8, 0.72], [0.8, 0.9], [0.74, 0.98], [0.52, 0.98]]), steelG); man.add(boss);

  /* ---- water ---- */
  const run = water({ k: 1.25 }), sock = water({ k: 1.25 }), plg = water({ k: 1.25 });
  man.add(waterBox(run, [-2.8, -0.65, -0.7], [2.8, 0.65, 0.7], (x) => -x * 0.5, () => 0, [40, 6, 6], (x, y, z) => [z * 0.9 + 0.5, y * 1.1 + z * 0.4 + 0.5])); // axis x points down on screen, so this runs up

  // annular body of water whose walls follow the valve parts
  const NY = 110, NP = 40, NR = 6;
  function body(mat) {
    const a = WEDGE.mid + WEDGE.half, len = Math.PI * 2 - WEDGE.half * 2, n = (NY + 1) * (NP + 1) + 2 * (NY + 1) * (NR + 1);
    const g = new THREE.BufferGeometry(), at = (s) => new THREE.BufferAttribute(new Float32Array(n * s), s), idx = [];
    for (const [nm, s] of [['position', 3], ['normal', 3], ['aT', 1], ['aH', 1], ['aC', 2]]) g.setAttribute(nm, at(s));
    const grid = (b, w) => { for (let i = 0; i < NY; i++) for (let j = 0; j < w; j++) { const q = b + i * (w + 1) + j; idx.push(q, q + 1, q + w + 1, q + 1, q + w + 2, q + w + 1); } };
    grid(0, NP); grid((NY + 1) * (NP + 1), NR); grid((NY + 1) * (NP + 1) + (NY + 1) * (NR + 1), NR);
    g.setIndex(idx); const m = new THREE.Mesh(g, mat); m.frustumCulled = false;
    m.userData.shape = (y0, y1, out, inn, t0) => {
      const P = g.attributes.position, N = g.attributes.normal, T = g.attributes.aT, C = g.attributes.aC, dy = (y1 - y0) / NY; let t = t0, q = 0;
      const o = [], i0 = [], tt = [];
      for (let i = 0; i <= NY; i++) { const y = y0 + dy * i, R = out(y) - 0.012, r = Math.max(0, inn(y) + 0.008); o.push(R); i0.push(Math.min(r, R - 0.004)); tt.push(t); t += dy * clamp((R * R - r * r) / 0.16, 0.25, 2.6); }
      for (let i = 0; i <= NY; i++) for (let j = 0; j <= NP; j++, q++) { const f = a + len * j / NP, s = Math.sin(f), c = Math.cos(f); P.setXYZ(q, o[i] * s, y0 + dy * i, o[i] * c); N.setXYZ(q, s, 0, c); T.setX(q, tt[i]); C.setXY(q, 1, j / NP * 3); }
      for (const f of [WEDGE.mid - WEDGE.half, a]) { const s = Math.sin(f), c = Math.cos(f), sg = f === a ? -1 : 1; for (let i = 0; i <= NY; i++) for (let j = 0; j <= NR; j++, q++) { const r = k.mix(i0[i], o[i], j / NR); P.setXYZ(q, r * s, y0 + dy * i, r * c); N.setXYZ(q, c * sg, 0, -s * sg); T.setX(q, tt[i]); C.setXY(q, i0[i] > 0.02 ? (r - i0[i]) / (o[i] - i0[i]) : r / o[i], sg > 0 ? 0.3 : 1.3); } }
      for (const v of [P, N, T, C]) v.needsUpdate = true;
      return t;
    };
    return m;
  }
  const wS = body(sock), wP = body(plg); ax.add(wS, wP);
  const len = path.getLength(), hoseW = waterTube(plg, path, 0.3, { t0: 0, scale: 0.56, heat: 0, seg: 90, ends: false }); plug.add(hoseW);
  const hT = hoseW.geometry.attributes.aT, h0 = hT.array.slice();
  const lerpAt = (y, pts) => { if (y <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], (y - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[pts.length - 1][1]; };

  let was = -1, state = {};
  const pose = (v) => {
    const yp = v < 0.45 ? mix(1.75, 0, smooth(0, 0.45, v)) : -IN * smooth(0.45, 1, v), ins = Math.max(0, -yp);
    plug.position.y = yp;
    const front = -0.02 - ins; slide.position.y = front;
    s1.position.y = -2.06; s1.userData.len(2.06 + front - 0.5);
    const q = Math.max(0, ins - 0.02); poppet.position.y = q;
    s2.position.y = q + 0.36; s2.userData.len(1.95 - q - 0.36);
    const back = Math.sin(Math.PI * clamp((ins - 0.05) / (IN - 0.06))); lock.position.y = -0.32 * back;
    const lk = smooth(IN - 0.12, IN - 0.02, ins);
    balls.children.forEach((b) => { const r = mix(0.8, 0.735, lk); b.position.set(Math.sin(b.userData.a) * r, -0.3, Math.cos(b.userData.a) * r); });
    // passage walls, in socket heights
    const joined = ins > 0.38;
    const stem = [[-2.34, 0], [-2.3, 0.16], [-0.64, 0.16], [-0.36, 0.42], [-0.02, 0.42]];
    const pop = [[yp + q, 0.42], [yp + q + 0.2, 0.42], [yp + q + 0.32, 0.3], [yp + q + 0.42, 0.12], [yp + q + 0.98, 0.12], [yp + q + 1.03, 0]];
    const outS = (y) => (y > front - 0.5 && y < front + 0.01 ? 0.435 : lerpAt(y, [[-2.56, 0.3], [-2.26, 0.72], [0, 0.72]]));
    const outP = (y) => lerpAt(y - yp, [[0.36, 0.43], [0.52, 0.57], [2.06, 0.57], [2.3, 0.3]]);
    const tEnd = wS.userData.shape(-3.75, joined ? yp : -0.4, outS, (y) => lerpAt(y, stem), 0);
    const t2 = wP.userData.shape(joined ? yp : yp + 0.26, yp + 2.3, outP, (y) => (y < -0.02 && joined ? lerpAt(y, stem) : lerpAt(y, pop)), joined ? tEnd : 0);
    for (let i = 0; i < h0.length; i++) hT.setX(i, h0[i] + t2); hT.needsUpdate = true;
    state.flow = smooth(0.38, 0.7, ins);
  };
  const w = (y, r = 0, off = 0) => () => ax.localToWorld(V(-r, y, off));
  return {
    group, view: { dist: 18, yaw: 0.14, pitch: 0.2, minPitch: -0.7, wide: 1.5 },
    tags: [['Rack manifold', w(-4, 1.4, 0.7), -30, -150, true], ['Lock sleeve', w(-0.9, 1.05), 90, -130, true], ['Fixed stem', w(-1.2, 0.05, 0.16), -10, 230], ['Spring', w(-1.8, -0.5, 0.35), -170, 150],
      ['Valve that slides', () => ax.localToWorld(V(-0.55, slide.position.y - 0.25, 0.3)), -90, -170],
      ['Valve that opens', () => ax.localToWorld(V(-0.3, plug.position.y + poppet.position.y + 0.1, 0.35)), 150, -170], ['Seal', w(-0.62, -0.72, 0.2), 130, 150, true], ['Hose', () => ax.localToWorld(V(0.6, plug.position.y + 4.2, 0.3)), 30, 110]],
    update(v, dt, view) {
      if (v !== was) { was = v; pose(v); }
      const e = smooth(0, 1, v); view.x = mix(0.95, 0.05, e); view.dist = mix(18, 16, e);
      sock.userData.flow = plg.userData.flow = state.flow;
      if (state.flow > 0.02) plg.uniforms.uP.value = sock.uniforms.uP.value;
    },
  };
}

/* ================= cold plate on a GPU package ================= */
function coldplate(k) {
  const { THREE, V, clamp, smooth, mix, metal, matte, glass, plate, roundRect, hole, box, block, cyl, many, mesh, spring, sockScrew, water, waterBox, waterTube, tube, turned, decal, route } = k;
  const group = new THREE.Group(); group.position.y = -0.55;
  const copper = metal('#c87445', 0.26), copperG = glass(copper, 0.05, 0.5), steel = metal('#cdd5d9', 0.26), steelG = glass(steel), dark = matte('#0d1113', 0.5), blackox = metal('#2b3236', 0.42);
  const layers = {}; for (const n of ['board', 'base', 'guide', 'cover']) group.add(layers[n] = new THREE.Group());

  /* board and package */
  const pcb = matte('#12352f', 0.62), B = layers.board;
  B.add(plate(roundRect(7.2, 6.0, 0.16), 0.12, pcb, 0.015));
  B.children[0].position.y = -0.42;
  const sub = plate(roundRect(3.7, 3.5, 0.08), 0.1, matte('#1d5a45', 0.5), 0.012); sub.position.y = -0.3; B.add(sub);
  const rim = roundRect(3.7, 3.5, 0.08); rim.holes.push(new THREE.Path(roundRect(3.2, 3.0, 0.06).getPoints(6))); const st = plate(rim, 0.1, steel, 0.012); st.position.y = -0.2; B.add(st);
  const die = metal('#5c6f7c', 0.12, { metalness: 0.7, emissive: '#ff5a2a', emissiveIntensity: 0 });
  B.add(box(1.5, 0.12, 1.15, die, 0, -0.14, 0.6), box(1.5, 0.12, 1.15, die, 0, -0.14, -0.6));
  const hbm = matte('#20272b', 0.3); for (const x of [-1.16, 1.16]) for (let i = 0; i < 4; i++) B.add(box(0.56, 0.12, 0.6, hbm, x, -0.14, -1.02 + i * 0.68));
  // power stages, chokes and capacitors round the package
  const ch = [], cp = [], ic = [];
  for (let i = 0; i < 11; i++) { for (const z of [-2.52, 2.52]) { ch.push([-2.5 + i * 0.5, -0.18, z]); ic.push([-2.5 + i * 0.5, -0.27, z - Math.sign(z) * 0.36]); } }
  for (let i = 0; i < 9; i++) for (const x of [-3.2, 3.2]) { ch.push([x, -0.18, -1.9 + i * 0.475]); cp.push([x - Math.sign(x) * 0.4, -0.25, -1.9 + i * 0.475], [x - Math.sign(x) * 0.6, -0.25, -1.9 + i * 0.475]); }
  B.add(many(new THREE.BoxGeometry(0.36, 0.26, 0.36), matte('#3a4043', 0.45), ch), many(new THREE.BoxGeometry(0.28, 0.07, 0.24), matte('#111516', 0.35), ic), many(new THREE.BoxGeometry(0.12, 0.1, 0.22), matte('#b79a72', 0.5), cp));
  const gold = metal('#e0b04c', 0.25); B.add(many(new THREE.BoxGeometry(0.03, 0.012, 0.16), gold, [...Array(60)].flatMap((_, i) => [[-3 + i * 0.1, -0.295, 2.92], [-3 + i * 0.1, -0.295, -2.92]])));

  /* copper base: pedestal, pocket wall, skived fins running out from the centre line */
  const D = layers.base;
  const ped = plate(roundRect(3.0, 2.8, 0.06), 0.06, copper, 0.01); ped.position.y = -0.07; D.add(ped);
  D.add(plate(roundRect(4.4, 3.7, 0.2), 0.2, copper));
  const wall = roundRect(4.4, 3.7, 0.2); wall.holes.push(new THREE.Path(roundRect(3.76, 3.1, 0.12).getPoints(8)));
  const wl = plate(wall, 0.42, copperG, 0.012); wl.position.y = 0.19; D.add(wl);
  const NF = 56, fins = [], fz = (i) => -1.26 + i * (2.3 / (NF - 1)); for (let i = 0; i < NF; i++) fins.push([0, 0.36, fz(i)]);
  D.add(many(new THREE.BoxGeometry(2.7, 0.34, 0.012), glass(metal('#d9834f', 0.34), 0.16, 0.5), fins));
  const braze = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(roundRect(4.06, 3.38, 0.16).getPoints(14).map((p) => V(p.x, 0.61, p.y)), true, 'centripetal'), 240, 0.018, 6, true), metal('#efe0b6', 0.35)); D.add(braze);

  /* flow guide: closes the top of the fins except for one slot down the middle */
  const G = layers.guide, gm = matte('#dfe5e6', 0.4), gmG = glass(gm, 0.1, 0.5);
  for (const s of [-1, 1]) G.add(box(1.24, 0.05, 2.42, gmG, s * 0.75, 0.56, -0.11));
  for (const z of [-1.3, 1.08]) G.add(box(1.0, 0.24, 0.05, gmG, 0, 0.7, z));
  for (const s of [-1, 1]) G.add(box(0.05, 0.24, 2.42, gmG, s * 0.5, 0.7, -0.11));

  /* cover with ports, frame and spring screws */
  const C = layers.cover;
  const top = hole(hole(roundRect(4.4, 3.7, 0.2), 0, 0.55, 0.2), 0, -1.38, 0.2); const cv = plate(top, 0.12, copperG, 0.02); cv.position.y = 0.84; C.add(cv);
  const skirt = roundRect(4.4, 3.7, 0.2); skirt.holes.push(new THREE.Path(roundRect(4.0, 3.32, 0.14).getPoints(8))); const sk = plate(skirt, 0.24, copperG, 0.012); sk.position.y = 0.61; C.add(sk);
  // stainless spring frame: two bars with screws at the ends
  for (const z of [-0.95, 0.95]) {
    const bar = hole(hole(roundRect(6.1, 0.5, 0.22), -2.72, 0, 0.13), 2.72, 0, 0.13), b = plate(bar, 0.07, steelG, 0.012); b.position.set(0, 0.965, z); C.add(b);
    for (const x of [-2.72, 2.72]) {
      const s = new THREE.Group(); s.position.set(x, 0, z);
      s.add(cyl(0.085, 1.5, steel, 0, 0.62, 0, 20)); const h = sockScrew(0.19, 0.2, blackox, dark); h.position.y = 1.62; s.add(h, cyl(0.24, 0.03, steel, 0, 1.6, 0));
      const c = spring(0.16, 0.026, 5, metal('#b6c0c5', 0.22)); c.position.y = 1.05; c.userData.len(0.52); s.add(c); C.add(s);
    }
  }
  for (const x of [-1.7, 1.7]) for (const z of [-1.5, 1.5]) { const s = sockScrew(0.1, 0.08, blackox, dark); s.position.set(x, 0.96, z); C.add(s); }
  const mark = decal(1.5, 0.5, 512, (g, w, h) => { g.fillStyle = '#5a2c14'; g.font = '600 64px Archivo, sans-serif'; g.fillText('IN', 70, 100); g.fillText('OUT', 300, 100); });
  const mk = mesh(new THREE.PlaneGeometry(1.5, 0.5), new THREE.MeshBasicMaterial({ map: mark, transparent: true, opacity: 0.8 }), 1.35, 0.965, 0.0); mk.rotation.x = -Math.PI / 2; mk.userData.flat = true; mk.visible = false; C.add(mk);
  // swivel elbows and hoses
  const rub = glass(matte('#1b2022', 0.7), 0.04, 0.42), ports = [];
  const port = (z, hot) => {
    const p = new THREE.Group(); p.position.set(0, 0.95, z); C.add(p);
    p.add(new THREE.Mesh(turned([[0.2, 0], [0.36, 0], [0.36, 0.1], [0.3, 0.14], [0.3, 0.34], [0.2, 0.34]]), steelG), mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 6), steelG, 0, 0.2, 0));
    const s = hot ? 1 : -1, end = hot ? [4.6, 1.25, -2.1] : [-4.6, 1.25, 1.4];
    const c = new THREE.CatmullRomCurve3([V(0, 0.2, 0), V(0, 0.62, 0), V(s * 0.12, 0.92, 0), V(s * 0.5, 1.08, 0), V(s * 1.5, 1.12, (end[2] - z) * 0.18), V(s * 3.0, 1.12, (end[2] - z) * 0.65), V(end[0], 1.1, end[2] - z)]);
    p.add(tube(c, 0.27, rub, 110));
    const at = c.getPointAt(0.24), tn = c.getTangentAt(0.24), band = mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.22, 36, 1, true), metal(hot ? '#d4412c' : '#2a78d2', 0.35)); band.position.copy(at); band.quaternion.setFromUnitVectors(V(0, 1, 0), tn); p.add(band);
    ports.push([p, c]); return [p, c];
  };
  const [pin, cin] = port(-0.55, false), [pout, cout] = port(1.38, true);

  /* ---- water: in by hose, over the chip, down the slot, out through the fins, round the sides, up and away ---- */
  const wat = water({ k: 1.5 }), fine = water({ k: 2.4 }), hot1 = () => 1, zero = () => 0;
  const rev = cin.clone(); rev.points = [...cin.points].reverse();
  const tin = waterTube(wat, rev, 0.17, { scale: 0.8, heat: 0, seg: 110 }); pin.add(tin); const t1 = tin.userData.t1;
  const drop1 = waterBox(wat, [-0.17, 0, -0.72], [0.17, 1, -0.38], (x, y) => t1 + (1 - y) * 0.2, zero, [2, 8, 2]); group.add(drop1);
  G.add(waterBox(wat, [-0.46, 0.6, -1.26], [0.46, 0.82, 1.04], (x, y, z) => t1 + 0.2 + Math.abs(z + 0.55) * 0.7, zero, [6, 3, 24]));
  const slot = waterBox(wat, [-0.12, 0, -1.24], [0.12, 1, 1.02], (x, y, z) => t1 + 0.3 + Math.abs(z + 0.55) * 0.7 + (1 - y) * 0.3, zero, [2, 8, 24]); group.add(slot);
  const Tf = (x, z) => t1 + 0.7 + Math.abs(z + 0.55) * 0.35 + Math.abs(x) * 0.9, sheets = [];
  for (let i = 0; i < NF - 1; i += 1) { const z = (fz(i) + fz(i + 1)) / 2, g = new THREE.BoxGeometry(2.7, 0.31, 0.026, 30, 3, 1); g.translate(0, 0.365, z); k.setWater(g, (x) => Tf(x, z), (x) => smooth(0.02, 1.3, Math.abs(x)), (x, y) => [(y - 0.2) * 1.6 + (i * 0.37) % 1, i * 0.21]); const m = new THREE.Mesh(g, fine); m.userData.flat = true; D.add(m); }
  const tb = Tf(1.35, -0.55);
  for (const s of [-1, 1]) D.add(waterBox(wat, [s > 0 ? 1.38 : -1.84, 0.2, -1.5], [s > 0 ? 1.84 : -1.38, 0.56, 1.5], (x, y, z) => tb + (z + 1.5) * 0.7, hot1, [3, 4, 30]));
  D.add(waterBox(wat, [-1.84, 0.2, 1.18], [1.84, 0.56, 1.5], (x) => tb + 2.1 + (1.84 - Math.abs(x)) * 0.7, hot1, [40, 4, 3]));
  const riser = waterBox(wat, [-0.17, 0, 1.21], [0.17, 1, 1.55], (x, y) => tb + 3.5 + y * 0.4, hot1, [2, 8, 2]); group.add(riser);
  pout.add(waterTube(wat, cout, 0.17, { t0: tb + 3.9, scale: 0.8, heat: 1, seg: 110 }));

  const L = (n, x, y, z) => () => layers[n].localToWorld(V(x, y, z));
  return {
    group, view: { dist: 19, yaw: 0.62, pitch: 0.52, minPitch: 0.02, wide: 1.4 },
    tags: [['Cool in', () => layers.cover.localToWorld(V(-3.1, 2.1, 0.7)), -30, -60], ['Hot out', () => layers.cover.localToWorld(V(3.1, 2.1, -0.9)), 40, -60], ['Copper fins', L('base', 0.9, 0.5, 0.95), 150, 120],
      ['Flow guide', L('guide', -0.9, 0.58, 1.0), -170, 60], ['Chip', L('board', 0.3, -0.1, 1.15), 60, 170], ['Memory', L('board', -1.16, -0.1, 1.0), -120, 150], ['Spring screw', () => layers.cover.localToWorld(V(2.72, 1.5, 0.95)), 110, -30]],
    update(v, dt, view) {
      const e = smooth(0, 1, v); view.dist = mix(18.5, 21, e); view.y = mix(0.15, 0.05, e);
      const y = { board: -1.05 * e, base: -0.1 * e, guide: 0.95 * e, cover: 2.05 * e };
      for (const n in y) layers[n].position.y = y[n] - 0.35 * e;
      const s = -0.35 * e, set = (m, lo, hi) => { m.position.y = lo; m.scale.y = Math.max(0.01, hi - lo); };
      set(slot, 0.53 + y.base + s, 0.61 + y.guide + s); set(drop1, 0.8 + y.guide + s, 1.2 + y.cover + s); set(riser, 0.5 + y.base + s, 1.2 + y.cover + s);
      die.emissiveIntensity = 0.55 * Math.max(k.xr.value, e);
    },
  };
}

/* ================= coolant distribution unit ================= */
function cdu(k) {
  const { THREE, V, clamp, smooth, mix, metal, matte, glass, plate, roundRect, box, block, cyl, many, mesh, ring, hexBolt, water, waterBox, waterTube, tube, turned, decal, route } = k;
  const group = new THREE.Group(); group.position.y = -0.1;
  const steel = metal('#cbd3d7', 0.24), steelG = glass(steel, 0.05, 0.6), frame = metal('#2b353a', 0.45), paint = matte('#dfe5e8', 0.42), panelG = glass(matte('#28343a', 0.5), 0.02, 0.22), blue = matte('#2566a8', 0.4), blueG = glass(blue, 0.06, 0.5), dark = matte('#14191b', 0.5);
  const W = 5.0, H = 6.2, D = 3.0;
  /* frame, plinth, feet and side, back and top panels */
  for (const x of [-1, 1]) for (const z of [-1, 1]) { group.add(box(0.16, H, 0.16, frame, x * (W / 2 - 0.08), 0, z * (D / 2 - 0.08))); group.add(cyl(0.16, 0.14, dark, x * (W / 2 - 0.3), -H / 2 - 0.15, z * (D / 2 - 0.3))); }
  for (const y of [-1, 1]) for (const z of [-1, 1]) group.add(box(W - 0.3, 0.16, 0.16, frame, 0, y * (H / 2 - 0.08), z * (D / 2 - 0.08)));
  for (const y of [-1, 1]) for (const x of [-1, 1]) group.add(box(0.16, 0.16, D - 0.3, frame, x * (W / 2 - 0.08), y * (H / 2 - 0.08), 0));
  group.add(box(W - 0.2, 0.05, D - 0.2, frame, 0, -H / 2 + 0.17, 0));
  group.add(box(0.04, H - 0.3, D - 0.3, panelG, -W / 2 + 0.02, 0, 0), box(0.04, H - 0.3, D - 0.3, panelG, W / 2 - 0.02, 0, 0), box(W - 0.3, H - 0.3, 0.04, panelG, 0, 0, -D / 2 + 0.02));

  /* brazed plate heat exchanger: thin stainless plates between two thick covers, four ports on the front */
  const hx = new THREE.Group(); hx.position.set(-1.25, 0.0, -0.1); group.add(hx);
  const hs = roundRect(1.3, 3.5, 0.24), ex = (d, m, z) => { const g = new THREE.ExtrudeGeometry(hs, { depth: d, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, z); return new THREE.Mesh(g, m); };
  const herring = decal(1.3, 3.5, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.lineWidth = 5; for (let y = -w; y < h + w; y += 20) { g.strokeStyle = 'rgba(20,40,50,.5)'; g.beginPath(); g.moveTo(0, y + w / 2); g.lineTo(w / 2, y); g.lineTo(w, y + w / 2); g.stroke(); g.strokeStyle = 'rgba(235,245,250,.75)'; g.beginPath(); g.moveTo(0, y + w / 2 + 7); g.lineTo(w / 2, y + 7); g.lineTo(w, y + w / 2 + 7); g.stroke(); } });
  hx.add(ex(0.09, steel, -0.72), ex(0.09, steelG, 0.63));
  const NP = 20, edges = []; for (let i = 0; i < NP; i++) { const m = ex(0.016, i % 2 ? steelG : glass(metal('#a9764a', 0.35), 0.06, 0.6), -0.6 + i * 0.0625); hx.add(m); }
  const hf = mesh(new THREE.PlaneGeometry(1.05, 3.0), new THREE.MeshBasicMaterial({ map: herring, transparent: true, depthWrite: false }), 0, 0, 0.628); hf.userData.flat = true; hf.renderOrder = 3; hx.add(hf);
  for (const [x, y] of [[-0.38, 1.4], [0.38, 1.4], [-0.38, -1.4], [0.38, -1.4]]) { const f = new THREE.Mesh(turned([[0.15, 0], [0.24, 0], [0.24, 0.06], [0.2, 0.08], [0.2, 0.2], [0.15, 0.2]]), steelG); f.rotation.x = Math.PI / 2; f.position.set(x, y, 0.72); hx.add(f); }
  // stand: a shelf on four legs, and a strap across the top held to the back frame
  for (const y of [-1.86, 1.86]) hx.add(box(1.5, 0.08, 1.5, frame, 0, y, -0.02));
  for (const x of [-0.68, 0.68]) { for (const z of [-0.68, 0.64]) hx.add(box(0.1, 1.05, 0.1, frame, x, -2.4, z)); hx.add(box(0.1, 0.1, 0.72, frame, x, 1.86, -1.05), box(0.1, 1.2, 0.1, frame, x, 2.42, -1.33)); }

  /* water sheets between the plates: server side runs down and cools, building side runs up and warms */
  const sec = water({ k: 1.5 }), pri = water({ k: 1.5, cool: '#23b7c9', mid: '#7f8fb0', hot: '#e08a4a' });
  for (let i = 0; i < NP - 1; i++) {
    const a = i % 2 === 0, z = -0.6 + i * 0.0625 + 0.04, g = new THREE.PlaneGeometry(1.12, 3.2, 14, 40);
    k.setWater(g, (x, y) => 0.7 * (a ? 1.6 - y : 1.6 + y) + Math.abs(((x + y * 0.9 + 9) % 0.34) - 0.17) * 0.6, (x, y) => (a ? smooth(-1.7, 1.7, y) : smooth(-1.7, 1.7, y) * 0.85), (x, y) => [x * 0.8 + 0.5 + i * 0.31, 0.5]);
    const m = mesh(g, a ? sec : pri, 0, 0, z); m.userData.flat = true; hx.add(m);
  }

  /* pipework */
  const clampRing = (c, t, r) => { const p = c.getPointAt(t), n = c.getTangentAt(t), g = new THREE.Group(); g.add(cyl(r * 1.42, 0.1, steel), cyl(r * 1.2, 0.18, steel)); const lug = box(0.12, 0.12, 0.3, steel, 0, 0, r * 1.5); g.add(lug); g.position.copy(p); g.quaternion.setFromUnitVectors(V(0, 1, 0), n); return g; };
  const lines = [];
  const pipe = (pts, r, mat, { heat = 0, heat1 = heat, t0 = 0, clamps = [], bend = 0.34 } = {}) => {
    const c = route(pts, bend), n = Math.round(c.getLength() * 16); group.add(tube(c, r, steelG, n)); clamps.forEach((t) => group.add(clampRing(c, t, r)));
    const w = waterTube(mat, c, r * 0.84, { t0, scale: 0.75, heat, heat1, seg: n }); group.add(w); lines.push(c); return w.userData.t1;
  };
  // Every bend is wider than its pipe, and every pipe starts and ends inside a fitting.
  const Z = 1.1, top = H / 2 + 0.55, r = 0.165;
  const fit = ([x, y, z], [a, b, c], R, len = 0.2) => { const g = new THREE.Group(); g.add(cyl(R * 1.25, len, steelG), cyl(R * 1.5, 0.05, steelG, 0, -len / 2, 0), cyl(R * 1.5, 0.05, steelG, 0, len / 2, 0)); g.position.set(x, y, z); g.quaternion.setFromUnitVectors(V(0, 1, 0), V(a, b, c).normalize()); group.add(g); };
  // hot from the servers, through the filter, into the exchanger
  const tA = pipe([[0.55, top, 0.5], [0.55, 2.2, 0.5]], r, sec, { heat: 1, clamps: [0.35] });
  const tB = pipe([[0.55, 1.45, 0.5], [0.55, 0.78, 0.5], [0.55, 0.78, Z], [-0.2, 0.78, Z], [-0.2, 1.4, Z], [-0.87, 1.4, Z], [-0.87, 1.4, 0.55]], r, sec, { heat: 1, t0: tA + 1 });
  // cooled, to the tank
  const tC = pipe([[-0.87, -1.4, 0.55], [-0.87, -1.4, Z], [-0.2, -1.4, Z], [-0.2, -0.55, Z], [0.55, -0.55, Z], [0.55, -0.55, 0.32]], r, sec, { t0: tB + 2.4, clamps: [0.45] });
  fit([0.55, -0.55, 0.47], [0, 0, 1], r, 0.14);
  // building water, on its own side
  const p0 = pipe([[-2.22, top, Z], [-2.22, -1.4, Z], [-1.63, -1.4, Z], [-1.63, -1.4, 0.55]], r, pri, { clamps: [0.16, 0.6] });
  pipe([[-1.63, 1.4, 0.55], [-1.63, 1.4, Z], [-1.63, top, Z]], r, pri, { heat: 0.85, t0: p0 + 2.4, clamps: [0.8] });

  /* filter housing with its basket */
  const fl = new THREE.Group(); fl.position.set(0.55, 1.85, 0.5); group.add(fl);
  fl.add(cyl(0.36, 0.86, steelG), cyl(0.42, 0.09, steelG, 0, 0.44, 0), cyl(0.42, 0.09, steelG, 0, -0.44, 0));
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, b = hexBolt(0.045, 0.05, steel); b.position.set(Math.cos(a) * 0.37, 0.49, Math.sin(a) * 0.37); fl.add(b); }
  const mesh1 = decal(1, 1, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(225,233,236,.95)'; for (let i = 0; i < 16; i++) { g.fillRect(i * 8, 0, 3, h); g.fillRect(0, i * 8, w, 3); } }); mesh1.wrapS = mesh1.wrapT = THREE.RepeatWrapping; mesh1.repeat.set(5, 2);
  const bk = mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.74, 32, 1, true), new THREE.MeshStandardMaterial({ map: mesh1, alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.8, roughness: 0.3 })); fl.add(bk);
  const cylW = (R, h, y, t, heat, mat, up = -1) => { const g = new THREE.CylinderGeometry(R, R, h, 40, 14); return mesh(k.setWater(g, (x, yy) => t + (up < 0 ? h / 2 - yy : yy + h / 2) * 1.1, () => heat, (x, yy, z) => [0.5 + Math.atan2(x, z) / 2.2, 0.5 + z / R / 2]), mat, 0, y, 0); };
  fl.add(cylW(0.315, 0.78, 0, tA, 1, sec));

  /* reservoir, with sight glass and vent */
  const rs = new THREE.Group(); rs.position.set(0.55, -0.35, -0.2); group.add(rs);
  rs.add(new THREE.Mesh(turned([[0, 0.95], [0.4, 0.88], [0.62, 0.72], [0.62, -0.72], [0.4, -0.88], [0, -0.95], [0, -0.9], [0.38, -0.83], [0.58, -0.7], [0.58, 0.7], [0.38, 0.83], [0, 0.9]]), steelG), ring(0.625, 0.018, steelG, 0.72), ring(0.625, 0.018, steelG, -0.72), cyl(0.07, 0.28, steel, 0, 1.05, 0), cyl(0.11, 0.09, metal('#d9b25a', 0.3), 0, 1.22, 0));
  rs.add(cylW(0.56, 1.24, -0.12, tC, 0, sec));
  rs.add(cyl(0.035, 1.1, glass(matte('#bfe6ff', 0.1), 0.2, 0.6), -0.34, 0, 0.62), box(0.09, 0.09, 0.16, steel, -0.34, 0.55, 0.56), box(0.09, 0.09, 0.16, steel, -0.34, -0.55, 0.56));

  /* two pumps side by side, one shared supply pipe */
  const spin = [], tP = tC + 1.4;
  const blade = (() => { const s = new THREE.Shape(); s.moveTo(0.07, 0); s.quadraticCurveTo(0.2, 0.02, 0.3, 0.2); s.lineTo(0.27, 0.22); s.quadraticCurveTo(0.17, 0.07, 0.06, 0.05); const g = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, -0.06, 0); return g; })();
  [0.35, 1.65].forEach((x, i) => {
    const p = new THREE.Group(); p.position.set(x, -2.35, 0.35); group.add(p);
    // volute: a casing that widens toward the outlet
    const vol = []; for (let a = 0; a <= 40; a++) { const t = a / 40, th = t * Math.PI * 1.9 - 0.4, R = 0.37 + 0.02 * t; vol.push([V(Math.cos(th) * R, 0, Math.sin(th) * R), 0.09 + 0.1 * t]); }
    const vc = new THREE.CatmullRomCurve3(vol.map((q) => q[0])), vg = new THREE.TubeGeometry(vc, 80, 1, 18), P = vg.attributes.position; for (let s = 0; s <= 80; s++) { const c = vc.getPointAt(s / 80), rr = 0.09 + 0.1 * s / 80; for (let j = 0; j <= 18; j++) { const q = s * 19 + j; P.setXYZ(q, c.x + (P.getX(q) - c.x) * rr, c.y + (P.getY(q) - c.y) * rr, c.z + (P.getZ(q) - c.z) * rr); } } vg.computeVertexNormals();
    p.add(new THREE.Mesh(vg, blueG), cyl(0.37, 0.16, blueG), cyl(0.44, 0.06, blueG, 0, 0.17, 0));
    const wat = k.setWater(vg.clone().scale(0.94, 0.86, 0.94), (a, b, c, q) => tP + Math.floor(q / 19) / 80 * 2.2, () => 0, (a, b, c, q) => [0.5 + 0.5 * Math.cos((q % 19) / 18 * 6.283), 0.5]); p.add(new THREE.Mesh(wat, sec));
    const im = new THREE.Group(); im.add(cyl(0.31, 0.02, metal('#d9b25a', 0.28), 0, -0.07, 0), cyl(0.08, 0.2, metal('#d9b25a', 0.28))); for (let b = 0; b < 7; b++) { const m = new THREE.Mesh(blade, metal('#d9b25a', 0.28)); m.rotation.y = b / 7 * Math.PI * 2; im.add(m); } p.add(im); spin.push(im);
    // motor: finned casing, end cap and terminal box
    p.add(cyl(0.36, 0.78, blue, 0, 0.62, 0), cyl(0.3, 0.1, dark, 0, 1.05, 0), cyl(0.38, 0.05, blue, 0, 0.99, 0));
    p.add(many(new THREE.BoxGeometry(0.03, 0.7, 0.1), blue, [...Array(22)].map((_, q) => { const a = q / 22 * Math.PI * 2; return [Math.sin(a) * 0.39, 0.62, Math.cos(a) * 0.39, a]; })), block(0.32, 0.3, 0.2, dark, 0, 0.68, 0.5));
    p.add(box(0.95, 0.07, 0.8, frame, 0, -0.27, 0), box(0.8, 0.28, 0.66, frame, 0, -0.43, 0)); for (const a of [-1, 1]) p.add(box(0.1, 0.16, 0.6, frame, a * 0.36, -0.18, 0));
    // suction from the tank: straight down to the first pump, with a tee across to the second
    if (!i) { pipe([[0.35, -1.0, -0.6], [0.35, -2.35, -0.6], [0.35, -2.35, 0.02]], 0.14, sec, { t0: tC + 1 }); fit([0.35, -1.25, -0.6], [0, 1, 0], 0.14, 0.16); } else { pipe([[0.35, -1.75, -0.6], [1.65, -1.75, -0.6], [1.65, -2.35, -0.6], [1.65, -2.35, 0.02]], 0.14, sec, { t0: tC + 1.5 }); fit([0.35, -1.75, -0.6], [0, 1, 0], 0.14, 0.4); }
    fit([x, -2.35, -0.1], [0, 0, 1], 0.14, 0.12);
    // discharge leaves along the volute's own tangent, then turns up
    const o = [x + 0.295, -2.35, 0.095], u = [x + 0.62, -2.35, 0.475];
    if (!i) pipe([o, u, [u[0], -1.08, u[2]], [2.27, -1.08, u[2]]], 0.14, sec, { t0: tP + 2.2, clamps: [0.4] });
    else { pipe([o, u, [u[0], top, u[2]]], 0.14, sec, { t0: tP + 2.2, clamps: [0.5, 0.9] }); fit([u[0], -1.08, u[2]], [0, 1, 0], 0.14, 0.4); }
    fit([x + 0.37, -2.35, 0.18], [0.65, 0, 0.76], 0.17, 0.1);
  });

  /* touch screen, on a short arm from the frame */
  const ui = decal(1.0, 0.7, 512, (g, w, h) => { g.fillStyle = '#0c1c24'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3e96ea'; g.lineWidth = 6; g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * 0.62 + Math.sin(x / 38) * 18 + Math.sin(x / 13) * 6); g.stroke(); g.fillStyle = '#cfe3ec'; for (let i = 0; i < 3; i++) { g.fillRect(34 + i * 160, 40, 118, 14); g.fillRect(34 + i * 160, 70, 70, 34); } g.fillStyle = '#4fd08a'; g.beginPath(); g.arc(w - 46, h - 44, 16, 0, 7); g.fill(); });
  group.add(block(1.12, 0.82, 0.12, dark, 1.45, 1.95, D / 2 - 0.02), box(0.42, 0.1, 0.06, frame, 2.18, 2.15, D / 2 - 0.06), box(0.42, 0.1, 0.06, frame, 2.18, 1.75, D / 2 - 0.06)); const sc = mesh(new THREE.PlaneGeometry(1.0, 0.7), new THREE.MeshBasicMaterial({ map: ui }), 1.45, 1.95, D / 2 + 0.045); sc.userData.flat = true; group.add(sc);

  const at = (x, y, z) => V(x, y, z);
  return {
    group, view: { dist: 19.5, yaw: -0.4, pitch: 0.17, minPitch: -0.1, wide: 0.95, y: 0.15 },
    tags: [['Hot, from servers', at(0.55, 3.35, 0.5), 180, -14], ['Cool, to servers', at(2.27, 2.6, 0.475), 150, 0], ['Building water', at(-2.22, 3.3, 1.1), -150, 10], ['Heat exchanger', at(-1.25, 0.3, 0.7), -240, 40], ['Filter', at(0.8, 1.85, 0.8), 210, 60], ['Tank', at(0.95, -0.3, 0.3), 230, 30], ['Pumps', at(1.9, -2.3, 0.8), 170, 20]],
    update(v, dt) {
      const s = 0.25 + 1.6 * v; sec.userData.speed = s; pri.userData.speed = 0.9;
      spin.forEach((m) => { m.rotation.y -= dt * (2 + 16 * v); });
    },
  };
}

/* ================= rack power connector on the busbar ================= */
function power(k) {
  const { THREE, V, clamp, smooth, mix, metal, matte, glass, plate, roundRect, box, block, cyl, many, mesh, hexBolt, water, waterTube, tube, decal } = k;
  const group = new THREE.Group(); group.position.z = 0.2;
  const cu = metal('#cf7a48', 0.24), silver = metal('#e3e7e8', 0.18), steel = metal('#aeb8bd', 0.34), zinc = metal('#7d898f', 0.42), black = matte('#1b2124', 0.5), blackG = glass(black, 0.05, 0.5), ins = matte('#e9e2cf', 0.6), dark = matte('#0c0f10', 0.5);
  const amber = { cool: '#ffb52e', mid: '#ff9a2e', hot: '#ff5a2a' };
  const live = water({ k: 1.6, alpha: 0.95, ...amber }), feed = water({ k: 1.6, alpha: 0.95, ...amber });

  /* busbar: two copper bars, insulated from each other, in a steel channel */
  const bar = new THREE.Group(); group.add(bar);
  const BX = 0.27, BT = 0.16;
  for (const s of [-1, 1]) {
    bar.add(block(BT, 7.4, 1.5, cu, s * BX, 0, -1.05, 0.02));
    const tip = block(BT + 0.012, 7.4, 0.62, silver, s * BX, 0, -0.62, 0.02); bar.add(tip); // plated edge where contacts land
  }
  bar.add(box(0.3, 7.4, 1.2, ins, 0, 0, -1.1));
  const chan = glass(zinc, 0.05, 0.4);
  bar.add(box(2.1, 7.4, 0.09, chan, 0, 0, -2.05)); for (const s of [-1, 1]) { bar.add(box(0.09, 7.4, 1.25, chan, s * 1.02, 0, -1.45), box(0.34, 7.4, 0.07, chan, s * 0.88, 0, -0.84)); }
  for (const y of [-2.9, 2.9]) { bar.add(box(1.96, 0.34, 0.9, matte('#2c3437', 0.6), 0, y, -1.56)); for (const s of [-1, 1]) { const b = hexBolt(0.09, 0.07, steel); b.rotation.x = Math.PI / 2; b.position.set(s * 0.72, y, -1.1); bar.add(b); } }

  /* connector: housing, contact rows, lugs and cables */
  const con = new THREE.Group(); group.add(con);
  const H = 2.7;
  // housing with a flared mouth, open at the front (toward the busbar)
  for (const s of [-1, 1]) { con.add(block(0.16, H + 0.3, 2.0, blackG, s * 0.92, 0, 0.3, 0.03)); const lip = box(0.1, H + 0.3, 0.34, blackG, s * 1.0, 0, -0.82); lip.rotation.y = s * 0.42; con.add(lip); }
  for (const s of [-1, 1]) con.add(block(2.0, 0.16, 2.0, blackG, 0, s * (H / 2 + 0.08), 0.3, 0.03));
  con.add(many(new THREE.BoxGeometry(0.03, 0.06, 1.5), blackG, [...Array(16)].flatMap((_, i) => [[-1.0, -1.2 + i * 0.16, 0.35], [1.0, -1.2 + i * 0.16, 0.35]])));
  // spring contacts: bowed beams that press on both faces of each bar
  const beam = (s) => { const sh = new THREE.Shape(), t = 0.035; const p = [[0.24, 1.0], [0.24, 0.35], [0.06, -0.42], [0.075, -0.56], [0.2, -0.8]]; const c = new THREE.CatmullRomCurve3(p.map(([x, z]) => V(x, 0, z)), false, 'catmullrom', 0.4).getPoints(26); const L = c.map((q, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], d = b.clone().sub(a).normalize(); return [q.x + d.z * t / 2, q.z - d.x * t / 2, q.x - d.z * t / 2, q.z + d.x * t / 2]; }); sh.moveTo(L[0][0] * s, L[0][1]); L.forEach((q) => sh.lineTo(q[0] * s, q[1])); [...L].reverse().forEach((q) => sh.lineTo(q[2] * s, q[3])); const g = new THREE.ExtrudeGeometry(sh, { depth: 0.115, bevelEnabled: false }); g.rotateX(Math.PI / 2); g.translate(0, 0.0575, 0); return g; };
  const rows = [...Array(18)].map((_, i) => -1.19 + i * 0.14), beams = [];
  for (const p of [-1, 1]) for (const s of [-1, 1]) { const g = beam(s), off = p * BX + s * (BT / 2 - 0.035); const m = many(g, silver, rows.map((y) => [0, y, 0])); m.position.x = off; m.userData.s = s; m.userData.off = off; con.add(m); beams.push(m); }
  // copper blocks the beams grow from
  for (const p of [-1, 1]) { con.add(block(0.2, H - 0.1, 0.9, cu, p * (BX + 0.29), 0, 1.35, 0.02), block(0.06, H - 0.1, 0.62, cu, p * 0.045, 0, 1.2, 0.01)); con.add(box(0.5, H - 0.1, 0.1, cu, p * 0.33, 0, 1.6)); }
  con.add(box(0.03, H, 1.3, ins, 0, 0, 1.3));
  // mounting plate with float screws
  const pl = roundRect(3.4, 3.7, 0.12); pl.holes.push(new THREE.Path(roundRect(1.7, 2.86, 0.06).getPoints(4))); const pg = new THREE.ExtrudeGeometry(pl, { depth: 0.09, bevelEnabled: false }); con.add(mesh(pg, glass(steel, 0.06, 0.4), 0, 0, 1.05));
  for (const x of [-1.38, 1.38]) for (const y of [-1.5, 1.5]) { const s = new THREE.Group(); s.rotation.x = Math.PI / 2; s.position.set(x, y, 1.14); s.add(cyl(0.2, 0.03, steel), hexBolt(0.11, 0.09, steel)); con.add(s); }
  // lugs, bolts and cables, two rows of four a side
  const sheath = [matte('#b3301f', 0.55, { side: THREE.DoubleSide }), matte('#23292c', 0.55, { side: THREE.DoubleSide })], curves = [];
  for (const [n, p] of [[0, 1], [1, -1]]) for (let i = 0; i < 4; i++) {
    const y = -0.99 + i * 0.66, x = p * 0.72, lug = new THREE.Group(); lug.position.set(p * 0.62, y, 1.72); con.add(lug);
    lug.add(block(0.1, 0.42, 0.62, silver, p * 0.04, 0, 0.12, 0.015)); for (const z of [0.0, 0.25]) { const b = hexBolt(0.085, 0.09, steel); b.rotation.z = -p * Math.PI / 2; b.position.set(p * 0.1, 0, z); lug.add(b); }
    const cr = cyl(0.17, 0.42, silver, p * 0.12, 0, 0.62); cr.rotation.x = Math.PI / 2; lug.add(cr);
    const endRing = (q, r0, r1, m) => { const o = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 32), glass(m, 0.05, 0.45)); o.position.copy(q.getPointAt(1)); o.quaternion.setFromUnitVectors(V(0, 0, 1), q.getTangentAt(1)); return o; };
    const c = new THREE.CatmullRomCurve3([V(x, y, 2.2), V(x, y, 2.8), V(x + p * 0.12, y + 0.05, 3.5), V(x + p * 0.4, y + 0.25, 4.4), V(x + p * 0.55, y + 0.6, 5.3)]);
    con.add(tube(c, 0.2, glass(sheath[n], 0.05, 0.45), 50), tube(c, 0.125, cu, 50), endRing(c, 0.13, 0.2, sheath[n])); curves.push(c);
    con.add(waterTube(feed, new THREE.CatmullRomCurve3([...c.points].reverse()), 0.13, { scale: 0.7, seg: 50 }));
  }
  /* current: a bright skin over the copper, from cables to blocks to beams to busbar */
  const skin = (w, h, d, x, y, z, fT, mat, par) => { const g = new THREE.BoxGeometry(w, h, d, 2, 30, 14); g.translate(x, y, z); const m = new THREE.Mesh(k.setWater(g, fT, () => 0, (a, b, c) => [b * 0.9 + a, c * 0.8 + 0.5]), mat); m.userData.flat = true; par.add(m); return m; };
  for (const p of [-1, 1]) skin(0.208, H - 0.09, 0.91, p * (BX + 0.29), 0, 1.35, (x, y, z) => 2.4 - z, feed, con);
  const bs = []; for (const p of [-1, 1]) bs.push(skin(BT + 0.02, 7.38, 0.1, p * BX, 0, -0.27, (x, y) => 3.4 + Math.abs(y) * 0.9, live, bar), skin(BT + 0.02, 7.38, 0.05, p * BX, 0, -1.2, (x, y) => 3.6 + Math.abs(y) * 0.9, live, bar));
  const hot = [...Array(18)].flatMap((_, i) => [-1, 1].flatMap((p) => [-1, 1].map((s) => [p * BX + s * (BT / 2 + 0.03), rows[i], -0.45])));
  const glow = new THREE.MeshBasicMaterial({ color: '#ff6a2a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), gl = many(new THREE.SphereGeometry(0.075, 12, 10), glow, hot); gl.renderOrder = 4; gl.userData.flat = true; bar.add(gl);

  const c = (x, y, z) => () => con.localToWorld(V(x, y, z)), b = (x, y, z) => () => bar.localToWorld(V(x, y, z));
  return {
    group, view: { dist: 20, yaw: 0.95, pitch: 0.3, minPitch: -0.6, wide: 1.45, z: 1.2 },
    tags: [['Busbar', b(0.35, 2.7, -0.5), 200, -30], ['Insulator', b(0, -2.7, -0.45), 220, 30], ['Spring contacts', c(0.4, 0.7, -0.4), 240, -30], ['Housing', c(0.95, -1.3, 0.1), 220, 60], ['Mounting plate', c(1.2, 1.75, 1.1), -120, -90], ['Bolted lugs', c(0.75, -0.99, 1.85), 0, 130], ['Cables', c(1.1, -0.7, 4.2), 0, 110]],
    update(v, dt, view) {
      const e = smooth(0, 1, v); con.position.z = mix(2.5, 0, e); view.z = mix(1.9, 1.0, e); view.dist = mix(20, 17.5, e);
      const on = smooth(0.62, 0.9, v), open = 0.05 * (1 - smooth(0.45, 0.8, v));
      beams.forEach((m) => { m.position.x = m.userData.off - m.userData.s * open; });
      live.userData.flow = feed.userData.flow = 1; live.userData.speed = feed.userData.speed = on * 1.3;
      live.uniforms.uA.value = 0.9 * on; bs.forEach((m) => { m.visible = on > 0.01; }); feed.uniforms.uA.value = 0.25 + 0.7 * on;
      glow.opacity = 0.6 * on;
    },
  };
}

/* ================= Open Rack V3 with server trays =================
   Frame 600 mm wide, 1,068 mm deep, 2,286 mm high, drawn at 1 unit to 300 mm. Front faces +z. */
function rack(k) {
  const { THREE, V, clamp, smooth, mix, metal, matte, glass, plate, roundRect, box, block, cyl, many, mesh, ring, water, waterBox, waterTube, tube, turned, decal, route } = k;
  const group = new THREE.Group(); group.position.y = 0;
  const W = 2.0, D = 3.56, H = 7.2, y0 = -H / 2;
  const post = metal('#39444a', 0.42), steel = metal('#c6cfd3', 0.28), steelG = glass(steel, 0.06, 0.5), sheet = metal('#8f9ba1', 0.4), sheetG = glass(sheet, 0.03, 0.22), dark = matte('#101416', 0.55), cu = metal('#cf7a48', 0.25), copper = metal('#c87445', 0.28), rub = matte('#16191b', 0.7);
  /* frame: four punched posts, rails, plinth */
  for (const x of [-1, 1]) for (const z of [-1, 1]) { group.add(box(0.15, H, 0.24, post, x * (W / 2 - 0.075), 0, z * (D / 2 - 0.12))); }
  const slots = []; for (let i = 0; i < 88; i++) for (const x of [-1, 1]) for (const z of [-1, 1]) slots.push([x * (W / 2 - 0.075), y0 + 0.2 + i * 0.078, z * (D / 2 + 0.001)]);
  group.add(many(new THREE.BoxGeometry(0.06, 0.036, 0.01), dark, slots));
  for (const y of [y0 + 0.07, -y0 - 0.07]) { for (const z of [-1, 1]) group.add(box(W, 0.14, 0.2, post, 0, y, z * (D / 2 - 0.1))); for (const x of [-1, 1]) group.add(box(0.13, 0.14, D, post, x * (W / 2 - 0.065), y, 0)); }
  for (const y of [-1.3, 1.6]) for (const x of [-1, 1]) group.add(box(0.05, 0.12, D - 0.4, post, x * (W / 2 - 0.05), y, 0));
  group.add(box(W - 0.1, 0.04, D - 0.1, sheet, 0, -y0 - 0.02, 0));
  for (const x of [-1, 1]) { const s = box(0.03, H - 0.2, D - 0.52, sheetG, x * (W / 2 - 0.012), 0, 0); group.add(s); }
  /* casters with forks, and levelling feet */
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const c = new THREE.Group(); c.position.set(x * (W / 2 - 0.26), y0, z * (D / 2 - 0.42)); group.add(c);
    c.add(box(0.3, 0.03, 0.34, steel, 0, -0.015, 0), cyl(0.1, 0.06, steel, 0, -0.06, 0)); const w = cyl(0.15, 0.11, rub, 0, -0.24, 0.04, 36); w.rotation.z = Math.PI / 2; const hub = cyl(0.07, 0.13, steel, 0, -0.24, 0.04, 20); hub.rotation.z = Math.PI / 2; c.add(w, hub);
    for (const s of [-1, 1]) c.add(box(0.02, 0.24, 0.15, steel, s * 0.085, -0.17, 0.03));
    group.add(cyl(0.035, 0.26, steel, x * (W / 2 - 0.1), y0 - 0.12, z * (D / 2 - 0.12)), cyl(0.09, 0.035, dark, x * (W / 2 - 0.1), y0 - 0.25, z * (D / 2 - 0.12)));
  }

  /* back of the rack: busbar down the middle, two manifolds beside it */
  const zb = -D / 2 + 0.34;
  for (const s of [-1, 1]) group.add(box(0.035, H - 0.7, 0.3, cu, s * 0.05, 0, zb)); group.add(box(0.045, H - 0.7, 0.24, matte('#e9e2cf', 0.6), 0, 0, zb), box(0.34, H - 0.6, 0.05, post, 0, 0, zb - 0.2));
  const cold = water({ k: 1.9 }), warm = water({ k: 1.9 });
  const mx = 0.62;
  for (const [s, mat, h, dir] of [[-1, cold, 0, 1], [1, warm, 1, -1]]) {
    for (const [w, d, x, z] of [[0.24, 0.02, 0, 0.12], [0.24, 0.02, 0, -0.12], [0.02, 0.24, 0.12, 0], [0.02, 0.24, -0.12, 0]]) group.add(box(w, H - 0.5, d, steelG, s * mx + x, 0, zb + z));
    group.add(waterBox(mat, [s * mx - 0.1, y0 + 0.3, zb - 0.1], [s * mx + 0.1, -y0 - 0.3, zb + 0.1], (x, y) => dir * y * 0.8 + 9, () => h, [2, 70, 2]));
    const c = route([[s * mx, -y0 - 0.25, zb], [s * mx, -y0 + 0.62, zb]], 0.1); group.add(tube(c, 0.11, steelG, 10), waterTube(mat, c, 0.09, { scale: dir * 0.8, t0: 9 + dir * (H / 2 - 0.25) * 0.8, heat: h, seg: 12 })); const f = cyl(0.17, 0.05, steel, s * mx, -y0 + 0.5, zb); group.add(f);
  }

  /* trays: bottom to top, switches and power shelves in the middle, as on the floor */
  const U = 0.3, vent = (kind) => decal(1.62, U - 0.03, 1024, (g, w, h) => {
    g.fillStyle = kind === 'power' ? '#59646a' : kind === 'switch' ? '#2a3338' : '#3b464c'; g.fillRect(0, 0, w, h);
    if (kind === 'power') { for (let i = 0; i < 6; i++) { const x = 14 + i * (w - 20) / 6, q = (w - 20) / 6 - 8; g.fillStyle = '#2b3438'; g.fillRect(x, 10, q, h - 20); g.fillStyle = '#0c0f10'; for (let a = 0; a < 9; a++) for (let b = 0; b < 8; b++) { g.beginPath(); g.arc(x + 18 + a * 11, 30 + b * 15, 4, 0, 7); g.fill(); } g.fillStyle = '#58d68d'; g.fillRect(x + q - 24, 22, 10, 10); g.fillStyle = '#aeb9be'; g.fillRect(x + q - 30, 44, 18, h - 74); } }
    else if (kind === 'switch') { for (let i = 0; i < 32; i++) for (let j = 0; j < 2; j++) { g.fillStyle = '#0a0d0e'; g.fillRect(40 + i * 29, 34 + j * 62, 22, 40); g.fillStyle = (i * 7 + j) % 5 ? '#4fd08a' : '#e8b23a'; g.fillRect(46 + i * 29, 24 + j * 118, 8, 6); } }
    else { g.fillStyle = '#0c0f10'; for (let x = 120; x < w - 120; x += 13) for (let y = 16; y < h - 60; y += 13) { g.beginPath(); g.arc(x + (y % 26 ? 6 : 0), y, 4.6, 0, 7); g.fill(); } for (let i = 0; i < 8; i++) { g.fillStyle = '#121719'; g.fillRect(150 + i * 92, h - 50, 70, 38); g.fillStyle = '#8b979d'; g.fillRect(154 + i * 92, h - 46, 62, 6); } g.fillStyle = '#4fd08a'; g.fillRect(64, h - 40, 12, 12); g.fillStyle = '#3e96ea'; g.fillRect(86, h - 40, 12, 12); }
  });
  const faces = { server: vent('server'), switch: vent('switch'), power: vent('power') }, fm = {}; for (const n in faces) fm[n] = new THREE.MeshStandardMaterial({ map: faces[n], metalness: 0.45, roughness: 0.42 });
  const lid = glass(metal('#a7b2b7', 0.34), 0.03, 0.2), LEN = 2.85, zf = D / 2 - 0.02, board = matte('#16423a', 0.6);
  const dimm = new THREE.BoxGeometry(0.016, 0.11, 0.5), fin = new THREE.BoxGeometry(0.4, 0.05, 0.4);
  function tray(y, kind, detail) {
    const t = new THREE.Group(); t.position.set(0, y, 0); group.add(t);
    const z0 = zf - LEN, h = U - 0.035;
    t.add(box(1.66, 0.015, LEN, sheet, 0, -h / 2, zf - LEN / 2), box(1.66, 0.012, LEN - 0.05, lid, 0, h / 2, zf - LEN / 2)); for (const s of [-1, 1]) t.add(box(0.015, h, LEN, lid, s * 0.825, 0, zf - LEN / 2));
    const face = mesh(new THREE.PlaneGeometry(1.64, h), fm[kind], 0, 0, zf + 0.012); face.userData.flat = true; t.add(face, box(1.66, h, 0.02, dark, 0, 0, zf));
    if (kind === 'server') for (const s of [-1, 1]) { t.add(box(0.035, 0.16, 0.025, steel, s * 0.75, 0, zf + 0.09)); for (const q of [-1, 1]) t.add(box(0.03, 0.025, 0.09, steel, s * 0.75, q * 0.07, zf + 0.05)); }
    if (kind !== 'server') return t;
    // inside: board, four cold plates, memory, hoses to the back
    t.add(box(1.56, 0.012, LEN - 0.35, board, 0, -h / 2 + 0.03, zf - LEN / 2));
    const spots = [[-0.4, zf - 0.75], [0.4, zf - 0.75], [-0.4, zf - 1.6], [0.4, zf - 1.6]];
    t.add(many(fin, copper, spots.map(([x, z]) => [x, -0.045, z])));
    if (detail) {
      for (const [x, z] of spots) { for (const a of [-1, 1]) for (const b of [-1, 1]) t.add(cyl(0.022, 0.07, steel, x + a * 0.23, -0.03, z + b * 0.17, 12)); t.add(box(0.5, 0.02, 0.09, steel, x, -0.012, z)); }
      const ds = []; for (let i = 0; i < 8; i++) for (const s of [-1, 1]) ds.push([s * (0.08 - 0.0) + s * i * 0.0 + (i - 3.5) * 0.045 + s * 0.38, -0.05, zf - 2.2]); t.add(many(dimm, matte('#1c5145', 0.5), ds));
      t.add(many(new THREE.BoxGeometry(0.07, 0.06, 0.07), matte('#3a4043', 0.4), [...Array(16)].map((_, i) => [-0.7 + (i % 8) * 0.2, -0.07, zf - 0.32 - Math.floor(i / 8) * 0.86])));
      const wc = detail.cold, wh = detail.warm;
      for (const s of [-1, 1]) {
        const x = s * 0.4, a = route([[-mx, 0.03, z0 - 0.02], [-mx, 0.03, zf - 2.45], [x - 0.1, 0.03, zf - 2.0], [x - 0.1, 0.03, zf - 1.6], [x - 0.1, 0.03, zf - 0.75]], 0.18), b = route([[x + 0.1, 0.03, zf - 0.75], [x + 0.1, 0.03, zf - 1.6], [x + 0.1, 0.03, zf - 2.02], [mx, 0.03, zf - 2.38], [mx, 0.03, z0 - 0.02]], 0.18), hg = glass(rub, 0.05, 0.45);
        t.add(tube(a, 0.038, hg, 60), waterTube(wc, a, 0.028, { scale: 0.6, seg: 60 }), tube(b, 0.038, hg, 60), waterTube(wh, b, 0.028, { t0: 2, scale: 0.6, heat: 1, seg: 60 }));
      }
    }
    // blind-mate connectors: coolant either side, busbar clip in the middle
    for (const s of [-1, 1]) { const c = cyl(0.055, 0.2, steel, s * mx, 0.03, z0 - 0.06, 24); c.rotation.x = Math.PI / 2; t.add(c); const r2 = cyl(0.075, 0.05, steel, s * mx, 0.03, z0 - 0.02, 24); r2.rotation.x = Math.PI / 2; t.add(r2); }
    for (const s of [-1, 1]) t.add(box(0.05, 0.16, 0.24, dark, s * 0.115, 0, z0 - 0.08));
    return t;
  }
  const n = 22, kinds = {}; [10, 11].forEach((i) => { kinds[i] = 'switch'; }); [9, 19].forEach((i) => { kinds[i] = 'power'; });
  const tc = water({ k: 2.2 }), tw = water({ k: 2.2 }), HERO = 14; let hero;
  for (let i = 0; i < n; i++) { const y = y0 + 0.33 + i * U, t = tray(y, kinds[i] || 'server', i === HERO ? { cold: tc, warm: tw } : null); if (i === HERO) hero = t; else if ((kinds[i] || 'server') === 'server') for (const [s, m, h] of [[-1, cold, 0], [1, warm, 1]]) { const c = route([[s * mx, y + 0.03, zb + 0.1], [s * mx, y + 0.03, zf - LEN + 0.02]], 0.05); group.add(waterTube(m, c, 0.03, { t0: (h ? -1 : 1) * y * 0.8 + 9, scale: h ? -0.8 : 0.8, heat: h, seg: 6 })); } }
  // stubs on the manifolds
  const stubs = []; for (let i = 0; i < n; i++) if (!kinds[i]) for (const s of [-1, 1]) stubs.push([s * mx, y0 + 0.36 + i * U, zb + 0.17]);
  const sg = new THREE.CylinderGeometry(0.07, 0.07, 0.12, 20); sg.rotateX(Math.PI / 2); group.add(many(sg, steel, stubs));

  const h = (x, y, z) => () => hero.localToWorld(V(x, y, z)), p = (x, y, z) => V(x, y, z);
  return {
    group, view: { dist: 21, yaw: 0.62, pitch: 0.2, minPitch: -0.1, wide: 0.86, y: 0.1 },
    tags: [['Busbar', p(0.05, 3.0, zb), 190, -20], ['Cool coolant up', p(-mx, 2.4, zb), -200, -60], ['Hot coolant back', p(mx, 1.9, zb), 210, 10], ['Cold plates', h(0.4, 0.02, zf - 0.75), 190, 70], ['Server tray', h(-0.6, -0.05, zf), -130, 90], ['Power shelf', p(-0.6, y0 + 0.33 + 9 * U, zf), -190, 40], ['Caster', p(0.74, y0 - 0.24, D / 2 - 0.4), 150, 10, true]],
    update(v, dt, view) {
      const e = smooth(0, 1, v); hero.position.z = 2.35 * e;
      view.dist = mix(21, 12.5, e); view.y = mix(0.1, hero.position.y, e); view.z = 2.3 * e; // come in close as the tray comes out
      const on = 1 - smooth(0.02, 0.1, v); tc.userData.flow = tw.userData.flow = on;
    },
  };
}

export const MODELS = { 'quick-disconnects': coupling, 'cold-plates': coldplate, 'coolant-distribution': cdu, power, racks: rack };

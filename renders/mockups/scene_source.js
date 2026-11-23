import * as THREE from 'three';
import {STLLoader} from 'three/addons/loaders/STLLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js';
const clean = g => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k); return g; };
const merge = gs => { const m = BGU.mergeGeometries(gs.map(clean)); m.computeVertexNormals(); return m; };

const P = new URLSearchParams(location.search);
const view = P.get('view') || 'hero';

const R = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
R.setSize(innerWidth, innerHeight); R.setPixelRatio(devicePixelRatio);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0;
R.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(R.domElement);

const S = new THREE.Scene();
S.background = new THREE.Color(0xe9edf1);
const pm = new THREE.PMREMGenerator(R);
S.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
S.environmentIntensity = 0.55;

S.add(new THREE.HemisphereLight(0xffffff, 0xb0a898, 0.9));
const sun = new THREE.DirectionalLight(0xfff6ea, 2.6);
sun.position.set(-2500, 3200, 6000); sun.target.position.set(0, -700, 1200);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, {left: -3200, right: 3200, top: 3200, bottom: -3200, near: 100, far: 14000});
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 1.5;
S.add(sun); S.add(sun.target);

const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({color: c, roughness: 0.55, metalness: 0}, o));
const mat = {
  car: M(0xeceef0, {roughness: 0.28, metalness: 0.25}),
  glass: M(0x161d23, {roughness: 0.06, metalness: 0.3}),
  trim: M(0x222426, {roughness: 0.6}),
  tire: M(0x1b1b1b, {roughness: 0.9}),
  rim: M(0x9ea3a8, {roughness: 0.3, metalness: 0.85}),
  bar: M(0x34373a, {roughness: 0.35, metalness: 0.6}),
  link: M(0x2a2d31, {roughness: 0.5}),
  clamp: M(0xe0731c, {roughness: 0.45}),
  steel: M(0xc2c6ca, {roughness: 0.25, metalness: 0.95}),
  kayak: M(0x17a3a5, {roughness: 0.32, vertexColors: true}),
  rimK: M(0x1a1a1a, {roughness: 0.5}),
  pad: M(0x222222, {roughness: 0.95}),
  ground: M(0xcfcdc8, {roughness: 0.95}),
  skiSide: M(0x1a1a1a, {roughness: 0.5}),
  bind: M(0x3b3e42, {roughness: 0.4, metalness: 0.3}),
};
const skiTops = [M(0xf2f2f2, {roughness: 0.3}), M(0xf2f2f2, {roughness: 0.3}), M(0xc0392b, {roughness: 0.3}), M(0xc0392b, {roughness: 0.3})];
const bindAccent = [M(0xc0392b), M(0xc0392b), M(0xf2f2f2), M(0xf2f2f2)];

function add(geo, m, shadow = true, recv = true) {
  const o = new THREE.Mesh(geo, m); o.castShadow = shadow; o.receiveShadow = recv; S.add(o); return o;
}

// ---------- ground ----------
const gnd = add(new THREE.CircleGeometry(30000, 64), mat.ground, false, true);

// ---------- car ----------
const YZ2XYZ = (W) => new THREE.Matrix4().set(0, 0, 1, -W / 2, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1);
function extrudeYZ(shape, width, bevel, m) {
  const d = width - 2 * bevel;
  const g = new THREE.ExtrudeGeometry(shape, {depth: d, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 24});
  g.applyMatrix4(YZ2XYZ(d));
  return add(g, m);
}
const a0 = Math.asin((220 - 350) / 410);
const body = new THREE.Shape();
body.moveTo(-2330, 320); body.lineTo(-2270, 220); body.lineTo(-1840, 220);
body.absarc(-1450, 350, 410, Math.PI - a0, a0, true);
body.lineTo(1060, 220);
body.absarc(1450, 350, 410, Math.PI - a0, a0, true);
body.lineTo(2290, 230); body.quadraticCurveTo(2380, 260, 2370, 480); body.lineTo(2340, 680);
body.quadraticCurveTo(2310, 820, 2120, 860); body.lineTo(1150, 1010); body.lineTo(-2120, 1060);
body.quadraticCurveTo(-2300, 1040, -2340, 900); body.lineTo(-2350, 500); body.closePath();
extrudeYZ(body, 1860, 70, mat.car);

const gh = new THREE.Shape();
gh.moveTo(1250, 990); gh.lineTo(380, 1490); gh.quadraticCurveTo(-700, 1560, -1880, 1520);
gh.lineTo(-2160, 1120); gh.lineTo(-2160, 990); gh.closePath();
extrudeYZ(gh, 1540, 12, mat.glass);
// pillars (body colour bands through the glass)
for (const [y0, y1] of [[-560, -470], [-1880, -1700]]) {
  const s = new THREE.Shape(); s.moveTo(y1, 1000); s.lineTo(y1, 1530); s.lineTo(y0, 1530); s.lineTo(y0, 1000); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: 1530, bevelEnabled: true, bevelThickness: 12, bevelSize: 4, bevelSegments: 2});
  g.applyMatrix4(YZ2XYZ(1530));
  const clip = add(g, mat.car);
}
// roof panel
const RQ = {p0: [400, 1500], c: [-700, 1606], p2: [-1905, 1558]};
const roof = new THREE.Shape();
roof.moveTo(...RQ.p0); roof.quadraticCurveTo(...RQ.c, ...RQ.p2); roof.lineTo(-1870, 1500);
roof.quadraticCurveTo(-700, 1550, 360, 1470); roof.closePath();
extrudeYZ(roof, 1440, 50, mat.car);
function roofZ(Y) { // top of roof panel at Y
  let lo = 0, hi = 1;
  const by = t => (1 - t) ** 2 * RQ.p0[0] + 2 * t * (1 - t) * RQ.c[0] + t * t * RQ.p2[0];
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (by(m) > Y) lo = m; else hi = m; }
  const t = (lo + hi) / 2; return (1 - t) ** 2 * RQ.p0[1] + 2 * t * (1 - t) * RQ.c[1] + t * t * RQ.p2[1] + 50;
}
// lights / grille
const lamp = (x, y, z, w, h, d, c) => { const o = add(new THREE.BoxGeometry(w, d, h), M(c, {roughness: 0.15, metalness: 0.2})); o.position.set(x, y, z); };
for (const sx of [-1, 1]) { lamp(sx * 690, 2335, 760, 360, 70, 60, 0xdfe8ee); lamp(sx * 700, -2335, 930, 300, 70, 50, 0x9b1b1b); }
lamp(0, 2370, 520, 900, 160, 30, 0x1d1f21);
// wheels
for (const sx of [-1, 1]) for (const wy of [-1450, 1450]) {
  const t = add(new THREE.CylinderGeometry(345, 345, 250, 48), mat.tire); t.rotation.z = Math.PI / 2; t.position.set(sx * 820, wy, 345);
  const r = add(new THREE.CylinderGeometry(230, 230, 254, 32), mat.rim); r.rotation.z = Math.PI / 2; r.position.set(sx * 820, wy, 345);
}
// mirrors
for (const sx of [-1, 1]) { const m = add(new THREE.BoxGeometry(160, 70, 100), mat.car); m.position.set(sx * 1000, 1050, 1090); }

// ---------- roof rails, towers, crossbars ----------
const BAR_Y = [-1250, -350];
const BAR_HALF = 760, RAIL_X = 600;
const barTop = Math.max(...BAR_Y.map(roofZ)) + 30 + 70; // rail 30 + tower 70
for (const sx of [-1, 1]) {
  const rail = add(new THREE.BoxGeometry(36, 2050, 30), mat.bar); rail.position.set(sx * RAIL_X, -750, roofZ(-750) + 10);
}
const barProf = new THREE.Shape();
barProf.moveTo(-25, 0); barProf.lineTo(25, 0); barProf.lineTo(14, -11); barProf.lineTo(-14, -11); barProf.closePath();
for (const by of BAR_Y) {
  const g = new THREE.ExtrudeGeometry(barProf, {depth: 2 * BAR_HALF, bevelEnabled: true, bevelThickness: 3, bevelSize: 1.5, bevelSegments: 2});
  // shape x->Y, shape y->Z, depth->X
  g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, -BAR_HALF, 1, 0, 0, by, 0, 1, 0, barTop - 1.5, 0, 0, 0, 1));
  add(g, mat.bar);
  for (const sx of [-1, 1]) {
    const h = barTop - 11 - (roofZ(by) + 25);
    const t = add(new THREE.BoxGeometry(50, 80, h), mat.trim); t.position.set(sx * RAIL_X, by, roofZ(by) + 25 + h / 2);
    const c = add(new THREE.BoxGeometry(46, 58, 20), mat.trim); c.position.set(sx * (BAR_HALF + 4), by, barTop - 5);
  }
}

// ---------- load parts ----------
const L = new STLLoader();
const load = async f => { const g = L.parse(await (await fetch(f)).arrayBuffer()); g.computeVertexNormals(); return g; };
const linkGeo = await load('link3.stl');    // Wings v3 link, z 0..25, pin at (70, 25, 10)
const clampGeo = await load('clamp.stl');   // one clamp half
const PIN = new THREE.Vector3(70, 25, 10);

// ---------- chain placement ----------
let nLinks = 0;
function resample(pts, n) { // arc-length resample polyline into n segments
  const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const T = d[d.length - 1], out = []; let j = 0;
  for (let k = 0; k <= n; k++) { const s = T * k / n; while (j < pts.length - 2 && d[j + 1] < s) j++; const f = (s - d[j]) / (d[j + 1] - d[j] || 1); out.push([pts[j][0] + f * (pts[j + 1][0] - pts[j][0]), pts[j][1] + f * (pts[j + 1][1] - pts[j][1])]); }
  return out;
}
function polyLen(p) { let s = 0; for (let i = 1; i < p.length; i++) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return s; }
function upperHull(points) { // points sorted by x; returns upper hull left->right
  const p = points.slice().sort((a, b) => a[0] - b[0]); const h = [];
  for (const q of p) { while (h.length >= 2) { const [a, b] = [h[h.length - 2], h[h.length - 1]]; if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) >= 0) h.pop(); else break; } h.push(q); }
  return h;
}
function placeChain(pts, Y, pitchTarget = 44) {
  const n = Math.max(1, Math.round(polyLen(pts) / pitchTarget));
  const q = resample(pts, n);
  for (let i = 0; i < n; i++) {
    const [x0, z0] = q[i], [x1, z1] = q[i + 1];
    const len = Math.hypot(x1 - x0, z1 - z0), tx = (x1 - x0) / len, tz = (z1 - z0) / len;
    // walking toward -X so the rounded leading edge (local -y) faces the front of the car
    const Rm = new THREE.Matrix4().makeBasis(new THREE.Vector3(tx, 0, tz), new THREE.Vector3(0, -1, 0), new THREE.Vector3(tz, 0, -tx));
    const p = PIN.clone().applyMatrix4(Rm);
    Rm.setPosition(x1 - p.x, Y - p.y, z1 - p.z);
    const m = new THREE.Mesh(linkGeo, mat.link); m.applyMatrix4(Rm); m.castShadow = m.receiveShadow = true; S.add(m); nLinks++;
  }
  return q;
}

// ---------- clamp (separator) ----------
const notchFill = new THREE.BoxGeometry(15, 25, 5.2); notchFill.translate(43.5, 12.5, 37.5); // notches removed
const clampHalf = merge([clampGeo.clone(), notchFill]);
function hexBolt(len, r = 3.2) {
  const parts = [new THREE.CylinderGeometry(r, r, len, 20)];
  for (const s of [-1, 1]) { const h = new THREE.CylinderGeometry(5.6, 5.6, 4.5, 6); h.translate(0, s * (len / 2 - 2.25), 0); parts.push(h); }
  return merge(parts);
}
function placeClamp(X, Y) {
  // local x (cavity width) -> car Y, local y (thickness) -> car X, z -> z (z=0 at bar top / link bottom)
  for (const s of [1, -1]) {
    const m = new THREE.Mesh(clampHalf, mat.clamp);
    m.applyMatrix4(new THREE.Matrix4().set(0, 1, 0, X - 12.5, s, 0, 0, Y - s * 21, 0, 0, 1, barTop, 0, 0, 0, 1));
    m.castShadow = m.receiveShadow = true; S.add(m);
  }
  const top = add(hexBolt(70), mat.steel); top.position.set(X, Y, barTop + 42.5);
  const bot = add(hexBolt(50), mat.steel); bot.position.set(X, Y, barTop - 15);
}

// ---------- kayak ----------
const K = {L: 3500, B: 600, Y: -800, X: -310};
const kf = u => Math.max(0.035, Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.2)), 0.6));
const sheer = u => 80 * u * u;
const hullD = u => 190 * Math.pow(kf(u), 0.75);
const deckH = u => 150 * Math.pow(kf(u), 0.6) + 8 * kf(u);
const kU = Y => (Y - K.Y) / (K.L / 2);
function kSec(u, th) { // section point (x, z) relative to kayak frame
  const c = Math.cos(th), s = Math.sin(th), w = K.B / 2 * kf(u);
  const x = w * Math.sign(c) * Math.pow(Math.abs(c), 0.75);
  const z = s >= 0 ? sheer(u) + deckH(u) * Math.pow(s, 0.85) : sheer(u) - hullD(u) * Math.pow(-s, 0.6);
  return [x, z];
}
const kMinZ = Math.min(...BAR_Y.map(y => sheer(kU(y)) - hullD(kU(y))));
K.Z = barTop + 28 - kMinZ;
const CK = {Y: K.Y - 120, a: 400, b: 205};
{
  const NU = 260, NT = 96, pos = [], col = [], idx = [];
  const teal = new THREE.Color(0x17a3a5), dark = new THREE.Color(0x151515), white = new THREE.Color(0xf4f4f4);
  for (let i = 0; i <= NU; i++) {
    const u = -1 + 2 * i / NU, Y = K.Y + u * K.L / 2;
    for (let j = 0; j < NT; j++) {
      const th = 2 * Math.PI * j / NT; let [x, z] = kSec(u, th); let c = teal;
      if (Math.sin(th) > 0 && ((Y - CK.Y) / CK.a) ** 2 + (x / CK.b) ** 2 < 1) { z = sheer(u) + 35; c = dark; }
      if (Math.sin(th) < -0.05 && Math.abs(z - sheer(u)) < 30) c = white; // waterline stripe
      pos.push(x + K.X, Y, z + K.Z); col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NT; j++) {
    const a = i * NT + j, b = i * NT + (j + 1) % NT, c = (i + 1) * NT + j, d = (i + 1) * NT + (j + 1) % NT;
    idx.push(a, c, b, b, c, d);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  add(g, mat.kayak);
  // cockpit coaming
  const pts = [];
  for (let k = 0; k < 96; k++) {
    const a = 2 * Math.PI * k / 96, Y = CK.Y + CK.a * Math.cos(a), x = CK.b * Math.sin(a), u = kU(Y);
    const w = K.B / 2 * kf(u), cc = Math.min(1, Math.abs(x) / w), th = Math.acos(Math.pow(cc, 1 / 0.75));
    pts.push(new THREE.Vector3(x + K.X, Y, sheer(u) + deckH(u) * Math.pow(Math.sin(th), 0.85) + 6 + K.Z));
  }
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 192, 11, 10, true), mat.rimK);
  // foam pads under the keel
  for (const by of BAR_Y) {
    const u = kU(by), kz = sheer(u) - hullD(u) + K.Z;
    const p = add(new THREE.BoxGeometry(130, 70, kz - barTop + 4), mat.pad); p.position.set(K.X, by, (kz + barTop) / 2);
  }
}

// ---------- skis ----------
const SKI = {L: 1750, Y: -800, xs: [175, 285, 395, 505]};
const skiHW = v => (v > 0 ? 50 + 13 * v * v : 50 + 9 * v * v);
const skiT = v => 16 * (1 - 0.6 * Math.abs(v) ** 3);
const skiRise = v => v > 0.8 ? 75 * ((v - 0.8) / 0.2) ** 2 : v < -0.88 ? 30 * ((-v - 0.88) / 0.12) ** 2 : 0;
function skiGeo() {
  const s = new THREE.Shape(), N = 120, pts = [];
  for (let i = 0; i <= N; i++) { const v = -1 + 2 * i / N; let w = skiHW(v); if (v > 0.9) w *= Math.sqrt(Math.max(0.02, 1 - ((v - 0.9) / 0.1) ** 2)); if (v < -0.96) w *= Math.sqrt(Math.max(0.3, 1 - ((-v - 0.96) / 0.04) ** 2)); pts.push([v * SKI.L / 2, w]); }
  s.moveTo(pts[0][0], -pts[0][1]);
  for (const p of pts) s.lineTo(p[0], -p[1]);
  for (const p of pts.slice().reverse()) s.lineTo(p[0], p[1]);
  const g = new THREE.ExtrudeGeometry(s, {depth: 1, bevelEnabled: false, steps: 1});
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), v = x / (SKI.L / 2); a.setZ(i, a.getZ(i) * skiT(v) + skiRise(v)); }
  // shape x->Y(length), y->X(width)
  g.applyMatrix4(new THREE.Matrix4().set(0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1));
  g.computeVertexNormals(); return g;
}
const sg = skiGeo();
SKI.xs.forEach((x, i) => {
  const m = new THREE.Mesh(sg, [skiTops[i], mat.skiSide]); m.position.set(x, SKI.Y, barTop); m.castShadow = m.receiveShadow = true; S.add(m);
  const t0 = skiT(0);
  const toe = add(new THREE.BoxGeometry(70, 95, 48), mat.bind); toe.position.set(x, SKI.Y + 120, barTop + t0 + 24);
  const heel = add(new THREE.BoxGeometry(76, 120, 62), mat.bind); heel.position.set(x, SKI.Y - 230, barTop + t0 + 31);
  const acc = add(new THREE.BoxGeometry(78, 40, 10), bindAccent[i]); acc.position.set(x, SKI.Y - 230, barTop + t0 + 64);
  const plate = add(new THREE.BoxGeometry(64, 520, 10), mat.bind); plate.position.set(x, SKI.Y - 55, barTop + t0 + 5);
});

// ---------- assemble chains on each bar ----------
const X_LC = -710, X_SEP = 50, X_RC = 680, PIN_H = 10;
const z0 = barTop + PIN_H;
for (const by of BAR_Y) {
  const pitch = 44;
  // kayak chain: left clamp -> over kayak -> separator
  const u = kU(by), prof = [];
  for (let j = 0; j < 180; j++) {
    const th = 2 * Math.PI * j / 180, [x, z] = kSec(u, th);
    const [x2, z2] = kSec(u, th + 0.01), nx = (z2 - z), nz = -(x2 - x), nl = Math.hypot(nx, nz);
    prof.push([x + K.X + PIN_H * nx / nl, z + K.Z + PIN_H * nz / nl]);
  }
  // kayak chain walks -X: starts beside the separator clamp, ends with its tongue in the left clamp
  const K0 = [X_SEP - 12.5 - 32, z0], K1 = [K0[0] - pitch, z0];
  const Lend = [X_LC - 15, z0], L1 = [Lend[0] + pitch, z0];
  const hk = upperHull([L1, K1, ...prof]).reverse();
  placeChain([K0, ...hk, Lend], by, 57);   // wrapped: joints extended toward the 60.5 mm max
  // ski chain: separator -> over skis -> right clamp
  const skiPts = [];
  const vb = (by - SKI.Y) / (SKI.L / 2);
  for (const x of SKI.xs) { const w = skiHW(vb), t = skiT(vb); skiPts.push([x - w + 3, barTop + t + PIN_H], [x + w - 3, barTop + t + PIN_H]); }
  // ski chain walks -X: starts at the right-hand buckle, ends with its tongue in the separator clamp
  const Send = [X_SEP - 15, z0], S1 = [Send[0] + pitch, z0], E1 = [X_RC - pitch, z0];
  const hs = upperHull([S1, E1, ...skiPts]).reverse();
  placeChain([[X_RC, z0], ...hs, Send], by, 40.5); // flat: joints closed at 40 mm
  for (const X of [X_LC, X_SEP]) placeClamp(X, by);
  // strap buckle anchor at the right-hand end (placeholder)
  const bk = add(new THREE.BoxGeometry(46, 64, 30), mat.trim); bk.position.set(X_RC + 52, by, barTop + 15);
  const lv = add(new THREE.BoxGeometry(40, 50, 6), mat.steel); lv.position.set(X_RC + 52, by, barTop + 33);
  const web = add(new THREE.BoxGeometry(40, 26, 2), mat.trim); web.position.set(X_RC + 30, by, barTop + 7);
}

// ---------- camera ----------
const V = {
  hero:  {pos: [4400, 4700, 3400], at: [-60, -800, 1600], fov: 21},
  front: {pos: [0, 8000, 2150], at: [0, -800, 1720], fov: 9.5},
  sep:   {pos: [420, 420, 2060], at: [20, -360, 1745], fov: 24},
  clamp: {pos: [-1450, 250, 1980], at: [-700, -350, 1745], fov: 11},
  rear:  {pos: [-4000, -5800, 3300], at: [40, -800, 1600], fov: 21},
  ski:   {pos: [1500, 250, 2250], at: [330, -360, 1720], fov: 30},
  top:   {pos: [1, -800, 7000], at: [0, -800, 1500], fov: 24},
};
const v = V[view];
const cam = new THREE.PerspectiveCamera(v.fov, innerWidth / innerHeight, 20, 60000);
cam.up.set(0, 0, 1); cam.position.set(...v.pos); cam.lookAt(...v.at);
R.render(S, cam);
console.log('links', nLinks, 'barTop', barTop.toFixed(1));
window.DONE = true;

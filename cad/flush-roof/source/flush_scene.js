// Flush in-roof strap system mockups. Car body from mockups/scene_source.js, crossbars removed,
// five transverse channels cut into the roof. Units mm. World: X across (+X passenger), Y fore-aft (+Y front), Z up.
import * as THREE from 'three';
import {STLLoader} from 'three/addons/loaders/STLLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {Brush, Evaluator, SUBTRACTION} from 'three-bvh-csg';

const P = new URLSearchParams(location.search);
const view = P.get('view') || 'stowed';
const scen = P.get('scene') || 'stowed';
const NOSEP = P.get('nosep') === '1';   // no mid separator station: one continuous 24-link chain per channel

const R = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
R.setSize(innerWidth, innerHeight); R.setPixelRatio(devicePixelRatio);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
R.localClippingEnabled = true;
document.body.appendChild(R.domElement);
const S = new THREE.Scene();
S.background = new THREE.Color(0xe9edf1);
const pm = new THREE.PMREMGenerator(R);
S.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; S.environmentIntensity = 0.55;
S.add(new THREE.HemisphereLight(0xffffff, 0xb0a898, 0.9));
const sun = new THREE.DirectionalLight(0xfff6ea, 2.6);
sun.position.set(-2500, 3200, 6000); sun.target.position.set(0, -700, 1200);
sun.castShadow = true; sun.shadow.mapSize.set(8192, 8192);
Object.assign(sun.shadow.camera, {left: -3000, right: 3000, top: 3000, bottom: -3000, near: 100, far: 14000});
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 1.2;
S.add(sun); S.add(sun.target);

const CLIP = view === 'section' ? [new THREE.Plane(new THREE.Vector3(-1, 0, 0), -140)] : [];
const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({color: c, roughness: 0.55, metalness: 0, clippingPlanes: CLIP, side: CLIP.length ? THREE.DoubleSide : THREE.FrontSide}, o));
const mat = {
  car: M(0xeceef0, {roughness: 0.28, metalness: 0.25}), glass: M(0x161d23, {roughness: 0.06, metalness: 0.3}),
  trim: M(0x222426, {roughness: 0.6}), tire: M(0x1b1b1b, {roughness: 0.9}), rim: M(0x9ea3a8, {roughness: 0.3, metalness: 0.85}),
  tray: M(0x3a3d41, {roughness: 0.7}), link: M(0x2a2d31, {roughness: 0.5}), ext: M(0x5d7f99, {roughness: 0.5}),
  cap: M(0x50555c, {roughness: 0.45}), steel: M(0xc2c6ca, {roughness: 0.25, metalness: 0.95}),
  web: M(0x1f4e8c, {roughness: 0.85}), lid: M(0x2f3236, {roughness: 0.4, metalness: 0.3}), btn: M(0xe0731c, {roughness: 0.4}),
  ground: M(0xcfcdc8, {roughness: 0.95}), kayak: M(0xd9452b, {roughness: 0.32}), rimK: M(0x1a1a1a, {roughness: 0.5}),
  pad: M(0x222222, {roughness: 0.95}), board: M(0x58b7d0, {roughness: 0.25}), stringer: M(0x9b7a52, {roughness: 0.5}),
  fin: M(0x1b1b1b, {roughness: 0.4}), matt: M(0xf1f3f6, {roughness: 0.9}), mattSide: M(0x8fa3b8, {roughness: 0.9}),
};
function add(geo, m, shadow = true, recv = true, parent = S) { const o = new THREE.Mesh(geo, m); o.castShadow = shadow; o.receiveShadow = recv; parent.add(o); return o; }
add(new THREE.CircleGeometry(30000, 64), mat.ground, false, true);

// ---------- car (from scene_source.js) ----------
const YZ2XYZ = (W) => new THREE.Matrix4().set(0, 0, 1, -W / 2, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1);
function extrudeYZ(shape, width, bevel) {
  const d = width - 2 * bevel;
  const g = new THREE.ExtrudeGeometry(shape, {depth: d, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 48});
  g.applyMatrix4(YZ2XYZ(d)); return g;
}
const a0 = Math.asin((220 - 350) / 410);
const body = new THREE.Shape();
body.moveTo(-2330, 320); body.lineTo(-2270, 220); body.lineTo(-1840, 220);
body.absarc(-1450, 350, 410, Math.PI - a0, a0, true); body.lineTo(1060, 220);
body.absarc(1450, 350, 410, Math.PI - a0, a0, true);
body.lineTo(2290, 230); body.quadraticCurveTo(2380, 260, 2370, 480); body.lineTo(2340, 680);
body.quadraticCurveTo(2310, 820, 2120, 860); body.lineTo(1150, 1010); body.lineTo(-2120, 1060);
body.quadraticCurveTo(-2300, 1040, -2340, 900); body.lineTo(-2350, 500); body.closePath();
add(extrudeYZ(body, 1860, 70), mat.car);
const gh = new THREE.Shape();
gh.moveTo(1250, 990); gh.lineTo(380, 1490); gh.quadraticCurveTo(-700, 1560, -1880, 1520);
gh.lineTo(-2160, 1120); gh.lineTo(-2160, 990); gh.closePath();
add(extrudeYZ(gh, 1540, 12), mat.glass);
for (const [y0, y1] of [[-560, -470], [-1880, -1700]]) {
  const s = new THREE.Shape(); s.moveTo(y1, 1000); s.lineTo(y1, 1530); s.lineTo(y0, 1530); s.lineTo(y0, 1000); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {depth: 1530, bevelEnabled: true, bevelThickness: 12, bevelSize: 4, bevelSegments: 2});
  g.applyMatrix4(YZ2XYZ(1530)); add(g, mat.car);
}
const RQ = {p0: [400, 1500], c: [-700, 1606], p2: [-1905, 1558]};
const roof = new THREE.Shape();
roof.moveTo(...RQ.p0); roof.quadraticCurveTo(...RQ.c, ...RQ.p2); roof.lineTo(-1870, 1440);
roof.quadraticCurveTo(-700, 1490, 360, 1420); roof.closePath();
function roofZ(Y) {
  let lo = 0, hi = 1;
  const by = t => (1 - t) ** 2 * RQ.p0[0] + 2 * t * (1 - t) * RQ.c[0] + t * t * RQ.p2[0];
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (by(m) > Y) lo = m; else hi = m; }
  const t = (lo + hi) / 2; return (1 - t) ** 2 * RQ.p0[1] + 2 * t * (1 - t) * RQ.c[1] + t * t * RQ.p2[1] + 50;
}
const lamp = (x, y, z, w, h, d, c) => { const o = add(new THREE.BoxGeometry(w, d, h), M(c, {roughness: 0.15, metalness: 0.2})); o.position.set(x, y, z); };
for (const sx of [-1, 1]) { lamp(sx * 690, 2335, 760, 360, 70, 60, 0xdfe8ee); lamp(sx * 700, -2335, 930, 300, 70, 50, 0x9b1b1b); }
lamp(0, 2370, 520, 900, 160, 30, 0x1d1f21);
for (const sx of [-1, 1]) for (const wy of [-1450, 1450]) {
  const t = add(new THREE.CylinderGeometry(345, 345, 250, 48), mat.tire); t.rotation.z = Math.PI / 2; t.position.set(sx * 820, wy, 345);
  const r = add(new THREE.CylinderGeometry(230, 230, 254, 32), mat.rim); r.rotation.z = Math.PI / 2; r.position.set(sx * 820, wy, 345);
}
for (const sx of [-1, 1]) { const m = add(new THREE.BoxGeometry(160, 70, 100), mat.car); m.position.set(sx * 1000, 1050, 1090); }

// ---------- channels ----------
const YC = [-1600, -1220, -840, -460, -80];
function frame(Yc) { // channel-local -> world
  const z = roofZ(Yc), sl = (roofZ(Yc + 5) - roofZ(Yc - 5)) / 10, ph = Math.atan(sl);
  return new THREE.Matrix4().makeTranslation(0, Yc, z).multiply(new THREE.Matrix4().makeRotationX(ph));
}
const F = YC.map(frame);
// roof panel with the channel openings cut out
{
  const ev = new Evaluator(); ev.useGroups = false;
  let rb = new Brush(extrudeYZ(roof, 1440, 50)); rb.updateMatrixWorld();
  const cutBox = (x0, x1, y0, y1, z0, z1, Fm) => {
    const b = new Brush(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0));
    b.geometry.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); b.applyMatrix4(Fm); b.updateMatrixWorld(); return b;
  };
  for (const Fm of F) {
    rb = ev.evaluate(rb, cutBox(-662.5, 587.5, -68.5, 68.5, -120, 60, Fm), SUBTRACTION);
    rb = ev.evaluate(rb, cutBox(522.5, 577.5, 60, 112.5, -40, 60, Fm), SUBTRACTION);
    if (!NOSEP) rb = ev.evaluate(rb, cutBox(-33.5, 57.5, 60, 112.5, -40, 60, Fm), SUBTRACTION);
  }
  rb.geometry.computeVertexNormals();
  add(rb.geometry, mat.car);
}

const L = new STLLoader();
const load = async f => { const g = L.parse(await (await fetch(f)).arrayBuffer()); g.computeVertexNormals(); return g; };
const G = {};
for (const n of ['Flush_v6_standard-link', 'Flush_v6_section-start-link', 'Flush_v6_section-end-link', 'end-cap', 'mid-fork-cap',
  'roof-channel-tray', 'ratchet-cassette_housing', 'ratchet-cassette_lid-lever', 'ratchet-cassette_reel', 'ratchet-cassette_spindle', 'separator'])
  G[n] = await load(n + (NOSEP && /tray|housing|lid-lever/.test(n) ? '_nosep' : '') + '.stl');
const PINL = new THREE.Vector3(70, 44.35, 15);   // link-frame pin
function placeLinkFrame(geo, m, Fm, q, t, anchorLF) { // link frame -> channel local: x along t (in X-Z), y -> -Y
  const Rm = new THREE.Matrix4().makeBasis(new THREE.Vector3(t[0], 0, t[1]), new THREE.Vector3(0, -1, 0), new THREE.Vector3(t[1], 0, -t[0]));
  const p = anchorLF.clone().applyMatrix4(Rm); Rm.setPosition(q[0] - p.x, -p.y, q[1] - p.z);
  const o = new THREE.Mesh(geo, m); o.applyMatrix4(new THREE.Matrix4().multiplyMatrices(Fm, Rm)); o.castShadow = o.receiveShadow = true; S.add(o); return o;
}
function placeLocal(geo, m, Fm, extra) { const o = new THREE.Mesh(geo, m); o.applyMatrix4(extra ? Fm.clone().multiply(extra) : Fm); o.castShadow = o.receiveShadow = true; S.add(o); return o; }

// ball-lock pin (Ø8, axis along local Y, T-handle in the front recess)
function ballLock(Fm, X, out = 0) {
  const g = new THREE.CylinderGeometry(4, 4, 146, 20); g.translate(0, -73 + 78 + out, 0);       // from Y=-78 to 68
  placeLocal(g, mat.steel, Fm, new THREE.Matrix4().makeTranslation(X, 0, -15));
  const h = new THREE.TorusGeometry(13, 3.2, 10, 28); h.rotateY(Math.PI / 2);
  placeLocal(h, mat.btn, Fm, new THREE.Matrix4().makeTranslation(X, 84 + out, -15));
}

// ---------- chain posing ----------
const HALF = [5, 3, 3];
function kinds(nSect) { const k = []; for (const n of nSect) k.push('section-start', ...Array(n - 2).fill('standard'), 'section-end'); return k; }
function resampleChain(path, segs) { // path: polyline [[X,Z]..] from A to B; segs: list of lengths (null = variable link)
  const d = [0]; for (let i = 1; i < path.length; i++) d.push(d[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const T = d[d.length - 1], fixed = segs.reduce((s, x) => s + (x || 0), 0), nv = segs.filter(x => !x).length;
  const pv = (T - fixed) / nv;
  const at = s => { let j = 0; while (j < path.length - 2 && d[j + 1] < s) j++; const f = (s - d[j]) / (d[j + 1] - d[j] || 1); return [path[j][0] + f * (path[j + 1][0] - path[j][0]), path[j][1] + f * (path[j + 1][1] - path[j][1])]; };
  const pts = [path[0]]; let s = 0; for (const x of segs) { s += x || pv; pts.push(at(Math.min(s, T))); }
  return {pts, pitch: pv};
}
function upperHull(points) {
  const p = points.slice().sort((a, b) => a[0] - b[0]); const h = [];
  for (const q of p) { while (h.length >= 2) { const [a, b] = [h[h.length - 2], h[h.length - 1]]; if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) >= 0) h.pop(); else break; } h.push(q); }
  return h;
}
const LOG = [];
// one half (or the full span): A = pivot at the cap end, B = pivot at the fork-cap end. prof = item outline points (local X,Z)
function poseHalf(Fm, A, B, prof, nLinks, opts = {}) {
  let path;
  if (prof && prof.length) { path = upperHull([A, B, ...prof]); if (A[0] > B[0]) path.reverse(); }
  else path = [A, B];
  let n = nLinks, r;
  const segs = k => [50, ...Array(k).fill(null), 30];
  for (;;) { r = resampleChain(path, segs(n)); if (r.pitch <= 60.5 || !opts.extend) break; n += 3; }
  const ks = kinds(HALF); while (ks.length < n) ks.splice(0, 0, 'section-start', 'standard', 'section-end');
  const q = r.pts, tv = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  placeLinkFrame(G['end-cap'], mat.cap, Fm, q[1], tv(q[0], q[1]), new THREE.Vector3(30, 44.35, 15));
  for (let k = 0; k < n; k++) {
    const isExt = k < n - nLinks;
    placeLinkFrame(G['Flush_v6_' + ks[k] + '-link'], isExt ? mat.ext : mat.link, Fm, q[k + 2], tv(q[k + 1], q[k + 2]), PINL);
  }
  placeLinkFrame(G['mid-fork-cap'], mat.cap, Fm, B, tv(q[n + 1], B), new THREE.Vector3(60, 44.35, 15));
  LOG.push({half: opts.name, links: n, extension: n - nLinks, pitch: +r.pitch.toFixed(1), len: Math.round(path.reduce((s, p, i) => i ? s + Math.hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0, 0))});
}
// full span with mid pins pulled: cassette fork-cap .. left half .. L end-cap | strap gap | mid fork-cap .. right half .. free cap
function poseFull(Fm, prof, name) {
  const A = [550, -15], B = [-526, -15];
  let path = upperHull([A, B, ...prof]).reverse();
  const segs = [50, ...Array(11).fill(null), 30, 36, 50, ...Array(11).fill(null), 30];
  const r = resampleChain(path, segs), q = r.pts, ks = kinds(HALF);
  const tv = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  placeLinkFrame(G['end-cap'], mat.cap, Fm, q[1], tv(q[0], q[1]), new THREE.Vector3(30, 44.35, 15));
  for (let k = 0; k < 11; k++) placeLinkFrame(G['Flush_v6_' + ks[k] + '-link'], mat.link, Fm, q[k + 2], tv(q[k + 1], q[k + 2]), PINL);
  placeLinkFrame(G['mid-fork-cap'], mat.cap, Fm, q[13], tv(q[12], q[13]), new THREE.Vector3(60, 44.35, 15));
  // left half: its end-cap pivot is q[14], its cap tongue q[15]
  placeLinkFrame(G['end-cap'], mat.cap, Fm, q[15], tv(q[14], q[15]), new THREE.Vector3(30, 44.35, 15));
  for (let k = 0; k < 11; k++) placeLinkFrame(G['Flush_v6_' + ks[k] + '-link'], mat.link, Fm, q[k + 16], tv(q[k + 15], q[k + 16]), PINL);
  placeLinkFrame(G['mid-fork-cap'], mat.cap, Fm, q[27], tv(q[26], q[27]), new THREE.Vector3(60, 44.35, 15));
  LOG.push({half: name, links: 22, pitch: +r.pitch.toFixed(1)});
}
const PR = [550, -15], PM = [30, -15], PL = [-6, -15], PC = [-526, -15];
function stowedHalf(Fm, side) { side === 'R' ? poseHalf(Fm, PR, PM, null, 11, {name: 'R'}) : poseHalf(Fm, PL, PC, null, 11, {name: 'L'}); }
function rotHalf(Fm, ang) { // right half swung up about the mid pivot (free end unpinned)
  const c = Math.cos(ang), s = Math.sin(ang), l = 520;
  poseHalf(Fm, [PM[0] + l * c, PM[1] + l * s], PM, null, 11, {name: 'R-open'});
}
function channelFixed(Fm, i, o = {}) {
  placeLocal(G['roof-channel-tray'], mat.tray, Fm);
  placeLocal(G['ratchet-cassette_housing'], mat.tray, Fm);
  placeLocal(G['ratchet-cassette_reel'], mat.web, Fm); placeLocal(G['ratchet-cassette_spindle'], mat.steel, Fm);
  if (o.lidOpen) { // lid = ratchet lever, hinged at its inboard edge
    const h = new THREE.Matrix4().makeTranslation(-545, 0, 0).multiply(new THREE.Matrix4().makeRotationY(o.lidOpen)).multiply(new THREE.Matrix4().makeTranslation(545, 0, 0));
    placeLocal(G['ratchet-cassette_lid-lever'], mat.lid, Fm, h);
  } else placeLocal(G['ratchet-cassette_lid-lever'], mat.lid, Fm);
  if (o.fin) placeLocal(G['separator'], mat.fin, Fm);
  if (!NOSEP) { ballLock(Fm, 30); ballLock(Fm, -6); }
  if (!o.freeOpen) ballLock(Fm, 550);
  if (o.web) { // webbing visible in the cassette and at the mid gap
    const w = new THREE.BoxGeometry(70, 25, 1.6); w.translate(-580, 0, -30); placeLocal(w, mat.web, Fm, new THREE.Matrix4().makeRotationY(0.25).premultiply(new THREE.Matrix4().makeTranslation(-8, 0, -150)));
  }
}

// ---------- items ----------
function kayakMesh(K) { // simple hull along world Y; returns profile fn at a world Y
  const kf = u => Math.max(0.035, Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.2)), 0.6));
  const sheer = u => 70 * u * u, hullD = u => K.D * Math.pow(kf(u), 0.75), deckH = u => K.H * Math.pow(kf(u), 0.6);
  const sec = (u, th) => { const c = Math.cos(th), s = Math.sin(th), w = K.B / 2 * kf(u); return [w * Math.sign(c) * Math.pow(Math.abs(c), 0.75), s >= 0 ? sheer(u) + deckH(u) * Math.pow(s, 0.85) : sheer(u) - hullD(u) * Math.pow(-s, 0.6)]; };
  const NU = 220, NT = 80, pos = [], idx = [];
  for (let i = 0; i <= NU; i++) { const u = -1 + 2 * i / NU; for (let j = 0; j < NT; j++) { const [x, z] = sec(u, 2 * Math.PI * j / NT); pos.push(x + K.X, K.Y + u * K.L / 2, z + K.Z); } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NT; j++) { const a = i * NT + j, b = i * NT + (j + 1) % NT, c = (i + 1) * NT + j, d = (i + 1) * NT + (j + 1) % NT; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  add(g, mat.kayak);
  const cpts = []; for (let k = 0; k < 64; k++) { const a = 2 * Math.PI * k / 64, Y = K.Y - 150 + 380 * Math.cos(a), x = 170 * Math.sin(a), u = (Y - K.Y) / (K.L / 2); cpts.push(new THREE.Vector3(x + K.X, Y, sheer(u) + deckH(u) * 0.97 + K.Z + 8)); }
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cpts, true), 128, 11, 8, true), mat.rimK);
  return Y => { const u = (Y - K.Y) / (K.L / 2), out = []; for (let j = 0; j < 120; j++) { const th = 2 * Math.PI * j / 120, [x, z] = sec(u, th), [x2, z2] = sec(u, th + 0.01), nx = z2 - z, nz = -(x2 - x), nl = Math.hypot(nx, nz) || 1; out.push([x + K.X + 10 * nx / nl, z + K.Z + 10 * nz / nl]); } return out; };
}
function boardMesh(B) { // surfboard planform along world Y, deck up
  const s = new THREE.Shape(), N = 80, pts = [];
  for (let i = 0; i <= N; i++) { const v = -1 + 2 * i / N; const w = B.W / 2 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v + 0.08), 2.4)), 0.55) * (v < -0.92 ? 0.7 : 1); pts.push([v * B.L / 2, Math.max(w, 2)]); }
  s.moveTo(pts[0][0], -pts[0][1]); for (const p of pts) s.lineTo(p[0], -p[1]); for (const p of pts.slice().reverse()) s.lineTo(p[0], p[1]);
  const g = new THREE.ExtrudeGeometry(s, {depth: B.T, bevelEnabled: true, bevelThickness: 14, bevelSize: 14, bevelSegments: 6, steps: 1, curveSegments: 4});
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const v = a.getX(i) / (B.L / 2); a.setZ(i, a.getZ(i) + 140 * Math.max(0, v - 0.4) ** 2 + 60 * Math.max(0, -v - 0.6) ** 2); }
  g.applyMatrix4(new THREE.Matrix4().set(0, 1, 0, B.X, 1, 0, 0, B.Y, 0, 0, 1, B.Z, 0, 0, 0, 1)); g.computeVertexNormals();
  add(g, mat.board);
  return Y => { const v = (Y - B.Y) / (B.L / 2); const w = B.W / 2 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v + 0.08), 2.4)), 0.55) + 14, t = B.T + 14 + 140 * Math.max(0, v - 0.4) ** 2; return [[B.X - w, B.Z + 16], [B.X - w + 30, B.Z + t + 10], [B.X + w - 30, B.Z + t + 10], [B.X + w, B.Z + 16]]; };
}
function toLocal(Fm, pts, Yw) { // world (X, Z) at world Y -> channel local (X, Z), item rests on the roof (local Z=0 at roof)
  const inv = Fm.clone().invert(); return pts.map(([x, z]) => { const v = new THREE.Vector3(x, Yw, z).applyMatrix4(inv); return [v.x, v.z]; });
}

// ---------- scenes ----------
const allStowed = (opt = {}) => F.forEach((Fm, i) => { channelFixed(Fm, i, opt[i] || {}); if (!(opt[i] && opt[i].skip)) { stowedHalf(Fm, 'R'); stowedHalf(Fm, 'L'); } });
if (scen === 'stowed' && !NOSEP) allStowed();
if (scen === 'stowed' && NOSEP) F.forEach((Fm, i) => { channelFixed(Fm, i); poseHalf(Fm, [550, -15], [-490, -15], null, 24, {name: 'full'}); });
if (scen === 'deploy') {
  F.forEach((Fm, i) => {
    if (i !== 2) { channelFixed(Fm, i); stowedHalf(Fm, 'R'); stowedHalf(Fm, 'L'); return; }
    channelFixed(Fm, i, {freeOpen: true}); stowedHalf(Fm, 'L'); rotHalf(Fm, 0.85);
    // pulled pin lying in the recess area
    const g = new THREE.CylinderGeometry(4, 4, 146, 20); g.rotateZ(Math.PI / 2);
    placeLocal(g, mat.steel, Fm, new THREE.Matrix4().makeTranslation(560, 150, 4));
    const h = new THREE.TorusGeometry(13, 3.2, 10, 28); placeLocal(h, mat.btn, Fm, new THREE.Matrix4().makeTranslation(645, 150, 4));
  });
}
if (scen === 'mixed') {
  const roofTop = Yw => roofZ(Yw);
  const K = {L: 3300, B: 470, D: 120, H: 170, X: -266, Y: -840};
  K.Z = roofZ(K.Y) + 60 + K.D;   // on foam blocks
  const kprof = kayakMesh(K);
  for (const y of [-1450, -350]) { const p = add(new THREE.BoxGeometry(110, 160, 64), mat.pad); p.position.set(K.X, y, roofZ(y) + 30); }
  const Bd = {L: 1950, W: 500, T: 62, X: 290, Y: -900}; Bd.Z = roofZ(Bd.Y) + 8;
  const bprof = boardMesh(Bd);
  F.forEach((Fm, i) => {
    const Yw = YC[i];
    channelFixed(Fm, i, {fin: i !== 2});
    if (i === 0 || i === 3) poseHalf(Fm, PL, PC, toLocal(Fm, kprof(Yw), Yw), 11, {extend: true, name: `ch${i + 1} L kayak`}); else stowedHalf(Fm, 'L');
    if (i === 1 || i === 4) poseHalf(Fm, PR, PM, toLocal(Fm, bprof(Yw), Yw), 11, {extend: true, name: `ch${i + 1} R board`}); else stowedHalf(Fm, 'R');
  });
}
if (scen === 'mattress') {
  const Mt = {W: 990, L: 1900, H: 200, X: 0, Y: -830};
  const g = new THREE.BoxGeometry(Mt.W, Mt.L, Mt.H, 1, 1, 1);
  const zb = roofZ(Mt.Y) + 4;
  const mesh = add(g, [mat.mattSide, mat.mattSide, mat.mattSide, mat.mattSide, mat.matt, mat.mattSide]); mesh.position.set(Mt.X, Mt.Y, zb + Mt.H / 2);
  mesh.rotation.x = Math.atan((roofZ(Mt.Y + 5) - roofZ(Mt.Y - 5)) / 10);
  F.forEach((Fm, i) => {
    channelFixed(Fm, i, {freeOpen: false});
    const prof = [[-Mt.W / 2 - 10, 0], [-Mt.W / 2 - 10, Mt.H + 4], [Mt.W / 2 + 10, Mt.H + 4], [Mt.W / 2 + 10, 0]].map(([x, z]) => [x, z + 10]);
    const loc = toLocal(Fm, prof.map(([x, z]) => [x, zb + z - 4]), YC[i]);
    poseFull(Fm, loc, `ch${i + 1} full`);
  });
}
if (scen === 'detail') { // cassette lever up on ch3, everything else stowed; fin on ch3
  F.forEach((Fm, i) => { channelFixed(Fm, i, i === 2 ? {lidOpen: 1.0, fin: true, web: true} : {}); stowedHalf(Fm, 'R'); stowedHalf(Fm, 'L'); });
}
if (scen === 'section') F.forEach((Fm, i) => { if (i === 2) { channelFixed(Fm, i, {fin: true}); stowedHalf(Fm, 'R'); stowedHalf(Fm, 'L'); } });

// ---------- camera ----------
const c3 = (x, y = 0, z = 0) => new THREE.Vector3(x, y, z).applyMatrix4(F[2]).toArray();
const V = {
  stowed: {pos: [5600, 5000, 4400], at: [-150, -700, 1100], fov: 26},
  hero: {pos: [3900, 3300, 3300], at: [-80, -820, 1450], fov: 24},
  roofclose: {pos: [2300, 1200, 2700], at: [-150, -830, 1560], fov: 34},
  top: {pos: [0, -830, 7600], at: [0, -830, 1500], fov: 22, up: [0, 1, 0]},
  deploy: {pos: c3(-900, 1300, 1300), at: c3(230, 0, 150), fov: 30},
  mixed: {pos: [5600, 5200, 4100], at: [-150, -700, 1200], fov: 26},
  front: {pos: [0, 9000, 2300], at: [0, -800, 1800], fov: 9.5},
  mattress: {pos: [5600, 5200, 4300], at: [-150, -700, 1200], fov: 26},
  cassette: {pos: c3(-250, 520, 380), at: c3(-560, 0, -20), fov: 32},
  mid: {pos: c3(240, 520, 300), at: c3(12, 0, 0), fov: 30},
  section: {pos: c3(520, 120, 140), at: c3(-140, 0, -20), fov: 15},
};
const v = V[view];
const cam = new THREE.PerspectiveCamera(v.fov, innerWidth / innerHeight, 20, 60000);
cam.up.set(...(v.up || [0, 0, 1])); cam.position.set(...v.pos); cam.lookAt(...v.at);
R.render(S, cam);
console.log(JSON.stringify(LOG));
window.DONE = true;

// Flush in-roof strap system mockups. Car body from mockups/scene_source.js, crossbars removed,
// five transverse channels cut into the roof. Units mm. World: X across (+X passenger), Y fore-aft (+Y front), Z up.
import * as THREE from 'three';
import {STLLoader} from 'three/addons/loaders/STLLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {Brush, Evaluator, SUBTRACTION} from 'three-bvh-csg';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import ManifoldModule from './node_modules/manifold-3d/manifold.js';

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

// ---------- realistic car body (procedural loft, 2026-12-03) ----------
// Generic mid-size wagon/SUV, 4,720 long x 1,860 wide x ~1,620 tall. +Y = front.
const PM2 = (c, o = {}) => new THREE.MeshPhysicalMaterial(Object.assign({color: c, clippingPlanes: CLIP}, o));
mat.car = PM2(0xe4e7ea, {metalness: 0.45, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.04});
mat.glass = PM2(0x0c1116, {metalness: 0.1, roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02});
mat.trim = PM2(0x17191b, {roughness: 0.65});
mat.chrome = PM2(0xd0d4d8, {metalness: 1, roughness: 0.12});
mat.tire = PM2(0x161616, {roughness: 0.92});
mat.rim = PM2(0xa9adb2, {metalness: 0.9, roughness: 0.22});
mat.rimDark = PM2(0x2a2c2f, {metalness: 0.6, roughness: 0.4});
mat.lamp = PM2(0xeaf4ff, {emissive: 0xdfefff, emissiveIntensity: 0.6, roughness: 0.1});
mat.lampLens = PM2(0x1a1f24, {roughness: 0.05, metalness: 0.2, clearcoat: 1});
mat.tail = PM2(0x8a0d12, {emissive: 0x5a0408, emissiveIntensity: 0.5, roughness: 0.15, clearcoat: 1});
mat.ground.color.set(0xcfcfcc);

const YF = 2360, YR = -2360;
function mono(xs, ys) { // monotone cubic (Fritsch-Carlson) on ascending xs
  const n = xs.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m.push(d[0]); for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2); m.push(d[n - 2]);
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; } }
  return x => { if (x <= xs[0]) return ys[0]; if (x >= xs[n - 1]) return ys[n - 1]; let i = 0; while (x > xs[i + 1]) i++; const h = xs[i + 1] - xs[i], t = (x - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1]; };
}
const ztopF = mono([-2360, -2300, -2200, -2080, -1990, -1700, -600, 350, 600, 900, 1150, 1600, 1950, 2250, 2360],
                   [880, 1010, 1240, 1480, 1572, 1600, 1612, 1592, 1440, 1235, 1010, 960, 920, 840, 720]);
const ztop = Y => ztopF(Y);
const zbelt = Y => 1005 + 45 * Math.min(1, Math.max(0, -Y / 2200));
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const zb = Y => 335 - 35 * sstep(1850, 2050, Y) - 35 * sstep(-1880, -2080, Y);
const Wf = Y => { let w = 928; if (Y > 1650) w -= 150 * ((Y - 1650) / (YF - 1650)) ** 2.2; if (Y < -1850) w -= 110 * ((-1850 - Y) / (-1850 - YR)) ** 2.2; return w; };
const Wr = Y => Wf(Y) - 160 - 25 * Math.min(1, Math.max(0, (Y - 300) / 800));
const roofZ = Y => ztop(Y);
const NH = 60; // points per half profile
function halfProfile(Y) {
  const W = Wf(Y), b = zb(Y), zt = ztop(Y), zbl = zbelt(Y), h = zt - zbl, P = [];
  const arc = (cx, cz, r, a0, a1, n) => { for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); } };
  P.push([0, b]); P.push([W - 120, b]); arc(W - 120, b + 120, 120, -Math.PI / 2, -0.15, 6);
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k / 4; };
  const zs = smin(zbl, zt - 20, 120);
  P.push([W + 6, 520]); P.push([W + 4, 700]); P.push([W - 6, zs - 60]); arc(W - 46, zs - 40, 40, 0, Math.PI / 2 * 0.9, 4);
  { // greenhouse; collapses smoothly into the hood/deck as h -> 0
    const k = Math.min(1, Math.max(0, h / 160)), wr = W - (W - Wr(Y)) * Math.min(1, Math.max(0, h / 80)) - 120 * (1 - Math.min(1, Math.max(0, h / 80))), r = 20 + 90 * k;
    P.push([W - 75, zs + 10 * k]); P.push([Math.max(wr + 12, 0), zt - r - 20 * k]); arc(wr - r, zt - r, r, 0.05, Math.PI / 2, 7); P.push([0, zt]);
  }
  // resample by arc length
  const d = [0]; for (let i = 1; i < P.length; i++) d.push(d[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const T = d[d.length - 1], out = []; let j = 0;
  for (let k = 0; k < NH; k++) { const s = T * k / (NH - 1); while (j < P.length - 2 && d[j + 1] < s) j++; const f = (s - d[j]) / (d[j + 1] - d[j] || 1); out.push([P[j][0] + f * (P[j + 1][0] - P[j][0]), P[j][1] + f * (P[j + 1][1] - P[j][1])]); }
  return out;
}
const stations = []; { const N = 260; for (let i = 0; i <= N; i++) { const u = i / N; stations.push(YR + (YF - YR) * ((0.5 - 0.5 * Math.cos(Math.PI * u)) * 0.3 + u * 0.7)); } }
const SM = [];
function halfProfileS(Y) { let i = 0; while (i < stations.length - 2 && stations[i + 1] < Y) i++; const f = Math.min(1, Math.max(0, (Y - stations[i]) / (stations[i + 1] - stations[i])));
  return SM[i].map((p, k) => [p[0] + f * (SM[i + 1][k][0] - p[0]), p[1] + f * (SM[i + 1][k][1] - p[1])]); }
function loftBody() {
  const ring = Y => { const h = halfProfile(Y), r = []; for (let k = 0; k < NH; k++) r.push([h[k][0], h[k][1]]); for (let k = NH - 2; k >= 1; k--) r.push([-h[k][0], h[k][1]]); return r; };
  const NR = 2 * NH - 2, pos = [], idx = [];
  for (const Y of stations) for (const [x, z] of ring(Y)) pos.push(x, Y, z);
  const ns = stations.length;
  for (let it = 0; it < 8; it++) { const q = pos.slice(); // lengthwise smoothing removes ripples where the section shape changes
    for (let i = 1; i < ns - 1; i++) for (let k = 0; k < NR; k++) for (const c of [0, 2]) { const a = 3 * ((i - 1) * NR + k) + c, b = 3 * (i * NR + k) + c, d = 3 * ((i + 1) * NR + k) + c; pos[b] = 0.25 * q[a] + 0.5 * q[b] + 0.25 * q[d]; } }
  for (let i = 0; i < ns; i++) { const h = []; for (let k = 0; k < NH; k++) h.push([pos[3 * (i * NR + k)], pos[3 * (i * NR + k) + 2]]); SM.push(h); }
  for (let i = 0; i < ns - 1; i++) for (let k = 0; k < NR; k++) { const a = i * NR + k, b = i * NR + (k + 1) % NR, c = a + NR, d = b + NR; idx.push(a, b, c, b, d, c); }
  // end caps (fan around the section centroid)
  for (const [i, flip] of [[0, true], [ns - 1, false]]) {
    const base = i * NR, Y = stations[i]; let cx = 0, cz = 0; for (let k = 0; k < NR; k++) { cz += pos[3 * (base + k) + 2]; } cz /= NR;
    const ci = pos.length / 3; pos.push(cx, Y, cz);
    for (let k = 0; k < NR; k++) { const a = base + k, b = base + (k + 1) % NR; flip ? idx.push(ci, b, a) : idx.push(ci, a, b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  return g;
}
const bodyGeo = loftBody();
// orientation check: make outward normals (signed volume > 0)
{ const p = bodyGeo.attributes.position, ix = bodyGeo.index.array; let v = 0; const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
  for (let i = 0; i < ix.length; i += 3) { A.fromBufferAttribute(p, ix[i]); B.fromBufferAttribute(p, ix[i + 1]); C.fromBufferAttribute(p, ix[i + 2]); v += A.dot(B.clone().cross(C)); }
  if (v < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } } }
// skin overlays (glass, black trim) from faces of the loft, offset outward
function overlay(test, off) {
  const p = bodyGeo.attributes.position, ix = bodyGeo.index.array, out = [];
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), n = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < ix.length; i += 3) {
    A.fromBufferAttribute(p, ix[i]); B.fromBufferAttribute(p, ix[i + 1]); C.fromBufferAttribute(p, ix[i + 2]);
    n.subVectors(B, A).cross(C.clone().sub(A)).normalize(); c.copy(A).add(B).add(C).multiplyScalar(1 / 3);
    if (test(c, n)) for (const V of [A, B, C]) out.push(V.x + n.x * off, V.y + n.y * off, V.z + n.z * off);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out, 3)); g.computeVertexNormals(); return g;
}
const pillar = Y => (Y > -540 && Y < -430) || (Y > -1420 && Y < -1330);
const isGlass = (c, n) => {
  const Y = c.y, zt = ztop(Y), zbl = zbelt(Y);
  if (c.z < zbl + 40) return false;
  if (Math.abs(n.x) > 0.45) return Y > -2010 && !pillar(Y) && c.z < ztop(Y + 130) - 70 && c.z < ztop(Y - 110) - 70 && c.z < zt - 85;   // side glass
  if (n.y > 0.3 && n.z > 0.15) return Y > 330 && Y < 1140 && Math.abs(c.x) < Wr(Y) - 60 && c.z > zbl + 50;                          // windshield
  if (n.y < -0.35) return Y < -1985 && Math.abs(c.x) < Wr(Y) - 75 && c.z > zbl + 70 && c.z < zt - 40;                                // rear window
  return false;
};
const isTrim = (c, n) => (c.z < zb(c.y) + 150 && Math.abs(n.x) > 0.25) || (c.z < zb(c.y) + 4 && n.z < -0.5) ||
  (c.y > 2200 && c.z < 470) || (c.y < -2230 && c.z < 520);
// body with wheel arches and roof channels cut
let cutRoof;
{ // robust mesh booleans (manifold) for the wheel arches and the roof channels
  const wasm = await ManifoldModule(); wasm.setup(); const {Manifold, Mesh} = wasm;
  const mesh = new Mesh({numProp: 3, vertProperties: new Float32Array(bodyGeo.attributes.position.array), triVerts: new Uint32Array(bodyGeo.index.array)});
  mesh.merge();
  let body = new Manifold(mesh);
  for (const sx of [-1, 1]) for (const wy of [-1450, 1450]) body = body.subtract(Manifold.cylinder(400, 400, 400, 128, true).rotate([0, 90, 0]).translate([sx * 900, wy, 345]));
  cutRoof = (Fs) => {
    const cutBox = (x0, x1, y0, y1, z0, z1, Fm) => Manifold.cube([x1 - x0, y1 - y0, z1 - z0], true).translate([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]).transform(Array.from(Fm.elements));
    for (const Fm of Fs) {
      body = body.subtract(cutBox(-662.5, 587.5, -68.5, 68.5, -120, 60, Fm));
      body = body.subtract(cutBox(522.5, 577.5, 60, 112.5, -40, 60, Fm));
      if (!NOSEP) body = body.subtract(cutBox(-33.5, 57.5, 60, 112.5, -40, 60, Fm));
    }
    if (P.get('nocsg')) { const g = bodyGeo.clone(); g.computeVertexNormals(); add(g, mat.car); return; }
    const m = body.getMesh(), np = m.numProp, vp = m.vertProperties, pos = new Float32Array(vp.length / np * 3);
    for (let i = 0; i < vp.length / np; i++) { pos[3 * i] = vp[np * i]; pos[3 * i + 1] = vp[np * i + 1]; pos[3 * i + 2] = vp[np * i + 2]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(m.triVerts), 1));
    add(toCreasedNormals(g, Math.PI * 0.42), mat.car);
  };
}
// glass and lower cladding as clean strips that follow the body surface (smooth edges)
function sideX(Y, zq, upper) { // x on the body side at height zq (upper: greenhouse side, else lower body side)
  const P = halfProfileS(Y); let best = null;
  for (let k = 0; k < P.length - 1; k++) { const [x0, z0] = P[k], [x1, z1] = P[k + 1];
    if (z1 === z0 || (zq - z0) * (zq - z1) > 0) continue; if (upper ? z0 < zbelt(Y) - 20 : z0 > 800) continue;
    const f = (zq - z0) / (z1 - z0), x = x0 + f * (x1 - x0); if (x > 200) best = x; }
  return best;
}
function topZ(Y, xq) { // z of the section top at |x| = xq
  const P = halfProfileS(Y), zt = ztop(Y); xq = Math.abs(xq);
  for (let k = P.length - 1; k > 0; k--) { const [x0, z0] = P[k], [x1, z1] = P[k - 1]; if (z1 < zt - 260) break;
    if ((xq - x0) * (xq - x1) <= 0 && x1 !== x0) { const f = (xq - x0) / (x1 - x0); return z0 + f * (z1 - z0); } }
  return zt;
}
function strip(rows, off) { // rows: arrays of [x,y,z] with equal length
  const pos = [], idx = [], n = rows[0].length;
  rows.forEach(r => r.forEach(p => pos.push(...p)));
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + 1, c = a + n, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const glassMat = mat.glass.clone(); glassMat.side = THREE.DoubleSide; const trimMat = mat.trim.clone(); trimMat.side = THREE.DoubleSide;
const NC = 24;
for (const sx of [-1, 1]) for (const [Ya, Yb] of [[-2005, -1425], [-1325, -545], [-425, 1150]]) {
  const rows = [];
  for (let Y = Ya; Y <= Yb; Y += 6) {
    const lo = zbelt(Y) + 45, hi = Math.min(ztop(Y) - 85, ztop(Y + 130) - 70, ztop(Y - 110) - 70);
    if (hi - lo < 4) { if (rows.length) break; else continue; }
    const prev = rows.length ? rows[rows.length - 1] : null;
    const r = []; for (let j = 0; j < NC; j++) { const z = lo + (hi - lo) * j / (NC - 1); let x = sideX(Y, z, true) ?? sideX(Y, z, false);
      r.push(x == null ? (prev ? [prev[j][0], Y, z] : [NaN, Y, z]) : [sx * (x + 9), Y, z]); }
    if (r.some(p => !isFinite(p[0]))) continue; rows.push(r);
  }
  if (rows.length > 1) add(strip(rows), glassMat);
}
{ // windshield
  const rows = [];
  for (let Y = 330; Y <= 1150; Y += 6) { if (ztop(Y) < zbelt(Y) + 55) break; const w = Wr(Y) - 70, r = [];
    for (let j = 0; j < 48; j++) { const x = -w + 2 * w * j / 47; r.push([x, Y, topZ(Y, x) + 4]); } rows.push(r); }
  add(strip(rows), glassMat);
}
{ // rear window
  const rows = [];
  for (let Y = -2290; Y <= -1990; Y += 5) { if (ztop(Y) < zbelt(Y) + 80 || ztop(Y) > 1565) continue; const w = Wr(Y) - 80, r = [];
    for (let j = 0; j < 48; j++) { const x = -w + 2 * w * j / 47; r.push([x, Y, topZ(Y, x) + 2]); } rows.push(r); }
  if (rows.length > 1) add(strip(rows), glassMat);
}
for (const sx of [-1, 1]) { // lower cladding band, broken at the wheel arches
  let rows = [];
  const flush = () => { if (rows.length > 1) add(strip(rows), trimMat); rows = []; };
  for (let Y = -2330; Y <= 2330; Y += 8) {
    if (Math.abs(Math.abs(Y) - 1450) < 440) { flush(); continue; }
    const lo = zb(Y) + 2, hi = zb(Y) + 150, r = [];
    for (let j = 0; j < 12; j++) { const z = lo + (hi - lo) * j / 11, x = sideX(Y, z, false); r.push([sx * ((x || Wf(Y)) + 1.5), Y, z]); }
    rows.push(r);
  }
  flush();
}
rbx0(Wf(YF - 40) * 2 - 80, 120, 140, 30, mat.trim, 0, YF - 40, 360);
rbx0(Wf(YR + 40) * 2 - 80, 120, 170, 30, mat.trim, 0, YR + 40, 400);
function rbx0(w, d, h, r, m, x, y, z) { const o = add(new RoundedBoxGeometry(w, d, h, 3, r), m); o.position.set(x, y, z); return o; }
// wheel arch flares + liners
for (const sx of [-1, 1]) for (const wy of [-1450, 1450]) {
  const fl = new THREE.TorusGeometry(408, 22, 12, 64, Math.PI * 1.08); fl.rotateZ(-0.04 * Math.PI); fl.rotateX(Math.PI / 2); fl.rotateZ(Math.PI / 2);
  const f = add(fl, mat.trim); f.position.set(sx * (Wf(wy) - 8), wy, 345);
  const ln = new THREE.CylinderGeometry(396, 396, 330, 48, 1, true, -Math.PI / 2, Math.PI); ln.rotateZ(Math.PI / 2);
  const l = add(ln, PM2(0x0d0d0d, {roughness: 0.95, side: THREE.DoubleSide})); l.position.set(sx * (Wf(wy) - 170), wy, 345);
}
// wheels
function wheel(x, y, side) {
  const grp = new THREE.Group();
  const prof = []; const R = 352, w = 240, rr = 300;
  for (let i = 0; i <= 24; i++) { const a = -Math.PI / 2 + Math.PI * i / 24; prof.push(new THREE.Vector2(R - 22 + 22 * Math.cos(a), (w / 2 - 20) * Math.sin(a) * 1.0)); }
  prof.unshift(new THREE.Vector2(rr, -w / 2 + 8)); prof.push(new THREE.Vector2(rr, w / 2 - 8));
  const tg = new THREE.LatheGeometry(prof, 72); tg.rotateZ(Math.PI / 2);
  const t = new THREE.Mesh(tg, mat.tire); t.castShadow = t.receiveShadow = true; grp.add(t);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, w - 20, 64, 1, true), mat.rimDark); barrel.rotation.z = Math.PI / 2; grp.add(barrel);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(rr - 4, rr - 4, 8, 64), mat.rimDark); face.rotation.z = Math.PI / 2; face.position.x = side * (w / 2 - 50); grp.add(face);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(rr - 6, 9, 10, 64), mat.rim); lip.rotation.y = Math.PI / 2; lip.position.x = side * (w / 2 - 14); grp.add(lip);
  for (let s = 0; s < 10; s++) {
    const sp = new THREE.Mesh(new RoundedBoxGeometry(22, 300, 34, 2, 6), mat.rim); const a = s * Math.PI / 5;
    sp.geometry.translate(0, 150, 0); sp.rotation.x = a; sp.position.x = side * (w / 2 - 34); sp.castShadow = true; grp.add(sp);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(70, 80, 30, 32), mat.rim); hub.rotation.z = Math.PI / 2; hub.position.x = side * (w / 2 - 28); grp.add(hub);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(190, 190, 26, 48), mat.chrome); disc.rotation.z = Math.PI / 2; disc.position.x = side * 10; grp.add(disc);
  const cal = new THREE.Mesh(new RoundedBoxGeometry(60, 140, 90, 2, 10), PM2(0x9c1c1c, {roughness: 0.4})); cal.position.set(side * 30, -120, 120); grp.add(cal);
  grp.position.set(x, y, R); S.add(grp);
}
for (const sx of [-1, 1]) for (const wy of [-1450, 1450]) wheel(sx * 815, wy, sx);
// lights, grille, mirrors, handles, seams
const rbx = (w, d, h, r, m, x, y, z) => { const o = add(new RoundedBoxGeometry(w, d, h, 3, r), m); o.position.set(x, y, z); return o; };
for (const sx of [-1, 1]) {
  rbx(340, 60, 74, 22, mat.lampLens, sx * 590, YF - 18, ztop(YF) - 70);
  rbx(300, 30, 12, 5, mat.lamp, sx * 590, YF + 6, ztop(YF) - 52);
  rbx(70, 30, 30, 10, mat.lamp, sx * 750, YF - 8, 380);
  rbx(300, 40, 70, 18, mat.tail, sx * 640, YR + 12, 1010);
  rbx(60, 260, 70, 18, mat.tail, sx * (Wf(YR + 120) - 22), YR + 130, 1010);
  // mirror on a stalk
  rbx(90, 60, 40, 12, mat.trim, sx * (Wf(1020) + 20), 1040, 1050);
  rbx(190, 110, 115, 40, mat.car, sx * (Wf(1020) + 110), 1020, 1075);
  // door handles
  for (const hy of [380, -880]) rbx(16, 150, 26, 8, mat.chrome, sx * (Wf(hy) + 4), hy, 905);
  // door shut lines (thin dark grooves)
  for (const gy of [1110, -470, -1360]) { const g = add(new THREE.BoxGeometry(4, 3, zbelt(gy) - zb(gy) - 170), mat.trim); g.position.set(sx * (Wf(gy) + 4), gy, (zbelt(gy) + zb(gy) + 170) / 2 - 10); }
}
rbx(980, 30, 230, 30, mat.trim, 0, YF - 6, 470);
for (let i = 0; i < 5; i++) rbx(900, 34, 8, 3, mat.rimDark, 0, YF + 2, 400 + i * 38);
rbx(1100, 30, 60, 20, mat.trim, 0, YR + 6, 450);
rbx(1250, 26, 14, 6, mat.tail, 0, YR + 4, 1060);
// roof spoiler lip at the back edge
{ const s = add(new RoundedBoxGeometry(2 * Wr(-2000) - 120, 140, 22, 3, 10), mat.car); s.position.set(0, -2010, ztop(-2010) - 2); s.rotation.x = 0.08; }

// ---------- channels ----------
const YC = [-1600, -1220, -840, -460, -80];
function frame(Yc) { // channel-local -> world
  const z = roofZ(Yc), sl = (roofZ(Yc + 5) - roofZ(Yc - 5)) / 10, ph = Math.atan(sl);
  return new THREE.Matrix4().makeTranslation(0, Yc, z).multiply(new THREE.Matrix4().makeRotationX(ph));
}
const F = YC.map(frame);
cutRoof(F);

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
if (scen === 'surf') { // one surfboard centred on the roof, fins up, strapped by the full-width chains on channels 2 and 4
  const Bd = {L: 2130, W: 545, T: 66, X: 0, Y: -780}; Bd.Z = roofZ(Bd.Y) + 6;
  mat.board.color.set(0xe8743b); mat.board.roughness = 0.2;
  const bprof = boardMesh(Bd);
  const stg = add(new THREE.BoxGeometry(5, Bd.L * 0.9, 2), mat.stringer); stg.position.set(0, Bd.Y, Bd.Z + Bd.T + 15);
  for (const [fx, fy, sc] of [[-150, -0.8, 1], [150, -0.8, 1], [0, -0.9, 0.9]]) {
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(110 * sc, 0); sh.quadraticCurveTo(100 * sc, 40 * sc, 140 * sc, 115 * sc); sh.quadraticCurveTo(40 * sc, 80 * sc, 0, 0); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, {depth: 7, bevelEnabled: true, bevelThickness: 2, bevelSize: 2, bevelSegments: 2});
    g.rotateX(Math.PI / 2); g.rotateZ(-Math.PI / 2); const Y = Bd.Y + fy * Bd.L / 2 + 60;
    const f = add(g, mat.fin); f.position.set(fx, Y, Bd.Z + Bd.T + 12 + 60 * Math.max(0, -fy - 0.6) ** 2);
  }
  F.forEach((Fm, i) => {
    channelFixed(Fm, i);
    if (i === 1 || i === 3) poseHalf(Fm, [550, -15], [-490, -15], toLocal(Fm, bprof(YC[i]), YC[i]), 24, {extend: true, name: `ch${i + 1} surf`});
    else poseHalf(Fm, [550, -15], [-490, -15], null, 24, {name: 'full'});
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
  carFront: {pos: [5400, 6300, 2700], at: [0, -250, 900], fov: 26},
  surfFront: {pos: [4800, 6000, 4300], at: [0, -200, 950], fov: 29},
  surfSide: {pos: [-5600, -3600, 3600], at: [0, -650, 1150], fov: 26},
  carRoof: {pos: [-4700, -4900, 4700], at: [60, -350, 1050], fov: 29},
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

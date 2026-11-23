import * as THREE from 'three';
import {STLLoader} from 'three/addons/loaders/STLLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

const P = new URLSearchParams(location.search);
const view = P.get('view') || 'overview';
const state = P.get('state') || (view === 'freeClosed' || view === 'ratchet' || view === 'detail' ? 'closed' : 'open');

const R = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
R.setSize(innerWidth, innerHeight); R.setPixelRatio(devicePixelRatio);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(R.domElement);
const S = new THREE.Scene();
S.background = new THREE.Color(0xe9edf1);
const pm = new THREE.PMREMGenerator(R);
S.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; S.environmentIntensity = 0.6;
S.add(new THREE.HemisphereLight(0xffffff, 0xb0a898, 0.9));
const sun = new THREE.DirectionalLight(0xfff6ea, 2.4);
sun.position.set(-600, -900, 1800); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
Object.assign(sun.shadow.camera, {left: -900, right: 900, top: 900, bottom: -900, near: 10, far: 5000});
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.6; S.add(sun);

const M = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({color: c, roughness: 0.55, metalness: 0}, o));
const mat = {
  bar: M(0x34373a, {roughness: 0.35, metalness: 0.6}), tower: M(0x222426, {roughness: 0.6}),
  link: M(0x2a2d31, {roughness: 0.5}), block: M(0xe0731c, {roughness: 0.45}),
  steel: M(0xc2c6ca, {roughness: 0.25, metalness: 0.95}), web: M(0x1f4e8c, {roughness: 0.85}),
  ratchet: M(0x9aa0a6, {roughness: 0.3, metalness: 0.85}), grip: M(0x1b1b1b, {roughness: 0.8}),
  red: M(0xc0392b, {roughness: 0.4}), ground: M(0xcfcdc8, {roughness: 0.95}),
  ghost: M(0x17a3a5, {roughness: 0.35, transparent: true, opacity: 0.35}),
};
if (view === 'detail') Object.assign(mat.block, {transparent: true, opacity: 0.28, depthWrite: false});
function add(g, m, parent = S) { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; parent.add(o); return o; }
const box = (w, d, h, m, x, y, z, parent) => { const o = add(new THREE.BoxGeometry(w, d, h), m, parent); o.position.set(x, y, z); return o; };
const rbox = (w, d, h, r, m, x, y, z, parent) => { const o = add(new RoundedBoxGeometry(w, d, h, 3, r), m, parent); o.position.set(x, y, z); return o; };
const cylZ = (r, h, m, x, y, z, parent, seg = 32) => { const g = new THREE.CylinderGeometry(r, r, h, seg); g.rotateX(Math.PI / 2); const o = add(g, m, parent); o.position.set(x, y, z); return o; };
const cylY = (r, h, m, x, y, z, parent, seg = 32) => { const o = add(new THREE.CylinderGeometry(r, r, h, seg), m, parent); o.position.set(x, y, z); return o; };

add(new THREE.PlaneGeometry(8000, 8000), mat.ground).position.z = -330;

// ---- crossbar (aero profile, top at z=0, centred on the strap line y=25) ----
const SY = 25, SZ = 7.5;            // strap centre line (link channel y 10..40, z 5..10)
const HALF = 720;
const prof = new THREE.Shape();
prof.moveTo(-25, 0); prof.lineTo(25, 0); prof.lineTo(14, -11); prof.lineTo(-14, -11); prof.closePath();
{ const g = new THREE.ExtrudeGeometry(prof, {depth: 2 * HALF, bevelEnabled: true, bevelThickness: 3, bevelSize: 1.5, bevelSegments: 2});
  g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, -HALF, 1, 0, 0, SY, 0, 1, 0, -1.5, 0, 0, 0, 1)); add(g, mat.bar); }
for (const sx of [-1, 1]) { box(50, 80, 300, mat.tower, sx * 640, SY, -161); }

// ---- end block: end stop + clevis in one part, clamped to the bar ----
// local frame: x points outboard, inner (stop) face at x=0, centred on y=SY
const PIN_X = 32;                    // pin axis distance from the stop face
const PZ = 10, PR = 4;                // pin axis height and radius (Ø8), pin runs along Y (90° to the bar)
function endBlock(X, dir, L, pinX, deck) {
  const g = new THREE.Group(); g.position.set(X, 0, 0); g.scale.x = dir; S.add(g);
  rbox(L, 60, 3, 1, mat.block, L / 2, SY, 1.5, g);                                     // floor on the bar
  for (const s of [-1, 1]) rbox(L, 14, 25, 1.5, mat.block, L / 2, SY + s * 23, 12.5, g); // cheeks either side of the strap
  if (deck) rbox(deck, 32, 4, 1, mat.block, deck / 2, SY, 23, g);                      // deck for the ratchet
  for (const s of [-1, 1]) { const b = add(new THREE.CylinderGeometry(6.5, 6.5, 3, 24), mat.steel, g); b.rotation.x = Math.PI / 2; b.position.set(pinX, SY + s * 30.6, PZ); } // bushings
  for (const s of [-1, 1]) rbox(L - 10, 8, 26, 1, mat.block, L / 2, SY + s * 34, -10, g);
  rbox(L - 10, 76, 6, 1, mat.block, L / 2, SY, -26, g);
  for (const bx of [12, L - 12]) cylY(3, 84, mat.steel, bx, SY, -18, g, 16);
  cylZ(2.5, 6, mat.steel, pinX + 14, SY - 30, 22, g, 16).rotation.x = 0;               // tether post
  return g;
}
function ballLockPin(x, y, z, len = 66) {   // head toward -Y, shank along +Y
  const g = new THREE.Group(); g.position.set(x, y, z); S.add(g);
  const sh = add(new THREE.CylinderGeometry(PR, PR, len, 32), mat.steel, g); sh.position.y = len / 2;
  for (const s of [-1, 1]) { const b = add(new THREE.SphereGeometry(1.6, 12, 8), mat.steel, g); b.position.set(0, len - 3, s * 3.6); }
  const hd = add(new THREE.CylinderGeometry(7, 7, 6, 32), mat.red, g); hd.position.y = -3;
  const ring = add(new THREE.TorusGeometry(11, 1.6, 10, 32), mat.steel, g); ring.position.y = -16;
  return g;
}
function tether(a, b, sag = 30) {
  const c = new THREE.CatmullRomCurve3([a, a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, 0, -sag)), b]);
  add(new THREE.TubeGeometry(c, 40, 0.9, 8), mat.steel);
}
function ribbon(curvePts, parent = S, w = 25, t = 1.4) {   // flat webbing along a curve in the x-z plane at y = SY
  const c = new THREE.CatmullRomCurve3(curvePts, false, 'centripetal'), n = 160, P = c.getSpacedPoints(n), pos = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const tg = c.getTangentAt(i / n), nx = -tg.z, nz = tg.x, p = P[i];
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pos.push(p.x + a * nx * t / 2, SY + b * w / 2, p.z + a * nz * t / 2);
  }
  for (let i = 0; i < n; i++) for (let f = 0; f < 4; f++) { const a = i * 4 + f, b = i * 4 + (f + 1) % 4, c2 = a + 4, d = b + 4; idx.push(a, b, d, a, d, c2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({color: 0x1f4e8c, roughness: 0.85, side: THREE.DoubleSide});
  return add(g, m, parent);
}
// sewn webbing loop wrapped round a pin axis (xp, zp); both layers run off toward the given end points
function webLoop(parent, xp, zp, lowEnd, upEnd, far) {
  const r = PR + 0.9, pts = [new THREE.Vector3(lowEnd[0], SY, lowEnd[1])];
  pts.push(new THREE.Vector3(xp - far * 6, SY, zp - r));
  for (let k = 0; k <= 12; k++) { const a = -Math.PI / 2 + Math.PI * k / 12; pts.push(new THREE.Vector3(xp + far * r * Math.cos(a), SY, zp + r * Math.sin(a))); }
  pts.push(new THREE.Vector3(xp - far * 6, SY, zp + r));
  pts.push(new THREE.Vector3(upEnd[0], SY, upEnd[1]));
  return ribbon(pts, parent);
}

// ---- chain ----
const loader = new STLLoader();
const linkGeo = loader.parse(await (await fetch('link.stl')).arrayBuffer()); linkGeo.computeVertexNormals();
const N = 26, PITCH = 40;
const X_RIGHT_STOP = 560, xRightLinkOrigin = X_RIGHT_STOP - 75 - 0.5;
const X_LEFT_STOP = xRightLinkOrigin - (N - 1) * PITCH - 0.5;
const chain = new THREE.Group(); S.add(chain);
for (let i = 0; i < N; i++) { const m = add(linkGeo, mat.link, chain); m.position.set(xRightLinkOrigin - (N - 1 - i) * PITCH, 0, 0); }
box(X_RIGHT_STOP - X_LEFT_STOP - 30, 25, 1.4, mat.web, (X_LEFT_STOP + X_RIGHT_STOP) / 2 + 10, SY, SZ, chain);

// ---- free side (left): strap end is a sewn loop ----
const LP = 30;  // pin distance outboard of the stop face
endBlock(X_LEFT_STOP, -1, 58, LP, 0);
// ---- ratchet side (right) ----
const RP = 136;
endBlock(X_RIGHT_STOP, 1, 152, RP, 112);
const rat = new THREE.Group(); rat.position.set(X_RIGHT_STOP, SY, 25); S.add(rat);
rbox(96, 46, 5, 2, mat.ratchet, 56, 0, 2.5, rat);
for (const s of [-1, 1]) rbox(50, 4, 30, 1.5, mat.ratchet, 34, s * 21, 16, rat);
{ const o = add(new THREE.CylinderGeometry(4, 4, 48, 20), mat.ratchet, rat); o.position.set(34, 0, 18); }
{ const o = add(new THREE.CylinderGeometry(9, 9, 36, 24), mat.web, rat); o.position.set(34, 0, 18); }
{ const o = add(new THREE.CylinderGeometry(3, 3, 50, 16), mat.ratchet, rat); o.position.set(100, 0, 5); }   // frame end pin
const handle = new THREE.Group(); handle.position.set(34, 0, 18); rat.add(handle); handle.rotation.y = -0.22;
rbox(92, 40, 5, 2, mat.ratchet, 48, 0, 8, handle); rbox(40, 42, 10, 4, mat.grip, 82, 0, 13, handle);
// ratchet's fixed tail: loop round its frame pin, other end sewn loop round the block pin
webLoop(S, X_RIGHT_STOP + RP, PZ, [X_RIGHT_STOP + 100, 26], [X_RIGHT_STOP + 100, 34], 1);
{ const c = new THREE.CatmullRomCurve3([new THREE.Vector3(X_RIGHT_STOP + 30, SY, 34), new THREE.Vector3(X_RIGHT_STOP + 8, SY, 27), new THREE.Vector3(X_RIGHT_STOP - 6, SY, 13), new THREE.Vector3(X_RIGHT_STOP - 34, SY, SZ)]);
  ribbon(c.getPoints(30)); }
ballLockPin(X_RIGHT_STOP + RP, SY - 32.2, PZ);
tether(new THREE.Vector3(X_RIGHT_STOP + RP + 14, SY - 33, 22), new THREE.Vector3(X_RIGHT_STOP + RP, SY - 46, PZ + 8), 10);

if (state === 'closed') {
  webLoop(S, X_LEFT_STOP - LP, PZ, [X_LEFT_STOP + 40, SZ - 0.8], [X_LEFT_STOP + 25, SZ + 0.8], -1);
  ballLockPin(X_LEFT_STOP - LP, SY - 32.2, PZ);
  tether(new THREE.Vector3(X_LEFT_STOP - LP - 14, SY - 33, 22), new THREE.Vector3(X_LEFT_STOP - LP, SY - 46, PZ + 8), 10);
} else {
  const ang = THREE.MathUtils.degToRad(view === 'overview' ? 24 : 9);
  const hinge = new THREE.Vector3(X_RIGHT_STOP - 2, 0, 25);
  chain.position.sub(hinge);
  const pivot = new THREE.Group(); pivot.position.copy(hinge); S.add(pivot); S.remove(chain); pivot.add(chain); pivot.rotation.y = ang;
  webLoop(chain, X_LEFT_STOP - 22, PZ - 2, [X_LEFT_STOP + 40, SZ - 0.8], [X_LEFT_STOP + 25, SZ + 0.8], -1);
  const pin = ballLockPin(X_LEFT_STOP - 90, SY - 45, 5); pin.rotation.set(0, 0, 0.9); pin.position.z = 3;
  tether(new THREE.Vector3(X_LEFT_STOP - LP - 14, SY - 33, 22), new THREE.Vector3(X_LEFT_STOP - 82, SY - 52, 5), 6);
  if (view === 'overview') {
    const k = add(new THREE.CapsuleGeometry(170, 1000, 8, 32), mat.ghost); k.scale.set(1.75, 1, 0.9); k.position.set(-170, SY + 40, 155);
  }
}

const V = {
  overview:   {pos: [-700, -1900, 900], at: [-40, SY, 140], fov: 36},
  detail:     {pos: [X_LEFT_STOP - 170, SY - 190, 150], at: [X_LEFT_STOP - 22, SY, 8], fov: 30},
  freeClosed: {pos: [X_LEFT_STOP - 260, SY - 260, 190], at: [X_LEFT_STOP - 10, SY, 6], fov: 30},
  freeOpen:   {pos: [X_LEFT_STOP - 330, SY - 380, 250], at: [X_LEFT_STOP + 50, SY, 70], fov: 36},
  ratchet:    {pos: [X_RIGHT_STOP + 320, SY - 300, 230], at: [X_RIGHT_STOP + 50, SY, 10], fov: 32},
};
const v = V[view];
const cam = new THREE.PerspectiveCamera(v.fov, innerWidth / innerHeight, 5, 20000);
cam.up.set(0, 0, 1); cam.position.set(...v.pos); cam.lookAt(...v.at);
sun.target.position.set(...v.at); S.add(sun.target);
R.render(S, cam);
window.DONE = true;

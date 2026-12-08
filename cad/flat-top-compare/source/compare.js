import * as THREE from 'three';
import {STLLoader} from 'three/addons/loaders/STLLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const P = new URLSearchParams(location.search), view = P.get('view') || 'iso';
const R = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true});
R.setSize(innerWidth, innerHeight); R.setPixelRatio(devicePixelRatio);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(R.domElement);
const S = new THREE.Scene(); S.background = new THREE.Color(0xe9edf1);
const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; S.environmentIntensity = 0.6;
S.add(new THREE.HemisphereLight(0xffffff, 0xb0a898, 0.8));
const sun = new THREE.DirectionalLight(0xfff6ea, 2.4); sun.position.set(-300, -500, 900); sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, {left: -400, right: 400, top: 400, bottom: -400, near: 10, far: 3000});
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.5; S.add(sun);
const M = c => new THREE.MeshStandardMaterial({color: c, roughness: 0.5});
const gnd = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), M(0xd6d4cf)); gnd.receiveShadow = true; gnd.position.z = -0.5; S.add(gnd);
const L = new STLLoader();
const load = async f => { const g = L.parse(await (await fetch(f)).arrayBuffer()); g.computeVertexNormals(); g.translate(0, 0, -5); return g; };
const bot = await load('Wings_v5_FLAT-BOTTOM_standard-link.stl'), top = await load('Wings_v5_FLAT-TOP_standard-link.stl');
// three links at closed pitch per chain; flat-bottom chain in front, flat-top chain behind
function chain(g, y, c) { for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(g, M(c)); m.position.set(k * 40, y, 0); m.castShadow = m.receiveShadow = true; S.add(m); } }
chain(bot, -80, 0x2a2d31); chain(top, 90, 0x3d5a73);
const V = {
  iso: {pos: [300, -330, 240], at: [55, 45, 5], fov: 32},
  end: {pos: [1100, 52, 13], at: [0, 52, 13], fov: 16},
};
const v = V[view];
const cam = new THREE.PerspectiveCamera(v.fov || 30, innerWidth / innerHeight, 5, 20000);
cam.up.set(0, 0, 1); cam.position.set(...v.pos); cam.lookAt(...v.at);
R.render(S, cam); window.DONE = true;

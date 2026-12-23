// Aperture — the hero sequence for the portfolio: a fictional cine prime, built from primitives in three.js,
// lit like dark-field product photography (Lemo-Opuscar's Glass Product Render grammar: strip lights baked to PMREM,
// iridescent glass, one accent colour reserved for light), rendered with Lemo-Opuscar's core/render tools.
// The site scrubs these frames with scroll: the camera swings round to face the lens, the iris opens, light pours out.
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { clamp, seg, eio, eo, ss, lerp } from '/core/lib.js';

const W = innerWidth, H = innerHeight, DUR = 5;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.25;
document.getElementById('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#000000');
const camera = new THREE.PerspectiveCamera(28, W / H, 1, 3000); scene.add(camera);
const post = makePost(renderer, scene, camera, W, H, { ssaa: 2, ao: false });
post.bloom.strength = .35; post.bloom.threshold = 1.0; post.bloom.radius = .55;
post.vig.uniforms.amt.value = 0; post.vig.uniforms.contrast.value = .1;

// ---------- studio: strip lights baked to an environment map ----------
const env = new THREE.Scene(); env.background = new THREE.Color('#000');
const strip = (w, h, I, col = '#fff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(I), side: THREE.DoubleSide })); env.add(m); return m; };
const face = (m, p) => { m.position.set(...p); m.lookAt(0, 0, 0); };
const L = { left: strip(30, 240, 8, '#eef4ff'), right: strip(30, 240, 7, '#fff6ee'), top: strip(1, 1, 0), back: strip(320, 16, 2.4, '#e8eeff'), key: strip(1, 1, 0), floor: strip(1, 1, 0), sweep: strip(34, 260, 0) };
const disc = (r, I, p) => { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff').multiplyScalar(I), side: THREE.DoubleSide })); env.add(m); m.position.set(...p); m.lookAt(0, 0, 0); };
disc(60, .22, [0, 170, 140]);
face(L.left, [-170, 40, -40]); face(L.right, [170, 60, -60]); face(L.top, [0, 190, 40]); face(L.back, [0, 30, -220]); face(L.key, [-60, 150, 170]); face(L.floor, [0, -170, 60]);
const pmrem = new THREE.PMREMGenerator(renderer); let envRT = null;
function bakeEnv(sweepX, sweepI, az) {
  L.sweep.visible = sweepI > 0;
  if (sweepI > 0) { const a = az + Math.PI + sweepX * 1.4, r = 200; L.sweep.position.set(Math.sin(a) * r, 40, Math.cos(a) * r); L.sweep.lookAt(0, 0, 0); L.sweep.rotateZ(.25); L.sweep.material.color.setScalar(sweepI); }
  const rt = pmrem.fromScene(env, 0, 1, 1000); scene.environment = rt.texture; if (envRT) envRT.dispose(); envRT = rt;
}

// soft grey halo behind the lens, parented to the camera so it always sits behind
{
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const gr = g.createRadialGradient(256, 256, 0, 256, 256, 256); gr.addColorStop(0, 'rgba(46,46,48,1)'); gr.addColorStop(.5, 'rgba(17,17,18,1)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshBasicMaterial({ map: tex, depthWrite: false }));
  halo.position.set(0, 0, -1500); camera.add(halo);
}

// ---------- materials ----------
const M = {
  anod: new THREE.MeshPhysicalMaterial({ color: '#141417', metalness: .55, roughness: .34, clearcoat: .35, clearcoatRoughness: .25 }),
  satin: new THREE.MeshPhysicalMaterial({ color: '#cfd2d8', metalness: 1, roughness: .2 }),
  rubber: new THREE.MeshPhysicalMaterial({ color: '#0e0e10', metalness: 0, roughness: .78 }),
  inside: new THREE.MeshStandardMaterial({ color: '#040405', metalness: 0, roughness: 1, side: THREE.BackSide }),
  matte: new THREE.MeshStandardMaterial({ color: '#060607', metalness: 0, roughness: 1, side: THREE.DoubleSide }),
  blade: new THREE.MeshPhysicalMaterial({ color: '#4a4a52', metalness: .9, roughness: .26, clearcoat: .4, side: THREE.DoubleSide }),
  accent: new THREE.MeshPhysicalMaterial({ color: '#ff6a3d', metalness: .2, roughness: .35, clearcoat: 1 }),
  glass: new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: .02, transmission: 1, ior: 1.62, thickness: 9, dispersion: 4,
    iridescence: .35, iridescenceIOR: 1.35, iridescenceThicknessRange: [220, 720], specularIntensity: 1, envMapIntensity: 1.4, transparent: false }),
};

// engraved scale band
function engraving() {
  const c = document.createElement('canvas'); c.width = 4096; c.height = 160; const g = c.getContext('2d');
  g.fillStyle = '#111114'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#e9e9ee'; g.textBaseline = 'middle';
  g.font = '500 54px Arial'; g.letterSpacing = '10px';
  g.fillText('RK CINE PRIME   35 mm   T1.5', 120, 56);
  g.font = '400 40px Arial'; g.letterSpacing = '4px';
  const marks = ['∞', '10', '5', '3', '2', '1.5', '1.2', '1', '0.8', '0.6', '0.45 m'];
  marks.forEach((m, i) => { const x = 1500 + i * 230; g.fillText(m, x, 60); g.fillRect(x + 6, 100, 3, 34); });
  for (let x = 1500; x < 3900; x += 46) g.fillRect(x + 6, 120, 2, 18);
  g.fillStyle = '#ff6a3d'; g.fillRect(1440, 96, 6, 40);
  g.fillStyle = '#9a9aa2'; g.font = '400 34px Arial'; g.fillText('MADE IN CODE · No. 0001', 120, 118);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; return t;
}

// ---------- the lens (axis = +Z, front at z ≈ 42) ----------
const lens = new THREE.Group(); scene.add(lens);
const lathe = (pts, mat, seg = 160) => { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); g.rotateX(Math.PI / 2); const m = new THREE.Mesh(g, mat); lens.add(m); return m; };
const cyl = (r, y0, y1, mat, open = true) => { const g = new THREE.CylinderGeometry(r, r, y1 - y0, 160, 1, open); g.translate(0, (y0 + y1) / 2, 0); g.rotateX(Math.PI / 2); const m = new THREE.Mesh(g, mat); lens.add(m); return m; };
lathe([[19, -74], [27, -74], [27, -68], [29.5, -68], [29.5, -63], [31.5, -62], [31.5, -60]], M.satin);                   // mount
lathe([[31.5, -60], [33.6, -58.5], [33.6, -35], [34.6, -34], [34.6, -33]], M.anod);                                       // rear body
cyl(36.6, -33, -5, M.rubber);                                                                                               // focus ring
{ // knurled ribs on the focus ring
  const n = 110, rib = new THREE.BoxGeometry(1.5, 1.0, 26); const im = new THREE.InstancedMesh(rib, M.rubber, n); const o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; o.position.set(Math.cos(a) * 37, Math.sin(a) * 37, -19); o.rotation.set(0, 0, a); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
  lens.add(im);
}
lathe([[34.6, -5], [35.3, -4.5], [35.3, 9], [35.6, 9.5]], M.anod);
{ const band = cyl(35.32, -4.2, 8.6, new THREE.MeshPhysicalMaterial({ map: engraving(), metalness: .5, roughness: .38, clearcoat: .3 })); band.rotation.z = 0; }
cyl(35.7, 9.4, 10.4, M.accent);                                                                                             // the one accent: a tungsten index ring
cyl(36.2, 10.4, 18, M.anod);
{ const n = 60, rib = new THREE.BoxGeometry(1.8, 1.1, 6.4); const im = new THREE.InstancedMesh(rib, M.anod, n); const o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; o.position.set(Math.cos(a) * 36.4, Math.sin(a) * 36.4, 14.2); o.rotation.set(0, 0, a); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } lens.add(im); }
lathe([[36.2, 18], [37.4, 19.5], [38.6, 39.5], [38.0, 41.6], [33, 42], [31.4, 41], [31, 36]], M.anod);                   // front hood with inner lip
lathe([[31.2, 41.3], [32.6, 41.8], [32.6, 42.2], [31.2, 41.9]], M.satin);                                                  // polished front edge
cyl(30.8, -50, 36, M.inside);                                                                                               // dark interior
{ const r = new THREE.Mesh(new THREE.RingGeometry(26.6, 31, 96), M.matte); r.position.z = 30; lens.add(r); }              // baffle in front of the iris

// front element: a thick convex cap
const CAP_R = 74, CAP_A = Math.asin(30 / CAP_R);
{ const g = new THREE.SphereGeometry(CAP_R, 128, 32, 0, Math.PI * 2, 0, CAP_A); g.rotateX(Math.PI / 2); g.translate(0, 0, 34 - CAP_R * Math.cos(CAP_A));
  const m = new THREE.Mesh(g, M.glass); lens.add(m);
  const back = new THREE.Mesh(new THREE.CircleGeometry(30, 96), M.glass); back.position.z = 33.6; lens.add(back); }

// iris: nine straight blades whose inner edges make a nonagon of inradius h
const iris = new THREE.Group(); iris.position.z = 22; lens.add(iris);
const blades = [], R_OUT = 31.2, HALF = (Math.PI / 9) * 1.18;
for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.BufferGeometry(), M.blade); iris.add(m); blades.push(m); }
// each blade is the part of its sector outside the nonagon: the sectors tile the annulus exactly, slightly overlapped
function bladeGeo(h) {
  const sh = new THREE.Shape(), ty = Math.tan(HALF);
  sh.moveTo(h, -h * ty); sh.lineTo(Math.cos(-HALF) * R_OUT, Math.sin(-HALF) * R_OUT);
  sh.absarc(0, 0, R_OUT, -HALF, HALF, false); sh.lineTo(h, h * ty); sh.closePath();
  return new THREE.ShapeGeometry(sh, 24);
}
function setIris(h, twist) {
  const g = bladeGeo(h);
  blades.forEach((m, i) => { m.geometry.dispose(); m.geometry = g; const a = i / 9 * Math.PI * 2 + twist; m.position.set(0, 0, i * .06 - .25); m.rotation.set(0, 0, a); });
}
// light behind the iris (what the site's video reveal grows out of)
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const gr = g.createRadialGradient(256, 256, 0, 256, 256, 256); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.45, '#ffeedd'); gr.addColorStop(.8, '#ffa468'); gr.addColorStop(1, '#5a2410');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const glowMat = new THREE.MeshBasicMaterial({ color: '#ffffff', map: glowTex });
{ const c = new THREE.Mesh(new THREE.CircleGeometry(29, 96), glowMat); c.position.z = 2; lens.add(c); }

// ---------- animation ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const toRad = d => d * Math.PI / 180;
window.render = t => {
  const p = clamp(t / DUR);
  const turn = eio(seg(p, 0, .62)), push = eio(seg(p, .62, 1));
  const az = lerp(toRad(58), 0, turn), el = lerp(toRad(16), 0, turn);
  const dist = lerp(lerp(300, 255, turn), 130, push);
  const look = V(lerp(-6, 0, turn), 0, lerp(-4, 22, push));
  camera.position.set(look.x + Math.sin(az) * Math.cos(el) * dist, look.y + Math.sin(el) * dist, look.z + Math.cos(az) * Math.cos(el) * dist);
  camera.lookAt(look);
  lens.rotation.z = lerp(-.7, 0, eo(p));
  const open = eio(seg(p, .38, .9));
  setIris(lerp(4.2, 27.5, open), lerp(.55, 0, open));
  const gI = lerp(.1, 1.35, ss(seg(p, .42, 1)));
  glowMat.color.setRGB(1.0 * gI, .78 * gI, .82 * gI);
  bakeEnv(lerp(-1, 1, eio(seg(p, .05, .55))), 4.5 * Math.sin(Math.PI * seg(p, .05, .55)), az);
  post.dof.focus = camera.position.distanceTo(V(0, 0, lerp(40, 22, push))); post.dof.aper = 2.2; post.dof.maxCoc = 10;
  post.bloom.strength = .28 + .22 * ss(seg(p, .6, 1));
  camera.updateMatrixWorld(); scene.updateMatrixWorld();
  post.composer.render();
  // projected iris inradius in pixels, for the site's video reveal
  const c0 = V(0, 0, 22).applyMatrix4(lens.matrixWorld).project(camera), c1 = V(lerp(4.2, 27.5, open), 0, 22).applyMatrix4(lens.matrixWorld).project(camera);
  window.HOLE = { x: (c0.x + 1) / 2 * W, y: (1 - c0.y) / 2 * H, r: Math.hypot((c1.x - c0.x) / 2 * W, (c1.y - c0.y) / 2 * H) };
};
window.DUR = DUR;
window.render(0);
window.READY = true;

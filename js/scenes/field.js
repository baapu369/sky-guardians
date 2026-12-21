// Mission 10 scene: a farm field cut open to show the soil (like the nitrogen cycle diagram on page 43),
// with a storm cloud and lightning, a leguminous plant with root nodules, wheat, a cow, soil bacteria,
// nitrogen in the air and nitrates in the soil, and Greedy Gus.
import E, { THREE, mat, glow, lights, skyDome, cloudPuff, addLabel, tween, makeDrone } from '../engine.js';
import { makeVillain, makeBeam } from './villain.js';

function makeCow() {
  const g = new THREE.Group();
  const white = mat(0xf4f1ea, { r: 0.8 }), black = mat(0x2a2a2a, { r: 0.8 }), pink = mat(0xf2a6b0, { r: 0.7 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 0.55), white); body.position.y = 0.75; body.castShadow = true; g.add(body);
  const spot = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.56), black); spot.position.set(-0.2, 0.85, 0); g.add(spot);
  const neck = new THREE.Group(); neck.position.set(0.55, 0.85, 0); g.add(neck);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.36), white); head.position.set(0.22, -0.05, 0); neck.add(head);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.3), pink); nose.position.set(0.42, -0.12, 0); neck.add(nose);
  for (const z of [-0.12, 0.12]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 6), mat(0xe8dcc0)); h.position.set(0.2, 0.2, z); neck.add(h); }
  for (const [x, z] of [[0.45, 0.2], [0.45, -0.2], [-0.45, 0.2], [-0.45, -0.2]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 6), white); l.position.set(x, 0.25, z); g.add(l); }
  g.userData.neck = neck;
  return g;
}

function makeLegume() {
  const g = new THREE.Group();
  const green = mat(0x4fb548, { r: 0.6 });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.2, 6), green); stem.position.y = 0.6; g.add(stem);
  for (let i = 0; i < 6; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), green); l.scale.set(1, 0.3, 0.7); l.position.set(Math.cos(i * 2.1) * 0.18, 0.4 + i * 0.14, Math.sin(i * 2.1) * 0.18); g.add(l); }
  for (let i = 0; i < 3; i++) { const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.22, 4, 8), mat(0x7fd06a, { r: 0.5 })); pod.position.set(Math.cos(i * 2.4) * 0.2, 0.6 + i * 0.15, Math.sin(i * 2.4) * 0.2); pod.rotation.z = 0.6; g.add(pod); }
  // roots with nodules, below ground
  const root = mat(0xd9c39a, { r: 0.9 });
  const nodM = mat(0xff9fb0, { r: 0.5, extra: { emissive: 0xff4d6d, emissiveIntensity: 0 } });
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    const pts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(a) * 0.15, -0.3, Math.sin(a) * 0.15), new THREE.Vector3(Math.cos(a) * 0.3, -0.7, Math.sin(a) * 0.3)];
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.015, 5), root));
    for (const k of [0.4, 0.7]) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), nodM); n.position.copy(new THREE.CatmullRomCurve3(pts).getPoint(k)); g.add(n); }
  }
  g.userData.nodules = nodM;
  return g;
}

function makeWheat(color = 0xd9b44a) {
  const g = new THREE.Group();
  const m = mat(color, { r: 0.7 }), lm = mat(0x6fae3e, { r: 0.7 });
  for (let i = 0; i < 5; i++) {
    const s = new THREE.Group(); s.position.set((Math.random() - 0.5) * 0.3, 0, (Math.random() - 0.5) * 0.3); s.rotation.z = (Math.random() - 0.5) * 0.2; g.add(s);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 1, 5), lm); stem.position.y = 0.5; s.add(stem);
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.22, 4, 8), m); ear.position.y = 1.1; s.add(ear);
  }
  g.userData.lm = lm; g.userData.m = m;
  g.userData.setHealth = (k) => { lm.color.setHex(0x6fae3e).lerp(new THREE.Color(0xc9b86a), 1 - k); };
  return g;
}

function makeBacterium() {
  const g = new THREE.Group();
  const m = mat(0x5fe07a, { r: 0.4, extra: { emissive: 0x1f8a3a, emissiveIntensity: 0.3 } });
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.16, 4, 10), m); b.rotation.z = Math.PI / 2; g.add(b);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 4), new THREE.MeshBasicMaterial({ color: 0x111111 })); e.position.set(0.08, 0.03, s * 0.04 + 0.03); g.add(e); }
  g.userData.m = m;
  return g;
}

export function buildField() {
  const scene = new THREE.Scene();
  const S = { scene, labels: [], tickers: [] };
  const dome = skyDome(0x4f8fd0, 0xe6f2fb, 300); scene.add(dome);
  scene.fog = new THREE.Fog(0xe6f2fb, 45, 160);
  const Lt = lights(scene, { sunPos: [8, 14, 9], shadowSize: 10, sun: 2.4, hemi: 0.85 });
  S.sunLight = Lt.sun;
  // ground block with a cut-away front showing the soil
  const top = new THREE.Mesh(new THREE.BoxGeometry(12, 0.25, 7), mat(0x6aa44e, { r: 1 })); top.position.set(0, -0.125, -1.5); top.receiveShadow = true; scene.add(top);
  const soilTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#7a5a3a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${90 + Math.random() * 60},${60 + Math.random() * 40},${30 + Math.random() * 30},.6)`; g.fillRect(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 6, 2 + Math.random() * 4); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1); return t; })();
  const soil = new THREE.Mesh(new THREE.BoxGeometry(12, 2.2, 7), mat(0xffffff, { r: 1, extra: { map: soilTex } })); soil.position.set(0, -1.35, -1.5); scene.add(soil);
  for (let i = 0; i < 12; i++) { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08 + Math.random() * 0.1), mat(0x8a8078, { r: 1 })); s.position.set(-5.5 + Math.random() * 11, -0.6 - Math.random() * 1.6, 2.02); scene.add(s); }
  // plants: a leguminous plant (with nodules showing below), wheat, and a wilted plant that will decay
  S.legume = makeLegume(); S.legume.position.set(-2.4, 0, 1.6); S.legume.scale.setScalar(1.3); scene.add(S.legume);
  S.wheat = []; for (const [x, z] of [[0.4, 1.2], [1.2, 0.6], [-0.6, 0.4], [2.0, 1.4], [0.9, -0.6]]) { const w = makeWheat(); w.position.set(x, 0, z); scene.add(w); S.wheat.push(w); }
  S.setCrops = (k) => S.wheat.forEach(w => w.userData.setHealth(k));
  S.dead = makeWheat(0x8a6a3a); S.dead.position.set(3.6, 0, 1.4); S.dead.rotation.z = 1.2; S.dead.userData.setHealth(0); scene.add(S.dead);
  S.cow = makeCow(); S.cow.position.set(-0.8, 0, -1.8); S.cow.rotation.y = -0.3; scene.add(S.cow);
  // soil bacteria (in the cut-away)
  S.bacteria = []; for (let i = 0; i < 8; i++) { const b = makeBacterium(); b.position.set(2.2 + Math.random() * 2.6, -0.4 - Math.random() * 1.2, 2.05); b.userData.home = b.position.clone(); b.userData.ph = Math.random() * 6; scene.add(b); S.bacteria.push(b); }
  S.bugs = { on: false };
  S.tickers.push((dt, t) => S.bacteria.forEach(b => { const a = S.bugs.on ? 1 : 0.25; b.position.x = b.userData.home.x + Math.sin(t * 2 + b.userData.ph) * 0.12 * a; b.position.y = b.userData.home.y + Math.cos(t * 1.7 + b.userData.ph) * 0.06 * a; b.rotation.y = Math.sin(t * 3 + b.userData.ph) * 0.6 * a; b.userData.m.emissiveIntensity = S.bugs.on ? 0.9 + Math.sin(t * 6 + b.userData.ph) * 0.3 : 0.3; }));
  // storm cloud and lightning
  S.storm = new THREE.Group(); S.storm.position.set(-3.6, 6.4, -2); scene.add(S.storm);
  const sc = cloudPuff(0.6); sc.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.color.setHex(0x6c7684); o.material.emissive.setHex(0x111822); } }); S.storm.add(sc);
  const boltPts = [[0, 0, 0], [0.3, -1.2, 0], [-0.2, -2.2, 0], [0.4, -3.5, 0], [0, -4.8, 0], [0.3, -6.2, 0]].map(p => new THREE.Vector3(...p));
  S.bolt = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(boltPts, false, 'catmullrom', 0), 30, 0.06, 6), new THREE.MeshBasicMaterial({ color: 0xfff6a8, toneMapped: false }));
  S.bolt.position.set(0.2, -0.3, 0.6); S.storm.add(S.bolt); S.bolt.visible = false;
  S.flash = new THREE.PointLight(0xfff6c0, 0, 30); S.flash.position.set(0, -2, 1); S.storm.add(S.flash);
  const rain = []; const rm = new THREE.MeshBasicMaterial({ color: 0x9fd6ff, transparent: true, opacity: 0.8 });
  for (let i = 0; i < 50; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.25, 4), rm); r.visible = false; scene.add(r); rain.push({ r, t: Math.random(), x: -5.4 + Math.random() * 3.6, z: -3.6 + Math.random() * 4 }); }
  S.rain = { on: false };
  S.tickers.push((dt) => { for (const q of rain) { q.r.visible = S.rain.on && S.storm.visible; if (!q.r.visible) continue; q.t = (q.t + dt * 1.2) % 1; q.r.position.set(q.x, 6 - q.t * 6, q.z); } });
  S.strike = async () => { S.bolt.visible = true; S.flash.intensity = 80; await tween(0.12, () => {}); S.bolt.visible = false; S.flash.intensity = 0; await tween(0.1, () => {}); S.bolt.visible = true; S.flash.intensity = 60; await tween(0.2, k => { S.flash.intensity = 60 * (1 - k); }); S.bolt.visible = false; };
  // nitrogen (blue) in the air and nitrates (yellow) in the soil
  const dotM = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false });
  const n2M = dotM(0x4f9dff), no3M = dotM(0xffd23c), protM = dotM(0xff9f43);
  S.air = []; for (let i = 0; i < 60; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), n2M); p.userData.home = new THREE.Vector3(-5.5 + Math.random() * 11, 2.5 + Math.random() * 4, -4 + Math.random() * 6); p.userData.ph = Math.random() * 6; p.position.copy(p.userData.home); scene.add(p); S.air.push(p); }
  S.setAir = (k) => S.air.forEach((p, i) => { p.visible = i < Math.round(k * S.air.length); });
  S.nitrates = []; for (let i = 0; i < 24; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), no3M); p.userData.home = new THREE.Vector3(-5 + Math.random() * 8, -0.3 - Math.random() * 1.3, 2.06); p.position.copy(p.userData.home); p.visible = false; scene.add(p); S.nitrates.push(p); }
  S.setNitrates = (k) => S.nitrates.forEach((p, i) => { p.visible = i < Math.round(k * S.nitrates.length); });
  S.tickers.push((dt, t) => { for (const p of S.air) { if (!p.visible) continue; const h = p.userData.home; p.position.set(h.x + Math.sin(t * 0.7 + p.userData.ph) * 0.3, h.y + Math.cos(t * 0.9 + p.userData.ph) * 0.2, h.z); } });
  // a little travelling group of dots for the fly-in
  S.carry = new THREE.Group(); scene.add(S.carry); S.carry.visible = false;
  const carryMats = { n2: n2M, no3: no3M, prot: protM };
  for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), n2M); p.position.set((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5); S.carry.add(p); }
  S.carryAs = (k) => S.carry.children.forEach(c => { c.material = carryMats[k]; });
  S.tickers.push((dt) => { S.carry.rotation.y += dt * 2; });
  // labels like the diagram
  const tagAt = (x, y, z, text) => { const o = new THREE.Object3D(); o.position.set(x, y, z); scene.add(o); return addLabel(S, o, text, 0); };
  S.tags = {
    n2: tagAt(1.5, 6.6, -2, 'Nitrogen in the air'), storm: tagAt(-3.6, 7.8, -2, 'Thunder and lightning: nitrates form'),
    legume: tagAt(-2.4, 2.2, 1.6, 'Leguminous plant fixes nitrogen directly'), nitrate: tagAt(-2.4, -1.9, 2.1, 'Soluble nitrates in the soil'),
    cow: tagAt(-0.8, 1.7, -1.8, 'Animals get nitrogen as proteins'), bugs: tagAt(3.4, -1.9, 2.1, 'Soil bacteria break up dead matter'),
    free: tagAt(4.6, 3.2, 1, 'Free nitrogen released into the atmosphere'),
  };
  S.showTags = (keys = []) => Object.entries(S.tags).forEach(([k, l]) => l.show(keys === 'all' || keys.includes(k)));
  S.showTags([]);
  // Breeze and Greedy Gus
  const drone = makeDrone(); drone.scale.setScalar(0.6); drone.position.set(1.4, 2.6, 3.6); scene.add(drone); S.drone = drone;
  const V = makeVillain({ shape: 'blob', color: 0x5fbf4a, emissive: 0x123a0c, fx: { kind: 'grab', color: 0x4f9dff, count: 36, size: 0.07, opacity: 0.95, speed: 0.8 } });
  V.position.set(3.4, 5.4, -3); scene.add(V); S.villain = V;
  S.tickers.push((dt, t) => V.userData.tick(dt, t));
  const zap = makeBeam(scene, 0x9ff7ff);
  S.zap = (to) => zap(drone.position, to, tween, 0.5);
  S.update = (dt, t) => {
    drone.userData.tick(dt, t);
    drone.children[0].position.y = Math.sin(t * 2.2) * 0.04;
    for (const f of S.tickers) f(dt, t);
  };
  return S;
}

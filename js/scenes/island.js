// Mission 8 scene: Balance Island (page 42 diagram) with a palm tree, the sea, a volcano,
// a rusting gate, Baron Smog's bonfire, and a bench with three sealed glass cages (Exercise Q6).
import E, { THREE, mat, glow, glassMat, lights, skyDome, cloudPuff, addLabel, tween, textPlane, makeDrone, GasCloud } from '../engine.js';
import { makeVillain, makeBeam } from './villain.js';

function makePalm() {
  const g = new THREE.Group();
  const pts = []; for (let i = 0; i <= 8; i++) pts.push(new THREE.Vector3(Math.sin(i / 8 * 1.2) * 0.6, i * 0.45, 0));
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.16, 8), mat(0x7a5a3a, { r: 0.9 })); trunk.castShadow = true; g.add(trunk);
  const top = pts[pts.length - 1];
  const leafM = mat(0x3f9a3a, { r: 0.7, extra: { side: THREE.DoubleSide } });
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 2.2, 1, 6), leafM);
    const pos = leaf.geometry.attributes.position;
    for (let k = 0; k < pos.count; k++) { const y = pos.getY(k); pos.setZ(k, -Math.pow((y + 1.1) / 2.2, 2) * 0.9); }
    leaf.geometry.computeVertexNormals();
    leaf.position.copy(top); leaf.rotation.set(-1.0, a, 0, 'YXZ'); leaf.translateY(1.0); leaf.castShadow = true; g.add(leaf);
  }
  g.userData.top = top;
  return g;
}

export function makeMouse() {
  const g = new THREE.Group();
  const fur = mat(0xa9a3a0, { r: 0.9 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), fur); body.scale.set(1, 0.8, 1.5); body.position.y = 0.18; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), fur); head.position.set(0, 0.24, 0.32); head.scale.z = 1.3; g.add(head);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.CircleGeometry(0.07, 12), mat(0xf3b6c0, { r: 0.8, extra: { side: THREE.DoubleSide } })); ear.position.set(s * 0.08, 0.36, 0.28); g.add(ear); }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), mat(0xff8fa3)); nose.position.set(0, 0.24, 0.49); g.add(nose);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshBasicMaterial({ color: 0x111111 })); e.position.set(s * 0.06, 0.28, 0.43); g.add(e); }
  const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.12, -0.3), new THREE.Vector3(0.1, 0.08, -0.5), new THREE.Vector3(-0.05, 0.15, -0.65)]), 10, 0.015, 5), mat(0xf3b6c0)); g.add(tail);
  g.userData.body = [body, head]; g.userData.fur = fur;
  g.userData.setLife = (k) => { fur.color.setHex(0xa9a3a0).lerp(new THREE.Color(0x4a4a4a), 1 - k); g.rotation.z = (1 - k) * 1.3; };
  return g;
}

export function makePlant() {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.22, 14), mat(0xb5562f, { r: 0.8 })); pot.position.y = 0.11; g.add(pot);
  const leafM = mat(0x3fb04a, { r: 0.6, extra: { side: THREE.DoubleSide } });
  const leaves = [];
  for (let i = 0; i < 5; i++) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), leafM); l.scale.set(0.6, 0.15, 1.4);
    const piv = new THREE.Group(); piv.position.y = 0.25; piv.rotation.y = i / 5 * 6.28; g.add(piv);
    l.position.set(0, 0.12, 0.12); piv.add(l); piv.userData.l = l; leaves.push(piv);
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.3, 6), leafM); stem.position.y = 0.32; g.add(stem);
  g.userData.setLife = (k) => { leafM.color.setHex(0x3fb04a).lerp(new THREE.Color(0x8a6a2a), 1 - k); leaves.forEach(p => { p.rotation.x = (1 - k) * 1.0; }); };
  return g;
}

function makeCage(label) {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 1.1), glassMat({ opacity: 0.18 })); box.position.y = 0.55; g.add(box);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.5, 1.1, 1.1)), new THREE.LineBasicMaterial({ color: 0xcfefff })); edges.position.y = 0.55; g.add(edges);
  const sign = textPlane(label, { size: 70, bg: '#16324f', color: '#ffffff', w: 256, h: 100, pw: 0.6 }); sign.position.set(0, 1.3, 0.56); g.add(sign);
  return g;
}

export function buildIsland() {
  const scene = new THREE.Scene();
  const S = { scene, labels: [], clouds: [], tickers: [] };
  scene.add(skyDome(0x4f8fd0, 0xe6f2fb, 300));
  scene.fog = new THREE.Fog(0xe6f2fb, 40, 160);
  const Lt = lights(scene, { sunPos: [8, 14, 8], shadowSize: 10, sun: 2.4, hemi: 0.85 });
  S.sunLight = Lt.sun;
  const sun = new THREE.Group(); sun.position.set(10, 13, -16); scene.add(sun);
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(1.2, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff3b0, toneMapped: false }))); sun.add(glow(0xffe08a, 7, 0.9));
  const sky1 = cloudPuff(1.4); sky1.position.set(4, 9, -10); scene.add(sky1);
  for (const [x, y, z, s] of [[-20, 12, -40, 3], [24, 14, -45, 3]]) { const c = cloudPuff(s); c.position.set(x, y, z); scene.add(c); }
  // sea and island
  const sea = new THREE.Mesh(new THREE.CircleGeometry(150, 48), mat(0x1f7fc0, { r: 0.12, m: 0.1, env: 1.3 })); sea.rotation.x = -Math.PI / 2; scene.add(sea);
  const sand = new THREE.Mesh(new THREE.CylinderGeometry(7, 7.6, 0.5, 48), mat(0xe8d39a, { r: 1 })); sand.position.y = 0.0; sand.receiveShadow = true; scene.add(sand);
  const grass = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 5, 0.2, 40), mat(0x6aa44e, { r: 1 })); grass.position.set(-1, 0.3, -1.5); grass.receiveShadow = true; scene.add(grass);
  const palm = makePalm(); palm.position.set(-3.2, 0.35, -1.6); palm.scale.setScalar(1.1); scene.add(palm); S.palm = palm;
  S.palmTop = () => palm.localToWorld(palm.userData.top.clone());
  // volcano in the distance
  const volc = new THREE.Group(); volc.position.set(-22, 0, -30); scene.add(volc);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(7, 9, 24, 1, true), mat(0x6a5446, { r: 1 })); cone.position.y = 4.5; volc.add(cone);
  const lava = glow(0xff6a2a, 4, 0.9); lava.position.y = 9; volc.add(lava);
  S.volcano = volc;
  // rusting gate
  const gate = new THREE.Group(); gate.position.set(4.6, 0.25, -2.4); gate.rotation.y = -0.5; scene.add(gate);
  const rust = mat(0x8a4a2a, { r: 0.9, m: 0.4 });
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 6), rust); b.position.set(-0.75 + i * 0.3, 0.8, 0); gate.add(b); }
  for (const y of [0.3, 1.4]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.08), rust); b.position.y = y; gate.add(b); }
  S.gate = gate;
  // Baron Smog's bonfire
  const fire = new THREE.Group(); fire.position.set(3.4, 0.3, -4.2); scene.add(fire);
  for (let i = 0; i < 5; i++) { const log = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1, 6), mat(0x5a3a22, { r: 0.9 })); log.rotation.z = Math.PI / 2; log.rotation.y = i * 0.6; log.position.y = 0.08; fire.add(log); }
  const flame = glow(0xff7a2a, 1.6, 0.95); flame.position.y = 0.5; fire.add(flame); S.flame = flame;
  // smoke and gas particles
  const smoke = [];
  const smM = new THREE.MeshBasicMaterial({ color: 0x4a4a50, transparent: true, opacity: 0.45, depthWrite: false });
  for (let i = 0; i < 40; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), smM); scene.add(p); smoke.push({ p, t: Math.random(), x: (Math.random() - 0.5) * 0.6 }); }
  S.smoke = { rate: 1 };
  S.tickers.push((dt, t) => {
    flame.scale.setScalar(1.4 + Math.sin(t * 13) * 0.15 + S.smoke.rate * 0.4);
    for (const q of smoke) {
      q.p.visible = S.smoke.rate > 0.05;
      q.t = (q.t + dt * 0.25) % 1;
      q.p.position.set(fire.position.x + q.x + q.t * 1.5, 0.6 + q.t * 7, fire.position.z + Math.sin(q.t * 7 + q.x * 9) * 0.4);
      q.p.scale.setScalar(0.5 + q.t * 3 * Math.max(0.3, S.smoke.rate));
      q.p.material.opacity = 0.5 * S.smoke.rate;
    }
  });
  // gas streams: oxygen (red) from the palm, carbon dioxide (grey) into the palm and into the sea
  const stream = (color, n) => {
    const pts = [];
    const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, toneMapped: false, depthWrite: false });
    for (let i = 0; i < n; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), m); p.visible = false; scene.add(p); pts.push({ p, t: i / n }); }
    return { pts, on: false, curve: null };
  };
  S.streams = { o2: stream(0xff4d4d, 18), co2: stream(0xb8c0c8, 18), sea: stream(0xb8c0c8, 14) };
  S.tickers.push((dt) => {
    for (const s of Object.values(S.streams)) for (const q of s.pts) {
      q.p.visible = s.on && !!s.curve;
      if (!q.p.visible) continue;
      q.t = (q.t + dt * 0.28) % 1;
      q.p.position.copy(s.curve.getPoint(q.t));
    }
  });
  S.setStreams = (o = {}) => {
    const top = S.palmTop();
    const animal = S.mouseIsland.position.clone().add(new THREE.Vector3(0, 0.3, 0));
    S.streams.o2.curve = new THREE.QuadraticBezierCurve3(top.clone().add(new THREE.Vector3(0.6, 0, 0)), new THREE.Vector3((top.x + animal.x) / 2 + 1, top.y + 0.5, (top.z + animal.z) / 2 + 1), animal);
    S.streams.co2.curve = new THREE.QuadraticBezierCurve3(animal.clone().add(new THREE.Vector3(-0.2, 0, 0)), new THREE.Vector3((top.x + animal.x) / 2 - 1, 1.5, (top.z + animal.z) / 2 + 1.8), top.clone().add(new THREE.Vector3(0, -1.2, 0.3)));
    S.streams.sea.curve = new THREE.LineCurve3(new THREE.Vector3(8.5, 6, 2), new THREE.Vector3(8.5, -0.5, 2));
    S.streams.o2.on = !!o.o2; S.streams.co2.on = !!o.co2; S.streams.sea.on = !!o.sea;
  };
  const tagAt = (pos, text) => { const o = new THREE.Object3D(); o.position.copy(pos); scene.add(o); return addLabel(S, o, text, 0); };
  S.tags = {
    o2: tagAt(new THREE.Vector3(-1.2, 5.2, 0.4), 'Oxygen given out during photosynthesis'),
    co2: tagAt(new THREE.Vector3(-1.6, 1.9, 1.6), 'Carbon dioxide given out during respiration'),
    sea: tagAt(new THREE.Vector3(8.5, 6.6, 2), 'Carbon dioxide absorbed by water bodies'),
    volcano: tagAt(new THREE.Vector3(-22, 11, -30), 'Volcano: releases carbon dioxide'),
    gate: tagAt(new THREE.Vector3(4.6, 2.2, -2.4), 'Rusting: removes oxygen'),
    fire: tagAt(new THREE.Vector3(3.4, 2.0, -4.2), 'Burning: releases carbon dioxide, uses oxygen'),
  };
  S.showTags = (keys = []) => Object.entries(S.tags).forEach(([k, l]) => l.show(keys.includes(k)));
  S.showTags([]);
  // an island animal for the respiration stream (a mouse, so it matches the cages)
  S.mouseIsland = makeMouse(); S.mouseIsland.position.set(-0.6, 0.4, 1.2); S.mouseIsland.rotation.y = -0.8; S.mouseIsland.scale.setScalar(1.6); scene.add(S.mouseIsland);

  // bench with three sealed cages
  const bench = new THREE.Group(); bench.position.set(1.2, 0.25, 2.2); scene.add(bench); S.bench = bench;
  const top = new THREE.Mesh(new THREE.BoxGeometry(6, 0.12, 1.6), mat(0xc9a36a, { r: 0.7 })); top.position.y = 0.8; top.castShadow = true; top.receiveShadow = true; bench.add(top);
  for (const x of [-2.8, 2.8]) for (const z of [-0.6, 0.6]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.8, 0.1), mat(0x8a6a48)); l.position.set(x, 0.4, z); bench.add(l); }
  S.cages = ['A', 'B', 'C'].map((n, i) => { const c = makeCage(n); c.position.set(-1.9 + i * 1.9, 0.86, 0); bench.add(c); return c; });
  const put = (obj, cage, x) => { obj.position.set(x, 0, 0); S.cages[cage].add(obj); return obj; };
  S.cageA = { plant: put(makePlant(), 0, -0.35), mouse: put(makeMouse(), 0, 0.35) };
  S.cageB = { mouse: put(makeMouse(), 1, 0) };
  S.cageC = { plants: [put(makePlant(), 2, -0.35), put(makePlant(), 2, 0.35)] };
  [S.cageA.mouse, S.cageB.mouse].forEach(m => { m.rotation.y = -0.6; });
  S.showBench = (v) => { bench.visible = v; };
  S.resetCages = () => {
    S.cages[1].add(S.cageB.mouse); S.cageB.mouse.position.set(0, 0, 0); S.cageB.mouse.rotation.set(0, -0.6, 0);
    S.cageA.mouse.userData.setLife(1); S.cageB.mouse.userData.setLife(1); S.cageA.plant.userData.setLife(1); S.cageC.plants.forEach(p => p.userData.setLife(1));
  };

  // Baron Smog
  const V = makeVillain({ shape: 'smog', color: 0x3c3f46, emissive: 0x1a0c06, fx: { kind: 'up', color: 0x55565c, count: 30, size: 0.18, opacity: 0.55, speed: 0.7 } });
  V.position.set(2.2, 5.6, -3.4); scene.add(V); S.villain = V;
  S.tickers.push((dt, t) => V.userData.tick(dt, t));
  // Breeze
  const drone = makeDrone(); drone.scale.setScalar(0.6); drone.position.set(0, 2.6, 3.8); scene.add(drone); S.drone = drone;
  const zap = makeBeam(scene, 0x9ff7ff);
  S.zap = (to) => zap(drone.position, to, tween, 0.5);
  S.update = (dt, t) => {
    drone.userData.tick(dt, t);
    drone.children[0].position.y = Math.sin(t * 2.2) * 0.04;
    for (const f of S.tickers) f(dt, t);
  };
  return S;
}

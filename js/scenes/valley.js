// Mission 9 scene: a 3D block of land like the water cycle diagram on page 43 — sea, snowy mountains,
// a lake and a river, a forest, a big tree and a cow, clouds, and Queen Drought.
import E, { THREE, mat, glow, glassMat, lights, skyDome, cloudPuff, addLabel, tween, makeDrone } from '../engine.js';
import { makeVillain, makeBeam } from './villain.js';

function makeCow() {
  const g = new THREE.Group();
  const white = mat(0xf4f1ea, { r: 0.8 }), black = mat(0x2a2a2a, { r: 0.8 }), pink = mat(0xf2a6b0, { r: 0.7 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.6, 0.55), white); body.position.y = 0.75; body.castShadow = true; g.add(body);
  for (const [x, z] of [[0.15, 0.28], [-0.3, -0.28]]) { const s = new THREE.Mesh(new THREE.CircleGeometry(0.16, 12), black); s.position.set(x, 0.8, z * 1.0 + (z > 0 ? 0.001 : -0.001)); if (z < 0) s.rotation.y = Math.PI; g.add(s); }
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.36), white); head.position.set(0.72, 0.7, 0); g.add(head);
  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.3), pink); nose.position.set(0.92, 0.62, 0); g.add(nose);
  for (const z of [-0.12, 0.12]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.16, 6), mat(0xe8dcc0)); h.position.set(0.7, 0.95, z); g.add(h); }
  for (const [x, z] of [[0.45, 0.2], [0.45, -0.2], [-0.45, 0.2], [-0.45, -0.2]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 6), white); l.position.set(x, 0.25, z); g.add(l); }
  g.userData.head = head;
  return g;
}

function makeTree(h = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * h, 0.18 * h, 1.6 * h, 8), mat(0x6b4a2b, { r: 0.9 })); trunk.position.y = 0.8 * h; trunk.castShadow = true; g.add(trunk);
  const lm = mat(0x3f8f3a, { r: 0.8 });
  for (const [x, y, z, r] of [[0, 2.0, 0, 0.75], [0.5, 1.75, 0.2, 0.55], [-0.5, 1.8, -0.1, 0.55], [0.1, 2.5, -0.2, 0.5], [-0.2, 1.7, 0.5, 0.5]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r * h, 14, 10), lm); s.position.set(x * h, y * h, z * h); s.castShadow = true; g.add(s); }
  return g;
}

export function buildValley() {
  const scene = new THREE.Scene();
  const S = { scene, labels: [], tickers: [] };
  scene.add(skyDome(0x4f8fd0, 0xe6f2fb, 300));
  scene.fog = new THREE.Fog(0xe6f2fb, 45, 160);
  lights(scene, { sunPos: [9, 15, 8], shadowSize: 11, sun: 2.4, hemi: 0.85 });
  const sun = new THREE.Group(); sun.position.set(12, 13, -14); scene.add(sun);
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(1.2, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff3b0, toneMapped: false }))); sun.add(glow(0xffe08a, 7, 0.9));
  S.sun = sun;
  // the block of land
  const land = new THREE.Mesh(new THREE.BoxGeometry(12, 1, 10), mat(0x6aa44e, { r: 1 })); land.position.set(-2, 0, 0); land.receiveShadow = true; scene.add(land);
  const soil = new THREE.Mesh(new THREE.BoxGeometry(12.02, 0.8, 10.02), mat(0x7a5a3a, { r: 1 })); soil.position.set(-2, -0.5, 0); scene.add(soil);
  const seaBed = new THREE.Mesh(new THREE.BoxGeometry(5, 1.2, 10), mat(0x7a5a3a, { r: 1 })); seaBed.position.set(6.5, -0.6, 0); scene.add(seaBed);
  const sea = new THREE.Mesh(new THREE.BoxGeometry(5, 0.9, 10), new THREE.MeshPhysicalMaterial({ color: 0x1f7fc0, roughness: 0.1, transmission: 0.2, transparent: true, opacity: 0.85, envMap: E.envMap })); sea.position.set(6.5, 0.05, 0); scene.add(sea);
  // mountains with snow
  S.peaks = [];
  for (const [x, z, h, r] of [[-6.4, -3.2, 4.6, 2.2], [-4.2, -3.8, 3.6, 1.9], [-7.0, -0.6, 3.2, 1.6]]) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), mat(0x7d7466, { r: 1, extra: { flatShading: true } })); m.position.set(x, 0.5 + h / 2, z); m.castShadow = true; scene.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.38, h * 0.38, 8), mat(0xffffff, { r: 0.6, extra: { flatShading: true } })); cap.position.set(x, 0.5 + h - h * 0.19 + 0.01, z); scene.add(cap);
    S.peaks.push(new THREE.Vector3(x, 0.5 + h, z));
  }
  // lake and river
  const waterM = new THREE.MeshPhysicalMaterial({ color: 0x3fa9ff, roughness: 0.08, envMap: E.envMap, envMapIntensity: 1.2 });
  const lake = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), waterM); lake.rotation.x = -Math.PI / 2; lake.position.set(-2.6, 0.52, -1.0); scene.add(lake); S.lake = lake;
  const bed = new THREE.Mesh(new THREE.CircleGeometry(1.75, 40), mat(0xb59a6a, { r: 1 })); bed.rotation.x = -Math.PI / 2; bed.position.set(-2.6, 0.511, -1.0); scene.add(bed);
  const rPts = [[-1.2, -0.6], [0.2, 0.4], [1.4, 0.2], [2.6, 1.0], [4.1, 1.2]].map(([x, z]) => new THREE.Vector3(x, 0.515, z));
  const riverCurve = new THREE.CatmullRomCurve3(rPts);
  const rg = []; const rIdx = [];
  for (let i = 0; i <= 40; i++) {
    const p = riverCurve.getPoint(i / 40), tg = riverCurve.getTangent(i / 40); const n = new THREE.Vector3(-tg.z, 0, tg.x).normalize().multiplyScalar(0.28);
    rg.push(p.x + n.x, p.y, p.z + n.z, p.x - n.x, p.y, p.z - n.z);
    if (i < 40) { const a = i * 2; rIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const riverGeo = new THREE.BufferGeometry(); riverGeo.setAttribute('position', new THREE.Float32BufferAttribute(rg, 3)); riverGeo.setIndex(rIdx); riverGeo.computeVertexNormals();
  const river = new THREE.Mesh(riverGeo, new THREE.MeshPhysicalMaterial({ color: 0x3fa9ff, roughness: 0.08, envMap: E.envMap, side: THREE.DoubleSide })); scene.add(river); S.river = river; S.riverCurve = riverCurve;
  S.setLake = (k) => { k = Math.max(0.05, k); lake.scale.setScalar(k); river.material.opacity = 1; river.visible = k > 0.25; };
  // forest and the big tree
  for (let i = 0; i < 14; i++) { const t = makeTree(0.45 + Math.random() * 0.2); t.position.set(-0.6 + Math.random() * 3, 0.5, -3.8 + Math.random() * 1.6); scene.add(t); }
  const tree = makeTree(1.3); tree.position.set(1.6, 0.5, 2.6); scene.add(tree); S.tree = tree;
  S.leafTop = new THREE.Vector3(1.6, 3.9, 2.6);
  const cow = makeCow(); cow.position.set(-0.2, 0.5, 1.6); cow.rotation.y = -0.4; scene.add(cow); S.cow = cow;
  // clouds and weather
  S.cloud = new THREE.Group(); scene.add(S.cloud);
  const c1 = cloudPuff(0.6); c1.position.set(-4.6, 6.4, -2.4); S.cloud.add(c1);
  const c2 = cloudPuff(0.45); c2.position.set(-2.6, 6.8, -1.2); S.cloud.add(c2);
  S.cloudPos = new THREE.Vector3(-4.2, 6.2, -2.0);
  const fall = [];
  const rainM = new THREE.MeshBasicMaterial({ color: 0x9fd6ff, transparent: true, opacity: 0.8 }), snowM = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (let i = 0; i < 70; i++) { const snow = i % 2 === 0; const p = new THREE.Mesh(snow ? new THREE.SphereGeometry(0.05, 6, 4) : new THREE.CylinderGeometry(0.012, 0.012, 0.25, 4), snow ? snowM : rainM); p.visible = false; scene.add(p); fall.push({ p, snow, t: Math.random(), x: -6.5 + Math.random() * 5, z: -3.6 + Math.random() * 3.6 }); }
  S.weather = { on: false, over: 'mountains' };
  // rising vapour: from the sea, the tree and the cow
  const vap = [];
  const vm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false });
  for (let i = 0; i < 45; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), vm); p.visible = false; scene.add(p); vap.push({ p, t: Math.random(), src: i % 3, x: (Math.random() - 0.5), z: (Math.random() - 0.5) }); }
  S.vapour = { sea: false, tree: false, cow: false };
  S.tickers.push((dt) => {
    for (const q of fall) {
      q.p.visible = S.weather.on;
      if (!q.p.visible) continue;
      q.t = (q.t + dt * (q.snow ? 0.45 : 1.1)) % 1;
      const lakeMode = S.weather.over === 'lake';
      const x = lakeMode ? -2.6 + (q.x + 4) * 0.5 : q.x, z = lakeMode ? -1 + (q.z + 1.8) * 0.6 : q.z;
      q.p.position.set(x + (q.snow ? Math.sin(q.t * 9 + q.x) * 0.1 : 0), 6 - q.t * 5.4, z);
    }
    for (const q of vap) {
      const src = ['sea', 'tree', 'cow'][q.src];
      q.p.visible = S.vapour[src];
      if (!q.p.visible) continue;
      q.t = (q.t + dt * 0.35) % 1;
      const base = src === 'sea' ? [6.5 + q.x * 3.6, 0.55, q.z * 6] : src === 'tree' ? [1.6 + q.x * 1.6, 3.3, 2.6 + q.z * 1.4] : [-0.2 + q.x * 0.6, 1.3, 1.6 + q.z * 0.4];
      q.p.position.set(base[0] + Math.sin(q.t * 6 + q.x * 5) * 0.12, base[1] + q.t * 3, base[2]);
      q.p.material.opacity = 0.75 * (1 - q.t);
    }
  });
  // labels like the diagram
  const tagAt = (x, y, z, text) => { const o = new THREE.Object3D(); o.position.set(x, y, z); scene.add(o); return addLabel(S, o, text, 0); };
  S.tags = {
    evap: tagAt(6.5, 3.6, 1, 'Evaporation'), cloud: tagAt(-4.2, 7.6, -2, 'Cloud'), inland: tagAt(1.5, 6.4, -0.8, 'Water vapour carried inland'),
    snow: tagAt(-6.4, 5.6, -3.2, 'Snow'), rain: tagAt(-3, 4.2, -0.6, 'Rain'), lake: tagAt(-2.6, 1.1, -1, 'Lake'), river: tagAt(1.4, 1.0, 0.2, 'River'),
    sea: tagAt(6.5, 1.2, 3.5, 'Sea'), seep: tagAt(-1, -0.4, 5.1, 'Water seeps through soil'), trans: tagAt(1.6, 4.6, 2.6, 'Transpiration'), cow: tagAt(-0.2, 2, 1.6, 'Sweat and urine vaporise'),
  };
  S.showTags = (keys = []) => Object.entries(S.tags).forEach(([k, l]) => l.show(keys === 'all' || keys.includes(k)));
  S.showTags([]);
  // Breeze, and Breeze as a droplet
  const drone = makeDrone(); drone.scale.setScalar(0.6); drone.position.set(4, 2.5, 4); scene.add(drone); S.drone = drone;
  const drop = new THREE.Group(); scene.add(drop); S.drop = drop;
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 18), new THREE.MeshPhysicalMaterial({ color: 0x7fd0ff, roughness: 0.05, transmission: 0.6, transparent: true, opacity: 0.55, envMap: E.envMap, envMapIntensity: 1.5 }));
  bubble.scale.y = 1.15; drop.add(bubble);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.3, 18), bubble.material); tip.position.y = 0.42; drop.add(tip);
  const mini = makeDrone(); mini.scale.setScalar(0.22); drop.add(mini);
  drop.add(glow(0x9fe3ff, 1.1, 0.5));
  drop.visible = false; S.mini = mini;
  // a vapour look for the droplet (a puff of white dots)
  const puff = new THREE.Group(); for (let i = 0; i < 12; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), vm); p.position.set((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5); puff.add(p); } drop.add(puff); puff.visible = false;
  S.dropForm = (f) => { bubble.visible = tip.visible = f !== 'vapour'; puff.visible = f === 'vapour'; bubble.material.color.setHex(f === 'snow' ? 0xffffff : 0x7fd0ff); };
  // Queen Drought
  const V = makeVillain({ shape: 'dust', color: 0xd9a35a, emissive: 0x3a2008, fx: { kind: 'swirl', color: 0xe8c27a, count: 40, size: 0.08, opacity: 0.8, speed: 0.6 } });
  V.position.set(2.4, 5.6, -3.4); V.scale.setScalar(0.9); scene.add(V); S.villain = V;
  S.tickers.push((dt, t) => V.userData.tick(dt, t));
  const zap = makeBeam(scene, 0x8fd3ff);
  S.zap = (to) => zap(drone.position, to, tween, 0.5);
  S.update = (dt, t) => {
    drone.userData.tick(dt, t); mini.userData.tick(dt, t);
    drone.children[0].position.y = Math.sin(t * 2.2) * 0.04;
    drop.rotation.y += dt * 0.6;
    for (const f of S.tickers) f(dt, t);
  };
  return S;
}

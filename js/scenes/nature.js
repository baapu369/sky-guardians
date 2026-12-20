// Outdoor "life" scene for Mission 4: a garden with a big leaf, a pond with fish and a runner
import E, { THREE, mat, glassMat, glow, lights, canvasTex, makeDrone, GasCloud, skyDome, cloudPuff, tween } from '../engine.js';

export function buildNature() {
  const scene = new THREE.Scene();
  const S = { scene, labels: [], clouds: [], tickers: [] };
  scene.add(skyDome(0x4a9be8, 0xdff1ff, 300));
  scene.fog = new THREE.Fog(0xdff1ff, 40, 140);
  const L = lights(scene, { sunPos: [-8, 14, 6], shadowSize: 9, sun: 2.4, hemi: 0.9, sky: 0xd6ecff, ground: 0x4c7a3a });
  S.sunLight = L.sun;
  // sun in the sky
  const sun = new THREE.Group(); sun.position.set(-14, 16, -18); scene.add(sun);
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff3b0, toneMapped: false })));
  const sg = glow(0xffe08a, 9, 0.9); sun.add(sg);
  S.sun = sun; S.sunGlow = sg;
  for (const [x, y, z, s] of [[-20, 14, -40, 2.5], [18, 17, -45, 3], [5, 20, -60, 3.5]]) { const c = cloudPuff(s); c.position.set(x, y, z); scene.add(c); }

  // grass
  const grassTex = canvasTex(512, 512, (g) => {
    g.fillStyle = '#5f9e45'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${40 + Math.random() * 60},${110 + Math.random() * 70},${30 + Math.random() * 30},.5)`; g.fillRect(Math.random() * 512, Math.random() * 512, 2, 5); }
  });
  grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping; grassTex.repeat.set(12, 12);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(80, 48), mat(0xffffff, { r: 0.95, extra: { map: grassTex } }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // a few background trees
  const trunkM = mat(0x6b4a2b, { r: 0.9 }), crownM = mat(0x3f8a3a, { r: 0.8 });
  for (const [x, z, s] of [[-10, -12, 1.4], [-6, -16, 1.1], [9, -13, 1.3], [13, -9, 1], [2, -20, 1.6]]) {
    const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); scene.add(t);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 2.4, 10), trunkM); tr.position.y = 1.2; tr.castShadow = true; t.add(tr);
    for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(1.3 - i * 0.2, 16, 12), crownM); c.position.set((i - 1) * 0.6, 2.8 + i * 0.5, 0); c.castShadow = true; t.add(c); }
  }

  // ---- big plant with a large leaf (left) ----
  const plant = new THREE.Group(); plant.position.set(-2.6, 0, 0); scene.add(plant);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.18, 32), mat(0x6a4a30, { r: 1 })); soil.position.y = 0.09; soil.receiveShadow = true; plant.add(soil);
  const stemM = mat(0x4f9a3a, { r: 0.6 });
  const stemCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.1, 0), new THREE.Vector3(0.1, 1.2, 0), new THREE.Vector3(0.05, 2.2, 0.1), new THREE.Vector3(0.35, 2.9, 0.3)]);
  const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 40, 0.07, 10), stemM); stem.castShadow = true; plant.add(stem);
  S.stemCurve = stemCurve;
  // roots (under a cut-away soil disc)
  const rootM = mat(0xd8c19a, { r: 0.8 });
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * Math.PI * 2;
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.12, 0), new THREE.Vector3(Math.cos(a) * 0.3, 0.12, Math.sin(a) * 0.3), new THREE.Vector3(Math.cos(a) * 0.7, 0.14, Math.sin(a) * 0.7)]);
    plant.add(new THREE.Mesh(new THREE.TubeGeometry(c, 10, 0.02, 6), rootM));
  }
  const leafTex = canvasTex(512, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 512, 512); gr.addColorStop(0, '#5ccf4f'); gr.addColorStop(1, '#2f8f35');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(220,255,200,.55)'; g.lineWidth = 6; g.beginPath(); g.moveTo(256, 500); g.lineTo(256, 10); g.stroke();
    g.lineWidth = 3;
    for (let y = 80; y < 470; y += 48) { g.beginPath(); g.moveTo(256, y + 30); g.quadraticCurveTo(330, y + 10, 440, y - 30); g.stroke(); g.beginPath(); g.moveTo(256, y + 30); g.quadraticCurveTo(182, y + 10, 72, y - 30); g.stroke(); }
  });
  const shape = new THREE.Shape();
  shape.moveTo(0, -1.3); shape.bezierCurveTo(0.95, -0.9, 1.05, 0.6, 0, 1.4); shape.bezierCurveTo(-1.05, 0.6, -0.95, -0.9, 0, -1.3);
  const lg = new THREE.ShapeGeometry(shape, 24);
  const uv = lg.attributes.uv, pos = lg.attributes.position;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + 1.1) / 2.2, (pos.getY(i) + 1.4) / 2.8);
  const leafM = new THREE.MeshStandardMaterial({ map: leafTex, side: THREE.DoubleSide, roughness: 0.55, envMap: E.envMap, envMapIntensity: 0.6, emissive: 0x2d8a2d, emissiveIntensity: 0 });
  const leaf = new THREE.Mesh(lg, leafM); leaf.castShadow = true;
  const leafHold = new THREE.Group(); leafHold.position.set(0.35, 2.9, 0.3); plant.add(leafHold);
  leaf.position.set(0.35, 1.25, 0.15); leaf.rotation.set(-0.45, 0.35, -0.25); leafHold.add(leaf);
  // a second smaller leaf
  const leaf2 = new THREE.Mesh(lg, leafM); leaf2.scale.setScalar(0.5); leaf2.position.set(-0.45, 1.6, 0); leaf2.rotation.set(-0.3, -0.6, 0.9); plant.add(leaf2);
  S.plant = plant; S.leaf = leaf; S.leafM = leafM;
  S.leafPos = () => leaf.getWorldPosition(new THREE.Vector3());
  // starch grains that appear inside the leaf
  const starch = new THREE.Group(); leaf.add(starch);
  for (let i = 0; i < 16; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), mat(0xfff7d6, { r: 0.5, extra: { emissive: 0xfff0a0, emissiveIntensity: 0.4 } }));
    s.position.set((Math.random() - 0.5) * 1.1, (Math.random() - 0.5) * 1.6, 0.03); s.scale.setScalar(0.001); starch.add(s);
  }
  S.starch = starch;
  S.setStarch = (k) => starch.children.forEach((s, i) => s.scale.setScalar(Math.max(0.001, Math.min(1, k * 16 - i))));
  // sunlight beam onto the leaf
  const beamGeo = new THREE.CylinderGeometry(0.25, 1.1, 1, 24, 1, true); beamGeo.translate(0, -0.5, 0); beamGeo.rotateX(-Math.PI / 2);
  const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xfff1a0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  scene.add(beam); S.beam = beam;
  S.aimBeam = () => { const a = sun.position.clone(), b = S.leafPos(); beam.position.copy(a); beam.lookAt(b); beam.scale.set(1, 1, a.distanceTo(b)); };
  // water drops rising up the stem
  const drops = [];
  const dropM = new THREE.MeshStandardMaterial({ color: 0x59b8ff, transparent: true, opacity: 0.9, roughness: 0.1, envMap: E.envMap, emissive: 0x2a7fd0, emissiveIntensity: 0.4 });
  for (let i = 0; i < 8; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), dropM); d.scale.set(1, 1.3, 1); d.visible = false; plant.add(d); drops.push({ d, p: i / 8 }); }
  S.water = { on: false };
  S.tickers.push((dt) => {
    for (const w of drops) {
      w.d.visible = S.water.on;
      if (!S.water.on) continue;
      w.p = (w.p + dt * 0.35) % 1;
      w.d.position.copy(stemCurve.getPoint(w.p)).add(new THREE.Vector3(0.09, 0, 0.05));
    }
  });

  // ---- pond (right) ----
  const pond = new THREE.Group(); pond.position.set(3.2, 0, 0.6); scene.add(pond);
  // a raised pond: stone wall, sandy bed, clear water on top
  const stone = mat(0x9b8a72, { r: 0.9 });
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(1.98, 2.02, 0.6, 48, 1, true), stone); outer.position.y = 0.3; outer.scale.set(1, 1, 0.8); outer.castShadow = true; pond.add(outer);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(1.86, 1.86, 0.6, 48, 1, true), mat(0x3f6f7a, { r: 1, extra: { side: THREE.BackSide } })); inner.position.y = 0.3; inner.scale.set(1, 1, 0.8); pond.add(inner);
  const bank = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.09, 8, 48), stone); bank.rotation.x = Math.PI / 2; bank.position.y = 0.6; bank.scale.set(1, 0.8, 1); pond.add(bank);
  const bed = new THREE.Mesh(new THREE.CircleGeometry(1.86, 48), mat(0xc8b98f, { r: 1 })); bed.rotation.x = -Math.PI / 2; bed.position.y = 0.03; bed.scale.set(1, 0.8, 1); pond.add(bed);
  const water = new THREE.Mesh(new THREE.CircleGeometry(1.86, 48), new THREE.MeshPhysicalMaterial({ color: 0x4fb0d8, transparent: true, opacity: 0.42, roughness: 0.05, envMap: E.envMap, envMapIntensity: 1.2, depthWrite: false }));
  water.rotation.x = -Math.PI / 2; water.position.y = 0.55; water.scale.set(1, 0.8, 1); pond.add(water);
  // water plant
  const wpM = mat(0x2f9a52, { r: 0.7 });
  for (let i = 0; i < 6; i++) {
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.9 + i * 0.08, 0.04, -0.4), new THREE.Vector3(-0.8 + i * 0.1 + Math.sin(i) * 0.2, 0.3, -0.35), new THREE.Vector3(-0.85 + i * 0.12, 0.52, -0.3 + Math.cos(i) * 0.1)]);
    pond.add(new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.025, 6), wpM));
  }
  // fish
  const fish = [];
  for (let i = 0; i < 3; i++) {
    const f = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 10), mat([0xff8c2a, 0xffb347, 0xff6a3d][i], { r: 0.4, m: 0.1 })); body.scale.set(1.6, 0.8, 0.55); f.add(body);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.18, 4), body.material); tail.rotation.z = Math.PI / 2; tail.position.x = -0.3; f.add(tail);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), mat(0x111111)); eye.position.set(0.17, 0.04, 0.07); f.add(eye);
    pond.add(f); fish.push({ f, a: i * 2.1, r: 0.6 + i * 0.35, sp: 0.5 + i * 0.15 });
  }
  // bubbles rising in the pond (dissolved oxygen)
  const bubM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 });
  const bubbles = [];
  for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), bubM); pond.add(b); bubbles.push({ b, p: Math.random(), x: (Math.random() - 0.5) * 2.4, z: (Math.random() - 0.5) * 1.6 }); }
  S.pond = pond; S.bubbles = { on: true };
  S.tickers.push((dt, t) => {
    for (const fi of fish) { fi.a += dt * fi.sp; fi.f.position.set(Math.cos(fi.a) * fi.r, 0.3, Math.sin(fi.a) * fi.r * 0.7); fi.f.rotation.y = -fi.a - Math.PI / 2; fi.f.children[1].rotation.y = Math.sin(t * 9 + fi.a) * 0.4; }
    for (const b of bubbles) { b.b.visible = S.bubbles.on; b.p = (b.p + dt * 0.3) % 1; b.b.position.set(b.x * 0.8 + Math.sin(b.p * 12) * 0.03, 0.06 + b.p * 0.48, b.z * 0.8); }
  });

  // ---- runner (centre) ----
  const runner = makeRunner(); runner.position.set(0.6, 0, 1.6); scene.add(runner);
  S.runner = runner;
  S.run = { speed: 0.5 };
  S.tickers.push((dt, t) => runner.userData.tick(dt, t, S.run.speed));
  // energy sparks around the runner
  const sparks = [];
  for (let i = 0; i < 16; i++) { const s = glow(0xffd34d, 0.14, 0); runner.add(s); sparks.push({ s, a: Math.random() * 6.3, h: 0.4 + Math.random() * 1.1, p: Math.random() }); }
  S.energy = { k: 0 };
  S.tickers.push((dt, t) => { for (const sp of sparks) { sp.p = (sp.p + dt * 0.8) % 1; sp.a += dt * 2; sp.s.position.set(Math.cos(sp.a) * 0.45, sp.h + sp.p * 0.3, Math.sin(sp.a) * 0.45); sp.s.material.opacity = S.energy.k * (1 - sp.p); } });

  // ---- protein builder: amino-acid beads and a protein chain ----
  const beads = new THREE.Group(); beads.position.set(-0.6, 1.9, 1.2); scene.add(beads);
  const beadCols = [0x4f9dff, 0x7cd3ff, 0x4be3a0, 0xffc93c, 0xff8ac2, 0xb46bff];
  for (let i = 0; i < 8; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), mat(beadCols[i % 6], { r: 0.3, m: 0.1, extra: { emissive: beadCols[i % 6], emissiveIntensity: 0.25 } }));
    b.userData.loose = new THREE.Vector3((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.4);
    b.userData.chain = new THREE.Vector3(-0.7 + i * 0.2, Math.sin(i * 1.3) * 0.12, 0);
    b.position.copy(b.userData.loose); b.castShadow = true; beads.add(b);
  }
  const link = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 8), mat(0xffffff, { r: 0.4 })); link.rotation.z = Math.PI / 2; link.visible = false; beads.add(link);
  S.beads = beads; S.link = link;
  S.setChain = (k) => { beads.children.forEach(b => { if (b.userData.loose) b.position.lerpVectors(b.userData.loose, b.userData.chain, k); }); link.visible = k > 0.95; };
  S.tickers.push((dt, t) => { beads.rotation.y = Math.sin(t * 0.6) * 0.3; });

  // Breeze
  const drone = makeDrone(); drone.scale.setScalar(0.55); drone.position.set(1.9, 2.9, -0.8); scene.add(drone);
  S.drone = drone;
  S.update = (dt, t) => {
    drone.userData.tick(dt, t);
    drone.children[0].position.y = Math.sin(t * 2.2) * 0.04;
    for (const c of S.clouds) c.update(dt, t);
    for (const f of S.tickers) f(dt, t);
  };
  return S;
}

// a simple child figure that can jog on the spot
export function makeRunner() {
  const g = new THREE.Group();
  const skin = mat(0xc68a5e, { r: 0.6 }), shirt = mat(0x2f7de1, { r: 0.6 }), shorts = mat(0x1d2b3a, { r: 0.7 }), shoe = mat(0xf4f4f4, { r: 0.5 });
  const body = new THREE.Group(); g.add(body);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.38, 6, 14), shirt); torso.position.y = 1.08; torso.castShadow = true; body.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), skin); head.position.y = 1.55; head.castShadow = true; body.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.165, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x1b1410, { r: 0.8 })); hair.position.y = 1.57; body.add(hair);
  const limb = (r, len, m) => { const p = new THREE.Group(); const l = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 10), m); l.position.y = -len / 2 - r; l.castShadow = true; p.add(l); return p; };
  const armL = limb(0.05, 0.38, skin), armR = limb(0.05, 0.38, skin);
  armL.position.set(-0.23, 1.32, 0); armR.position.set(0.23, 1.32, 0); body.add(armL, armR);
  const legL = limb(0.07, 0.42, shorts), legR = limb(0.07, 0.42, shorts);
  legL.position.set(-0.09, 0.78, 0); legR.position.set(0.09, 0.78, 0); body.add(legL, legR);
  for (const leg of [legL, legR]) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.2), shoe); s.position.set(0, -0.6, 0.04); leg.add(s); }
  g.userData.ph = 0;
  g.userData.tick = (dt, t, speed) => {
    g.userData.ph += dt * (2 + speed * 9);
    const s = Math.sin(g.userData.ph), a = 0.25 + speed * 0.6;
    legL.rotation.x = s * a; legR.rotation.x = -s * a; armL.rotation.x = -s * a * 0.9; armR.rotation.x = s * a * 0.9;
    body.position.y = Math.abs(Math.cos(g.userData.ph)) * 0.05 * (0.4 + speed);
  };
  return g;
}

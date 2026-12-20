// Courtyard with two washing lines (rainy season and summer) and Captain Muggy, a sulky rain cloud
import E, { THREE, mat, glow, lights, canvasTex, makeDrone, GasCloud, skyDome, cloudPuff, textPlane, tween } from '../engine.js';

const WET = new THREE.Color(0x1f4f8a), DRY = new THREE.Color(0x7fc4ff);

function makeShirt() {
  const g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(1.1, 1.2, 14, 14);
  const base = geo.attributes.position.array.slice();
  // cut a T-shirt shape with a canvas alpha map
  const alpha = canvasTex(128, 128, (c) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#fff';
    c.beginPath(); c.moveTo(34, 6); c.lineTo(50, 6); c.quadraticCurveTo(64, 20, 78, 6); c.lineTo(94, 6); c.lineTo(126, 30); c.lineTo(112, 52); c.lineTo(98, 44);
    c.lineTo(98, 124); c.lineTo(30, 124); c.lineTo(30, 44); c.lineTo(16, 52); c.lineTo(2, 30); c.closePath(); c.fill();
  });
  const m = new THREE.MeshStandardMaterial({ color: WET.clone(), roughness: 0.85, side: THREE.DoubleSide, alphaMap: alpha, alphaTest: 0.5, envMap: E.envMap, envMapIntensity: 0.5 });
  const mesh = new THREE.Mesh(geo, m); mesh.castShadow = true; mesh.position.y = -0.62; g.add(mesh);
  for (const x of [-0.32, 0.32]) { const pin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.05), mat(0xffc93c, { r: 0.5 })); pin.position.set(x, -0.03, 0.02); g.add(pin); }
  // drips
  const drips = [];
  const dm = new THREE.MeshStandardMaterial({ color: 0x8fd0ff, transparent: true, opacity: 0.85, roughness: 0.1, envMap: E.envMap });
  for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), dm); d.scale.y = 1.5; g.add(d); drips.push({ d, p: Math.random(), x: (Math.random() - 0.5) * 0.6 }); }
  g.userData = { wet: 1, mesh, m };
  g.userData.setWet = (k) => { g.userData.wet = Math.max(0, Math.min(1, k)); m.color.copy(DRY).lerp(WET, g.userData.wet); };
  g.userData.tick = (dt, t, wind = 1) => {
    const a = geo.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1];
      const hang = (0.6 - y) / 1.2; // 0 at top, 1 at bottom
      a.array[i * 3 + 2] = Math.sin(t * 2.2 + x * 3 + y * 2) * 0.06 * hang * wind;
    }
    a.needsUpdate = true;
    const w = g.userData.wet;
    for (const dr of drips) {
      dr.p = (dr.p + dt * (0.8 + Math.random() * 0.2)) % 1;
      dr.d.visible = w > 0.35;
      dr.d.position.set(dr.x, -1.25 - dr.p * 1.3, 0);
    }
  };
  g.userData.setWet(1);
  return g;
}

function makeLine(label) {
  const g = new THREE.Group();
  const poleM = mat(0x8a6a48, { r: 0.8 });
  for (const x of [-1.2, 1.2]) {
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.9, 8), poleM); p.position.set(x + s * 0.22, 1.4, 0); p.rotation.z = -s * 0.15; p.castShadow = true; g.add(p); }
  }
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.4, 6), mat(0xf4f4f4, { r: 0.6 })); rope.rotation.z = Math.PI / 2; rope.position.y = 2.72; g.add(rope);
  const shirt = makeShirt(); shirt.position.set(0, 2.72, 0.02); g.add(shirt);
  const sign = textPlane(label, { size: 58, bg: '#16324f', color: '#ffffff', w: 512, h: 100, pw: 1.7 }); sign.position.set(0, 0.32, 0.45); g.add(sign);
  g.userData = { shirt };
  return g;
}

// Captain Muggy: a dark rain cloud with a face
function makeMuggy() {
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  const cm = mat(0x6e7c8c, { r: 1, env: 0.3, extra: { emissive: 0x1d2633, emissiveIntensity: 0.4 } });
  const puffs = [[0, 0, 0, 1.15], [-1.0, -0.15, 0, 0.85], [1.0, -0.1, 0, 0.9], [-0.5, 0.55, 0, 0.8], [0.55, 0.6, 0, 0.75], [0, -0.35, 0.3, 0.8], [-1.6, -0.35, -0.1, 0.55], [1.6, -0.3, -0.1, 0.55]];
  for (const [x, y, z, r] of puffs) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), cm); s.position.set(x, y, z); body.add(s); }
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff }), black = new THREE.MeshBasicMaterial({ color: 0x111111 });
  const eyes = [];
  for (const x of [-0.42, 0.42]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), white); e.position.set(x, 0.15, 1.0); e.scale.z = 0.5; body.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), black); p.position.set(x, 0.12, 1.12); body.add(p);
    eyes.push(p);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.08), black); brow.position.set(x, 0.42, 1.06); brow.rotation.z = x < 0 ? -0.45 : 0.45; body.add(brow); brow.userData.side = x;
    eyes.push(brow);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.045, 8, 24, Math.PI), black);
  mouth.position.set(0, -0.32, 1.05); body.add(mouth);
  // rain
  const rain = [];
  const rm = new THREE.MeshBasicMaterial({ color: 0xa8d8ff, transparent: true, opacity: 0.7 });
  for (let i = 0; i < 40; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 4), rm); r.visible = false; g.add(r); rain.push({ r, p: Math.random(), x: (Math.random() - 0.5) * 3.4, z: (Math.random() - 0.5) * 1.2 }); }
  // health bar above
  const hb = new THREE.Group(); hb.position.set(0, 1.7, 0); g.add(hb);
  const hbBack = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.22), new THREE.MeshBasicMaterial({ color: 0x0b1a2b, transparent: true, opacity: 0.8 })); hb.add(hbBack);
  const hbFill = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.14), new THREE.MeshBasicMaterial({ color: 0xff4d6d, toneMapped: false })); hbFill.position.z = 0.01; hb.add(hbFill);
  hb.visible = false;
  const st = { mood: 'grumpy', raining: false, health: 1, hit: 0, t0: 0 };
  g.userData = { st, body, hb };
  g.userData.setMood = (m) => {
    st.mood = m;
    // mood changes the mouth and brows
    if (m === 'laugh') { mouth.rotation.z = Math.PI; mouth.position.y = -0.22; }
    else { mouth.rotation.z = 0; mouth.position.y = -0.32; }
    eyes.filter(e => e.userData.side !== undefined).forEach(b => { b.rotation.z = (b.userData.side < 0 ? -1 : 1) * (m === 'hurt' ? -0.3 : m === 'laugh' ? 0.1 : 0.45); });
  };
  g.userData.setHealth = (k) => { st.health = Math.max(0, k); hbFill.scale.x = Math.max(0.001, st.health); hbFill.position.x = -1.25 * (1 - st.health); };
  g.userData.showHealth = (v) => { hb.visible = v; };
  g.userData.rain = (v) => { st.raining = v; };
  g.userData.hit = () => { st.hit = 1; };
  g.userData.tick = (dt, t, cam) => {
    body.position.y = Math.sin(t * 1.3) * 0.12;
    body.rotation.z = Math.sin(t * 0.9) * 0.04 + (st.mood === 'laugh' ? Math.sin(t * 14) * 0.05 : 0);
    if (st.hit > 0) { st.hit = Math.max(0, st.hit - dt * 2.5); body.position.x = Math.sin(t * 60) * 0.12 * st.hit; cm.emissive.setRGB(0.11 + st.hit * 0.8, 0.15, 0.2); } else cm.emissive.setHex(0x1d2633);
    for (const r of rain) {
      r.r.visible = st.raining;
      if (!st.raining) continue;
      r.p = (r.p + dt * 1.4) % 1;
      r.r.position.set(r.x, -0.8 - r.p * 3.2, r.z);
    }
    if (cam) hb.quaternion.copy(cam.quaternion);
  };
  g.userData.setMood('grumpy');
  return g;
}

export function buildYard() {
  const scene = new THREE.Scene();
  const S = { scene, labels: [], clouds: [], tickers: [] };
  const sky = skyDome(0x5d93c9, 0xe2eef8, 300); scene.add(sky); S.sky = sky;
  scene.fog = new THREE.Fog(0xe2eef8, 40, 140);
  const L = lights(scene, { sunPos: [8, 14, 7], shadowSize: 9, sun: 2.4, hemi: 0.85, sky: 0xd6ecff, ground: 0x5a6a4a });
  S.sunLight = L.sun;
  // sun over the summer side
  const sun = new THREE.Group(); sun.position.set(9, 12, -12); scene.add(sun);
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(1.3, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff3b0, toneMapped: false })));
  const sg = glow(0xffe08a, 8, 0.95); sun.add(sg); S.sun = sun;
  for (const [x, y, z, s] of [[18, 16, -45, 3], [-24, 15, -50, 3.5]]) { const c = cloudPuff(s); c.position.set(x, y, z); scene.add(c); }

  // ground: grass with a paved courtyard
  const grass = new THREE.Mesh(new THREE.CircleGeometry(90, 40), mat(0x6aa44e, { r: 1 })); grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; scene.add(grass);
  const tiles = canvasTex(256, 256, (c) => { c.fillStyle = '#c9b99a'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(90,70,50,.35)'; c.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(5, 3);
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), mat(0xffffff, { r: 0.9, extra: { map: tiles } })); yard.rotation.x = -Math.PI / 2; yard.position.set(0, 0.01, 0); yard.receiveShadow = true; scene.add(yard);
  // house wall behind
  const wall = new THREE.Mesh(new THREE.BoxGeometry(16, 4.2, 0.4), mat(0xf1e4c8, { r: 0.9 })); wall.position.set(0, 2.1, -3.6); wall.receiveShadow = true; scene.add(wall);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.3, 1.4), mat(0xb5562f, { r: 0.8 })); roof.position.set(0, 4.3, -3.2); roof.rotation.x = 0.25; scene.add(roof);
  for (const x of [-5, 0, 5]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), new THREE.MeshBasicMaterial({ color: 0x9fd0f0 })); w.position.set(x, 2.5, -3.38); scene.add(w); }
  // a divider between the two seasons
  const div = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 6), mat(0x9b8f80, { r: 0.9 })); div.position.set(0, 0.25, 0); scene.add(div);

  // the two lines
  S.rainy = makeLine('RAINY SEASON'); S.rainy.position.set(-3.2, 0, 0.3); scene.add(S.rainy);
  S.summer = makeLine('SUMMER'); S.summer.position.set(3.2, 0, 0.3); scene.add(S.summer);
  S.shirts = [S.rainy.userData.shirt, S.summer.userData.shirt];
  // a rain cloud and rain over the rainy side
  const rc = new THREE.Group(); rc.position.set(-3.2, 5.6, -0.2); scene.add(rc);
  const rcm = mat(0x8a96a3, { r: 1, env: 0.3 });
  for (const [x, y, r] of [[0, 0, 0.9], [-0.9, -0.1, 0.7], [0.9, -0.1, 0.75], [0.4, 0.4, 0.6], [-0.4, 0.4, 0.6]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), rcm); s.position.set(x, y, 0); rc.add(s); }
  S.rainCloud = rc;
  const drops = [];
  const dm = new THREE.MeshBasicMaterial({ color: 0xa8d8ff, transparent: true, opacity: 0.6 });
  for (let i = 0; i < 50; i++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 4), dm); scene.add(d); drops.push({ d, p: Math.random(), x: -3.2 + (Math.random() - 0.5) * 3.6, z: -0.4 + (Math.random() - 0.5) * 2.4 }); }
  S.rain = { on: true };
  S.tickers.push((dt) => { for (const d of drops) { d.d.visible = S.rain.on; if (!S.rain.on) continue; d.p = (d.p + dt * 1.3) % 1; d.d.position.set(d.x, 5 - d.p * 5, d.z); } });

  // water vapour already in the air on each side (white dots)
  const vap = (x, n) => { const c = new GasCloud('vapour', { count: n, radius: 1.6, size: 0.1, center: [x, 2.3, 0.3] }); c.points.material.blending = THREE.NormalBlending; c.points.material.color.setHex(0x8fd3ff); c.points.material.opacity = 0.9; c.amp = 0.12; scene.add(c.points); S.clouds.push(c); return c; };
  S.airVap = [vap(-3.2, 150), vap(3.2, 25)];
  // steam leaving each shirt: a stream of dots rising when water evaporates
  S.steam = S.shirts.map((sh, k) => {
    const pts = [];
    const sm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false });
    for (let i = 0; i < 18; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), sm); scene.add(p); pts.push({ p, t: Math.random(), x: (Math.random() - 0.5) * 0.9 }); }
    return { pts, rate: 0, x: k ? 3.2 : -3.2 };
  });
  S.tickers.push((dt) => {
    for (const s of S.steam) for (const q of s.pts) {
      q.p.visible = s.rate > 0.02;
      if (!q.p.visible) continue;
      q.t = (q.t + dt * (0.3 + s.rate * 0.9)) % 1;
      q.p.position.set(s.x + q.x + Math.sin(q.t * 9 + q.x * 5) * 0.08, 2.2 + q.t * 2.2, 0.35);
      q.p.material.opacity = s.rate * (1 - q.t) * 0.9;
    }
  });
  S.tickers.push((dt, t) => { S.shirts.forEach((sh, i) => sh.userData.tick(dt, t, i ? 1.2 : 0.6)); });

  // Captain Muggy
  const muggy = makeMuggy(); muggy.position.set(0, 5.4, -1.4); scene.add(muggy); S.muggy = muggy;
  S.tickers.push((dt, t) => muggy.userData.tick(dt, t, E.camera));

  // Breeze and its zap beam
  const drone = makeDrone(); drone.scale.setScalar(0.6); drone.position.set(0, 2.2, 2.6); scene.add(drone);
  S.drone = drone;
  const beamM = new THREE.MeshBasicMaterial({ color: 0xffe36b, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 1, 10, 1, true), beamM); scene.add(beam); S.beam = beam;
  S.zap = async (to, dur = 0.5) => {
    const a = drone.position.clone(), b = to.clone(); const mid = a.clone().add(b).multiplyScalar(0.5);
    beam.position.copy(mid); beam.scale.set(1, a.distanceTo(b), 1);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    await tween(dur, k => { beamM.opacity = Math.sin(k * Math.PI) * 0.95; });
  };
  S.update = (dt, t) => {
    drone.userData.tick(dt, t);
    drone.children[0].position.y = Math.sin(t * 2.2) * 0.04;
    for (const c of S.clouds) c.update(dt, t);
    for (const f of S.tickers) f(dt, t);
  };
  return S;
}

// School lab bench scene and the lab objects used in the missions
import E, { THREE, mat, glassMat, glow, lights, canvasTex, makeDrone, GasCloud, GAS, addLabel, tween, ease, textPlane, skyDome } from '../engine.js';

export function buildLab() {
  const scene = new THREE.Scene();
  const S = { scene, labels: [], clouds: [], tickers: [] };
  scene.background = new THREE.Color(0xdfe8ef);
  const L = lights(scene, { sunPos: [-5, 9, 6], shadowSize: 7, sun: 2.0, hemi: 0.85, sky: 0xeaf4ff, ground: 0x8a7a66 });
  const fill = new THREE.PointLight(0xfff0dd, 8, 14); fill.position.set(3, 4, 3); scene.add(fill);

  // floor
  const floorTex = canvasTex(512, 512, (g) => {
    g.fillStyle = '#c9cfd4'; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = 'rgba(80,90,100,.25)'; g.lineWidth = 3;
    for (let i = 0; i <= 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(6, 6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat(0xffffff, { r: 0.6, extra: { map: floorTex } }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // back wall with tiles and a window
  const wallTex = canvasTex(1024, 512, (g) => {
    g.fillStyle = '#eef3f6'; g.fillRect(0, 0, 1024, 512);
    g.strokeStyle = 'rgba(120,140,160,.22)'; g.lineWidth = 2;
    for (let x = 0; x <= 1024; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); }
    for (let y = 0; y <= 512; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), mat(0xffffff, { r: 0.7, extra: { map: wallTex } }));
  wall.position.set(0, 6, -3.2); wall.receiveShadow = true; scene.add(wall);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.6), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, toneMapped: false }));
  win.position.set(-3.5, 3.6, -3.18); scene.add(win);
  const frameM = mat(0xffffff, { r: 0.4 });
  for (const [w, h, x, y] of [[4.7, 0.12, -3.5, 4.9], [4.7, 0.12, -3.5, 2.3], [0.12, 2.7, -5.8, 3.6], [0.12, 2.7, -1.2, 3.6], [0.08, 2.6, -3.5, 3.6]]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), frameM); f.position.set(x, y, -3.12); scene.add(f);
  }
  const sw = glow(0xffffff, 6, 0.35); sw.position.set(-3.5, 3.6, -3); scene.add(sw);
  // chart on the wall
  const poster = textPlane('AIR AND ATMOSPHERE', { size: 54, bg: '#1f6fa3', color: '#ffffff', w: 768, h: 160, pw: 3.2 });
  poster.position.set(2.8, 3.9, -3.15); scene.add(poster);

  // bench
  const wood = canvasTex(512, 128, (g) => {
    g.fillStyle = '#7a5532'; g.fillRect(0, 0, 512, 128);
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(${40 + Math.random() * 40},${25 + Math.random() * 20},10,.25)`; g.lineWidth = 1 + Math.random() * 3; g.beginPath(); const y = Math.random() * 128; g.moveTo(0, y); g.bezierCurveTo(170, y + 8 - Math.random() * 16, 340, y + 8 - Math.random() * 16, 512, y); g.stroke(); }
  });
  const top = new THREE.Mesh(new THREE.BoxGeometry(9, 0.14, 2.6), mat(0xffffff, { r: 0.45, extra: { map: wood } }));
  top.position.set(0, 1.0, 0); top.castShadow = true; top.receiveShadow = true; scene.add(top);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.93, 2.3), mat(0x2f4a63, { r: 0.6 }));
  cab.position.set(0, 0.47, 0); cab.receiveShadow = true; scene.add(cab);
  S.benchY = 1.07;

  // Breeze
  const drone = makeDrone(); drone.scale.setScalar(0.55); drone.position.set(-2.8, 2.1, 0.6); scene.add(drone);
  S.drone = drone;
  S.update = (dt, t) => {
    drone.userData.tick(dt, t);
    drone.children[0].position.y = Math.sin(t * 2.2) * 0.04;
    for (const c of S.clouds) c.update(dt, t);
    for (const f of S.tickers) f(dt, t);
  };
  S.flyDrone = (to, dur = 1.2) => {
    const p0 = drone.position.clone(), p1 = new THREE.Vector3(...to);
    const yaw0 = drone.rotation.y, yaw1 = Math.atan2(p1.x - p0.x, p1.z - p0.z) * 0.4;
    return tween(dur, k => {
      drone.position.lerpVectors(p0, p1, k);
      drone.position.y += Math.sin(k * Math.PI) * 0.4;
      drone.rotation.y = yaw0 + (yaw1 - yaw0) * Math.sin(k * Math.PI);
      drone.rotation.z = -Math.sin(k * Math.PI) * (p1.x - p0.x) * 0.05;
    });
  };
  return S;
}

// ---------- lab objects ----------
export function makeBalance() {
  const g = new THREE.Group();
  const metal = mat(0xb8c2cc, { r: 0.25, m: 0.85, env: 1.2 });
  const dark = mat(0x34495e, { r: 0.5, m: 0.3 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.7), dark); base.position.y = 0.06; base.castShadow = true; g.add(base);
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.1, 16), metal); pillar.position.y = 0.6; g.add(pillar);
  const pivot = new THREE.Group(); pivot.position.y = 1.15; g.add(pivot);
  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.08), metal); beam.castShadow = true; pivot.add(beam);
  const needle = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.4, 8), mat(0xff5252)); needle.position.y = -0.22; needle.rotation.x = Math.PI; pivot.add(needle);
  const scale = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.02), mat(0xffffff, { r: 0.5 })); scale.position.set(0, 0.8, 0.05); g.add(scale);
  const pans = [];
  for (const s of [-1, 1]) {
    const hang = new THREE.Group(); g.add(hang);
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.06, 32), metal); pan.castShadow = true; pan.receiveShadow = true;
    pan.position.y = -0.55; hang.add(pan);
    const strings = [];
    for (let i = 0; i < 3; i++) {
      const a = i / 3 * Math.PI * 2;
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(a) * 0.38, -0.53, Math.sin(a) * 0.38)]);
      const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0x556677 })); hang.add(line); strings.push(line);
    }
    pans.push({ hang, pan, s });
  }
  g.userData.pans = pans;
  let tilt = 0;
  g.userData.setTilt = (a) => {
    tilt = a; pivot.rotation.z = a;
    for (const p of pans) {
      const x = p.s * 1.05 * Math.cos(a), y = 1.15 + p.s * 1.05 * Math.sin(a);
      p.hang.position.set(x, y, 0);
    }
  };
  g.userData.getTilt = () => tilt;
  g.userData.setTilt(0);
  return g;
}

export function makeBalloon(color = 0xff4d6d) {
  const g = new THREE.Group();
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.2, envMap: E.envMap, envMapIntensity: 1, sheen: 0.3 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 24), m); b.castShadow = true; g.add(b);
  const knot = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.1, 12), m); g.add(knot);
  g.userData.setInflate = (k) => {
    // k 0 = deflated, 1 = full
    const L = (x, y) => x + (y - x) * k;
    b.scale.set(L(0.34, 0.9), L(0.2, 1.1), L(0.3, 0.9));
    b.position.y = 0.5 * b.scale.y;
    knot.position.set(L(0.15, 0), 0.03, 0); knot.rotation.z = L(-Math.PI / 2, Math.PI);
    g.userData.k = k;
  };
  g.userData.setInflate(0);
  return g;
}

export function makeJar(label = '', tint = 0xdfe8ee) {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.8, 32, 1, true), glassMat({ opacity: 0.25 }));
  glass.position.y = 0.4; g.add(glass);
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.32, 32), glassMat({ opacity: 0.35 })); bottom.rotation.x = -Math.PI / 2; bottom.position.y = 0.01; g.add(bottom);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 32), mat(0x3b4b5c, { r: 0.5, m: 0.3 })); lid.position.y = 0.83; lid.castShadow = true; g.add(lid);
  const gas = new GasCloud('vapour', { count: 70, radius: 0.24, size: 0.12, center: [0, 0.4, 0] });
  gas.points.material.color.setHex(tint); gas.points.material.opacity = 0.55; gas.amp = 0.05;
  g.add(gas.points);
  g.userData = { glass, lid, gas };
  if (label) {
    const tag = textPlane(label, { size: 110, w: 256, h: 256, bg: '#ffffff', color: '#1d3557', pw: 0.3 });
    tag.position.set(0, 0.38, 0.33); g.add(tag); g.userData.tag = tag;
  }
  return g;
}

export function makeTestTube(milky = 0) {
  const g = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.75, 20, 1, true), glassMat({ opacity: 0.3 }));
  tube.position.y = 0.42; g.add(tube);
  const bot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), glassMat({ opacity: 0.3 })); bot.position.y = 0.045; g.add(bot);
  const liquidM = new THREE.MeshStandardMaterial({ color: 0xf4fbff, transparent: true, opacity: 0.18, roughness: 0.2, envMap: E.envMap });
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.4, 20), liquidM); liquid.position.y = 0.24; g.add(liquid);
  const lbot = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), liquidM); lbot.position.y = 0.045; g.add(lbot);
  g.userData.setMilky = (k) => { liquidM.opacity = 0.18 + k * 0.72; liquidM.color.setRGB(0.95, 0.97, 1); };
  g.userData.setMilky(milky);
  // bubbles
  const bubbles = [];
  for (let i = 0; i < 10; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }));
    b.visible = false; g.add(b); bubbles.push({ b, p: Math.random() });
  }
  g.userData.bubbling = false;
  g.userData.tick = (dt) => {
    for (const bb of bubbles) {
      bb.b.visible = g.userData.bubbling;
      if (!g.userData.bubbling) continue;
      bb.p = (bb.p + dt * (0.8 + Math.random() * 0.4)) % 1;
      bb.b.position.set(Math.sin(bb.p * 20 + bb.b.id) * 0.03, 0.06 + bb.p * 0.38, Math.cos(bb.p * 17 + bb.b.id) * 0.03);
    }
  };
  return g;
}

export function makeDish() {
  const g = new THREE.Group();
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.12, 40, 1, true), glassMat({ opacity: 0.3 })); dish.position.y = 0.06; g.add(dish);
  const base = new THREE.Mesh(new THREE.CircleGeometry(0.5, 40), glassMat({ opacity: 0.35 })); base.rotation.x = -Math.PI / 2; base.position.y = 0.005; g.add(base);
  const liqM = new THREE.MeshStandardMaterial({ color: 0xf4fbff, transparent: true, opacity: 0.15, roughness: 0.1, envMap: E.envMap, envMapIntensity: 1.5 });
  const liq = new THREE.Mesh(new THREE.CircleGeometry(0.52, 40), liqM); liq.rotation.x = -Math.PI / 2; liq.position.y = 0.07; g.add(liq);
  g.userData.setMilky = (k) => { liqM.opacity = 0.15 + 0.75 * k; };
  return g;
}

// a wooden splinter with a glowing tip; can burst into flame or go out
export function makeSplinter() {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.9, 0.035), mat(0xc79a62, { r: 0.8 })); stick.position.y = 0.45; stick.castShadow = true; g.add(stick);
  const tipM = new THREE.MeshStandardMaterial({ color: 0x331100, emissive: 0xff6a00, emissiveIntensity: 2 });
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), tipM); tip.position.y = 0.0; g.add(tip);
  const tipGlow = glow(0xff7a1a, 0.25, 0.9); tipGlow.position.y = 0.0; g.add(tipGlow);
  const flame = new THREE.Group(); flame.position.y = -0.02; g.add(flame);
  const fcone = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 16), new THREE.MeshBasicMaterial({ color: 0xffc05a, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
  fcone.rotation.x = Math.PI; fcone.position.y = -0.1; flame.add(fcone);
  const fglow = glow(0xffa030, 0.7, 1); fglow.position.y = -0.1; flame.add(fglow);
  flame.visible = false;
  const smoke = [];
  for (let i = 0; i < 8; i++) { const s = glow(0x9aa4ad, 0.12, 0); g.add(s); smoke.push({ s, p: i / 8 }); s.material.blending = THREE.NormalBlending; }
  const st = { glow: 1, flame: 0, smoke: 0 };
  g.userData.state = st;
  g.userData.tick = (dt, t) => {
    tipM.emissiveIntensity = 0.2 + st.glow * (1.8 + Math.sin(t * 9) * 0.4);
    tipGlow.material.opacity = st.glow * 0.9;
    flame.visible = st.flame > 0.02;
    flame.scale.setScalar(st.flame * (1 + Math.sin(t * 23) * 0.08));
    for (const sm of smoke) {
      sm.p = (sm.p + dt * 0.5) % 1;
      // splinter is held tip-down; smoke rises from the tip (local -y is down, but the group may be rotated)
      sm.s.position.set(Math.sin(sm.p * 9) * 0.03, 0.02 + sm.p * 0.5, 0);
      sm.s.scale.setScalar(0.06 + sm.p * 0.25);
      sm.s.material.opacity = st.smoke * (1 - sm.p) * 0.6;
    }
  };
  return g;
}

// 3D pie chart like the one on page 36
export function makePie() {
  const g = new THREE.Group();
  const parts = [
    { key: 'nitrogen', pct: 78.10, show: 78.10, h: 0.35 },
    { key: 'oxygen', pct: 20.90, show: 20.90, h: 0.3 },
    { key: 'co2', pct: 0.03, show: 0.6, h: 0.42 },
    { key: 'rare', pct: 0.96, show: 1.4, h: 0.5 },
  ];
  const total = parts.reduce((a, p) => a + p.show, 0);
  let a0 = 0;
  g.userData.slices = {};
  for (const p of parts) {
    const len = p.show / total * Math.PI * 2;
    const m = new THREE.MeshStandardMaterial({ color: GAS[p.key].color, roughness: 0.35, metalness: 0.05, envMap: E.envMap, emissive: GAS[p.key].color, emissiveIntensity: 0.15 });
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, p.h, 48, 1, false, a0, len), m);
    s.position.y = p.h / 2; s.castShadow = true;
    const mid = a0 + len / 2;
    const off = p.key === 'nitrogen' ? 0 : 0.08;
    const holder = new THREE.Group(); holder.position.set(Math.sin(mid) * off, 0, Math.cos(mid) * off); holder.add(s); g.add(holder);
    holder.scale.y = 0.001; holder.visible = false;
    // small slices get their tags lifted to different heights so they don't overlap
    // tags stacked at different heights so they never overlap, even on a narrow phone
    const at = { nitrogen: [0.75, 0.35, 0.7], oxygen: [-0.75, 0.65, 0.7], co2: [-0.3, 0.95, 0.7], rare: [0.4, 1.25, 0.7] }[p.key];
    const tagAnchor = new THREE.Object3D(); tagAnchor.position.set(at[0] - holder.position.x, at[1], at[2] - holder.position.z); holder.add(tagAnchor);
    g.userData.slices[p.key] = { holder, p, tagAnchor };
    a0 += len;
  }
  g.userData.grow = async (key) => {
    const sl = g.userData.slices[key]; if (!sl) return;
    sl.holder.visible = true;
    await tween(0.8, k => { sl.holder.scale.y = Math.max(0.001, k); }, ease.back);
  };
  g.userData.showAll = () => { for (const k in g.userData.slices) { const sl = g.userData.slices[k]; sl.holder.visible = true; sl.holder.scale.y = 1; } };
  return g;
}

export function makeTank() {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.1, 32, 1, true), glassMat({ opacity: 0.22 })); glass.position.y = 0.6; g.add(glass);
  const capM = mat(0x8fa3b6, { r: 0.3, m: 0.8 });
  const cap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 32), capM); cap1.position.y = 0.04; cap1.castShadow = true; g.add(cap1);
  const cap2 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 32), capM); cap2.position.y = 1.18; g.add(cap2);
  const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 12), capM); valve.position.y = 1.3; g.add(valve);
  g.userData.inside = [];
  g.userData.addGas = (key, n) => {
    const c = new GasCloud(key, { count: n, radius: 0.28, size: 0.09, center: [0, 0.6, 0] });
    c.amp = 0.07;
    // squash into a cylinder shape
    for (let i = 0; i < c.n; i++) { c.home[i * 3 + 1] *= 1.6; }
    g.add(c.points); g.userData.inside.push(c);
    return c;
  };
  return g;
}

// a candle on a small stand; flame strength 0..1 (0 = out, with a wisp of smoke)
export function makeCandle() {
  const g = new THREE.Group();
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.05, 28), mat(0x9aa7b3, { r: 0.3, m: 0.7 }));
  stand.position.y = 0.025; stand.castShadow = true; g.add(stand);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.08, 20), mat(0x9aa7b3, { r: 0.3, m: 0.7 }));
  cup.position.y = 0.09; g.add(cup);
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.42, 24), mat(0xfff6e6, { r: 0.6, extra: { emissive: 0xffa040, emissiveIntensity: 0 } }));
  wax.position.y = 0.33; wax.castShadow = true; g.add(wax);
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 6), mat(0x222222)); wick.position.y = 0.565; g.add(wick);
  const flame = new THREE.Group(); flame.position.y = 0.59; g.add(flame);
  const outer = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
  outer.scale.set(1, 2.6, 1); outer.position.y = 0.06; flame.add(outer);
  const inner = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff4c0, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
  inner.scale.set(1, 2.2, 1); inner.position.y = 0.04; flame.add(inner);
  const blue = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), new THREE.MeshBasicMaterial({ color: 0x4a7dff, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
  blue.position.y = 0.005; flame.add(blue);
  const halo = glow(0xffa040, 0.6, 0.8); halo.position.y = 0.07; flame.add(halo);
  const light = new THREE.PointLight(0xffa040, 3, 3); light.position.y = 0.1; flame.add(light);
  const smoke = [];
  for (let i = 0; i < 10; i++) { const s = glow(0x8f989f, 0.1, 0); s.material.blending = THREE.NormalBlending; s.position.y = 0.6; g.add(s); smoke.push({ s, p: i / 10 }); }
  const st = { flame: 1, smoke: 0 };
  g.userData.state = st;
  g.userData.tick = (dt, t) => {
    const f = st.flame;
    flame.visible = f > 0.02;
    const fl = 1 + Math.sin(t * 17) * 0.06 + Math.sin(t * 31) * 0.04;
    flame.scale.set(0.5 + f * 0.5, (0.35 + f * 0.65) * fl, 0.5 + f * 0.5);
    flame.rotation.z = Math.sin(t * 5) * 0.05 * f;
    halo.material.opacity = 0.8 * f; light.intensity = 3 * f * fl;
    wax.material.emissiveIntensity = 0.12 * f;
    for (const sm of smoke) {
      sm.p = (sm.p + dt * 0.45) % 1;
      sm.s.position.set(Math.sin(sm.p * 8 + t) * 0.04, 0.6 + sm.p * 0.9, 0);
      sm.s.scale.setScalar(0.05 + sm.p * 0.3);
      sm.s.material.opacity = st.smoke * (1 - sm.p) * 0.55;
    }
  };
  return g;
}

// a big glass tumbler, open at the bottom, that can be lowered over a candle
export function makeTumbler(h = 1.15, r = 0.42) {
  const g = new THREE.Group();
  const side = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.92, h, 40, 1, true), glassMat({ opacity: 0.2 }));
  side.position.y = h / 2; g.add(side);
  const top = new THREE.Mesh(new THREE.CircleGeometry(r, 40), glassMat({ opacity: 0.3 })); top.rotation.x = -Math.PI / 2; top.position.y = h; g.add(top);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.92, 0.012, 6, 40), glassMat({ opacity: 0.5 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.006; g.add(rim);
  g.userData = { h, r };
  return g;
}

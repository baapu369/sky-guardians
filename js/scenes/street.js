// Sunny car park for Mission 5: a parked car, a glass house, the Sun's rays and heat rays
import E, { THREE, mat, glassMat, glow, lights, canvasTex, makeDrone, skyDome, cloudPuff, textPlane } from '../engine.js';

export const RAY = {
  infrared: { name: 'Infrared', color: 0xff5a2a, css: '#ff5a2a', amp: 0.16, waves: 7 },
  visible: { name: 'Visible light', color: 0xfff2a8, css: '#fff2a8', amp: 0.1, waves: 14 },
  ultraviolet: { name: 'Ultraviolet', color: 0xb46bff, css: '#b46bff', amp: 0.07, waves: 24 },
  heat: { name: 'Heat rays', color: 0xd9381e, css: '#d9381e', amp: 0.12, waves: 5 },
};

// a wavy ray from a to b that can grow from a towards b (k = 0..1)
export function makeWave(a, b, kind, { radius = 0.035, side = null } = {}) {
  const R = RAY[kind];
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const dir = B.clone().sub(A); const len = dir.length(); dir.normalize();
  const perp = side ? new THREE.Vector3(...side).normalize() : new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 0, 1)).normalize();
  if (perp.lengthSq() < 0.01) perp.set(1, 0, 0);
  const pts = [];
  const n = Math.max(40, Math.round(R.waves * 12 * Math.min(2, len / 6)));
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push(A.clone().addScaledVector(dir, len * t).addScaledVector(perp, Math.sin(t * Math.PI * 2 * R.waves * Math.max(1, len / 8)) * R.amp));
  }
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, radius, 6, false);
  const m = new THREE.MeshBasicMaterial({ color: R.color, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false });
  const mesh = new THREE.Mesh(geo, m);
  const total = geo.index.count;
  mesh.userData.grow = (k) => { mesh.visible = k > 0.001; geo.setDrawRange(0, Math.floor(total * Math.min(1, k) / 3) * 3); };
  mesh.userData.grow(0);
  return mesh;
}

export function buildStreet() {
  const scene = new THREE.Scene();
  const S = { scene, labels: [], clouds: [], tickers: [], waves: [] };
  scene.add(skyDome(0x3f8fe0, 0xe6f3ff, 300));
  scene.fog = new THREE.Fog(0xe6f3ff, 45, 160);
  const L = lights(scene, { sunPos: [-9, 15, 7], shadowSize: 10, sun: 2.8, hemi: 0.8, sky: 0xd6ecff, ground: 0x6b6b6b });
  // the Sun
  const sun = new THREE.Group(); sun.position.set(-11, 14, -9); scene.add(sun);
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(1.4, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff3b0, toneMapped: false })));
  sun.add(glow(0xffe08a, 8, 0.95));
  S.sun = sun;
  for (const [x, y, z, s] of [[14, 16, -40, 3], [-25, 18, -50, 3.5]]) { const c = cloudPuff(s); c.position.set(x, y, z); scene.add(c); }
  // ozone shield high up (thin violet sheet)
  const shield = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ color: 0xb46bff, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false }));
  shield.rotation.x = -Math.PI / 2; shield.position.y = 10; scene.add(shield); S.shield = shield;

  // ground: asphalt car park with lines, grass beyond
  const asphalt = canvasTex(512, 512, (g) => {
    g.fillStyle = '#5b5f63'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? 30 : 140},${Math.random() < 0.5 ? 30 : 140},${Math.random() < 0.5 ? 30 : 140},.18)`; g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
  });
  asphalt.wrapS = asphalt.wrapT = THREE.RepeatWrapping; asphalt.repeat.set(4, 4);
  const lot = new THREE.Mesh(new THREE.PlaneGeometry(24, 14), mat(0xffffff, { r: 0.9, extra: { map: asphalt } }));
  lot.rotation.x = -Math.PI / 2; lot.receiveShadow = true; scene.add(lot);
  const grass = new THREE.Mesh(new THREE.CircleGeometry(90, 40), mat(0x6aa44e, { r: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.01; grass.receiveShadow = true; scene.add(grass);
  const lineM = new THREE.MeshBasicMaterial({ color: 0xf4f4f4 });
  for (const x of [-4.5, -1.5, 1.5, 4.5]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 4.5), lineM); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.005, 0.2); scene.add(l); }

  // ---- the car ----
  const car = makeCar(); scene.add(car); S.car = car;

  // ---- glass house (right) ----
  const gh = makeGlassHouse(); gh.position.set(7.2, 0, -1.2); gh.rotation.y = -0.35; scene.add(gh); S.glasshouse = gh;
  const sign = textPlane('GLASS HOUSE', { size: 56, bg: '#2f7a3a', color: '#ffffff', w: 512, h: 96, pw: 2.2 }); sign.position.set(0, 3.25, 1.62); gh.add(sign);

  // Breeze
  const drone = makeDrone(); drone.scale.setScalar(0.6); drone.position.set(-2.6, 2.6, 2.6); scene.add(drone);
  S.drone = drone;
  S.update = (dt, t) => {
    drone.userData.tick(dt, t);
    drone.children[0].position.y = Math.sin(t * 2.2) * 0.04;
    for (const c of S.clouds) c.update(dt, t);
    for (const f of S.tickers) f(dt, t);
    for (const w of S.waves) if (w.visible) w.material.opacity = 0.8 + Math.sin(t * 6 + w.id) * 0.15;
  };
  S.addWave = (a, b, kind, o) => { const w = makeWave(a, b, kind, o); scene.add(w); S.waves.push(w); return w; };
  S.hideWaves = () => S.waves.forEach(w => w.userData.grow(0));
  return S;
}

function makeCar() {
  const car = new THREE.Group();
  const paint = mat(0xd9342b, { r: 0.25, m: 0.4, env: 1.3 });
  const dark = mat(0x202833, { r: 0.6 });
  const chrome = mat(0xdfe6ec, { r: 0.15, m: 0.9, env: 1.5 });
  const lower = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.75, 1.9), paint); lower.position.y = 0.72; lower.castShadow = true; lower.receiveShadow = true; car.add(lower);
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 1.86), paint); hood.position.set(1.55, 1.12, 0); hood.rotation.z = -0.08; car.add(hood);
  // cabin frame: roof and pillars, glass panes
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.09, 1.7), paint); roof.position.set(-0.35, 1.95, 0); roof.castShadow = true; car.add(roof);
  for (const [x, z, rz] of [[0.95, 0.8, 0.55], [0.95, -0.8, 0.55], [-1.42, 0.8, -0.35], [-1.42, -0.8, -0.35], [-0.35, 0.82, 0], [-0.35, -0.82, 0]]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.07), paint); p.position.set(x, 1.52, z); p.rotation.z = rz; car.add(p);
  }
  const glass = glassMat({ opacity: 0.32, color: 0xbfe6ff });
  const windscreen = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.0), glass); windscreen.position.set(1.0, 1.53, 0); windscreen.rotation.set(0, Math.PI / 2, 0); windscreen.rotateX(-0.57); car.add(windscreen);
  const rear = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.95), glass); rear.position.set(-1.5, 1.52, 0); rear.rotation.set(0, -Math.PI / 2, 0); rear.rotateX(-0.36); car.add(rear);
  const sideF = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 0.86), glass); sideF.position.set(-0.27, 1.53, 0.84); car.add(sideF);
  const sideB = sideF.clone(); sideB.position.z = -0.84; car.add(sideB);
  car.userData.glass = [windscreen, rear, sideF, sideB];
  // seats and dashboard inside (glow when hot)
  const seatM = new THREE.MeshStandardMaterial({ color: 0x3a3f47, roughness: 0.8, emissive: 0xff4a1a, emissiveIntensity: 0, envMap: E.envMap });
  for (const [x, z] of [[0.2, 0.42], [0.2, -0.42], [-0.9, 0.42], [-0.9, -0.42]]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.2, 0.6), seatM); s.position.set(x, 1.15, z); car.add(s);
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.6, 0.6), seatM); b.position.set(x - 0.28, 1.45, z); car.add(b);
  }
  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 1.7), seatM); dash.position.set(0.85, 1.18, 0); car.add(dash);
  car.userData.setHeat = (k) => { seatM.emissiveIntensity = 0.9 * k; };
  const heatGlow = glow(0xff5a2a, 3.2, 0); heatGlow.position.set(-0.3, 1.45, 0); car.add(heatGlow); car.userData.heatGlow = heatGlow;
  // wheels
  for (const [x, z] of [[1.35, 0.95], [1.35, -0.95], [-1.35, 0.95], [-1.35, -0.95]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.28, 24), dark); w.rotation.x = Math.PI / 2; w.position.set(x, 0.38, z); w.castShadow = true; car.add(w);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.3, 16), chrome); hub.rotation.x = Math.PI / 2; hub.position.set(x, 0.38, z); car.add(hub);
  }
  for (const z of [0.6, -0.6]) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff6d0 })); h.position.set(2.1, 0.85, z); h.scale.set(0.4, 1, 1); car.add(h); }
  return car;
}

function makeGlassHouse() {
  const g = new THREE.Group();
  const frameM = mat(0xf2f5f7, { r: 0.3, m: 0.5 });
  const W = 3.2, D = 3, H = 2.2, R = 1.0;
  const base = new THREE.Mesh(new THREE.BoxGeometry(W + 0.2, 0.25, D + 0.2), mat(0x9b8f80, { r: 0.9 })); base.position.y = 0.12; base.receiveShadow = true; g.add(base);
  const glass = glassMat({ opacity: 0.22, color: 0xcff2ff });
  const wall = (w, h, x, y, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glass); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); };
  wall(W, H, 0, 0.25 + H / 2, D / 2, 0); wall(W, H, 0, 0.25 + H / 2, -D / 2, 0); wall(D, H, W / 2, 0.25 + H / 2, 0, Math.PI / 2); wall(D, H, -W / 2, 0.25 + H / 2, 0, Math.PI / 2);
  const slope = Math.hypot(W / 2, R);
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(slope, D), glass); r.position.set(s * W / 4, 0.25 + H + R / 2, 0); r.rotation.set(-Math.PI / 2, 0, 0); r.rotateY(s * -Math.atan2(R, W / 2)); g.add(r); }
  const bar = (len, x, y, z, rx = 0, ry = 0, rz = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, len, 0.05), frameM); b.position.set(x, y, z); b.rotation.set(rx, ry, rz); g.add(b); };
  for (const x of [-W / 2, 0, W / 2]) for (const z of [-D / 2, D / 2]) bar(H, x, 0.25 + H / 2, z);
  for (const z of [-D / 2, D / 2]) { bar(W, 0, 0.25 + H, z, 0, 0, Math.PI / 2); for (const s of [-1, 1]) bar(slope, s * W / 4, 0.25 + H + R / 2, z, 0, 0, s * (Math.PI / 2 - Math.atan2(R, W / 2))); }
  bar(D, 0, 0.25 + H + R, 0, Math.PI / 2);
  // plants in pots
  const pot = mat(0xb5562f, { r: 0.8 }), leaf = mat(0x3f9a3a, { r: 0.7 }), fruit = mat(0xff8a1a, { r: 0.4 }), flower = mat(0xff5fa2, { r: 0.5 });
  const plants = new THREE.Group(); g.add(plants);
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Group(); p.position.set(-1.1 + (i % 3) * 1.1, 0.25, -0.6 + Math.floor(i / 3) * 1.2); plants.add(p);
    const pt = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.3, 14), pot); pt.position.y = 0.15; pt.castShadow = true; p.add(pt);
    for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), leaf); l.position.set((Math.random() - 0.5) * 0.3, 0.45 + k * 0.14, (Math.random() - 0.5) * 0.3); l.scale.set(1, 0.7, 1); p.add(l); }
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), i % 2 ? fruit : flower); f.position.set(0.12, 0.85, 0.12); p.add(f);
  }
  g.userData.plants = plants;
  const warm = glow(0xff7a3a, 4, 0); warm.position.y = 1.4; g.add(warm); g.userData.warm = warm;
  return g;
}

// Earth from space, and a tall "sky column" from the ground up to the ozone layer
import E, { THREE, mat, glow, lights, canvasTex, makeDrone, addLabel, skyDome, cloudPuff, GAS, glowTexture } from '../engine.js';

function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

export function buildGlobe() {
  const scene = new THREE.Scene();
  const S = { scene, labels: [] };
  scene.background = new THREE.Color(0x030914);
  // stars
  const sg = new THREE.BufferGeometry(); const sp = [];
  for (let i = 0; i < 1500; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(300 + Math.random() * 200); sp.push(v.x, v.y, v.z); }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.2, sizeAttenuation: false })));
  scene.add(new THREE.AmbientLight(0x334466, 0.6));
  const sunL = new THREE.DirectionalLight(0xffffff, 3); sunL.position.set(-10, 3, 6); scene.add(sunL);

  const R = rnd(7);
  const earthTex = canvasTex(2048, 1024, (g, w, h) => {
    const sea = g.createLinearGradient(0, 0, 0, h);
    sea.addColorStop(0, '#0d3b66'); sea.addColorStop(0.5, '#1565a8'); sea.addColorStop(1, '#0d3b66');
    g.fillStyle = sea; g.fillRect(0, 0, w, h);
    const land = ['#3f7d3a', '#5b8f3e', '#8a7a4a', '#4c8a43', '#a48d5a'];
    for (let c = 0; c < 9; c++) {
      const cx = R() * w, cy = h * 0.2 + R() * h * 0.6, sz = 80 + R() * 200;
      for (let i = 0; i < 70; i++) {
        g.fillStyle = land[Math.floor(R() * land.length)];
        g.beginPath(); g.ellipse(cx + (R() - .5) * sz * 2.4, cy + (R() - .5) * sz * 1.2, 20 + R() * sz * 0.5, 14 + R() * sz * 0.35, R() * 3, 0, Math.PI * 2); g.fill();
      }
    }
    g.fillStyle = '#eef6ff'; g.fillRect(0, 0, w, 50); g.fillRect(0, h - 60, w, 60);
  });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(3, 64, 48), new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.8, metalness: 0 }));
  scene.add(earth);
  const cloudTex = canvasTex(1024, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.08 + R() * 0.25})`; g.beginPath(); g.ellipse(R() * w, R() * h, 10 + R() * 60, 5 + R() * 18, 0, 0, Math.PI * 2); g.fill(); }
  });
  const cl = new THREE.Mesh(new THREE.SphereGeometry(3.04, 64, 48), new THREE.MeshStandardMaterial({ map: cloudTex, transparent: true, depthWrite: false }));
  scene.add(cl);
  // atmosphere shell
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(3.35, 64, 48), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
    uniforms: { c: { value: new THREE.Color(0x4fb4ff) }, k: { value: 1 } },
    vertexShader: 'varying vec3 n; varying vec3 v; void main(){ n = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.0); v = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 c; uniform float k; varying vec3 n; varying vec3 v; void main(){ float f = pow(1.0 - abs(dot(n, v)), 2.2); gl_FragColor = vec4(c, f*1.4*k); }',
  }));
  scene.add(atmo);
  const atmoInner = new THREE.Mesh(new THREE.SphereGeometry(3.12, 64, 48), new THREE.MeshBasicMaterial({ color: 0x6fc8ff, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(atmoInner);
  // sun and rays
  const sun = glow(0xfff3c4, 9, 1); sun.position.set(-16, 4, -6); scene.add(sun);
  const rays = new THREE.Group(); scene.add(rays);
  for (let i = 0; i < 9; i++) {
    const y = -1.6 + i * 0.4;
    const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 10, 6), new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0xb46bff : 0xffe08a, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending }));
    ray.rotation.z = Math.PI / 2; ray.position.set(-8.4, y, 0.6); ray.userData.y = y; ray.userData.uv = i % 3 === 0; rays.add(ray);
  }
  rays.visible = false;
  S.rays = rays;
  // sphere anchors for labels
  const anchor = (x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); earth.add(o); return o; };
  S.tags = {
    atmosphere: addLabel(S, (() => { const o = new THREE.Object3D(); o.position.set(0, 3.45, 0); scene.add(o); return o; })(), 'Atmosphere: air'),
    hydrosphere: addLabel(S, anchor(2.4, -0.6, 1.7), 'Hydrosphere: water'),
    lithosphere: addLabel(S, anchor(1.2, 1.3, 2.4), 'Lithosphere: land'),
    biosphere: addLabel(S, anchor(-1.5, 0.3, 2.6), 'Biosphere: living things'),
  };
  Object.values(S.tags).forEach(t => t.show(false));
  S.atmo = atmo; S.earth = earth;
  S.update = (dt, t) => {
    earth.rotation.y += dt * 0.08; cl.rotation.y += dt * 0.1;
    if (rays.visible) {
      for (const r of rays.children) {
        // ultraviolet rays (purple) stop at the atmosphere; the others reach the surface
        const y = r.userData.y, z = 0.6, R = r.userData.uv ? 3.35 : 3.0;
        const xs = -13, xe = -Math.sqrt(Math.max(0.01, R * R - y * y - z * z));
        r.scale.y = (xe - xs) / 10; r.position.x = (xs + xe) / 2;
        r.material.opacity = 0.55 + Math.sin(t * 6 + y * 3) * 0.25;
      }
    }
  };
  S.onEnter = () => { E.camera.position.set(0, 1.5, 11); E.camera.userData.look.set(0, 0, 0); E.camera.lookAt(0, 0, 0); };
  return S;
}

// ---------------- the sky column ----------------
export const KM = 1; // 1 world unit = 1 km in the column
export function buildColumn() {
  const scene = new THREE.Scene();
  const S = { scene, labels: [], clouds: [] };
  scene.background = new THREE.Color(0x8cc8ff);
  scene.fog = new THREE.Fog(0x8cc8ff, 30, 90);
  const L = lights(scene, { sunPos: [12, 30, 10], shadowSize: 20, sun: 2.2 });
  // ground
  const groundTex = canvasTex(512, 512, (g) => {
    g.fillStyle = '#5c8f3a'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${60 + Math.random() * 60},${110 + Math.random() * 60},${40 + Math.random() * 30},.5)`; g.fillRect(Math.random() * 512, Math.random() * 512, 6 + Math.random() * 30, 6 + Math.random() * 30); }
  });
  groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping; groundTex.repeat.set(8, 8);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), mat(0xffffff, { r: 0.9, extra: { map: groundTex } }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(80, 200), mat(0x1f6fb0, { r: 0.15, m: 0.1, env: 1.3 }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(-50, 0.01, 0); scene.add(sea);
  // hills and trees
  for (let i = 0; i < 40; i++) {
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.4, 6), mat(0x6b4a2b)); trunk.position.y = 0.2; t.add(trunk);
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.8, 8), mat(0x2f7d32)); crown.position.y = 0.7; t.add(crown);
    t.position.set((Math.random() - 0.5) * 30, 0, -4 - Math.random() * 20); t.scale.setScalar(1 + Math.random()); scene.add(t);
  }
  // altitude ruler
  const ruler = new THREE.Group(); ruler.position.set(2.2, 0, 0); scene.add(ruler);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 25, 8), mat(0xffffff, { r: 0.4, m: 0.3 })); pole.position.y = 12.5; ruler.add(pole);
  for (let km = 0; km <= 25; km++) {
    const tick = new THREE.Mesh(new THREE.BoxGeometry(km % 5 === 0 ? 0.5 : 0.25, 0.04, 0.04), mat(0xffffff));
    tick.position.set(0.2, km, 0); ruler.add(tick);
    if (km % 5 === 0) { const a = new THREE.Object3D(); a.position.set(0.6, km, 0); ruler.add(a); addLabel(S, a, `${km} km`, 0.15); }
  }
  // gas particles: density falls with height (most of the air is in the lowest 15 km)
  const count = 1800;
  const pos = [], col = [];
  const cN = new THREE.Color(GAS.nitrogen.color), cO = new THREE.Color(GAS.oxygen.color), cR = new THREE.Color(GAS.rare.color);
  for (let i = 0; i < count; i++) {
    const h = -Math.log(1 - Math.random() * 0.96) * 6.5; // exponential fall-off
    if (h > 25) continue;
    pos.push((Math.random() - 0.5) * 6, h, (Math.random() - 0.5) * 6 - 1);
    const r = Math.random(); const c = r < 0.78 ? cN : r < 0.99 ? cO : cR;
    col.push(c.r, c.g, c.b);
  }
  const ag = new THREE.BufferGeometry();
  ag.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  ag.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const air = new THREE.Points(ag, new THREE.PointsMaterial({ size: 0.13, map: glowTexture(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(air);
  // water vapour: only below 10 to 12 km
  const vp = [];
  for (let i = 0; i < 500; i++) {
    let h = Math.pow(Math.random(), 1.6) * 12;
    if (h > 10 && Math.random() < (h - 10) / 2) h = Math.random() * 10;
    vp.push((Math.random() - 0.5) * 6, h, (Math.random() - 0.5) * 6 - 1);
  }
  const vg = new THREE.BufferGeometry(); vg.setAttribute('position', new THREE.Float32BufferAttribute(vp, 3));
  const vapour = new THREE.Points(vg, new THREE.PointsMaterial({ size: 0.16, color: 0xffffff, map: glowTexture(), transparent: true, depthWrite: false, opacity: 0.9, blending: THREE.AdditiveBlending }));
  scene.add(vapour); S.vapour = vapour;
  // clouds low down
  for (let i = 0; i < 8; i++) { const c = cloudPuff(0.5 + Math.random() * 0.6); c.position.set((Math.random() - 0.5) * 14, 2 + Math.random() * 5, -3 - Math.random() * 6); scene.add(c); }
  // ozone band 16 to 23+ km (thickest about 23 km)
  const ozM = new THREE.MeshBasicMaterial({ color: 0xb46bff, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const oz = new THREE.Mesh(new THREE.BoxGeometry(14, 9, 8), ozM); oz.position.set(0, 20.5, -1); scene.add(oz); S.ozone = oz;
  const ozCore = new THREE.Mesh(new THREE.BoxGeometry(14, 1.2, 8), new THREE.MeshBasicMaterial({ color: 0xb46bff, transparent: true, opacity: 0.25, depthWrite: false }));
  ozCore.position.set(0, 23, -1); scene.add(ozCore);
  const ozP = []; for (let i = 0; i < 300; i++) { const h = 16 + Math.abs((Math.random() + Math.random() + Math.random()) / 3 - 0.5) * 2 * 0 + Math.random() * 9; ozP.push((Math.random() - 0.5) * 6, h, (Math.random() - 0.5) * 6 - 1); }
  const ozg = new THREE.BufferGeometry(); ozg.setAttribute('position', new THREE.Float32BufferAttribute(ozP, 3));
  scene.add(new THREE.Points(ozg, new THREE.PointsMaterial({ size: 0.14, color: GAS.ozone.color, map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
  // markers
  const mk = (h, text, color = 0xffffff) => {
    const line = new THREE.Mesh(new THREE.BoxGeometry(7, 0.03, 0.03), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 }));
    line.position.set(-0.6, h, 0.6); scene.add(line);
    const a = new THREE.Object3D(); a.position.set(-1.6, h, 0.6); scene.add(a);
    return addLabel(S, a, text, 0.12);
  };
  S.marks = {
    vapour: mk(11, 'Water vapour absent above 10 to 12 km', 0xdff6ff),
    thick: mk(15, '15 km: the atmosphere is thickest below here', 0x7fd8ff),
    oz16: mk(16, '16 km: Sun\'s rays turn oxygen into ozone', 0xd3a6ff),
    oz23: mk(23, '23 km: ozone layer thickest', 0xd3a6ff),
  };
  Object.values(S.marks).forEach(m => m.show(false));
  // Breeze
  const drone = makeDrone(); drone.scale.setScalar(0.6); drone.position.set(0, 0.6, 0.6); scene.add(drone); S.drone = drone;
  addLabel(S, drone, 'Breeze', 0.45);
  const skyLow = new THREE.Color(0x8cc8ff), skyHigh = new THREE.Color(0x0b1838);
  S.follow = true;
  S.update = (dt, t) => {
    drone.userData.tick(dt, t);
    const h = drone.position.y;
    const k = Math.min(1, h / 26);
    scene.background.copy(skyLow).lerp(skyHigh, k);
    scene.fog.color.copy(scene.background);
    if (S.follow) {
      const k2 = E.fit || 1;
      const want = new THREE.Vector3(0.4, h + 0.9, 0.6 + 6 * k2);
      E.camera.position.lerp(want, Math.min(1, dt * 3));
      E.camera.userData.look.lerp(new THREE.Vector3(0, h + 0.2, 0), Math.min(1, dt * 4));
      E.camera.lookAt(E.camera.userData.look);
    }
    if (S.tick) S.tick(dt, t);
  };
  return S;
}

// amount of water vapour (0..1) at a height in km, matching the column above
export function vapourAt(h) { if (h <= 10) return Math.max(0.05, 1 - h / 11); if (h >= 12) return 0; return (12 - h) / 2 * 0.09; }
// rough share of air particles above a height (for the air-density bar)
export function airAt(h) { return Math.exp(-h / 6.5); }

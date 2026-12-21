// The Sky Station hub: glass dome above the clouds, Balance Meter wall and mission gates
import E, { THREE, mat, glassMat, glow, skyDome, cloudPuff, lights, makeDrone, canvasTex, roundRect, addLabel, textPlane } from '../engine.js';
import { readInput } from '../controls.js';
import { droneHum } from '../audio.js';
import { MISSIONS } from '../data/missions.js';

export function buildHub() {
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xbfe2ff, 60, 260);
  const S = { scene, labels: [], gates: [], panels: [], onGate: null, nearGate: null, flying: true };
  scene.add(skyDome(0x2f7fd8, 0xe6f4ff));
  const L = lights(scene, { sunPos: [10, 18, 8], shadowSize: 16, sun: 2.4, hemi: 1.0 });

  // sea of clouds below the station
  const clouds = new THREE.Group(); scene.add(clouds);
  for (let i = 0; i < 46; i++) {
    const c = cloudPuff(2 + Math.random() * 3);
    const a = Math.random() * Math.PI * 2, r = 22 + Math.random() * 110;
    c.position.set(Math.cos(a) * r, -10 - Math.random() * 10, Math.sin(a) * r);
    clouds.add(c);
  }
  for (let i = 0; i < 10; i++) {
    const c = cloudPuff(1.5 + Math.random() * 2);
    const a = Math.random() * Math.PI * 2, r = 40 + Math.random() * 60;
    c.position.set(Math.cos(a) * r, 8 + Math.random() * 20, Math.sin(a) * r);
    clouds.add(c);
  }
  const sun = glow(0xfff1c4, 60, 0.9); sun.position.set(80, 70, -160); scene.add(sun);

  // station deck
  const deckTex = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#d9e3ec'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(40,90,140,.25)'; g.lineWidth = 3;
    for (let r = 60; r < 512; r += 60) { g.beginPath(); g.arc(512, 512, r, 0, Math.PI * 2); g.stroke(); }
    for (let a = 0; a < 16; a++) { g.beginPath(); g.moveTo(512, 512); g.lineTo(512 + Math.cos(a / 16 * Math.PI * 2) * 512, 512 + Math.sin(a / 16 * Math.PI * 2) * 512); g.stroke(); }
    g.fillStyle = 'rgba(63,224,255,.35)'; g.beginPath(); g.arc(512, 512, 70, 0, Math.PI * 2); g.fill();
  });
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(14, 13.2, 0.6, 64), [mat(0x8da3b8, { r: 0.4, m: 0.5 }), mat(0xffffff, { r: 0.35, m: 0.1, extra: { map: deckTex } }), mat(0x8da3b8)]);
  deck.position.y = -0.3; deck.receiveShadow = true; scene.add(deck);
  const under = new THREE.Mesh(new THREE.ConeGeometry(13, 6, 48, 1, true), mat(0x6f8496, { r: 0.5, m: 0.6, extra: { side: THREE.DoubleSide } }));
  under.rotation.x = Math.PI; under.position.y = -3.6; scene.add(under);
  for (let i = 0; i < 3; i++) { const g = glow(0x6fe7ff, 3, 0.8); g.position.set(Math.cos(i * 2.1) * 5, -6.5, Math.sin(i * 2.1) * 5); scene.add(g); }

  // glass dome with ribs
  const dome = new THREE.Mesh(new THREE.SphereGeometry(14, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), glassMat({ opacity: 0.1 }));
  scene.add(dome);
  const ribM = mat(0xe8eef4, { r: 0.3, m: 0.6 });
  for (let i = 0; i < 12; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(14, 0.06, 6, 48, Math.PI / 2), ribM);
    const holder = new THREE.Group(); holder.rotation.y = i / 12 * Math.PI * 2; holder.add(rib);
    scene.add(holder);
  }
  const ringR = new THREE.Mesh(new THREE.TorusGeometry(14, 0.12, 8, 96), ribM); ringR.rotation.x = Math.PI / 2; ringR.position.y = 0.05; scene.add(ringR);

  // Balance Meter wall
  const wall = new THREE.Group(); wall.position.set(0, 0, -9.5); scene.add(wall);
  const board = new THREE.Mesh(new THREE.BoxGeometry(13, 5.6, 0.4), mat(0x24384d, { r: 0.4, m: 0.5 }));
  board.position.y = 3.2; board.castShadow = true; board.receiveShadow = true; wall.add(board);
  const title = textPlane('BALANCE METER', { size: 80, w: 1024, h: 128, pw: 6, color: '#bff3ff' }); title.position.set(0, 5.55, 0.22); wall.add(title);
  for (let i = 0; i < 10; i++) {
    const m = MISSIONS[i];
    const col = i % 5, row = Math.floor(i / 5);
    const tex = canvasTex(512, 300, () => {});
    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.75, 0.12), [mat(0x1a2a3a), mat(0x1a2a3a), mat(0x1a2a3a), mat(0x1a2a3a),
      new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.6 }), mat(0x1a2a3a)]);
    panel.position.set(-4.9 + col * 2.45, 4.05 - row * 1.95, 0.26);
    wall.add(panel);
    S.panels.push({ panel, tex, m });
  }
  const crown = textPlane('★ GRAND CHALLENGE ★', { size: 64, w: 1024, h: 110, pw: 5.2, color: '#ffd23f' }); crown.position.set(0, 6.45, 0.22); wall.add(crown);
  S.drawPanels = (progress) => {
    crown.material.opacity = progress[11]?.done ? 1 : 0.18;
    for (const p of S.panels) {
      const st = progress[p.m.id] || {};
      const lit = !!st.done;
      const c = p.tex.image, g = c.getContext('2d');
      g.clearRect(0, 0, 512, 300);
      const grd = g.createLinearGradient(0, 0, 0, 300);
      if (lit) { grd.addColorStop(0, '#36d6ff'); grd.addColorStop(1, '#0f7fb0'); } else { grd.addColorStop(0, '#2b3c4f'); grd.addColorStop(1, '#1a2633'); }
      g.fillStyle = grd; roundRect(g, 6, 6, 500, 288, 30); g.fill();
      g.fillStyle = lit ? '#03192d' : '#8fa6bd';
      g.font = '800 52px "Exo 2", sans-serif'; g.textAlign = 'center';
      g.fillText(p.m.panel, 256, 120);
      g.font = '700 36px "Nunito", sans-serif';
      g.fillText(lit ? '' : (p.m.built ? 'Not yet repaired' : 'Coming soon'), 256, 190);
      if (lit) { // stars
        for (let s = 0; s < 3; s++) drawStar(g, 186 + s * 70, 205, 28, s < (st.stars || 0) ? '#ffd23f' : 'rgba(3,25,45,.35)');
      }
      p.tex.needsUpdate = true;
      p.panel.material[4].emissiveIntensity = lit ? 1.0 : 0.35;
    }
  };

  // hangar alcove (decor)
  const hangar = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 3), mat(0x506477, { r: 0.4, m: 0.5 }));
  hangar.position.set(-10.2, 1.5, 2); hangar.rotation.y = 0.9; hangar.castShadow = true; scene.add(hangar);
  const hdoor = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.2), new THREE.MeshStandardMaterial({ color: 0x0b1a28, emissive: 0x0e4a66, emissiveIntensity: 0.6 }));
  hdoor.position.set(-9.0, 1.2, 2.9); hdoor.rotation.y = 0.9; scene.add(hdoor);

  // mission gates
  for (let i = 0; i < MISSIONS.length; i++) {
    const m = MISSIONS[i];
    // Missions 1 to 10 in an arc; the Grand Challenge stands apart on the right
    const a = (i < 10 ? -60 + i * (120 / 9) : 80) * Math.PI / 180;
    const x = Math.sin(a) * 8.2, z = -5.2 + (1 - Math.cos(a)) * 6.5;
    const g = new THREE.Group(); g.position.set(x, 0, z); g.lookAt(0, 0, 4); scene.add(g);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.12, 32), mat(0x9fb3c6, { r: 0.3, m: 0.6 }));
    pad.position.y = 0.06; pad.receiveShadow = true; g.add(pad);
    const ringMat = new THREE.MeshStandardMaterial({ color: 0x3fe0ff, emissive: 0x3fe0ff, emissiveIntensity: 1.2, roughness: 0.3, metalness: 0.2 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.08, 12, 48), ringMat);
    ring.position.y = 1.3; ring.castShadow = true; g.add(ring);
    const num = textPlane(String(m.id), { size: 90, w: 256, h: 256, pw: 0.9, color: '#ffffff' });
    num.position.y = 1.3; g.add(num);
    const halo = glow(0x3fe0ff, 2.6, 0.35); halo.position.y = 1.3; g.add(halo);
    if (i >= 10) g.scale.setScalar(1.25);
    g.userData.onPick = () => S.onGate && S.onGate(m);
    const lbl = addLabel(S, ring, `${m.id} ${m.title}`, 1.15);
    S.gates.push({ g, ring, ringMat, halo, m, lbl, num });
  }
  S.drawGates = (progress, isOpen) => {
    for (const G of S.gates) {
      const done = progress[G.m.id]?.done, open = isOpen(G.m);
      const c = done ? 0xffc93c : open ? 0x3fe0ff : 0x55697d;
      G.ringMat.color.setHex(c); G.ringMat.emissive.setHex(c); G.ringMat.emissiveIntensity = open || done ? 1.3 : 0.15;
      G.halo.material.color.setHex(c); G.halo.material.opacity = open || done ? 0.4 : 0.05;
      G.open = open;
      G.lbl.el.classList.toggle('warn', !open);
      G.lbl.show(open || G === S.nearGate);
    }
  };

  // Breeze
  const drone = makeDrone(); drone.position.set(0, 1.6, 4.5); scene.add(drone);
  const shadowDisc = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18, depthWrite: false }));
  shadowDisc.rotation.x = -Math.PI / 2; shadowDisc.position.y = 0.02; scene.add(shadowDisc);
  S.drone = drone;
  addLabel(S, drone, 'Breeze', 0.6);
  const vel = new THREE.Vector3();
  let heading = Math.PI; // facing -z
  const camPos = new THREE.Vector3(0, 4, 11), camLook = new THREE.Vector3(0, 1.5, 0);

  S.onEnter = () => {
    E.camera.position.copy(camPos); E.camera.userData.look.copy(camLook); E.camera.lookAt(camLook);
    droneHum.start();
  };
  S.leave = () => droneHum.stop();
  S.resetDrone = () => { drone.position.set(0, 1.6, 4.5); vel.set(0, 0, 0); heading = Math.PI; };

  S.update = (dt, t) => {
    clouds.rotation.y += dt * 0.004;
    drone.userData.tick(dt, t);
    for (const G of S.gates) { G.ring.rotation.z = Math.sin(t * 0.8 + G.m.id) * 0.15; G.num.lookAt(E.camera.position); }
    const inp = S.flying ? readInput() : { x: 0, y: 0, z: 0 };
    const acc = new THREE.Vector3(inp.x, inp.y * 0.8, inp.z).multiplyScalar(14);
    vel.addScaledVector(acc, dt); vel.multiplyScalar(Math.pow(0.04, dt));
    drone.position.addScaledVector(vel, dt);
    drone.position.y = THREE.MathUtils.clamp(drone.position.y, 0.7, 6);
    const r = Math.hypot(drone.position.x, drone.position.z);
    if (r > 12) { drone.position.x *= 12 / r; drone.position.z *= 12 / r; }
    if (drone.position.z < -8.4) drone.position.z = -8.4;
    const sp = Math.hypot(vel.x, vel.z);
    if (sp > 0.3) heading = Math.atan2(vel.x, vel.z);
    drone.rotation.y += ((heading - drone.rotation.y + Math.PI * 3) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 4);
    drone.rotation.z = THREE.MathUtils.lerp(drone.rotation.z, -vel.x * 0.06, 0.1);
    drone.rotation.x = THREE.MathUtils.lerp(drone.rotation.x, vel.z * 0.06, 0.1);
    const bob = Math.sin(t * 2.2) * 0.04;
    drone.children[0].position.y = bob;
    shadowDisc.position.x = drone.position.x; shadowDisc.position.z = drone.position.z;
    shadowDisc.material.opacity = 0.25 - drone.position.y * 0.025;
    droneHum.set(Math.min(1, sp / 6 + (drone.position.y - 0.7) / 12));
    // camera follow
    const want = new THREE.Vector3(drone.position.x * 0.6, drone.position.y + 2.6, drone.position.z + 6.5);
    const k = Math.min(1.45, E.fit || 1); // stay inside the dome on tall phone screens
    want.sub(drone.position).multiplyScalar(k).add(drone.position);
    if (want.length() > 12.6) want.setLength(12.6); // never past the glass ribs
    E.camera.position.lerp(want, Math.min(1, dt * 2.5));
    const lookAt = new THREE.Vector3(drone.position.x * 0.8, drone.position.y + 0.3, drone.position.z - 3);
    E.camera.userData.look.lerp(lookAt, Math.min(1, dt * 3));
    E.camera.lookAt(E.camera.userData.look);
    // nearest gate
    let best = null, bd = 2.0;
    for (const G of S.gates) {
      const p = new THREE.Vector3(); G.ring.getWorldPosition(p);
      const d = p.distanceTo(drone.position);
      if (d < bd) { bd = d; best = G; }
    }
    if (best !== S.nearGate) {
      const prev = S.nearGate; S.nearGate = best;
      if (prev) prev.lbl.show(prev.open);
      if (best) best.lbl.show(true);
      S.onNear && S.onNear(best ? best.m : null);
    }
  };
  return S;
}

export function drawStar(g, cx, cy, r, color) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + i * Math.PI / 5;
    g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  g.closePath(); g.fillStyle = color; g.fill();
}

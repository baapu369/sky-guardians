// Mission 7 scene: the sky column with thin spots in the ozone layer, rays from the Sun,
// a beach below, ozone and oxygen molecules, and Lord Ultra above the layer.
import E, { THREE, mat, glow, addLabel, tween, textPlane } from '../engine.js';
import { buildColumn } from './sky.js';
import { makeWave } from './street.js';
import { makeVillain, makeBeam } from './villain.js';

export function makeMolecule(n = 3, scale = 1) {
  const g = new THREE.Group();
  const m = mat(0xff4d4d, { r: 0.3, extra: { emissive: 0x661010, emissiveIntensity: 0.5 } });
  const r = 0.2 * scale, d = 0.3 * scale;
  const pts = n === 2 ? [[-d * 0.85, 0], [d * 0.85, 0]] : n === 3 ? [[-d, -d * 0.45], [d, -d * 0.45], [0, d * 0.65]] : Array.from({ length: n }, (_, i) => [Math.cos(i / n * 6.28) * d * 1.2, Math.sin(i / n * 6.28) * d * 1.2]);
  g.userData.atoms = pts.map(([x, y]) => { const a = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), m); a.position.set(x, y, 0); g.add(a); return a; });
  if (n === 3) { const h = glow(0xb46bff, 1.4 * scale, 0.55); g.add(h); }
  return g;
}

export function buildOzone() {
  const S = buildColumn();
  const { scene } = S;
  S.tickers = [];
  // beach by the sea
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(6, 9), mat(0xe8d39a, { r: 1 })); sand.rotation.x = -Math.PI / 2; sand.position.set(-8.5, 0.02, 1); sand.receiveShadow = true; scene.add(sand);
  const umb = new THREE.Group(); umb.position.set(-8.2, 0, 2.2); scene.add(umb);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 8), mat(0xffffff)); pole.position.y = 0.8; umb.add(pole);
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.4, 12, 1, true), mat(0xff5b5b, { r: 0.7, extra: { side: THREE.DoubleSide } })); canopy.position.y = 1.65; umb.add(canopy);
  for (const [x, z, c] of [[-9.2, 1.4, 0xffc93c], [-7.6, 0.4, 0x3fe0ff]]) { const towel = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.02, 1.3), mat(c, { r: 0.9 })); towel.position.set(x, 0.04, z); scene.add(towel); }
  const sign = textPlane('UV WARNING', { size: 70, bg: '#6a2bb8', color: '#ffffff', w: 512, h: 120, pw: 1.8 }); sign.position.set(-7.4, 1.3, 2.8); scene.add(sign); sign.visible = false;
  S.uvSign = sign;
  S.beachTag = addLabel(S, sign, 'Ultraviolet rays can cause skin cancer', 0.55); S.beachTag.show(false);

  // thin spots in the ozone layer at about 23 km
  S.spots = [-3, 0, 3].map((x) => {
    const g = new THREE.Group(); g.position.set(x, 23, 0.7); scene.add(g);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.7, 32), new THREE.MeshBasicMaterial({ color: 0x0b1838, transparent: true, opacity: 0.75, depthWrite: false }));
    g.add(hole);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.05, 8, 40), new THREE.MeshBasicMaterial({ color: 0xff4d6d, toneMapped: false })); g.add(ring);
    const patch = new THREE.Mesh(new THREE.CircleGeometry(0.72, 32), new THREE.MeshBasicMaterial({ color: 0xb46bff, transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); patch.position.z = 0.02; g.add(patch);
    const mols = new THREE.Group(); g.add(mols);
    g.userData = { hole, ring, patch, mols, fixed: false };
    g.userData.set = (k) => { hole.material.opacity = 0.75 * (1 - k); ring.material.color.setHex(k >= 1 ? 0xd3a6ff : 0xff4d6d); patch.material.opacity = 0.45 * k; g.userData.fixed = k >= 1; };
    return g;
  });
  S.tickers.push((dt, t) => S.spots.forEach((s, i) => { if (!s.userData.fixed) s.userData.ring.scale.setScalar(1 + Math.sin(t * 5 + i) * 0.06); s.quaternion.copy(E.camera.quaternion); }));

  // molecules to show in the lesson: oxygen (2 atoms) and ozone (3 atoms)
  S.o2 = makeMolecule(2); S.o2.position.set(-1.0, 23.1, 1.4); scene.add(S.o2);
  S.o3 = makeMolecule(3); S.o3.position.set(1.0, 23.1, 1.4); scene.add(S.o3);
  S.o2Tag = addLabel(S, S.o2, 'Oxygen: 2 atoms', 0.55); S.o3Tag = addLabel(S, S.o3, 'Ozone: 3 atoms', 0.6);
  S.showMols = (v) => { S.o2.visible = S.o3.visible = v; S.o2Tag.show(v); S.o3Tag.show(v); };
  S.showMols(false);
  S.tickers.push((dt, t) => { for (const m of [S.o2, S.o3]) { m.rotation.z = Math.sin(t * 0.8) * 0.4; } });

  // builder: loose oxygen atoms that gather at a spot
  S.atomM = mat(0xff4d4d, { r: 0.3, extra: { emissive: 0x661010, emissiveIntensity: 0.5 } });
  S.addAtom = (spot, i) => {
    const a = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12), S.atomM);
    const ang = i / 3 * Math.PI * 2 + Math.PI / 2;
    const want = new THREE.Vector3(Math.cos(ang) * 0.32, Math.sin(ang) * 0.32, 0.25);
    a.position.set((Math.random() - 0.5) * 3, -2, 0.6); spot.userData.mols.add(a);
    tween(0.5, k => a.position.lerpVectors(new THREE.Vector3(a.position.x, a.position.y, 0.6), want, k));
    return a;
  };
  S.clearAtoms = (spot) => { while (spot.userData.mols.children.length) spot.userData.mols.remove(spot.userData.mols.children[0]); };

  // rays from the Sun: infrared and visible go to the ground, ultraviolet stops at the ozone layer
  const top = 34;
  S.rays = {
    infrared: makeWave([-2.4, top, 0.8], [-2.4, 0.2, 0.8], 'infrared', { radius: 0.06 }),
    visible: makeWave([0, top, 0.8], [0, 0.2, 0.8], 'visible', { radius: 0.06 }),
    ultraviolet: makeWave([2.4, top, 0.8], [2.4, 25.2, 0.8], 'ultraviolet', { radius: 0.06 }),
  };
  Object.values(S.rays).forEach(r => scene.add(r));
  S.rayTags = {
    infrared: addLabel(S, (() => { const o = new THREE.Object3D(); o.position.set(-2.4, 28, 0.8); scene.add(o); return o; })(), 'Infrared: reaches the Earth', 0),
    visible: addLabel(S, (() => { const o = new THREE.Object3D(); o.position.set(0, 30, 0.8); scene.add(o); return o; })(), 'Visible light: reaches the Earth', 0),
    ultraviolet: addLabel(S, (() => { const o = new THREE.Object3D(); o.position.set(2.4, 27, 0.8); scene.add(o); return o; })(), 'Ultraviolet: stopped by the ozone layer', 0),
  };
  S.showRays = (v) => { Object.values(S.rays).forEach(r => r.userData.grow(v ? 1 : 0)); Object.values(S.rayTags).forEach(t => t.show(v)); };
  S.showRays(false);
  // one ray at a time for the fly-in
  S.oneRay = (kind, toGround) => {
    const x = { infrared: -2.4, visible: 0, ultraviolet: 2.4 }[kind];
    if (S.ray1) { scene.remove(S.ray1); S.ray1.geometry.dispose(); }
    S.ray1 = makeWave([x, top, 0.8], [x, toGround ? 0.2 : 25.2, 0.8], kind, { radius: 0.07 }); scene.add(S.ray1);
    return S.ray1;
  };
  S.clearRay = () => { if (S.ray1) { scene.remove(S.ray1); S.ray1.geometry.dispose(); S.ray1 = null; } };
  // a storm of ultraviolet streaks that bounce off the layer
  const storm = [];
  const sm = new THREE.MeshBasicMaterial({ color: 0xc98bff, transparent: true, opacity: 0.9, toneMapped: false, depthWrite: false });
  for (let i = 0; i < 40; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 5), sm); s.visible = false; scene.add(s); storm.push({ s, t: Math.random(), x: (Math.random() - 0.5) * 9, z: (Math.random() - 0.5) * 2 + 0.6 }); }
  S.storm = { on: false, leak: false };
  S.tickers.push((dt) => {
    for (const q of storm) {
      q.s.visible = S.storm.on;
      if (!S.storm.on) continue;
      q.t = (q.t + dt * 0.9) % 1;
      // fall from the villain to the layer at 25 km; leaks fall on to the beach
      const leaking = S.storm.leak && q.x < -2.5;
      const yEnd = leaking ? 0.3 : 25.3;
      q.s.position.set(leaking ? -8.5 + (q.x + 4.5) : q.x, 30 - q.t * (30 - yEnd), q.z);
    }
  });

  // Lord Ultra above the layer
  const V = makeVillain({ shape: 'star', color: 0x8a3be0, emissive: 0x4a1080, fx: { kind: 'ray', color: 0xc98bff, count: 30, speed: 1.4 } });
  V.position.set(0, 29, -0.6); scene.add(V); S.villain = V;
  S.tickers.push((dt, t) => V.userData.tick(dt, t));
  const zap = makeBeam(scene, 0x7cf2ff);
  S.zap = (to) => zap(S.drone.position, to, tween, 0.5);

  S.follow = false;
  S.tick = (dt, t) => { for (const f of S.tickers) f(dt, t); };
  return S;
}

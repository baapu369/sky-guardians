// Mission 11 scene: a sky platform at sunset above the clouds, with the five villains of the
// Chaos Council in an arc and Breeze in the middle.
import E, { THREE, mat, glow, lights, skyDome, cloudPuff, addLabel, tween, makeDrone, textPlane } from '../engine.js';
import { makeVillain, makeBeam } from './villain.js';

export const COUNCIL = [
  { who: 'muggy', name: 'Captain Muggy', shape: 'cloud', color: 0x6e7c8c, emissive: 0x1d2633, fx: { kind: 'ray', color: 0xa8d8ff, count: 24, speed: 1.4 } },
  { who: 'ultra', name: 'Lord Ultra', shape: 'star', color: 0x8a3be0, emissive: 0x4a1080, fx: { kind: 'ray', color: 0xc98bff, count: 24, speed: 1.4 } },
  { who: 'smog', name: 'Baron Smog', shape: 'smog', color: 0x3c3f46, emissive: 0x1a0c06, fx: { kind: 'up', color: 0x55565c, count: 24, size: 0.18, opacity: 0.55, speed: 0.7 } },
  { who: 'drought', name: 'Queen Drought', shape: 'dust', color: 0xd9a35a, emissive: 0x3a2008, fx: { kind: 'swirl', color: 0xe8c27a, count: 30, size: 0.08, speed: 0.6 } },
  { who: 'gus', name: 'Greedy Gus', shape: 'blob', color: 0x5fbf4a, emissive: 0x123a0c, fx: { kind: 'grab', color: 0x4f9dff, count: 24, size: 0.07, speed: 0.8 } },
];

export function buildArena() {
  const scene = new THREE.Scene();
  const S = { scene, labels: [], tickers: [] };
  scene.add(skyDome(0x2a3f7a, 0xffb27a, 300));
  scene.fog = new THREE.Fog(0xf0b48a, 40, 150);
  lights(scene, { sunPos: [-10, 9, 8], shadowSize: 12, sun: 2.0, hemi: 0.9, sunColor: 0xffd9b0, sky: 0xffe0c8, ground: 0x6a5a7a });
  const sun = new THREE.Group(); sun.position.set(-30, 8, -60); scene.add(sun);
  sun.add(new THREE.Mesh(new THREE.SphereGeometry(4, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffd08a, toneMapped: false }))); sun.add(glow(0xff9f5a, 22, 0.8));
  // sea of clouds below
  for (let i = 0; i < 26; i++) { const c = cloudPuff(1.2 + Math.random() * 1.6); const a = Math.random() * Math.PI * 2, r = 14 + Math.random() * 40; c.position.set(Math.cos(a) * r, -3 - Math.random() * 2, Math.sin(a) * r); scene.add(c); }
  // the platform
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(9, 8.4, 0.6, 64), mat(0xdfe8f2, { r: 0.35, m: 0.4 })); deck.position.y = -0.3; deck.receiveShadow = true; scene.add(deck);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(9, 0.12, 8, 96), new THREE.MeshStandardMaterial({ color: 0x3fe0ff, emissive: 0x3fe0ff, emissiveIntensity: 1.2 })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.02; scene.add(rim);
  const ring2 = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.35, 64), new THREE.MeshBasicMaterial({ color: 0xffc93c, toneMapped: false })); ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.02; scene.add(ring2);
  const title = textPlane('GRAND CHALLENGE', { size: 78, w: 1024, h: 128, pw: 7, color: '#ffe08a' }); title.position.set(0, 7.6, -7.5); scene.add(title);
  // five villains on podiums in an arc
  S.villains = COUNCIL.map((c, i) => {
    const a = (-56 + i * 28) * Math.PI / 180;
    const x = Math.sin(a) * 6.4, z = -Math.cos(a) * 6.4 + 1;
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.5, 24), mat(0x2c3c52, { r: 0.4, m: 0.6 })); pod.position.set(x, 0.25, z); scene.add(pod);
    const v = makeVillain({ shape: c.shape, color: c.color, emissive: c.emissive, fx: c.fx });
    v.position.set(x, 2.6, z); v.scale.setScalar(0.75); v.lookAt(0, 2.6, 6); scene.add(v);
    v.userData.home = v.position.clone(); v.userData.c = c;
    v.userData.tag = addLabel(S, pod, c.name, 0.6);
    S.tickers.push((dt, t) => v.userData.tick(dt, t));
    return v;
  });
  S.showTags = (on) => S.villains.forEach(v => v.userData.tag.show(on && v.visible));
  S.resetVillains = () => S.villains.forEach(v => { v.visible = true; v.scale.setScalar(0.75); v.position.copy(v.userData.home); v.rotation.set(0, 0, 0); v.lookAt(0, 2.6, 6); v.userData.fx(false); v.userData.setMood('grumpy'); v.userData.showHealth(false); });

  // the Council as one boss: a group-like object with the same controls as a single villain
  const hb = new THREE.Group(); hb.position.set(0, 5.8, -4); scene.add(hb); hb.visible = false;
  hb.add(new THREE.Mesh(new THREE.PlaneGeometry(6.2, 0.3), new THREE.MeshBasicMaterial({ color: 0x0b1a2b, transparent: true, opacity: 0.8 })));
  const fill = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.2), new THREE.MeshBasicMaterial({ color: 0xff4d6d, toneMapped: false })); fill.position.z = 0.01; hb.add(fill);
  const council = new THREE.Group(); scene.add(council); // only a handle; it holds no meshes
  council.position.set(0, 2.8, -4);
  const alive = () => S.villains.filter(v => v.visible);
  council.userData = {
    setMood: (m) => alive().forEach(v => v.userData.setMood(m)),
    setHealth: (k) => { fill.scale.x = Math.max(0.001, k); fill.position.x = -3 * (1 - k); },
    showHealth: (v) => { hb.visible = v; },
    fx: (on) => alive().forEach(v => v.userData.fx(on)),
    hit: () => {},
  };
  S.council = council;
  S.tickers.push(() => { hb.quaternion.copy(E.camera.quaternion); });
  // knock one villain off for each hit
  S.knock = async (i) => {
    const v = S.villains[i % S.villains.length]; if (!v.visible) return;
    v.userData.hit(); v.userData.setMood('hurt'); v.userData.fx(true);
    const p0 = v.position.clone();
    await tween(1.0, k => { v.scale.setScalar(0.75 * (1 - k) + 0.001); v.position.y = p0.y + k * 2.5; v.rotation.y += 0.25; });
    v.visible = false; v.userData.fx(false); v.userData.tag.show(false);
  };
  // Breeze
  const drone = makeDrone(); drone.scale.setScalar(0.7); drone.position.set(0, 1.8, 2.4); scene.add(drone); S.drone = drone;
  const zap = makeBeam(scene, 0x9ff7ff);
  S.zapAt = (v) => zap(drone.position, v.getWorldPosition(new THREE.Vector3()), tween, 0.45);
  S.update = (dt, t) => {
    drone.userData.tick(dt, t);
    drone.children[0].position.y = Math.sin(t * 2.2) * 0.04;
    rim.material.emissiveIntensity = 1 + Math.sin(t * 2) * 0.3;
    for (const f of S.tickers) f(dt, t);
  };
  return S;
}

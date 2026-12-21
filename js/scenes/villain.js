// Cartoon villains for the boss missions. Each has a face with moods, a health bar, a hit shake
// and a particle effect (rays, smoke, dust or grabbing sparks) that can be switched on.
import E, { THREE, mat, glow } from '../engine.js';

const SHAPES = {
  // Captain Muggy again, for the Grand Challenge: a grey rain cloud
  cloud(body, o) {
    for (const [x, y, z, r] of [[0, 0, 0, 1.1], [-0.95, -0.15, 0, 0.8], [0.95, -0.1, 0, 0.85], [-0.48, 0.55, 0, 0.75], [0.52, 0.58, 0, 0.7], [0, -0.35, 0.3, 0.75]]) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), o.m); s.position.set(x, y, z); body.add(s);
    }
    return 1.05;
  },
  // Lord Ultra: a spiky violet star
  star(body, o) {
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.0, 1), o.m); body.add(core);
    const spikeM = mat(0xd9a6ff, { r: 0.3, m: 0.2, extra: { emissive: 0x7a2bd1, emissiveIntensity: 0.9 } });
    const dirs = new THREE.IcosahedronGeometry(1, 0).attributes.position;
    const seen = new Set();
    for (let i = 0; i < dirs.count; i++) {
      const v = new THREE.Vector3(dirs.getX(i), dirs.getY(i), dirs.getZ(i)).normalize();
      const key = v.toArray().map(n => n.toFixed(2)).join();
      if (seen.has(key) || v.z > 0.75) continue; seen.add(key);
      const s = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.75, 10), spikeM);
      s.position.copy(v).multiplyScalar(1.15); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v); body.add(s);
    }
    const crown = new THREE.Group(); crown.position.y = 1.05;
    for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 8), mat(0xffd23c, { r: 0.3, m: 0.6 })); c.position.set((i - 2) * 0.16, 0.12, 0.55 - Math.abs(i - 2) * 0.08); crown.add(c); }
    body.add(crown);
    body.add(glow(0xb46bff, 4.2, 0.55));
    return 1.0;
  },
  // Baron Smog: a sooty cloud with a top hat and glowing embers
  smog(body, o) {
    for (const [x, y, z, r] of [[0, 0, 0, 1.1], [-0.95, -0.2, 0, 0.8], [0.95, -0.15, 0, 0.85], [-0.45, 0.55, -0.1, 0.75], [0.5, 0.5, -0.1, 0.7], [0, -0.45, 0.2, 0.75]]) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), o.m); s.position.set(x, y, z); body.add(s);
    }
    const hatM = mat(0x16181c, { r: 0.5 });
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.06, 24), hatM); brim.position.set(0, 1.05, 0); body.add(brim);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.5, 0.7, 24), hatM); top.position.set(0, 1.4, 0); body.add(top);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.505, 0.505, 0.12, 24), mat(0xff6a2a, { r: 0.4, extra: { emissive: 0xff4a10, emissiveIntensity: 0.8 } })); band.position.set(0, 1.12, 0); body.add(band);
    const mous = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 8, 20, Math.PI), new THREE.MeshBasicMaterial({ color: 0x111111 }));
    mous.position.set(0, -0.12, 1.06); mous.rotation.z = Math.PI; mous.scale.set(1.2, 0.5, 1); body.add(mous);
    for (let i = 0; i < 7; i++) { const g = glow(0xff7a2a, 0.35 + Math.random() * 0.3, 0.9); g.position.set((Math.random() - 0.5) * 2.2, (Math.random() - 0.6) * 1.2, 0.9); body.add(g); }
    return 1.05;
  },
  // Queen Drought: a whirl of sand with a crown
  dust(body, o) {
    for (let i = 0; i < 6; i++) {
      const r = 1.0 - i * 0.12;
      const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.22 - i * 0.015, 10, 30), o.m);
      t.rotation.x = Math.PI / 2; t.position.y = 0.55 - i * 0.32; body.add(t);
    }
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.85, 24, 16), o.m); head.position.y = 0.55; body.add(head);
    const crown = new THREE.Group(); crown.position.set(0, 1.45, 0);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.2, 20, 1, true), mat(0xffc93c, { r: 0.25, m: 0.8, extra: { side: THREE.DoubleSide } })); crown.add(ring);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const c = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 8), mat(0xffc93c, { r: 0.25, m: 0.8 })); c.position.set(Math.cos(a) * 0.44, 0.22, Math.sin(a) * 0.44); crown.add(c); }
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1), mat(0xff3b6b, { r: 0.1, extra: { emissive: 0xff3b6b, emissiveIntensity: 0.6 } })); gem.position.set(0, 0.05, 0.48); crown.add(gem);
    body.add(crown);
    body.userData.spin = body.children.filter(c => c.geometry && c.geometry.type === 'TorusGeometry');
    return 0.85;
  },
  // Greedy Gus: a lumpy green blob with grabby arms
  blob(body, o) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(1.05, 28, 20), o.m); b.scale.set(1.1, 0.95, 1); body.add(b);
    for (const [x, y, r] of [[-0.7, 0.6, 0.35], [0.75, 0.5, 0.3], [0.2, 0.9, 0.28], [-0.9, -0.4, 0.3]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), o.m); s.position.set(x, y, 0.3); body.add(s); }
    const arms = [];
    for (const s of [-1, 1]) {
      const arm = new THREE.Group(); arm.position.set(s * 1.05, -0.1, 0.2); body.add(arm);
      const up = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.7, 6, 10), o.m); up.rotation.z = s * 1.1; up.position.set(s * 0.35, 0.1, 0); arm.add(up);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), o.m); hand.position.set(s * 0.75, 0.35, 0.1); arm.add(hand);
      arms.push(arm);
    }
    // a sack of stolen nitrogen
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), mat(0x9b7a4c, { r: 0.9 })); sack.position.set(0.95, -0.75, 0.35); sack.scale.y = 1.1; body.add(sack);
    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.25, 8), mat(0x7a5a34, { r: 0.9 })); knot.position.set(0.95, -0.25, 0.35); body.add(knot);
    for (let i = 0; i < 5; i++) { const g = glow(0x4f9dff, 0.28, 0.9); g.position.set(0.95 + (Math.random() - 0.5) * 0.5, -0.75 + (Math.random() - 0.5) * 0.5, 0.75); body.add(g); }
    body.userData.arms = arms;
    return 1.05;
  },
};

export function makeVillain({ shape, color, emissive = 0x000000, fx = {} }) {
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  const m = mat(color, { r: 0.85, env: 0.4, extra: { emissive, emissiveIntensity: 0.45 } });
  const baseEm = new THREE.Color(emissive);
  const front = SHAPES[shape](body, { m });
  // face
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff }), black = new THREE.MeshBasicMaterial({ color: 0x111111 });
  const brows = [];
  const fy = shape === 'dust' ? 0.6 : 0.15;
  for (const x of [-0.38, 0.38]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), white); e.position.set(x, fy, front - 0.06); e.scale.z = 0.5; body.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), black); p.position.set(x, fy - 0.03, front + 0.05); body.add(p);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.07, 0.07), black); brow.position.set(x, fy + 0.25, front); brow.userData.side = x; body.add(brow); brows.push(brow);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.045, 8, 24, Math.PI), black);
  mouth.position.set(0, fy - 0.42, front - 0.02); body.add(mouth);
  // effect particles
  const fxM = new THREE.MeshBasicMaterial({ color: fx.color ?? 0xffffff, transparent: true, opacity: fx.opacity ?? 0.8, depthWrite: false, toneMapped: false });
  const fxGeo = fx.kind === 'ray' ? new THREE.CylinderGeometry(0.03, 0.03, 0.5, 5) : new THREE.SphereGeometry(fx.size ?? 0.12, 8, 6);
  const parts = [];
  for (let i = 0; i < (fx.count ?? 36); i++) { const p = new THREE.Mesh(fxGeo, fxM); p.visible = false; g.add(p); parts.push({ p, t: Math.random(), a: Math.random() * Math.PI * 2, r: 0.5 + Math.random() * 1.4 }); }
  // health bar
  const hb = new THREE.Group(); hb.position.set(0, shape === 'smog' ? 2.1 : 1.95, 0); g.add(hb);
  hb.add(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.22), new THREE.MeshBasicMaterial({ color: 0x0b1a2b, transparent: true, opacity: 0.8 })));
  const fill = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.14), new THREE.MeshBasicMaterial({ color: 0xff4d6d, toneMapped: false })); fill.position.z = 0.01; hb.add(fill);
  hb.visible = false;
  const st = { mood: 'grumpy', fx: false, health: 1, hit: 0 };
  g.userData = { st, body };
  g.userData.setMood = (md) => {
    st.mood = md;
    if (md === 'laugh') { mouth.rotation.z = Math.PI; mouth.position.y = fy - 0.32; } else { mouth.rotation.z = 0; mouth.position.y = fy - 0.42; }
    brows.forEach(b => { b.rotation.z = (b.userData.side < 0 ? -1 : 1) * (md === 'hurt' ? -0.3 : md === 'laugh' ? 0.1 : 0.45); });
  };
  g.userData.setHealth = (k) => { st.health = Math.max(0, k); fill.scale.x = Math.max(0.001, st.health); fill.position.x = -1.25 * (1 - st.health); };
  g.userData.showHealth = (v) => { hb.visible = v; };
  g.userData.fx = (v) => { st.fx = v; };
  g.userData.hit = () => { st.hit = 1; };
  g.userData.tick = (dt, t) => {
    body.position.y = Math.sin(t * 1.3) * 0.12;
    body.rotation.z = Math.sin(t * 0.9) * 0.04 + (st.mood === 'laugh' ? Math.sin(t * 14) * 0.05 : 0);
    if (shape === 'star') body.rotation.y = Math.sin(t * 0.6) * 0.25;
    if (body.userData.spin) body.userData.spin.forEach((s, i) => { s.rotation.z += dt * (2 + i * 0.6); });
    if (body.userData.arms) body.userData.arms.forEach((a, i) => { a.rotation.z = Math.sin(t * 3 + i * 2) * 0.25 + (st.fx ? Math.sin(t * 12) * 0.25 : 0); });
    if (st.hit > 0) { st.hit = Math.max(0, st.hit - dt * 2.5); body.position.x = Math.sin(t * 60) * 0.12 * st.hit; m.emissive.setRGB(baseEm.r + st.hit * 0.8, baseEm.g, baseEm.b); } else m.emissive.copy(baseEm);
    for (const q of parts) {
      q.p.visible = st.fx;
      if (!st.fx) continue;
      q.t = (q.t + dt * (fx.speed ?? 1)) % 1;
      if (fx.kind === 'ray') { q.p.position.set(Math.cos(q.a) * q.r * 0.6, -1 - q.t * 4, Math.sin(q.a) * q.r * 0.4); }
      else if (fx.kind === 'up') { q.p.position.set(Math.cos(q.a) * q.r * 0.7 + Math.sin(q.t * 6) * 0.2, 0.8 + q.t * 3, Math.sin(q.a) * 0.5); q.p.scale.setScalar(0.6 + q.t * 1.6); }
      else if (fx.kind === 'swirl') { const a = q.a + q.t * 8; q.p.position.set(Math.cos(a) * (1.2 + q.t * 1.4), -0.8 + q.t * 2.4, Math.sin(a) * (1.2 + q.t * 1.4)); }
      else { const a = q.a; const r = (1 - q.t) * 3.2 + 0.4; q.p.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.6, 0.4); } // pull in
    }
    if (E.camera) hb.quaternion.copy(E.camera.quaternion);
  };
  g.userData.setMood('grumpy');
  return g;
}

// Breeze's beam, shared by all boss rounds
export function makeBeam(scene, color = 0xffe36b) {
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.12, 1, 10, 1, true), m); scene.add(beam);
  return (from, to, tween, dur = 0.5) => {
    const a = from.clone(), b = to.clone();
    beam.position.copy(a.clone().add(b).multiplyScalar(0.5)); beam.scale.set(1, a.distanceTo(b), 1);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    return tween(dur, k => { m.opacity = Math.sin(k * Math.PI) * 0.95; });
  };
}

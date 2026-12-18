// Mission 1: Air Lab (pages 36 to 37)
import E, { THREE, GAS, GasCloud, addLabel, removeLabels, disposeScene, flyCam, tween, ease } from '../engine.js';
import { buildGlobe, buildColumn, vapourAt, airAt } from '../scenes/sky.js';
import { buildLab, makePie, makeTank, makeBalance, makeBalloon } from '../scenes/lab.js';
import { droneHum, sfx, say, stop } from '../audio.js';
import { readInput, holdButton, input as ctlInput, releaseAll } from '../controls.js';
import { esc, shuffle } from '../ui.js';

let G, C, L; // globe, column, lab
const MIX = [
  { key: 'nitrogen', share: '78.10%', note: 'the biggest part of air' },
  { key: 'oxygen', share: '20.90%', note: 'about one fifth of air' },
  { key: 'rare', share: '0.96%', note: 'helium, neon, argon, krypton, xenon and radon' },
  { key: 'co2', share: '0.03%', note: 'a tiny amount' },
  { key: 'vapour', share: 'Varies', note: 'changes from place to place, and none above 10 to 12 km' },
];
const SHARES = ['78.10%', '20.90%', '0.96%', '0.03%', 'Varies'];

function setLab(ctx, what) {
  ctx.setScene(L);
  for (const c of L.cloudObjs) c.points.visible = !!what.clouds;
  L.cloudLabels.forEach(l => l.show(!!what.clouds));
  L.pie.visible = !!what.pie; L.tank.visible = !!what.tank; L.balance.visible = !!what.balance;
  L.pieLabels.forEach(l => l.show(what.pie && what.pieTags));
}

export default {
  build(ctx) {
    G = buildGlobe(); C = buildColumn(); L = buildLab();
    const by = L.benchY;
    // floating gas clouds over the bench
    L.cloudObjs = []; L.cloudLabels = [];
    const xs = { nitrogen: -3.0, oxygen: -1.7, rare: -0.4, co2: 0.9, vapour: 2.2 };
    for (const m of MIX) {
      const c = new GasCloud(m.key, { count: m.key === 'nitrogen' ? 140 : m.key === 'oxygen' ? 90 : 50, radius: 0.42, size: 0.13, center: [xs[m.key], by + 1.55, -0.6] });
      c.points.material.blending = THREE.NormalBlending; c.points.material.opacity = 0.9;
      if (m.key === 'vapour') c.points.material.color.setHex(0x9fd8ff);
      c.points.userData.key = m.key;
      L.scene.add(c.points); L.clouds.push(c); L.cloudObjs.push(c);
      L.cloudLabels.push(addLabel(L, c.points, GAS[m.key].name, 0.62));
      c.points.userData.onPick = () => document.querySelector(`#panel [data-act="gas:${m.key}"]`)?.click();
    }
    L.pie = makePie(); L.pie.position.set(2.0, by, 0.5); L.scene.add(L.pie);
    L.pieLabels = [];
    for (const [k, sl] of Object.entries(L.pie.userData.slices)) {
      const share = MIX.find(m => m.key === k).share;
      L.pieLabels.push(addLabel(L, sl.tagAnchor, `${GAS[k].name} ${share}`, 0.15));
    }
    L.tank = makeTank(); L.tank.position.set(0.3, by, 0.5); L.scene.add(L.tank);
    L.balance = makeBalance(); L.balance.position.set(-0.4, by, 0.3); L.scene.add(L.balance);
    L.balloons = [makeBalloon(0xff4d6d), makeBalloon(0x4f9dff)];
    L.balance.userData.pans.forEach((p, i) => { const b = L.balloons[i]; b.scale.setScalar(0.55); b.position.y = -0.52; p.hang.add(b); });
    return () => {
      for (const s of [G, C, L]) { if (!s) continue; removeLabels(s); disposeScene(s.scene); }
      droneHum.stop(); ctlInput.enabled = false; releaseAll();
      G = C = L = null;
    };
  },

  beats: [
    { title: 'Our only home', say: 'Welcome to the Air Lab, Sky Guardian! Earth is the only planet in our solar system that supports life. It has land, water, air and living things. We call them the lithosphere, the hydrosphere, the atmosphere and the biosphere. It took millions of years for these four to come into balance.',
      show: async (ctx) => { ctx.setScene(G); G.rays.visible = false; Object.values(G.tags).forEach(t => t.show(true)); await flyCam([0, 1.5, 11], [0, 0, 0], 1.2); } },
    { title: 'A blanket of air', say: 'The atmosphere is a blanket of gases all around the Earth. Gravity pulls the air towards the ground, so the atmosphere is thickest within 15 kilometres of the surface. Look how the dots crowd together near the ground and spread out higher up.',
      show: async (ctx) => { ctx.setScene(C); C.follow = false; C.drone.position.y = 0.6; Object.values(C.marks).forEach(m => m.show(false)); C.marks.thick.show(true);
        E.camera.position.set(3, 4, 14); E.camera.userData.look.set(0, 4, 0); await flyCam([5, 12, 27], [0, 11, 0], 2.2); } },
    { title: 'Our shield', say: 'The atmosphere also protects us. It keeps the temperature from changing to extremes, and it shields us from harmful rays of the Sun. Watch the purple rays. They are stopped high up, before they reach the ground.',
      show: async (ctx) => { ctx.setScene(G); Object.values(G.tags).forEach(t => t.show(false)); G.tags.atmosphere.show(true); G.rays.visible = true; await flyCam([-2.5, 1, 10], [-1.5, 0, 0], 1.4); } },
    { title: 'Two parts', say: 'The atmosphere has two components: air, and the ozone layer. About 16 kilometres up, the rays of the Sun turn some oxygen into ozone. The ozone layer is thickest about 23 kilometres up.',
      show: async (ctx) => { ctx.setScene(C); C.follow = false; Object.values(C.marks).forEach(m => m.show(false)); C.marks.oz16.show(true); C.marks.oz23.show(true);
        await flyCam([5, 19, 18], [0, 19, 0], 2); } },
    { title: 'Air is a mixture', say: 'So what is air? Air is not one gas. It is a mixture of gases: nitrogen, oxygen, carbon dioxide, water vapour and the inert or rare gases, with some dust too. Each coloured cloud here is one gas. Real air has no colour. We colour the gases only so you can see them.',
      show: async (ctx) => { setLab(ctx, { clouds: true }); L.drone.position.set(-2.8, 2.1, 0.6); E.camera.position.set(0, 2.8, 8); E.camera.userData.look.set(0, 2, 0); await flyCam([0, 2.9, 6.2], [-0.4, 2.2, 0], 1.4); } },
    { title: 'The air mix', say: 'Here is the mix from page 36. Nitrogen is 78.10 percent. Oxygen is 20.90 percent. The rare gases are 0.96 percent. Those are helium, neon, argon, krypton, xenon and radon. Carbon dioxide is only 0.03 percent. Water vapour varies from place to place, and above 10 to 12 kilometres there is none at all.',
      show: async (ctx) => { setLab(ctx, { clouds: false, pie: true, pieTags: true }); L.pie.userData.showAll(); await flyCam([2.1, 3.6, 4.6], [2.0, 1.3, 0.4], 1.4); } },
  ],

  async flyIn(ctx) {
    await fillTank(ctx);
    await climb(ctx);
    await balloons(ctx);
  },

  quizScene(ctx) {
    setLab(ctx, { pie: true, pieTags: false, tank: true, balance: true });
    L.pie.userData.showAll();
    flyCam([0.4, 3.2, 6.4], [0.6, 1.6, 0], 1.5);
  },
};

// ---------- Fly-in A: fill the sample tank ----------
async function fillTank(ctx) {
  setLab(ctx, { clouds: true, pie: true, tank: true, pieTags: false });
  // hide pie slices until earned
  for (const sl of Object.values(L.pie.userData.slices)) { sl.holder.visible = false; sl.holder.scale.y = 0.001; }
  for (const c of L.cloudObjs) { c.reset(); c.points.visible = true; }
  await ctx.cam([-0.3, 3.1, 6.8], [-0.4, 1.9, 0], 1.4);
  const done = new Set();
  const intro = 'Fly-in! Breeze needs a sample of real air. Pick a gas, then choose its share of the air. Get all five right to fill the tank.';
  say(intro);
  let msg = `<p class="caption">${esc(intro)}</p>`;
  while (done.size < MIX.length) {
    const left = MIX.filter(m => !done.has(m.key));
    const list = MIX.map(m => `<li class="${done.has(m.key) ? 'done' : ''}"><span><span class="dot" style="background:${GAS[m.key].css}"></span>${GAS[m.key].name}</span><b>${done.has(m.key) ? m.share : '?'}</b></li>`).join('');
    const p = ctx.showPanel(`<div class="kicker">Fly-in · Fill the sample tank</div>${msg}<ul class="mixlist">${list}</ul><p class="small muted">Tap a gas below, or tap its cloud in the lab.</p>
      <div class="chips">${left.map(m => `<button class="chip" data-act="gas:${m.key}"><span class="dot" style="background:${GAS[m.key].css}"></span>${GAS[m.key].name}</button>`).join('')}</div>`);
    const a = await ctx.act(p, null);
    if (!a.startsWith('gas:')) continue;
    const g = MIX.find(m => m.key === a.slice(4));
    const cloud = L.cloudObjs.find(c => c.key === g.key);
    // Breeze flies over to the cloud
    sfx.whoosh();
    L.flyDrone([cloud.points.position.x, cloud.points.position.y + 0.55, -0.1], 0.8);
    let tries = 0, fbHtml = '';
    while (true) {
      const q = ctx.showPanel(`<div class="kicker">Fly-in · Fill the sample tank</div><h2><span class="dot" style="background:${GAS[g.key].css}"></span>${GAS[g.key].name}</h2>
        <p class="caption">What share of the air is ${GAS[g.key].name.toLowerCase()}?</p>
        <div class="chips">${SHARES.map(s => `<button class="chip" data-act="s:${s}">${s}</button>`).join('')}</div>${fbHtml}
        <div class="row"><button class="btn small ghost" data-act="back">Pick another gas</button></div>`);
      const b = await ctx.act(q, null);
      if (b === 'back') break;
      const pick = b.slice(2);
      if (pick === g.share) {
        sfx.correct();
        const pts = tries === 0 ? 50 : 0;
        if (pts) ctx.award(pts);
        done.add(g.key);
        msg = `<div class="fb good"><b>Right! ${GAS[g.key].name}: ${g.share}.</b>${esc(g.note.charAt(0).toUpperCase() + g.note.slice(1))}.${pts ? ' +50 points.' : ''}</div>`;
        say(`Right! ${GAS[g.key].name} is ${g.share === 'Varies' ? 'variable' : g.share}.`);
        // stream the cloud into the tank
        sfx.scoop();
        const top = new THREE.Vector3(); L.tank.localToWorld(top.set(0, 1.3, 0));
        await L.flyDrone([L.tank.position.x - 0.2, L.benchY + 1.9, 0.5], 0.7); ctx.check();
        await cloud.streamTo(top, 1.1); ctx.check();
        cloud.points.visible = false;
        L.cloudLabels[MIX.indexOf(g)].show(false);
        L.tank.userData.addGas(g.key, g.key === 'nitrogen' ? 90 : g.key === 'oxygen' ? 40 : 14);
        sfx.puff();
        if (L.pie.userData.slices[g.key]) { await L.pie.userData.grow(g.key); ctx.check(); }
        break;
      } else {
        tries++; sfx.wrong();
        // Learn mode explains at once; Challenge mode gives a nudge first, then the answer
        const answer = `${GAS[g.key].name} is ${g.share === 'Varies' ? 'not a fixed amount: it varies' : g.share} of the air.`;
        const nudge = g.key === 'nitrogen' || g.key === 'oxygen' ? 'This is one of the two big parts of air.' : 'This is one of the tiny parts of air.';
        const text = !ctx.challenge || tries >= 2 ? answer : nudge;
        fbHtml = `<div class="fb bad"><b>Not quite.</b>${esc(text)}</div>`;
        say(`Not quite. ${text}`);
      }
    }
  }
  L.pieLabels.forEach(l => l.show(true));
  sfx.fanfare();
  const p = ctx.showPanel(`<div class="kicker">Fly-in · Sample tank full</div><h2>Real air, sorted!</h2><p class="caption">Your tank now holds air in the right mix, and the pie chart from page 36 is complete.</p>`,
    `<button class="btn primary pulse" data-act="go">Next: climb the sky</button>`);
  say('The tank is full of real air, mixed just right. Next, let us fly up into the sky and see where the water vapour runs out.');
  await ctx.act(p, ['go']);
  stop();
}

// ---------- Fly-in B: climb and find where the water vapour ends ----------
async function climb(ctx) {
  ctx.setScene(C);
  Object.values(C.marks).forEach(m => m.show(false));
  const d = C.drone; d.position.y = 0.6; C.follow = true;
  let vy = 0, marked = false;
  const text = 'Hold Climb to fly Breeze up. Watch the water vapour meter. Press Mark it at the height where the water vapour runs out.';
  const p = ctx.showPanel(`<div class="kicker">Fly-in · Sky climb</div><p class="caption">${esc(text)}</p>
    <div class="altread"><span id="altV">0.6</span> <small>km</small></div>
    <div class="meter vap"><div class="lab"><span>Water vapour</span><span id="vapV">high</span></div><div class="bar"><i id="vapB"></i></div></div>
    <div class="meter"><div class="lab"><span>Amount of air</span><span id="airV"></span></div><div class="bar"><i id="airB"></i></div></div>
    <div class="climb"><button class="btn" id="climbDown" aria-label="Fly down">▼ Down</button><button class="btn primary" id="climbUp" aria-label="Fly up">▲ Climb</button></div>
    <p class="small muted center">Keyboard: hold the Up arrow or W to climb, Down arrow or S to go down.</p>
    <div id="climbFb"></div>`, `<button class="btn primary" data-act="mark">Mark it</button>`);
  say(text);
  holdButton(p.querySelector('#climbUp'), 'up'); holdButton(p.querySelector('#climbDown'), 'down');
  ctlInput.enabled = true;
  droneHum.start();
  const altV = p.querySelector('#altV'), vapV = p.querySelector('#vapV'), vapB = p.querySelector('#vapB'), airB = p.querySelector('#airB'), airV = p.querySelector('#airV');
  const show = () => {
    const h = d.position.y, v = vapourAt(h), a = airAt(h);
    altV.textContent = h.toFixed(1);
    vapB.style.width = (v * 100).toFixed(0) + '%'; vapV.textContent = v > 0.5 ? 'high' : v > 0.15 ? 'falling' : v > 0 ? 'almost none' : 'none';
    airB.style.width = (a * 100).toFixed(0) + '%'; airV.textContent = a > 0.6 ? 'thick' : a > 0.15 ? 'thinner' : 'thin';
  };
  C.tick = (dt) => {
    if (!C.follow) return;
    const inp = readInput();
    const want = Math.max(-1, Math.min(1, inp.y - inp.z)) * 3.2;
    vy += (want - vy) * Math.min(1, dt * 4);
    d.position.y = Math.max(0.6, Math.min(25, d.position.y + vy * dt));
    d.rotation.z = Math.sin(performance.now() / 600) * 0.03;
    droneHum.set(Math.min(1, Math.abs(vy) / 3));
    show();
  };
  show();
  let tries = 0;
  while (!marked) {
    await ctx.act(p, ['mark']);
    const h = d.position.y, fb = p.querySelector('#climbFb');
    if (h >= 10 && h <= 13.5) {
      marked = true; sfx.correct();
      const pts = tries === 0 ? 50 : 20; ctx.award(pts);
      fb.innerHTML = `<div class="fb good"><b>Spot on at ${h.toFixed(1)} km! +${pts} points.</b>Water vapour is absent above 10 to 12 km.</div>`;
      say('Spot on! Water vapour is absent above 10 to 12 kilometres.');
    } else {
      tries++; sfx.wrong();
      const t = h < 10 ? 'There is still water vapour here. Climb higher.' : 'The water vapour ran out lower down. Fly back down to where it first runs out.';
      fb.innerHTML = `<div class="fb bad"><b>Not here.</b>${t}</div>`; say(t);
    }
  }
  ctlInput.enabled = false; releaseAll();
  C.marks.vapour.show(true);
  // a short auto-climb that reveals the other heights
  await ctx.wait(1.2);
  p.querySelector('.pfoot').innerHTML = '';
  const fb = p.querySelector('#climbFb');
  const h0 = d.position.y;
  let shown15 = false, shown16 = false;
  say('Now watch as Breeze climbs on. Most of the air is below 15 kilometres. At 16 kilometres ozone begins, and at 23 kilometres the ozone layer is thickest.');
  await ctx.tween(7, k => {
    d.position.y = h0 + (23.2 - h0) * k;
    if (!shown15 && d.position.y >= 15) { shown15 = true; C.marks.thick.show(true); sfx.pop(); }
    if (!shown16 && d.position.y >= 16) { shown16 = true; C.marks.oz16.show(true); sfx.pop(); }
    show();
  }, ease.inOut);
  C.marks.oz23.show(true); sfx.pop(); droneHum.stop();
  fb.innerHTML = '<div class="fb info"><b>Heights to remember</b>Water vapour: none above 10 to 12 km. Thickest air: within 15 km. Ozone: from about 16 km, thickest about 23 km.</div>';
  p.querySelector('.pfoot').innerHTML = '<button class="btn primary pulse" data-act="go">Next: the balloon test</button>';
  await ctx.act(p, ['go']);
  stop(); C.tick = null;
}

// ---------- Fly-in C: balloons on a balance ----------
async function balloons(ctx) {
  setLab(ctx, { balance: true });
  const bal = L.balance, [b1, b2] = L.balloons;
  b1.userData.setInflate(0); b2.userData.setInflate(0); bal.userData.setTilt(0);
  L.drone.position.set(-2.6, 2.4, 0.8);
  await ctx.cam([-0.4, 2.7, 5.2], [-0.4, 1.8, 0], 1.4);
  let blows = 0;
  const intro = 'Two equal balloons hang on a balance, and the beam is level. Tap Blow air in to fill the red balloon.';
  let p = ctx.showPanel(`<div class="kicker">Fly-in · Balloon test</div><p class="caption">${esc(intro)}</p><div id="bFb"></div>`,
    `<button class="btn primary" data-act="blow">Blow air in</button>`);
  say(intro);
  while (blows < 3) {
    await ctx.act(p, ['blow']);
    blows++; sfx.puff();
    const k0 = b1.userData.k, k1 = blows / 3;
    await ctx.tween(0.6, k => b1.userData.setInflate(k0 + (k1 - k0) * k), ease.out);
    if (blows < 3) p.querySelector('#bFb').innerHTML = `<div class="fb info">Keep going: ${3 - blows} more.</div>`;
  }
  const said = 'The balloon grew bigger. The air inside takes up room: air occupies space. Now, the balloons were equal before. Which side of the balance will go down?';
  say(said);
  const opts = shuffle([
    { t: 'The side with the full balloon', ok: true },
    { t: 'The side with the empty balloon', ok: false },
    { t: 'Neither. The beam stays level, because air weighs nothing', ok: false },
  ]);
  let tries = 0;
  while (true) {
    p = ctx.showPanel(`<div class="kicker">Fly-in · Balloon test</div><p class="caption">The balloon grew bigger: <b>air occupies space</b>.</p>
      <p class="caption">The two balloons were equal. Which side of the balance goes down now?</p>
      <div class="chips col">${opts.map((o, i) => `<button class="chip" data-act="o${i}">${esc(o.t)}</button>`).join('')}</div>${tries ? '<div class="fb bad"><b>Have another think.</b>The full balloon has something extra inside it.</div>' : ''}`);
    const a = await ctx.act(p, null);
    const o = opts[Number(a.slice(1))];
    if (o && o.ok) { sfx.correct(); if (tries === 0) ctx.award(50); break; }
    tries++; sfx.wrong();
  }
  sfx.clunk();
  await ctx.tween(1.4, k => bal.userData.setTilt(0.16 * k), ease.back);
  const end = 'Down it goes! The full balloon is heavier, because the air inside it has mass. Air has mass, and air occupies space.';
  say(end);
  p = ctx.showPanel(`<div class="kicker">Fly-in · Balloon test</div><h2>Air has mass</h2><p class="caption">The side with the full balloon went down. The air inside it has mass, so it weighs more than the empty one.</p>
    <div class="fb info"><b>Two facts from page 37</b>Air occupies space. Air has mass.</div>`,
    `<button class="btn primary pulse" data-act="go">Start the questions</button>`);
  await ctx.act(p, ['go']);
  stop();
}

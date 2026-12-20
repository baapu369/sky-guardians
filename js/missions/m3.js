// Mission 3: Candle Under Glass (pages 37 to 38)
import E, { THREE, GAS, GasCloud, addLabel, removeLabels, disposeScene, flyCam, ease } from '../engine.js';
import { buildLab, makeCandle, makeTumbler, makeJar } from '../scenes/lab.js';
import { sfx, say, stop } from '../audio.js';
import { esc, shuffle } from '../ui.js';

let L;
const O2 = { level: 1, draining: 0 }; // oxygen left under the tumbler, 0..1

// tumbler height above the bench: 0 = sitting over candle A
function tumblerAt(k) { L.tumbler.position.y = L.benchY + k * 1.7; }
function setLevel(v) {
  O2.level = Math.max(0, Math.min(1, v));
  const st = L.candleA.userData.state;
  if (L.covered) {
    st.flame = O2.level > 0.005 ? 0.22 + 0.78 * Math.pow(O2.level, 0.7) : 0;
    L.o2cloud.points.geometry.setDrawRange(0, Math.round(L.o2cloud.n * O2.level));
  }
  const b = document.getElementById('o2b'), t = document.getElementById('o2v');
  if (b) b.style.width = Math.round(O2.level * 100) + '%';
  if (t) t.textContent = Math.round(O2.level * 100) + '%';
}
const gauge = () => `<div class="meter o2"><div class="lab"><span>Oxygen left under the tumbler</span><b id="o2v">${Math.round(O2.level * 100)}%</b></div><div class="bar"><i id="o2b" style="width:${Math.round(O2.level * 100)}%"></i></div></div>`;

function lay(what) {
  L.covered = !!what.covered;
  tumblerAt(what.covered ? 0 : 1);
  L.tumbler.visible = what.tumbler !== false;
  L.candleB.visible = !!what.two; L.tagB.show(!!what.two); L.tagA.show(!!what.two);
  L.o2cloud.points.visible = !!what.covered; L.o2air.points.visible = !!what.air;
  L.o2cloud.points.geometry.setDrawRange(0, L.o2cloud.n);
  L.n2cloud.points.visible = !!what.air; L.co2cloud.points.visible = !!what.air;
  L.airTags.forEach(t => t.show(!!what.air));
  L.oxyJar.visible = !!what.jar;
  for (const c of [L.o2cloud, L.o2air, L.n2cloud, L.co2cloud]) c.reset();
  for (const c of L.puffs) { c.points.visible = false; c.reset(); }
  const a = L.candleA.userData.state; a.flame = 1; a.smoke = 0;
  const b = L.candleB.userData.state; b.flame = 1; b.smoke = 0;
  O2.level = 1;
}
// let the flame go out with a wisp of smoke
async function goOut(ctx, candle) {
  const st = candle.userData.state;
  sfx.hiss();
  await ctx.tween(0.6, k => { st.flame = Math.min(st.flame, 0.22 * (1 - k)); st.smoke = k; });
  st.flame = 0;
}
// burn under the tumbler from the current level down to a target level
async function burnDown(ctx, to, dur) {
  const from = O2.level;
  await ctx.tween(dur, k => setLevel(from + (to - from) * k), ease.lin);
}
// Breeze lets a puff of gas into the tumbler
async function puffIn(ctx, key) {
  const c = L.puffs.find(p => p.key === key);
  c.reset(); c.points.visible = true;
  c.points.position.copy(L.drone.position);
  sfx.scoop();
  const target = new THREE.Vector3(L.tumbler.position.x, L.benchY + 0.55, L.tumbler.position.z);
  await c.streamTo(target, 1.1);
  c.points.visible = false; c.reset();
}

export default {
  build() {
    L = buildLab();
    const by = L.benchY;
    L.candleA = makeCandle(); L.candleA.position.set(-0.6, by, 0.4); L.scene.add(L.candleA);
    L.candleB = makeCandle(); L.candleB.position.set(0.9, by, 0.4); L.scene.add(L.candleB);
    L.tickers.push((dt, t) => { L.candleA.userData.tick(dt, t); L.candleB.userData.tick(dt, t); });
    L.tumbler = makeTumbler(); L.tumbler.position.set(-0.6, by + 1.7, 0.4); L.scene.add(L.tumbler);
    L.tagA = addLabel(L, L.candleA, 'Under the tumbler', 1.35);
    L.tagB = addLabel(L, L.candleB, 'In open air', 0.95);
    // oxygen particles under the tumbler; nitrogen and carbon dioxide nearby for the lesson
    L.o2cloud = new GasCloud('oxygen', { count: 60, radius: 0.33, size: 0.09, center: [-0.6, by + 0.55, 0.4] });
    L.o2air = new GasCloud('oxygen', { count: 40, radius: 0.25, size: 0.09, center: [0.0, by + 1.15, 0.3] });
    L.n2cloud = new GasCloud('nitrogen', { count: 60, radius: 0.28, size: 0.09, center: [0.65, by + 1.15, 0.3] });
    L.co2cloud = new GasCloud('co2', { count: 30, radius: 0.22, size: 0.09, center: [1.3, by + 1.15, 0.3] });
    for (const c of [L.o2cloud, L.o2air, L.n2cloud, L.co2cloud]) { c.points.material.blending = THREE.NormalBlending; c.amp = 0.05; L.scene.add(c.points); L.clouds.push(c); }
    L.airTags = [addLabel(L, L.o2air.points, 'Oxygen', 0.42), addLabel(L, L.n2cloud.points, 'Nitrogen', 0.45), addLabel(L, L.co2cloud.points, 'Carbon dioxide', 0.4)];
    L.puffs = ['nitrogen', 'oxygen', 'co2'].map(k => {
      const c = new GasCloud(k, { count: 40, radius: 0.22, size: 0.09, center: [0, 0, 0] });
      c.points.material.blending = THREE.NormalBlending; c.points.visible = false; L.scene.add(c.points); L.clouds.push(c); return c;
    });
    L.oxyJar = makeJar('O2'); L.oxyJar.position.set(1.0, by, 0.3); L.oxyJar.userData.gas.points.material.color.setHex(GAS.oxygen.color); L.scene.add(L.oxyJar); L.clouds.push(L.oxyJar.userData.gas);
    L.drone.position.set(-1.9, 2.3, 0.7);
    return () => { if (L) { removeLabels(L); disposeScene(L.scene); } L = null; };
  },

  beats: [
    { title: 'What is combustion?', html: '<p><b>Combustion</b> is the process by which substances combine with the <b>oxygen</b> of the air and <b>give out heat</b>.</p>',
      say: 'Welcome to Mission 3, Sky Guardian. This candle is burning. Burning has a science name: combustion. Combustion is the process by which substances combine with the oxygen of the air and give out heat.',
      show: async (ctx) => { ctx.setScene(L); lay({ tumbler: true, air: true }); await flyCam([0.2, 2.3, 3.6], [0.1, 1.6, 0.4], 1.2); } },
    { title: 'Oxygen supports burning', html: '<p>Oxygen does <b>not burn itself</b>, but it <b>supports burning</b>. It is a <b>supporter of combustion</b>.</p>',
      say: 'Oxygen does not burn by itself. But it supports burning. That is why we call oxygen a supporter of combustion. Watch the candle flame grow bright as oxygen reaches it.',
      show: async (ctx) => { ctx.setScene(L); lay({ tumbler: true, jar: true });
        await flyCam([0.2, 2.3, 3.4], [0.1, 1.5, 0.4], 1);
        const st = L.candleA.userData.state; await ctx.tween(0.8, k => { st.flame = 1 - 0.5 * k; }); await ctx.tween(1, k => { st.flame = 0.5 + 0.7 * k; }, ease.out); } },
    { title: 'The only gas for fire', html: '<p>Oxygen is the <b>only gas</b> in the atmosphere that allows substances to burn in it. If oxygen was absent, it would not be possible to make fires.</p><p>Nitrogen and carbon dioxide do not support burning.</p>',
      say: 'Air has many gases, but oxygen is the only gas present in the atmosphere that allows substances to burn in it. Nitrogen and carbon dioxide do not support burning. If oxygen was absent, it would not be possible to make fires.',
      show: async (ctx) => { ctx.setScene(L); lay({ tumbler: true, air: true }); await flyCam([0.3, 2.5, 4.2], [0.3, 1.6, 0.4], 1.2); } },
    { title: 'A candle under a tumbler', html: '<p>Place a burning candle under a glass tumbler. Very soon, it <b>stops burning</b>.</p>',
      say: 'Now an experiment from page 37. Place a burning candle under a glass tumbler. Watch carefully. Very soon, it stops burning.',
      show: async (ctx) => { ctx.setScene(L); lay({ tumbler: true });
        await flyCam([-0.3, 2.3, 3.4], [-0.6, 1.5, 0.4], 1);
        sfx.clunk(); await ctx.tween(1, k => tumblerAt(1 - k), ease.inOut); L.covered = true; L.o2cloud.points.visible = true; setLevel(1);
        await burnDown(ctx, 0, 4); await goOut(ctx, L.candleA); } },
    { title: 'Why did it go out?', html: '<p>The <b>oxygen</b> of the air under the tumbler is <b>used up</b>, and no more of it is available.</p>',
      say: 'Why did the candle stop burning? The oxygen of the air under the tumbler was used up by the flame, and no more oxygen could get in. The red oxygen particles show it running out.',
      show: async (ctx) => { ctx.setScene(L); lay({ covered: true }); setLevel(1);
        await flyCam([-0.5, 1.9, 2.4], [-0.6, 1.55, 0.4], 1);
        await burnDown(ctx, 0, 5); await goOut(ctx, L.candleA); } },
    { title: 'Oxygen is necessary for burning', html: '<p>This shows that <b>oxygen is necessary for burning</b>.</p>',
      say: 'So this experiment shows that oxygen is necessary for burning. Now it is your turn. Breeze has a little oxygen in its tank. Can you keep the candle alight?',
      show: async (ctx) => { ctx.setScene(L); lay({ two: true }); await flyCam([0.2, 2.4, 3.8], [0.15, 1.5, 0.4], 1.2); } },
  ],

  async flyIn(ctx) {
    await keepAlight(ctx);
    await twoCandles(ctx);
  },

  quizScene(ctx) {
    ctx.setScene(L); lay({ two: true });
    flyCam([0.2, 2.5, 4.2], [0.15, 1.5, 0.4], 1.4);
  },
};

// ---------- Fly-in 1: keep the candle alight ----------
async function keepAlight(ctx) {
  ctx.setScene(L); lay({ tumbler: true });
  await ctx.cam([-0.5, 2.2, 3.3], [-0.6, 1.45, 0.4], 1.2);
  const intro = 'Fly-in! The tumbler comes down over the candle. Watch the oxygen gauge. When it gets low, choose a gas for Breeze to let in. Only the right gas will keep the flame alive.';
  say(intro);
  let p = ctx.showPanel(`<div class="kicker">Fly-in · Keep it burning</div><p class="caption">${esc(intro)}</p>${gauge()}`, '<button class="btn primary pulse" data-act="go">Lower the tumbler</button>');
  setLevel(1);
  await ctx.act(p, ['go']);
  stop();
  p = ctx.showPanel(`<div class="kicker">Fly-in · Keep it burning</div><p class="caption">The flame is using up the oxygen under the tumbler...</p>${gauge()}`);
  setLevel(1);
  sfx.clunk(); await ctx.tween(1, k => tumblerAt(1 - k));
  L.covered = true; L.o2cloud.points.visible = true; setLevel(1);
  L.flyDrone([-1.35, 1.9, 0.75], 1);
  await burnDown(ctx, 0.3, 3.2);
  const gases = shuffle(['nitrogen', 'co2', 'oxygen']);
  let tries = 0, fb = '';
  while (true) {
    const q = 'The oxygen is running low and the flame is getting smaller! Which gas should Breeze let in?';
    if (!fb) say(q);
    p = ctx.showPanel(`<div class="kicker">Fly-in · Keep it burning</div><p class="caption">${esc(q)}</p>${gauge()}${fb}
      <div class="chips">${gases.map(k => `<button class="chip" data-act="g:${k}"><span class="dot" style="background:${GAS[k].css}"></span>${GAS[k].name}</button>`).join('')}</div>`);
    setLevel(O2.level);
    const a = await ctx.act(p, null);
    if (!a.startsWith('g:')) continue;
    const k = a.slice(2);
    p.querySelectorAll('button').forEach(b => (b.disabled = true));
    await puffIn(ctx, k);
    if (k === 'oxygen') {
      sfx.fizz();
      await ctx.tween(0.8, t => setLevel(0.3 + 0.7 * t), ease.out);
      if (tries === 0) ctx.award(50);
      break;
    }
    tries++; sfx.wrong();
    await burnDown(ctx, Math.max(0.12, O2.level - 0.1), 0.8);
    const why = k === 'nitrogen' ? 'Nitrogen does not burn and does not help things burn, so the flame got weaker.' : 'Carbon dioxide does not support burning. It puts out flames, so the flame got weaker.';
    const tip = ctx.challenge ? 'Which gas is a supporter of combustion?' : 'Only one gas in air lets things burn. Try another gas.';
    fb = `<div class="fb bad"><b>The flame shrank!</b>${esc(why)} ${esc(tip)}</div>`;
    say(`${why} ${tip}`);
    L.puffs.forEach(c => c.reset());
  }
  const good = `Yes! Oxygen supports burning, so the flame burns bright again.${tries === 0 ? ' Plus 50 points.' : ''} But Breeze has no more oxygen in the tank. Watch what happens now.`;
  say(good);
  p = ctx.showPanel(`<div class="kicker">Fly-in · Keep it burning</div><div class="fb good"><b>The flame is bright again!</b>${esc(good)}</div>${gauge()}`);
  setLevel(O2.level);
  await ctx.wait(1.2);
  L.flyDrone([-1.9, 2.3, 0.7], 1);
  await burnDown(ctx, 0, 4.5);
  await goOut(ctx, L.candleA);
  // why did it go out?
  const opts = shuffle([
    { t: 'The oxygen under the tumbler was used up', ok: true },
    { t: 'The nitrogen under the tumbler was used up', ok: false },
    { t: 'The glass made the candle too cold', ok: false },
    { t: 'The candle ran out of wax', ok: false },
  ]);
  tries = 0; fb = '';
  while (true) {
    p = ctx.showPanel(`<div class="kicker">Fly-in · Keep it burning</div><p class="caption">The candle went out. Why?</p>${gauge()}
      <div class="chips col">${opts.map((o, i) => `<button class="chip" data-act="o${i}">${esc(o.t)}</button>`).join('')}</div>${fb}`);
    setLevel(O2.level);
    if (tries === 0) say('The candle went out. Why?');
    const a = await ctx.act(p, null);
    const o = opts[Number(a.slice(1))];
    if (o && o.ok) { sfx.correct(); if (tries === 0) ctx.award(50); break; }
    tries++; sfx.wrong(); fb = '<div class="fb bad"><b>Not quite.</b>Look at the gauge. Which gas did the flame use up?</div>';
  }
  const end = 'Right! The oxygen of the air under the tumbler was used up and no more was available. This shows that oxygen is necessary for burning.';
  say(end);
  p = ctx.showPanel(`<div class="kicker">Fly-in · Keep it burning</div><h2>Oxygen is necessary for burning</h2><p class="caption">${esc(end)}</p>`,
    '<button class="btn primary pulse" data-act="go">Next: two candles</button>');
  await ctx.act(p, ['go']);
  stop();
}

// ---------- Fly-in 2: two candles, one covered ----------
async function twoCandles(ctx) {
  ctx.setScene(L); lay({ two: true });
  await ctx.cam([0.2, 2.4, 3.9], [0.15, 1.5, 0.4], 1.2);
  const q = 'Two burning candles. Breeze will put the tumbler over the left candle only. Which candle will stop burning?';
  say(q);
  const opts = shuffle([
    { t: 'The candle under the tumbler', ok: true },
    { t: 'The candle in open air', ok: false },
    { t: 'Both candles', ok: false },
    { t: 'Neither candle', ok: false },
  ]);
  let tries = 0, fb = '', p;
  while (true) {
    p = ctx.showPanel(`<div class="kicker">Fly-in · Two candles</div><p class="caption">${esc(q)}</p>
      <div class="chips col">${opts.map((o, i) => `<button class="chip" data-act="o${i}">${esc(o.t)}</button>`).join('')}</div>${fb}`);
    const a = await ctx.act(p, null);
    const o = opts[Number(a.slice(1))];
    if (o && o.ok) { sfx.correct(); if (tries === 0) ctx.award(50); break; }
    tries++; sfx.wrong();
    fb = `<div class="fb bad"><b>Not quite.</b>${ctx.challenge ? 'Which candle can still get fresh air?' : 'The open-air candle keeps getting fresh air with oxygen. The covered one cannot.'}</div>`;
  }
  p = ctx.showPanel(`<div class="kicker">Fly-in · Two candles</div><p class="caption">Good prediction! Now watch.</p>`);
  say('Good prediction! Now watch.');
  sfx.clunk(); await ctx.tween(1, k => tumblerAt(1 - k));
  L.covered = true; L.o2cloud.points.visible = true; setLevel(1);
  await burnDown(ctx, 0, 4);
  await goOut(ctx, L.candleA);
  const end = 'The candle under the tumbler stopped burning, but the candle in open air keeps burning, because fresh air keeps bringing it oxygen.';
  say(end);
  p = ctx.showPanel(`<div class="kicker">Fly-in · Two candles</div><h2>Just as you predicted</h2><p class="caption">${esc(end)}</p>`,
    '<button class="btn primary pulse" data-act="go">Start the questions</button>');
  await ctx.act(p, ['go']);
  stop();
}

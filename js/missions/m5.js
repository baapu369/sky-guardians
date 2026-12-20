// Mission 5: Hot Car (page 39)
import E, { THREE, GAS, GasCloud, addLabel, removeLabels, disposeScene, flyCam, ease } from '../engine.js';
import { buildStreet, RAY } from '../scenes/street.js';
import { sfx, say, stop } from '../audio.js';
import { esc, shuffle } from '../ui.js';

let S;
const CAM = {
  sky: [[6, 6, 17], [-4, 6.5, -3]],
  car: [[3.4, 2.8, 5.4], [-0.2, 1.3, 0]],
  inside: [[1.9, 2.3, 3.4], [-0.2, 1.45, 0.2]],
  glass: [[10.5, 3.4, 5.4], [7.2, 1.5, -1.2]],
  wide: [[4, 4.8, 13], [2, 2.8, -1]],
};
const PHONE = { sky: [[1, 7.5, 17], [-5.2, 8.6, -4]] }; // narrow screens: aim higher so the Sun stays in view
const view = (k) => (innerWidth <= 900 && PHONE[k]) || CAM[k];
const cam = (k, d = 1.2) => flyCam(view(k)[0], view(k)[1], d);
const SUN = [-11, 14, -9];
const at = (v, d) => v.map((x, i) => x + (d[i] || 0));

function lay(what = {}) {
  S.hideWaves();
  S.shield.material.opacity = what.shield ? 0.22 : 0;
  S.car.userData.setHeat(what.hot ? 1 : 0); S.car.userData.heatGlow.material.opacity = what.hot ? 0.45 : 0;
  S.glasshouse.userData.warm.material.opacity = what.ghWarm ? 0.5 : 0;
  S.co2.forEach(c => { c.points.visible = !!what.co2; });
  S.tags.shield.show(!!what.shield); S.tags.co2.show(!!what.co2); S.tags.gh.show(!!what.ghTag);
  S.rayTags.forEach(t => t.show(false));
}
async function grow(ctx, w, d = 1) { sfx.whoosh(); await ctx.tween(d, k => w.userData.grow(k), ease.out); }
function showAll(waves) { waves.forEach(w => w.userData.grow(1)); }
function rayTags(on) { S.rayTags.forEach((t, i) => t.show(on[i])); }

export default {
  build() {
    S = buildStreet();
    const T = [-0.3, 1.35, 0];
    const toShield = (a, b) => { const t = (a[1] - 10) / (a[1] - b[1]); return a.map((x, i) => x + (b[i] - x) * t); };
    const st = { infrared: at(SUN, [1.7, -0.6, 0.5]), visible: at(SUN, [0, -0.6, 0]), ultraviolet: at(SUN, [-1.5, -0.6, -0.3]) };
    const en = { infrared: at(T, [0.4, 0, 0.35]), visible: at(T, [-0.1, 0, 0]), ultraviolet: toShield(st.ultraviolet, at(T, [-1.2, 0, -0.3])) };
    S.sunRays = {};
    for (const k of ['infrared', 'visible', 'ultraviolet']) S.sunRays[k] = S.addWave(st[k], en[k], k, { radius: 0.07, side: [0.7, 0.4, -0.6] });
    const anchor = (p) => { const o = new THREE.Object3D(); o.position.set(...p); S.scene.add(o); return o; };
    const along = (k, f) => st[k].map((x, i) => x + (en[k][i] - x) * f);
    S.rayTags = ['infrared', 'visible', 'ultraviolet'].map((k, i) => addLabel(S, anchor(along(k, [0.55, 0.4, 0.5][i])), RAY[k].name, 0));
    // heat rays inside the car bouncing off the glass
    S.heatRays = [
      S.addWave([0.2, 1.3, 0.42], [0.2, 1.72, 0.83], 'heat', { radius: 0.03, side: [1, 0, 0] }),
      S.addWave([0.2, 1.72, 0.83], [-0.7, 1.35, 0.15], 'heat', { radius: 0.03, side: [0, 1, 0] }),
      S.addWave([-0.9, 1.3, -0.42], [-0.9, 1.9, -0.2], 'heat', { radius: 0.03, side: [1, 0, 0] }),
      S.addWave([-0.9, 1.9, -0.2], [0.1, 1.35, -0.5], 'heat', { radius: 0.03, side: [0, 1, 0] }),
      S.addWave([0.85, 1.32, 0.3], [1.15, 1.72, 0.1], 'heat', { radius: 0.03, side: [0, 0, 1] }),
      S.addWave([1.15, 1.72, 0.1], [0.4, 1.5, -0.2], 'heat', { radius: 0.03, side: [0, 0, 1] }),
    ];
    // heat rays leaving the ground and caught by carbon dioxide in the air
    S.groundHeat = [
      S.addWave([-3.2, 0.1, 3], [-3.2, 5.6, 3], 'heat', { radius: 0.07, side: [1, 0, 0] }),
      S.addWave([3.2, 0.1, 3.2], [3.2, 5.6, 3.2], 'heat', { radius: 0.07, side: [1, 0, 0] }),
      S.addWave([0, 2.0, 0], [0, 5.6, 1], 'heat', { radius: 0.07, side: [1, 0, 0] }),
    ];
    S.co2 = [[-3.2, 6.1, 3], [3.2, 6.1, 3.2], [0, 6.1, 1]].map(c => {
      const g = new GasCloud('co2', { count: 50, radius: 0.7, size: 0.2, center: c });
      g.points.material.blending = THREE.NormalBlending; g.points.material.color.setHex(0x9aa3ad); S.scene.add(g.points); S.clouds.push(g); return g;
    });
    // sunlight into the glass house
    S.ghRays = [
      S.addWave(at(SUN, [0.4, -0.5, 0.4]), [7.0, 1.6, -1.0], 'infrared', { side: [0, 0.7, 0.7] }),
      S.addWave([6.6, 0.6, -1.3], [7.4, 2.4, -0.6], 'heat', { radius: 0.04, side: [1, 0, 0] }),
      S.addWave([7.4, 2.4, -0.6], [7.9, 0.8, -1.5], 'heat', { radius: 0.04, side: [1, 0, 0] }),
    ];
    const anchor2 = (p) => { const o = new THREE.Object3D(); o.position.set(...p); S.scene.add(o); return o; };
    S.tags = {
      shield: addLabel(S, anchor2([-3, 10, -3]), 'Ozone layer: a shield high up', 0),
      co2: addLabel(S, S.co2[2].points, 'Carbon dioxide in the air', 1.0),
      gh: addLabel(S, S.glasshouse, 'Glass walls and a glass roof', 3.9),
    };
    return () => { if (S) { removeLabels(S); disposeScene(S.scene); } S = null; };
  },

  beats: [
    { title: 'Three kinds of rays', html: '<p>Sunlight consists of mainly three types of rays: <b>infrared</b>, <b>visible</b> and <b>ultraviolet</b>.</p><p class="small muted">Breeze\'s ray scanner gives each kind a colour so you can see them.</p>',
      say: 'Welcome to Mission 5, Hot Car! Sunlight consists of mainly three types of rays or radiations: the infrared rays, the visible rays and the ultraviolet rays. Breeze\'s ray scanner gives each kind a colour, so you can see them.',
      show: async (ctx) => { ctx.setScene(S); lay(); await cam('sky', 1.4); rayTags([true, true, true]);
        await Promise.all([grow(ctx, S.sunRays.infrared, 1.4), grow(ctx, S.sunRays.visible, 1.4), grow(ctx, S.sunRays.ultraviolet, 1.4)]); } },
    { title: 'Which rays reach us?', html: '<p><b>Infrared rays</b> cannot be seen by the human eye but reach the Earth. They heat the various objects on Earth.</p><p><b>Visible light</b> can be seen and reaches the Earth.</p><p><b>Ultraviolet rays</b> cannot be seen and do not reach the Earth: the <b>ozone layer</b> acts as a shield. Ultraviolet rays can cause <b>skin cancer</b>.</p>',
      say: 'Infrared rays cannot be seen by the human eye, but they reach the Earth and heat up the objects here. Visible light can be seen, and it reaches the Earth too. Ultraviolet rays cannot be seen. They do not reach the Earth, because the ozone layer high up acts as a shield. That protects us, because ultraviolet rays can cause skin cancer.',
      show: async (ctx) => { ctx.setScene(S); lay({ shield: true }); showAll(Object.values(S.sunRays)); rayTags([true, true, true]); await cam('sky', 1); } },
    { title: 'Heat that cannot escape', html: '<p>Infrared rays that enter the atmosphere <b>heat up</b> objects on Earth. The hot objects give off <b>heat rays</b> (also infrared). These are <b>absorbed by the carbon dioxide</b> in the air and not allowed to escape. So the environment within the atmosphere is <b>warmed</b>.</p>',
      say: 'The infrared rays that enter the atmosphere heat up the objects on Earth. These hot objects then give off heat rays, which are also infrared. The heat rays are absorbed by the carbon dioxide in the air and are not allowed to escape from the atmosphere. Thus, the environment within the Earth\'s atmosphere is warmed.',
      show: async (ctx) => { ctx.setScene(S); lay({ co2: true }); await cam('wide', 1.3);
        await Promise.all(S.groundHeat.map(w => grow(ctx, w, 1.8))); } },
    { title: 'The greenhouse effect', html: '<p><b>Greenhouse effect:</b> the temperature is raised (increased) in an enclosed area to create warmer conditions.</p><p><b>Greenhouse gases</b> trap certain infrared radiations and produce the greenhouse effect, heating up the environment. <b>Carbon dioxide</b> is one such greenhouse gas.</p>',
      say: 'This is called the greenhouse effect: the temperature is raised in an enclosed area to create warmer conditions. Gases which trap certain infrared radiations and produce the greenhouse effect, heating up the environment, are called greenhouse gases. Carbon dioxide is one such greenhouse gas.',
      show: async (ctx) => { ctx.setScene(S); lay({ co2: true }); showAll(S.groundHeat); await cam('wide', 1); } },
    { title: 'Where the name comes from', html: '<p>The term <b>greenhouse effect</b> was first used by <b>horticulturists</b>, people who grow ornamental and fruit plants.</p><p>They grew green plants in small houses with <b>glass walls and glass roofs</b>, to raise the temperature inside so it was suitable for the growth of the plants.</p>',
      say: 'Where does the name come from? The term greenhouse effect was first used by horticulturists. Horticulturists are people who grow ornamental and fruit plants. They grew green plants in small houses made of glass walls and glass roofs, to raise the temperature inside, so that it was suitable for the growth of the plants.',
      show: async (ctx) => { ctx.setScene(S); lay({ ghTag: true }); await cam('glass', 1.4); await grow(ctx, S.ghRays[0], 1.2);
        await grow(ctx, S.ghRays[1], 0.6); await grow(ctx, S.ghRays[2], 0.6); await ctx.tween(1, k => { S.glasshouse.userData.warm.material.opacity = 0.5 * k; }); } },
    { title: 'Experience the greenhouse effect', html: '<p>On a hot afternoon, park a car in the Sun and roll up its window panes. After a few hours, the inside of the car is <b>much hotter</b> than the outside.</p>',
      say: 'You can experience the greenhouse effect yourself. On a hot afternoon, park a car in the Sun and roll up its window panes. After a few hours, when you enter the car, you will find that the inside is much hotter than the outside. Let us find out why.',
      show: async (ctx) => { ctx.setScene(S); lay(); await cam('car', 1.3); } },
  ],

  async flyIn(ctx) {
    await rayScanner(ctx);
    await hotHours(ctx);
    await glassHouse(ctx);
  },

  quizScene(ctx) {
    ctx.setScene(S); lay({ hot: true, ghWarm: true });
    cam('wide', 1.4);
  },
};

// ---------- Fly-in 1: which rays heat the seats? ----------
async function rayScanner(ctx) {
  ctx.setScene(S); lay({ shield: true });
  await ctx.cam(view('sky')[0], view('sky')[1], 1.2);
  showAll(Object.values(S.sunRays)); rayTags([true, true, true]);
  const q = 'Fly-in! Ray scanner on. The car is parked in the Sun with its windows rolled up. Which kind of ray comes through the glass and heats up the seats?';
  say(q);
  const kinds = shuffle(['infrared', 'visible', 'ultraviolet']);
  let tries = 0, fb = '', p;
  while (true) {
    p = ctx.showPanel(`<div class="kicker">Fly-in · Ray scanner</div><p class="caption">${esc(q)}</p>${fb}
      <div class="chips">${kinds.map(k => `<button class="chip" data-act="r:${k}"><span class="dot" style="background:${RAY[k].css}"></span>${RAY[k].name}</button>`).join('')}</div>`);
    const a = await ctx.act(p, null);
    if (!a.startsWith('r:')) continue;
    const k = a.slice(2);
    if (k === 'infrared') { sfx.correct(); if (tries === 0) ctx.award(50); break; }
    tries++; sfx.wrong();
    const why = k === 'ultraviolet' ? 'Ultraviolet rays do not even reach the Earth. The ozone layer stops them.' : 'Visible light reaches the car and lets us see, but the book says another kind of ray heats objects.';
    const tip = ctx.challenge ? 'Which rays are heat radiations?' : 'Look for the rays that cannot be seen but reach the Earth.';
    fb = `<div class="fb bad"><b>Not ${esc(RAY[k].name.toLowerCase())}.</b>${esc(why)} ${esc(tip)}</div>`; say(`${why} ${tip}`);
  }
  ctx.showPanel('<div class="kicker">Fly-in · Ray scanner</div><p class="caption">Yes! Watch the infrared rays heat up the seats.</p>');
  say('Yes! Infrared rays heat up objects. Watch the seats.');
  await ctx.cam(CAM.car[0], CAM.car[1], 1.2);
  S.sunRays.visible.userData.grow(0); S.sunRays.ultraviolet.userData.grow(0); rayTags([false, false, false]);
  await ctx.tween(1.6, k => { S.car.userData.setHeat(k * 0.6); S.car.userData.heatGlow.material.opacity = 0.3 * k; });
  const p2 = ctx.showPanel('<div class="kicker">Fly-in · Ray scanner</div><h2>The seats are heating up</h2><p class="caption">The glass panes let the infrared rays in, and the objects inside get heated up.</p>', '<button class="btn primary pulse" data-act="go">Next: wait a few hours</button>');
  say('The glass panes let the infrared rays in, and the objects inside get heated up.');
  await ctx.act(p2, ['go']); stop();
}

// ---------- Fly-in 2: a few hours in the Sun ----------
async function hotHours(ctx) {
  ctx.setScene(S); lay();
  S.sunRays.infrared.userData.grow(1);
  await ctx.cam(CAM.inside[0], CAM.inside[1], 1.2);
  const text = 'Drag the clock to let a few hours pass. Watch both thermometers.';
  say(text);
  const therm = `<div class="therms"><div class="therm"><div class="tube"><i id="tOut" style="height:45%"></i></div>Outside</div><div class="therm"><div class="tube"><i id="tIn" style="height:45%"></i></div>Inside the car</div></div>`;
  let p = ctx.showPanel(`<div class="kicker">Fly-in · Hot afternoon</div><p class="caption">${esc(text)}</p>${therm}
    <div class="setrow"><span>Time passed</span><input type="range" id="carT" min="0" max="3" step="0.05" value="0" aria-label="Hours passed"><b id="carV">0 hours</b></div>`,
    '<button class="btn primary" data-act="go" id="carGo" disabled>What happened?</button>');
  const sl = p.querySelector('#carT'), v = p.querySelector('#carV'), go = p.querySelector('#carGo'), tin = p.querySelector('#tIn');
  sl.oninput = () => {
    const h = Number(sl.value), k = h / 3;
    v.textContent = `${h.toFixed(1)} hours`;
    tin.style.height = (45 + 50 * k) + '%';
    S.car.userData.setHeat(0.3 + 0.7 * k); S.car.userData.heatGlow.material.opacity = 0.15 + 0.4 * k;
    S.heatRays.forEach((w, i) => w.userData.grow(Math.max(0, Math.min(1, k * 3 - (i % 2) * 0.6 - Math.floor(i / 2) * 0.4))));
    if (h >= 2.5 && go.disabled) { go.disabled = false; go.classList.add('pulse'); sfx.coin(); }
  };
  await ctx.act(p, ['go']);
  const opts = shuffle([
    { t: 'The glass let the infrared rays in, but did not let the heat given off by the hot objects escape', ok: true },
    { t: 'The glass let ultraviolet rays in, which heated the car', ok: false },
    { t: 'The car made its own heat with the engine off', ok: false },
    { t: 'Cold air could not get in because of the wheels', ok: false },
  ]);
  let tries = 0, fb = '';
  while (true) {
    p = ctx.showPanel(`<div class="kicker">Fly-in · Hot afternoon</div><p class="caption">The inside of the car is much hotter than the outside. Why?</p>
      <div class="chips col">${opts.map((o, i) => `<button class="chip" data-act="o${i}">${esc(o.t)}</button>`).join('')}</div>${fb}`);
    if (tries === 0) say('The inside of the car is much hotter than the outside. Why?');
    const a = await ctx.act(p, null);
    const o = opts[Number(a.slice(1))];
    if (o && o.ok) { sfx.correct(); if (tries === 0) ctx.award(50); break; }
    tries++; sfx.wrong(); fb = '<div class="fb bad"><b>Not quite.</b>Look at the dark red heat rays bouncing off the glass.</div>';
  }
  const end = 'Right! The glass panes let the infrared rays in and the objects got heated up. But the glass does not allow the heat radiated from the objects to escape. This raises the temperature inside the car.';
  say(end);
  p = ctx.showPanel(`<div class="kicker">Fly-in · Hot afternoon</div><h2>Heat trapped inside</h2><p class="caption">${esc(end)}</p>`, '<button class="btn primary pulse" data-act="go">Next: the glass house</button>');
  await ctx.act(p, ['go']); stop();
}

// ---------- Fly-in 3: which building works like the car? ----------
async function glassHouse(ctx) {
  ctx.setScene(S); lay();
  await ctx.cam(CAM.wide[0], CAM.wide[1], 1.2);
  const q = 'Horticulturists, people who grow ornamental and fruit plants, use the same idea as the hot car. What kind of house do they grow their plants in?';
  say(q);
  const opts = shuffle([
    { t: 'A small house with glass walls and a glass roof', ok: true },
    { t: 'A tent with open sides', ok: false },
    { t: 'A house with no roof at all', ok: false },
  ]);
  let tries = 0, fb = '', p;
  while (true) {
    p = ctx.showPanel(`<div class="kicker">Fly-in · Glass house</div><p class="caption">${esc(q)}</p><div class="chips col">${opts.map((o, i) => `<button class="chip" data-act="o${i}">${esc(o.t)}</button>`).join('')}</div>${fb}`);
    const a = await ctx.act(p, null);
    const o = opts[Number(a.slice(1))];
    if (o && o.ok) { sfx.correct(); if (tries === 0) ctx.award(50); break; }
    tries++; sfx.wrong(); fb = `<div class="fb bad"><b>Not quite.</b>${ctx.challenge ? 'What made the car hot inside?' : 'The car got hot because of its glass panes. The plant house needs the same thing.'}</div>`;
  }
  ctx.showPanel('<div class="kicker">Fly-in · Glass house</div><p class="caption">Watch the glass house warm up.</p>');
  S.tags.gh.show(true);
  await ctx.cam(CAM.glass[0], CAM.glass[1], 1.2);
  await grow(ctx, S.ghRays[0], 1.2); await grow(ctx, S.ghRays[1], 0.6); await grow(ctx, S.ghRays[2], 0.6);
  await ctx.tween(1, k => { S.glasshouse.userData.warm.material.opacity = 0.5 * k; });
  const end = 'The glass walls and roof raise the temperature inside, so it is suitable for the growth of the plants. That is why we call it the greenhouse effect.';
  say(end);
  p = ctx.showPanel(`<div class="kicker">Fly-in · Glass house</div><h2>A greenhouse!</h2><p class="caption">${esc(end)}</p>`, '<button class="btn primary pulse" data-act="go">Start the questions</button>');
  await ctx.act(p, ['go']); stop();
}

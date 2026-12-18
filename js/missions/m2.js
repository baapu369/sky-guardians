// Mission 2: Gas Detective (page 37)
import E, { THREE, GAS, addLabel, removeLabels, disposeScene, flyCam, ease } from '../engine.js';
import { buildLab, makeJar, makeTestTube, makeDish, makeSplinter } from '../scenes/lab.js';
import { sfx, say, stop } from '../audio.js';
import { esc, shuffle } from '../ui.js';

let L;
const KEYS = ['nitrogen', 'oxygen', 'co2'];
const CARD = {
  nitrogen: ['Colourless and odourless', 'Slightly lighter than air', 'Insoluble in water', 'Does not burn, and does not help things burn'],
  oxygen: ['Colourless and odourless', 'Slightly heavier than air', 'Slightly soluble in water (water animals and plants breathe it)', 'Does not burn itself, but supports burning'],
  co2: ['Colourless and odourless', 'One and a half (1.5) times heavier than air', 'Fairly soluble in water (water plants use it for photosynthesis)', 'Does not burn, and does not help things burn'],
};
const card = k => `<div class="idcard"><h3><span class="dot" style="background:${GAS[k].css}"></span>Gas ID card: ${GAS[k].name}</h3><ul>${CARD[k].map(l => `<li>${esc(l)}</li>`).join('')}</ul></div>`;

function resetSplinter() {
  const s = L.splinter, st = s.userData.state;
  st.glow = 1; st.flame = 0; st.smoke = 0;
  s.position.set(L.home.x, L.home.y, L.home.z); s.rotation.set(0, 0, 0.25);
}
function setDemo(key) {
  const g = L.demo.userData.gas;
  if (!key) { L.demo.visible = false; L.demoTag.show(false); return; }
  L.demo.visible = true; g.points.material.color.setHex(GAS[key].color);
  g.points.material.blending = THREE.NormalBlending; g.points.material.opacity = 0.85;
  L.demoTag.set(GAS[key].name); L.demoTag.show(true);
}
function lay(what) {
  L.jars.forEach(j => { j.visible = !!what.jars; }); L.jarTags.forEach(t => t.show(!!what.jars));
  L.tube.visible = !!what.tube; L.dish.visible = !!what.dish; L.splinter.visible = !!what.splinter;
  setDemo(what.demo || null);
}

// glowing splinter into a jar; returns a promise
async function splinterTest(ctx, jar, gasKey) {
  const s = L.splinter, st = s.userData.state, lid = jar.userData.lid;
  resetSplinter();
  const p0 = s.position.clone();
  const top = new THREE.Vector3(jar.position.x, L.benchY + 1.5, jar.position.z);
  const inJar = new THREE.Vector3(jar.position.x, L.benchY + 0.45, jar.position.z);
  await ctx.tween(0.7, k => { s.position.lerpVectors(p0, top, k); s.rotation.z = 0.25 * (1 - k); });
  sfx.click();
  await ctx.tween(0.35, k => { lid.position.y = 0.83 + 0.5 * k; lid.position.x = 0.45 * k; });
  await ctx.tween(0.6, k => s.position.lerpVectors(top, inJar, k));
  if (gasKey === 'oxygen') {
    sfx.fizz();
    await ctx.tween(0.5, k => { st.flame = k; });
  } else {
    sfx.hiss();
    await ctx.tween(0.8, k => { st.glow = 1 - k; st.smoke = k; });
  }
  await ctx.wait(0.9);
  await ctx.tween(0.6, k => s.position.lerpVectors(inJar, top, k));
  await ctx.tween(0.35, k => { lid.position.y = 0.83 + 0.5 * (1 - k); lid.position.x = 0.45 * (1 - k); });
}
// bubble the gas through limewater
async function limeTest(ctx, gasKey) {
  const t = L.tube;
  t.userData.setMilky(0); t.userData.bubbling = true; sfx.bubble();
  await ctx.wait(1.2);
  if (gasKey === 'co2') await ctx.tween(1.6, k => t.userData.setMilky(k), ease.out);
  else await ctx.wait(1.2);
  t.userData.bubbling = false;
}

export default {
  build() {
    L = buildLab();
    const by = L.benchY;
    L.jars = []; L.jarTags = [];
    ['A', 'B', 'C'].forEach((n, i) => {
      const j = makeJar(n); j.position.set(-1.6 + i * 1.1, by, 0.4); L.scene.add(j); L.jars.push(j);
      j.userData.gas.points.material.blending = THREE.NormalBlending; j.userData.gas.points.material.color.setHex(0xa9b8c6);
      L.clouds.push(j.userData.gas);
      j.userData.name = n;
      j.traverse(o => { o.userData.onPick = () => document.querySelector(`#panel [data-act="jar:${n}"]`)?.click(); });
      L.jarTags.push(addLabel(L, j, `Jar ${n}`, 1.05));
    });
    L.demo = makeJar(''); L.demo.position.set(-0.5, by, 0.4); L.scene.add(L.demo); L.clouds.push(L.demo.userData.gas);
    L.demoTag = addLabel(L, L.demo, '', 1.05);
    L.tube = makeTestTube(0); L.tube.position.set(1.9, by, 0.5); L.scene.add(L.tube); L.tickers.push(dt => L.tube.userData.tick(dt));
    L.tubeTag = addLabel(L, L.tube, 'Limewater', 0.95);
    L.dish = makeDish(); L.dish.position.set(0.3, by, 0.5); L.scene.add(L.dish);
    L.splinter = makeSplinter(); L.home = new THREE.Vector3(2.9, by + 0.9, 0.5); L.scene.add(L.splinter);
    L.tickers.push((dt, t) => L.splinter.userData.tick(dt, t));
    resetSplinter();
    return () => { if (L) { removeLabels(L); disposeScene(L.scene); } L = null; };
  },

  beats: [
    { title: 'Meet the gases', html: card('nitrogen'),
      say: 'Welcome, Gas Detective! Three gases in air matter most for this case. First, nitrogen. It is colourless and odourless, slightly lighter than air, and insoluble in water. It does not burn, and it does not help things burn.',
      show: async (ctx) => { ctx.setScene(L); lay({ demo: 'nitrogen', tube: true }); L.tubeTag.show(false); await flyCam([-0.5, 2.4, 3.6], [-0.5, 1.5, 0.3], 1.2); } },
    { title: 'Oxygen', html: card('oxygen'),
      say: 'Oxygen is also colourless and odourless. It is slightly heavier than air and slightly soluble in water, so plants and animals in water can use it for respiration. Oxygen does not burn itself, but it supports burning.',
      show: async (ctx) => { ctx.setScene(L); lay({ demo: 'oxygen' }); await flyCam([-0.5, 2.4, 3.6], [-0.5, 1.5, 0.3], 0.8); } },
    { title: 'Carbon dioxide', html: card('co2'),
      say: 'Carbon dioxide is colourless and odourless too. It is one and a half times heavier than air and fairly soluble in water, so water plants use it for photosynthesis. It does not burn, and it does not help things burn.',
      show: async (ctx) => { ctx.setScene(L); lay({ demo: 'co2' }); await flyCam([-0.5, 2.4, 3.6], [-0.5, 1.5, 0.3], 0.8); } },
    { title: 'The test for oxygen', html: '<p>Put a <b>glowing splinter</b> into the gas. If it bursts back into flame, the gas is <b>oxygen</b>.</p>',
      say: 'Here is the test for oxygen. Put a glowing splinter into the jar. Oxygen relights the glowing splinter. Watch it burst into flame!',
      show: async (ctx) => { ctx.setScene(L); lay({ demo: 'oxygen', splinter: true }); resetSplinter(); await flyCam([0.6, 2.7, 4.6], [0, 1.6, 0.3], 1); await splinterTest(ctx, L.demo, 'oxygen'); } },
    { title: 'Two tests for carbon dioxide', html: '<p>Carbon dioxide <b>puts out</b> a glowing splinter, and it turns <b>limewater milky</b>.</p><p>Limewater is a colourless solution of <b>calcium hydroxide</b>, also called <b>slaked lime</b>.</p>',
      say: 'Carbon dioxide puts out a glowing splinter. And when it bubbles through limewater, the limewater turns milky. Limewater is a colourless solution of calcium hydroxide, also called slaked lime.',
      show: async (ctx) => { ctx.setScene(L); lay({ demo: 'co2', splinter: true, tube: true }); L.tubeTag.show(true); resetSplinter(); L.tube.userData.setMilky(0);
        await flyCam([0.7, 2.7, 4.8], [0.6, 1.6, 0.3], 1); await splinterTest(ctx, L.demo, 'co2'); await limeTest(ctx, 'co2'); } },
    { title: 'Carbon dioxide in air', html: '<p>Leave a dish of clear limewater open to the air. After a few hours it turns <b>milky</b>, because air contains carbon dioxide.</p>',
      say: 'One more clue. If you leave clear limewater open in the air, it slowly turns milky after a few hours. That shows there is carbon dioxide in the air around us.',
      show: async (ctx) => { ctx.setScene(L); lay({ dish: true }); L.dish.userData.setMilky(0); await flyCam([0.3, 2.3, 3.2], [0.3, 1.2, 0.4], 1); await ctx.tween(4, k => L.dish.userData.setMilky(k), ease.inOut); } },
  ],

  async flyIn(ctx) {
    await mysteryJars(ctx);
    await dishTimelapse(ctx);
  },

  quizScene(ctx) {
    ctx.setScene(L); lay({ jars: true, tube: true, splinter: true }); L.tubeTag.show(true); resetSplinter();
    flyCam([0.2, 2.7, 5.6], [0.2, 1.5, 0.3], 1.4);
  },
};

// ---------- Fly-in: three mystery jars ----------
async function mysteryJars(ctx) {
  ctx.setScene(L);
  lay({ jars: true, tube: true, splinter: true }); L.tubeTag.show(true); resetSplinter(); L.tube.userData.setMilky(0);
  const secret = shuffle(KEYS);
  const jars = L.jars.map((j, i) => ({ j, n: j.userData.name, key: secret[i], spl: null, lime: null, filed: null, tries: 0 }));
  await ctx.cam([0.4, 2.8, 5.6], [0.2, 1.5, 0.3], 1.4);
  const intro = 'Fly-in! Three jars arrived with no labels. One holds nitrogen, one oxygen and one carbon dioxide. Pick a jar, run a test, and file it under the right gas.';
  say(intro);
  let msg = `<p class="caption">${esc(intro)}</p>`;
  const book = () => `<table class="notebook"><tr><th>Jar</th><th>Splinter</th><th>Limewater</th><th>Filed as</th></tr>${jars.map(r => `<tr><td>${r.n}</td><td>${r.spl ?? '?'}</td><td>${r.lime ?? '?'}</td><td>${r.filed ? GAS[r.filed].name : '?'}</td></tr>`).join('')}</table>`;
  while (jars.some(r => !r.filed)) {
    const open = jars.filter(r => !r.filed);
    let p = ctx.showPanel(`<div class="kicker">Fly-in · Mystery jars</div>${msg}${book()}<p class="small muted">Tap a jar below, or tap it on the bench.</p>
      <div class="chips">${open.map(r => `<button class="chip" data-act="jar:${r.n}">Jar ${r.n}</button>`).join('')}</div>`);
    const a = await ctx.act(p, null);
    if (!a.startsWith('jar:')) continue;
    const r = jars.find(x => x.n === a.slice(4));
    if (!r || r.filed) continue;
    await ctx.cam([r.j.position.x + 0.8, 2.6, 4.4], [r.j.position.x + 0.6, 1.5, 0.3], 0.8);
    let note = '';
    while (!r.filed) {
      p = ctx.showPanel(`<div class="kicker">Fly-in · Jar ${r.n}</div>${note}${book()}<p class="caption">What would you like to do with jar ${r.n}?</p>
        <div class="chips col"><button class="chip" data-act="spl">Glowing splinter test</button><button class="chip" data-act="lime">Limewater test</button></div>
        <p class="small muted">File it as:</p><div class="chips">${KEYS.map(k => `<button class="chip" data-act="file:${k}"><span class="dot" style="background:${GAS[k].css}"></span>${GAS[k].name}</button>`).join('')}</div>
        <div class="row"><button class="btn small ghost" data-act="back">Pick another jar</button></div>`);
      const b = await ctx.act(p, null);
      if (b === 'back') break;
      p.querySelectorAll('button').forEach(x => (x.disabled = true));
      if (b === 'spl') {
        await splinterTest(ctx, r.j, r.key);
        r.spl = r.key === 'oxygen' ? 'Relit!' : 'Went out';
        note = `<div class="fb info"><b>Splinter test on jar ${r.n}</b>${r.key === 'oxygen' ? 'The glowing splinter burst into flame.' : 'The glowing splinter went out.'}</div>`;
        say(r.key === 'oxygen' ? 'It burst into flame!' : 'The splinter went out.');
        resetSplinter();
      } else if (b === 'lime') {
        await limeTest(ctx, r.key);
        r.lime = r.key === 'co2' ? 'Milky' : 'Clear';
        note = `<div class="fb info"><b>Limewater test on jar ${r.n}</b>${r.key === 'co2' ? 'The limewater turned milky.' : 'The limewater stayed clear.'}</div>`;
        say(r.key === 'co2' ? 'The limewater turned milky!' : 'The limewater stayed clear.');
        L.tube.userData.setMilky(0);
      } else if (b.startsWith('file:')) {
        const k = b.slice(5);
        if (k === r.key) {
          sfx.correct();
          const pts = r.tries === 0 ? 50 : 0; if (pts) ctx.award(pts);
          r.filed = k;
          r.j.userData.gas.points.material.color.setHex(GAS[k].color);
          msg = `<div class="fb good"><b>Case closed: jar ${r.n} is ${GAS[k].name.toLowerCase()}.</b>${pts ? '+50 points. ' : ''}${esc(reason(k))}</div>`;
          say(`Correct! Jar ${r.n} is ${GAS[k].name}.`);
          L.jarTags[L.jars.indexOf(r.j)].set(`Jar ${r.n}: ${GAS[k].name}`);
        } else {
          r.tries++; sfx.wrong();
          const hint = !r.spl && !r.lime ? 'Try a test first. The splinter and limewater tests give you clues.' : hintFor(r, k, ctx.challenge);
          note = `<div class="fb bad"><b>Not ${GAS[k].name.toLowerCase()}.</b>${esc(hint)}</div>`;
          say(`Not quite. ${hint}`);
        }
      }
    }
  }
  sfx.fanfare();
  const p = ctx.showPanel(`<div class="kicker">Fly-in · All jars filed</div><h2>Brilliant detective work!</h2>${book()}<p class="caption">One more mystery: what happens to limewater left out in the open air?</p>`,
    `<button class="btn primary pulse" data-act="go">Next: the open dish</button>`);
  say('All three jars are filed. Brilliant detective work! One more mystery.');
  await ctx.act(p, ['go']);
  stop();
}
function reason(k) {
  return k === 'oxygen' ? 'Oxygen relights a glowing splinter.'
    : k === 'co2' ? 'Carbon dioxide puts out the splinter and turns limewater milky.'
      : 'Nitrogen puts out the splinter but leaves limewater clear.';
}
function hintFor(r, wrong, challenge) {
  if (r.spl === 'Relit!') return 'The splinter relit. Which gas supports burning?';
  if (r.lime === 'Milky') return 'The limewater turned milky. Which gas does that?';
  if (r.spl === 'Went out' && r.lime === 'Clear') return 'The splinter went out and the limewater stayed clear. Which gas does not support burning and does not turn limewater milky?';
  if (r.spl === 'Went out') return challenge ? 'Two gases put out a splinter. Try the limewater test to tell them apart.' : 'Nitrogen and carbon dioxide both put out a splinter. The limewater test tells them apart.';
  return 'Clear limewater rules out carbon dioxide. Try the splinter test next.';
}

// ---------- the open dish time-lapse ----------
async function dishTimelapse(ctx) {
  lay({ dish: true, jars: false }); L.dish.userData.setMilky(0);
  await ctx.cam([0.3, 2.3, 3.2], [0.3, 1.2, 0.4], 1.2);
  const text = 'A dish of clear limewater is left open in the air. Drag the time slider to speed up the clock.';
  let p = ctx.showPanel(`<div class="kicker">Fly-in · The open dish</div><p class="caption">${esc(text)}</p>
    <div class="setrow"><span>Time passed</span><input type="range" id="dishT" min="0" max="6" step="0.1" value="0" aria-label="Hours passed"><b id="dishV">0 hours</b></div><div id="dishFb"></div>`,
    `<button class="btn primary" data-act="go" id="dishGo" disabled>What happened?</button>`);
  say(text);
  const sl = p.querySelector('#dishT'), v = p.querySelector('#dishV'), go = p.querySelector('#dishGo');
  sl.oninput = () => {
    const h = Number(sl.value);
    v.textContent = `${h.toFixed(1)} hours`;
    L.dish.userData.setMilky(Math.min(1, Math.max(0, (h - 0.5) / 4)));
    if (h >= 4) { go.disabled = false; go.classList.add('pulse'); }
  };
  await ctx.act(p, ['go']);
  const opts = shuffle([
    { t: 'It took in carbon dioxide from the air', ok: true },
    { t: 'It took in oxygen from the air', ok: false },
    { t: 'It took in nitrogen from the air', ok: false },
    { t: 'Nothing. Limewater turns milky by itself', ok: false },
  ]);
  let tries = 0, fb = '';
  while (true) {
    p = ctx.showPanel(`<div class="kicker">Fly-in · The open dish</div><p class="caption">After a few hours the limewater turned milky. Why?</p>
      <div class="chips col">${opts.map((o, i) => `<button class="chip" data-act="o${i}">${esc(o.t)}</button>`).join('')}</div>${fb}`);
    const a = await ctx.act(p, null);
    const o = opts[Number(a.slice(1))];
    if (o && o.ok) { sfx.correct(); if (tries === 0) ctx.award(50); break; }
    tries++; sfx.wrong(); fb = '<div class="fb bad"><b>Not quite.</b>Which gas turns limewater milky?</div>';
  }
  const end = 'Yes! The air contains carbon dioxide, so limewater left open in the air turns milky after a few hours.';
  say(end);
  p = ctx.showPanel(`<div class="kicker">Fly-in · The open dish</div><h2>Air contains carbon dioxide</h2><p class="caption">${esc(end)}</p>`,
    `<button class="btn primary pulse" data-act="go">Start the questions</button>`);
  await ctx.act(p, ['go']);
  stop();
}

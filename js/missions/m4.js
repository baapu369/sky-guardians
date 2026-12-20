// Mission 4: Life Gases (page 38)
import E, { THREE, GAS, GasCloud, addLabel, removeLabels, disposeScene, flyCam, ease } from '../engine.js';
import { buildNature } from '../scenes/nature.js';
import { sfx, say, stop } from '../audio.js';
import { esc, shuffle } from '../ui.js';

let N;
const CAM = {
  beads: [[0.3, 2.5, 4.8], [-0.5, 1.8, 1.2]],
  runner: [[1.6, 2.0, 4.8], [0.6, 1.15, 1.6]],
  pond: [[3.3, 3.2, 4.0], [3.2, 0.3, 0.5]],
  leaf: [[-0.4, 4.3, 7.0], [-1.9, 3.5, 0.4]],
  wide: [[0.4, 3.6, 8.5], [0.2, 1.3, 0.6]],
};
const cam = (k, d = 1.2) => flyCam(CAM[k][0], CAM[k][1], d);

function lay(what = {}) {
  N.cN.points.visible = !!what.n; N.cO.points.visible = !!what.o; N.cC.points.visible = !!what.c; N.cOut.points.visible = !!what.out;
  for (const c of [N.cN, N.cO, N.cC, N.cOut]) c.reset();
  N.setChain(what.chain ? 1 : 0); N.beads.visible = !!what.beads;
  N.water.on = !!what.water; N.setStarch(what.starch ? 1 : 0);
  N.beam.material.opacity = what.sun ? 0.25 : 0; N.aimBeam();
  N.leafM.emissiveIntensity = what.sun ? 0.25 : 0;
  N.energy.k = what.energy ? 1 : 0; N.run.speed = what.energy ? 1 : 0.4;
  N.tags.food.show(!!what.starch); N.tags.protein.show(!!what.chain); N.tags.pond.show(!!what.pond);
  N.tags.leaf.show(!!what.leafTag); N.tags.runner.show(!!what.runnerTag);
}
const chip = (k, label) => `<button class="chip" data-act="${k}">${esc(label)}</button>`;

async function makeFood(ctx) {
  // sunlight, carbon dioxide in, water up the stem, starch forms, oxygen out
  N.beam.material.opacity = 0; N.aimBeam();
  await ctx.tween(0.8, k => { N.beam.material.opacity = 0.28 * k; N.leafM.emissiveIntensity = 0.25 * k; });
  N.cC.points.visible = true; N.cC.reset(); N.water.on = true; sfx.scoop();
  await N.cC.streamTo(N.leafPos(), 1.6);
  N.cC.points.visible = false;
  await ctx.tween(1.4, k => N.setStarch(k));
  N.tags.food.show(true); sfx.coin();
  N.cOut.points.visible = true; N.cOut.reset();
  N.cOut.points.position.copy(N.leafPos());
  N.cOut.target.copy(N.leafPos()).add(new THREE.Vector3(0.6, 2.2, 0.8));
  sfx.whoosh();
  await ctx.tween(1.6, k => { N.cOut.points.position.lerpVectors(N.leafPos(), N.cOut.target, k); });
}

export default {
  build() {
    N = buildNature();
    const mk = (key, n, c) => { const g = new GasCloud(key, { count: n, radius: 0.3, size: 0.11, center: c }); g.points.material.blending = THREE.NormalBlending; N.scene.add(g.points); N.clouds.push(g); return g; };
    N.cN = mk('nitrogen', 50, [0.1, 2.55, 1.2]);
    N.cO = mk('oxygen', 50, [1.8, 2.4, 1.8]);
    N.cC = mk('co2', 45, [-1.0, 3.8, 1.2]);
    N.cOut = mk('oxygen', 40, [-2.0, 3.0, 0.5]);
    N.tags = {
      food: addLabel(N, N.leaf, 'Food (starch) formed', -0.2),
      protein: addLabel(N, N.beads, 'Protein', 0.45),
      pond: addLabel(N, N.pond, 'Oxygen dissolved in water', 1.15),
      leaf: addLabel(N, N.leaf, 'Green leaf', 1.1),
      runner: addLabel(N, N.runner, 'Energy for the body', 1.95),
    };
    N.chainTags = [addLabel(N, N.cN.points, 'Nitrogen', 0.45), addLabel(N, N.cO.points, 'Oxygen', 0.45), addLabel(N, N.cC.points, 'Carbon dioxide', 0.45)];
    N.cN.points.userData.lbl = N.chainTags[0]; N.cO.points.userData.lbl = N.chainTags[1]; N.cC.points.userData.lbl = N.chainTags[2];
    return () => { if (N) { removeLabels(N); disposeScene(N.scene); } N = null; };
  },

  beats: [
    { title: 'Nitrogen builds proteins', html: '<p class="chain"><b>Nitrogen</b> → <b>Amino-acids</b> → <b>Proteins</b></p><p>Nitrogen is one of the main constituents of <b>amino-acids</b>. Amino-acids are the building blocks for making <b>proteins</b>.</p>',
      say: 'Welcome to Mission 4, Life Gases! Every living thing needs the gases of the air. First, nitrogen. Nitrogen is one of the main constituents of amino-acids. Amino-acids are the building blocks for making proteins. This is called protein synthesis.',
      show: async (ctx) => { ctx.setScene(N); lay({ n: true, beads: true }); tagGas(); await cam('beads', 1.2);
        N.cN.reset(); await N.cN.streamTo(N.beads.getWorldPosition(new THREE.Vector3()), 1.4); N.cN.points.visible = false; N.chainTags[0].show(false);
        await ctx.tween(1.2, k => N.setChain(k)); N.tags.protein.show(true); } },
    { title: 'Proteins to grow and repair', html: '<p>Proteins are required by living organisms in order to <b>grow</b> and <b>repair their worn-out parts</b>.</p>',
      say: 'Why do we need proteins? Living organisms need proteins in order to grow, and to repair their worn-out parts. So the nitrogen of the air ends up helping your body grow.',
      show: async (ctx) => { ctx.setScene(N); lay({ beads: true, chain: true, runnerTag: false }); await cam('runner', 1.2); } },
    { title: 'Oxygen for respiration', html: '<p><b>Respiration:</b> oxygen is used by all living organisms to respire and produce <b>energy</b>. The oxygen breaks up the food inside their bodies and releases energy, which is used to carry out all bodily functions.</p>',
      say: 'Next, oxygen. Oxygen is used by all living organisms to respire and produce energy. When living things breathe in oxygen, the oxygen breaks up the food inside their bodies and releases energy. This energy is used to carry out all bodily functions.',
      show: async (ctx) => { ctx.setScene(N); lay({ o: true }); tagGas(); await cam('runner', 1.2);
        N.cO.reset(); await N.cO.streamTo(N.runner.position.clone().add(new THREE.Vector3(0, 1.1, 0)), 1.4); N.cO.points.visible = false; N.chainTags[1].show(false);
        N.tags.runner.show(true); await ctx.tween(0.8, k => { N.energy.k = k; N.run.speed = 0.4 + 0.6 * k; }); } },
    { title: 'Oxygen under water', html: '<p>Oxygen is slightly soluble in water. <b>Aquatic plants and animals</b> use the oxygen <b>dissolved in the water</b> to carry on respiration.</p>',
      say: 'What about life in water? Oxygen is slightly soluble in water. Aquatic plants and animals use the oxygen dissolved in the water to carry on respiration.',
      show: async (ctx) => { ctx.setScene(N); lay({ pond: true }); await cam('pond', 1.3); } },
    { title: 'Photosynthesis', html: '<p><b>Photosynthesis</b> is the process by which <b>green plants</b>, in the presence of <b>sunlight</b>, use <b>carbon dioxide</b> absorbed from air and <b>water</b> absorbed from the soil to prepare food in the form of <b>carbohydrates</b>. <b>Oxygen</b> is given out as a by-product.</p>',
      say: 'Now carbon dioxide. Photosynthesis is the process by which green plants, in the presence of sunlight, use carbon dioxide absorbed from the air and water absorbed from the soil to prepare food in the form of carbohydrates. Oxygen is given out as a by-product.',
      show: async (ctx) => { ctx.setScene(N); lay({ leafTag: true }); await cam('leaf', 1.3); await makeFood(ctx); } },
    { title: 'Food for everyone', html: '<p class="eqn"><b>Carbon dioxide + water → Food + water + oxygen</b></p><p>The food made by photosynthesis is eventually used by humans and other animals. Aquatic plants use the carbon dioxide dissolved in water for photosynthesis.</p>',
      say: 'Here is the word equation from page 38. Carbon dioxide plus water gives food plus water plus oxygen. The food prepared by photosynthesis is eventually used by humans and other animals. And aquatic plants use the carbon dioxide dissolved in water to carry on photosynthesis.',
      show: async (ctx) => { ctx.setScene(N); lay({ starch: true, sun: true, pond: true }); await cam('wide', 1.4); } },
  ],

  async flyIn(ctx) {
    await proteinChain(ctx);
    await oxygenTrip(ctx);
    await foodFactory(ctx);
  },

  quizScene(ctx) {
    ctx.setScene(N); lay({ starch: true, sun: true, chain: true, beads: true, energy: true });
    cam('wide', 1.4);
  },
};

function tagGas() {
  N.chainTags[0].show(N.cN.points.visible); N.chainTags[1].show(N.cO.points.visible); N.chainTags[2].show(N.cC.points.visible);
}

// ---------- Fly-in 1: put the protein chain in order ----------
async function proteinChain(ctx) {
  ctx.setScene(N); lay({ n: true, beads: true }); tagGas();
  await ctx.cam(CAM.beads[0], CAM.beads[1], 1.2);
  const words = ['Nitrogen', 'Amino-acids', 'Proteins'];
  const intro = 'Fly-in! Breeze has caught a nitrogen particle. Show its journey into a living body: tap the three steps in the right order.';
  say(intro);
  let seq = [], tries = 0, fb = '', p;
  const shuffled = shuffle(words);
  while (true) {
    const slots = [0, 1, 2].map(i => `<span class="slot ${seq[i] ? 'full' : ''}">${esc(seq[i] || '?')}</span>`).join('<span class="op">→</span>');
    p = ctx.showPanel(`<div class="kicker">Fly-in · Protein builder</div><p class="caption">${esc(intro)}</p><div class="chain">${slots}</div>${fb}
      <div class="chips">${shuffled.filter(w => !seq.includes(w)).map(w => chip('w:' + w, w)).join('')}</div>`,
      seq.length ? '<button class="btn small ghost" data-act="undo">Undo</button>' : '');
    const a = await ctx.act(p, null);
    if (a === 'undo') { seq.pop(); continue; }
    if (!a.startsWith('w:')) continue;
    seq.push(a.slice(2)); sfx.click();
    if (seq.length < 3) continue;
    if (seq.join() === words.join()) { sfx.correct(); if (tries === 0) ctx.award(50); break; }
    tries++; sfx.wrong(); seq = [];
    const tip = ctx.challenge ? 'Which are the building blocks, and what do they build?' : 'Nitrogen is part of amino-acids, and amino-acids are the building blocks of proteins.';
    fb = `<div class="fb bad"><b>Not that order.</b>${esc(tip)}</div>`; say(tip);
  }
  p = ctx.showPanel(`<div class="kicker">Fly-in · Protein builder</div><div class="chain"><span class="slot full">Nitrogen</span><span class="op">→</span><span class="slot full">Amino-acids</span><span class="op">→</span><span class="slot full">Proteins</span></div><p class="caption">Watch the amino-acids join up into a protein.</p>`);
  say('Correct! Watch the amino-acids join up into a protein.');
  N.cN.reset(); await N.cN.streamTo(N.beads.getWorldPosition(new THREE.Vector3()), 1.2); N.cN.points.visible = false; N.chainTags[0].show(false);
  await ctx.tween(1.2, k => N.setChain(k)); N.tags.protein.show(true); sfx.coin();
  // the protein goes to the runner to help the body grow and repair
  const from = N.beads.position.clone(), to = N.runner.position.clone().add(new THREE.Vector3(0, 1.1, 0));
  await ctx.cam(CAM.runner[0], CAM.runner[1], 1);
  await ctx.tween(1.2, k => { N.beads.position.lerpVectors(from, to, k); N.beads.scale.setScalar(1 - 0.7 * k); });
  N.beads.visible = false; N.beads.position.copy(from); N.beads.scale.setScalar(1); N.tags.protein.show(false);
  await ctx.tween(0.6, k => { N.energy.k = Math.sin(k * Math.PI); });
  const end = 'The protein helps the body grow and repair its worn-out parts.';
  say(end);
  p = ctx.showPanel(`<div class="kicker">Fly-in · Protein builder</div><h2>Protein delivered</h2><p class="caption">${esc(end)}</p>`, '<button class="btn primary pulse" data-act="go">Next: an oxygen particle</button>');
  await ctx.act(p, ['go']); stop();
}

// ---------- Fly-in 2: where does oxygen release energy? ----------
async function oxygenTrip(ctx) {
  ctx.setScene(N); lay({ o: true }); tagGas();
  await ctx.cam(CAM.wide[0], CAM.wide[1], 1.2);
  const q = 'Now Breeze has an oxygen particle. Where should it go to break up food and release energy?';
  say(q);
  const opts = shuffle([
    { t: 'Into the runner\'s body, for respiration', ok: true },
    { t: 'Into the leaf, to be made into starch', ok: false },
    { t: 'Into the soil, to make amino-acids', ok: false },
  ]);
  let tries = 0, fb = '', p;
  while (true) {
    p = ctx.showPanel(`<div class="kicker">Fly-in · Oxygen trip</div><p class="caption">${esc(q)}</p><div class="chips col">${opts.map((o, i) => chip('o' + i, o.t)).join('')}</div>${fb}`);
    const a = await ctx.act(p, null);
    const o = opts[Number(a.slice(1))];
    if (o && o.ok) { sfx.correct(); if (tries === 0) ctx.award(50); break; }
    tries++; sfx.wrong();
    const tip = ctx.challenge ? 'Which process uses oxygen to release energy?' : 'In respiration, oxygen breaks up the food inside the body and releases energy.';
    fb = `<div class="fb bad"><b>Not there.</b>${esc(tip)}</div>`; say(tip);
  }
  ctx.showPanel(`<div class="kicker">Fly-in · Oxygen trip</div><p class="caption">Into the runner it goes!</p>`);
  await ctx.cam(CAM.runner[0], CAM.runner[1], 1);
  N.cO.reset(); sfx.whoosh(); await N.cO.streamTo(N.runner.position.clone().add(new THREE.Vector3(0, 1.1, 0)), 1.3); N.cO.points.visible = false; N.chainTags[1].show(false);
  N.tags.runner.show(true); sfx.fizz();
  await ctx.tween(0.8, k => { N.energy.k = k; N.run.speed = 0.4 + 0.6 * k; });
  const end = 'The oxygen broke up food inside the runner\'s body and released energy. That energy is used for all bodily functions, like running!';
  say(end);
  p = ctx.showPanel(`<div class="kicker">Fly-in · Oxygen trip</div><h2>Energy released</h2><p class="caption">${esc(end)}</p>`, '<button class="btn primary pulse" data-act="go">Next: the leaf factory</button>');
  await ctx.act(p, ['go']); stop();
}

// ---------- Fly-in 3: build the photosynthesis equation ----------
async function foodFactory(ctx) {
  ctx.setScene(N); lay({ c: true, leafTag: true }); tagGas();
  await ctx.cam(CAM.leaf[0], CAM.leaf[1], 1.2);
  const intro = 'Last particle: carbon dioxide. The leaf is ready to make food in the sunlight. Fill in the two things the leaf takes in.';
  say(intro);
  const pool = shuffle(['Carbon dioxide', 'Water', 'Oxygen', 'Nitrogen']);
  const need = ['Carbon dioxide', 'Water'];
  let picks = [], tries = 0, fb = '', p;
  while (true) {
    const eq = `<div class="eqn"><span class="slot ${picks[0] ? 'full' : ''}">${esc(picks[0] || '?')}</span><span class="op">+</span><span class="slot ${picks[1] ? 'full' : ''}">${esc(picks[1] || '?')}</span><span class="op">→</span><span>Food + water + oxygen</span></div>`;
    p = ctx.showPanel(`<div class="kicker">Fly-in · Leaf factory</div><p class="caption">${esc(intro)}</p>${eq}${fb}<div class="chips">${pool.filter(w => !picks.includes(w)).map(w => chip('w:' + w, w)).join('')}</div>`,
      picks.length ? '<button class="btn small ghost" data-act="undo">Undo</button>' : '');
    const a = await ctx.act(p, null);
    if (a === 'undo') { picks.pop(); continue; }
    if (!a.startsWith('w:')) continue;
    const w = a.slice(2);
    if (!need.includes(w)) {
      tries++; sfx.wrong();
      const tip = w === 'Oxygen' ? 'Oxygen is given out by the leaf as a by-product, not taken in.' : 'Nitrogen is used for making proteins, not food in the leaf.';
      fb = `<div class="fb bad"><b>Not ${esc(w.toLowerCase())}.</b>${esc(tip)}</div>`; say(tip);
      continue;
    }
    picks.push(w); sfx.click(); fb = '';
    if (picks.length === 2) break;
  }
  sfx.correct(); if (tries === 0) ctx.award(50);
  p = ctx.showPanel(`<div class="kicker">Fly-in · Leaf factory</div><div class="eqn"><b>Carbon dioxide + water → Food + water + oxygen</b></div><p class="caption">Switch on the sunlight and watch the leaf make food.</p>`);
  say('Correct! Now watch the leaf make food in the sunlight.');
  await makeFood(ctx);
  const end = 'Sunlight, carbon dioxide from the air and water from the soil made food in the form of starch. Oxygen was given out as a by-product.';
  say(end);
  p = ctx.showPanel(`<div class="kicker">Fly-in · Leaf factory</div><h2>Food made by photosynthesis</h2><p class="caption">${esc(end)}</p>`, '<button class="btn primary pulse" data-act="go">Start the questions</button>');
  await ctx.act(p, ['go']); stop();
}

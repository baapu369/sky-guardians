// Mission 8: Balance Keepers (pages 41 to 42, Exercise Q6) — the sorting desk against Baron Smog's smoke,
// the sealed-cage experiment, and a boss round.
import E, { THREE, removeLabels, disposeScene, flyCam, ease } from '../engine.js';
import { buildIsland } from '../scenes/island.js';
import { sfx, say, stop, registerClips, preloadClips } from '../audio.js';
import { esc } from '../ui.js';
import { makeKit, allText } from './kit.js';
import { L, REACT, BOSS, CHOICES, BINS, CARDS } from './m8-script.js';
import { CLIPS } from '../data/voice-m8.js';

const K = makeKit({ L, REACT });
const { lines, show, talk, speak, choose, clock, panelTalk } = K;
let S;
const CAM = {
  smog: [[2.2, 5.0, 4.8], [2.2, 5.4, -3.4]],
  wide: [[0.5, 6.5, 15], [0, 1.8, 0]],
  palm: [[2.2, 3.6, 9.5], [-1.6, 2.6, 0]],
  sea: [[2.5, 4.5, 11], [6.5, 2.2, 0]],
  far: [[4, 6, 13], [-7, 3, -12]],
  bench: [[1.2, 3.4, 9.6], [1.2, 1.4, 2.2]],
  boss: [[1.8, 4.4, 8], [2.2, 5, -3.4]],
};
const cam = (k, d = 1.2) => flyCam(CAM[k][0], CAM[k][1], d);

function lay(o = {}) {
  S.villain.visible = o.villain !== false; S.villain.scale.setScalar(1); S.villain.position.set(2.2, 5.6, -3.4); S.villain.rotation.y = 0;
  S.villain.userData.fx(!!o.fx); S.villain.userData.setMood(o.mood || 'grumpy'); S.villain.userData.showHealth(false);
  S.smoke.rate = o.smoke ?? 0.6;
  S.showTags(o.tags || []);
  S.setStreams(o.streams || {});
  S.showBench(o.bench !== false);
  S.resetCages();
  S.drone.position.set(...(o.drone || [0, 2.6, 3.8]));
}

export default {
  build() {
    S = buildIsland();
    registerClips(CLIPS);
    preloadClips(allText(L, REACT, BOSS, CHOICES));
    return () => { if (S) { removeLabels(S); disposeScene(S.scene); } S = null; };
  },

  beats: [
    { title: 'Baron Smog', lines: lines('b1a', 'b1b', 'b1c'),
      show: async (ctx) => { ctx.setScene(S); lay({ fx: true, smoke: 1, bench: false }); await cam('smog', 1.2); S.villain.userData.setMood('laugh'); await ctx.wait(2.5); S.villain.userData.setMood('grumpy'); } },
    { title: 'Biogeochemical cycles', html: '<p>A <b>biogeochemical cycle</b> is the process by which chemical substances are transferred from <b>soil, water and air</b> (the <b>nutrient pool</b>) to <b>living beings</b> and back to the nutrient pool.</p><p>Important cycles: the <b>carbon</b> cycle, the <b>water</b> cycle and the <b>nitrogen</b> cycle. They help balance the gases in the atmosphere.</p>', lines: lines('b2a', 'b2b'),
      show: async (ctx) => { ctx.setScene(S); lay({ bench: false, streams: { o2: true, co2: true, sea: true } }); await cam('wide', 1.2); } },
    { title: 'Why the balance matters', html: '<p>The percentage of each gas must <b>remain constant</b>.</p><p>If nitrogen used by plants did not return, the nitrogen in the air would go on <b>decreasing</b>. If all the oxygen or carbon dioxide were used up and not returned, all life would end and the Earth would become a <b>dead planet</b>.</p>', lines: lines('b3a', 'b3b', 'b3c'),
      show: async (ctx) => { ctx.setScene(S); lay({ bench: false, fx: true, smoke: 1 }); await cam('wide', 1.2); } },
    { title: 'Respiration and photosynthesis', html: '<p><b>Respiration</b> and <b>photosynthesis</b> are the main processes that keep the oxygen and carbon dioxide balance.</p><p>Green plants use <b>carbon dioxide</b> to make food and give off <b>oxygen</b>. All living organisms use <b>oxygen</b> in respiration and give off <b>carbon dioxide, water vapour and energy</b>.</p>', lines: lines('b4a', 'b4b', 'b4c'),
      show: async (ctx) => { ctx.setScene(S); lay({ bench: false, villain: false, smoke: 0, streams: { o2: true, co2: true }, tags: ['o2', 'co2'] }); await cam('palm', 1.2); } },
    { title: 'Who releases, who removes', html: '<p><b>Release carbon dioxide:</b> respiration, decay of dead organisms, burning carbon fuels, volcanoes.</p><p><b>Release oxygen:</b> photosynthesis, the only natural process.</p><p><b>Remove carbon dioxide:</b> photosynthesis; absorption by oceans, rivers, lakes and ponds.</p><p><b>Remove oxygen:</b> respiration, burning and rusting.</p>', lines: lines('b5a', 'b5b', 'b5c'),
      show: async (ctx) => { ctx.setScene(S); lay({ bench: false, villain: false, smoke: 0.8, streams: { sea: true }, tags: ['sea', 'volcano', 'gate', 'fire'] }); await cam('far', 1.4); await ctx.wait(3); await cam('sea', 1.4); } },
  ],

  async flyIn(ctx) {
    await sortingDesk(ctx);
    await sealedCages(ctx);
  },

  quizScene(ctx) { ctx.setScene(S); lay({ villain: false, smoke: 0, streams: { o2: true, co2: true, sea: true } }); cam('wide', 1.4); },

  flair: K.flair,
  bonusLine: L.bonus,

  async boss(ctx, run) {
    ctx.setScene(S); lay({ smoke: 1, bench: false, drone: [1.4, 3.2, 3.2] });
    await ctx.cam(CAM.boss[0], CAM.boss[1], 1.2);
    await K.bossRound(ctx, run, {
      villain: S.villain, BOSS, who: 'smog', title: 'Baron Smog', hpLabel: 'Baron Smog\'s smoke',
      keysStart: ['bossA', 'bossB'], keysWin: ['bossWin1', 'bossWin2'], keysLose: ['bossLose1', 'bossLose2'],
      winTitle: 'Baron Smog has cleared away!', loseTitle: 'Baron Smog got away',
      zap: (to) => S.zap(to),
    });
    S.smoke.rate = 0;
  },
};

// ---------- Fly-in 1: the sorting desk against the smoke ----------
async function sortingDesk(ctx) {
  ctx.setScene(S); lay({ fx: true, smoke: 1, bench: false, tags: ['fire'] });
  await ctx.cam(CAM.smog[0], CAM.smog[1], 1.2);
  S.villain.userData.setMood('laugh');
  await panelTalk(ctx, { kicker: 'Fly-in · The sorting desk', title: 'Baron Smog is burning', keys: ['f1a', 'f1b'], btn: 'Start the clock' });
  S.villain.userData.setMood('grumpy'); S.villain.userData.fx(false);
  await ctx.cam(CAM.wide[0], CAM.wide[1], 1);
  S.showTags([]);
  const T = clock(ctx, { total: ctx.challenge ? 60 : 90, label: 'Island air spoilt in', hurryKey: 'hurry', onLow: () => { S.smoke.rate = 1; } });
  T.start();
  let pts = 0, done = 0;
  const gauge = () => {
    const k = done / CARDS.length;
    return `<div class="meter"><div class="lab"><span>Oxygen in the island air</span><b>${Math.round(55 + 45 * k)}%</b></div><div class="mini"><i class="o2" style="width:${55 + 45 * k}%"></i></div></div>
      <div class="meter"><div class="lab"><span>Extra carbon dioxide from the smoke</span><b>${Math.round(100 * (1 - k))}%</b></div><div class="mini"><i class="co2" style="width:${100 * (1 - k)}%"></i></div></div>`;
  };
  try {
    for (const card of CARDS) {
      const opts = BINS.map(b => ({ t: b, ok: card.ok.includes(b) }));
      const tries = await choose(ctx, {
        kicker: `Fly-in · Sort ${done + 1} of ${CARDS.length}`, top: () => T.html() + gauge(), question: L.f1q,
        intro: `<div class="sortcard">${esc(card.t)}</div>`, opts, wrongKey: 'f1no', onWrong: () => { T.penalty(10); S.smoke.rate = Math.min(1, S.smoke.rate + 0.15); },
      });
      if (tries === 0) pts += 30;
      done++;
      S.smoke.rate = Math.max(0.05, 1 - done / CARDS.length);
      if (card.ok.length > 1) {
        const p = ctx.showPanel(`<div class="kicker">Fly-in · Sort ${done} of ${CARDS.length}</div>${T.html()}${gauge()}<div class="sortcard">${esc(card.t)}</div>
          <p class="caption">Right! It also counts in <b>${esc(card.ok.join(' and '))}</b>: it does both.</p>`);
        await ctx.wait(1.6); void p;
      } else await ctx.wait(0.5);
    }
  } finally { T.stop(); }
  const inTime = T.inTime();
  const bonus = inTime ? Math.round(T.left) * 3 : 0;
  if (pts + bonus) ctx.award(pts + bonus);
  sfx.fanfare();
  S.smoke.rate = 0.05;
  S.setStreams({ o2: true, co2: true, sea: true });
  const keys = inTime ? ['f1win', 'f1grr'] : ['f1late', 'f1late2', 'f1grr'];
  await panelTalk(ctx, { kicker: 'Fly-in · The sorting desk', title: inTime ? 'Balance restored in time!' : 'Balance restored at last',
    extra: `<p class="caption">${inTime ? `Time bonus: <b>${bonus}</b> points. ` : ''}First-try sorts: <b>+${pts}</b> points.</p>`, keys, btn: 'Next: the sealed cages' });
}

// ---------- Fly-in 2: the sealed cages (Exercise Q6) ----------
async function sealedCages(ctx) {
  ctx.setScene(S); lay({ villain: true, smoke: 0, drone: [-2.9, 2.4, 2.6] });
  S.villain.position.set(1.2, 4.8, -1.2);
  await ctx.cam(CAM.bench[0], CAM.bench[1], 1.2);
  await panelTalk(ctx, { kicker: 'Fly-in · The sealed cages', title: 'Exercise question 6', keys: ['f2a', 'f2b'], btn: 'Predict' });
  S.villain.visible = false;
  const t0 = await choose(ctx, { kicker: 'Fly-in · Predict first', question: L.f2q1, opts: CHOICES.predict, wrongKey: 'f2no' });
  const right = t0 === 0;
  if (right) ctx.award(50);
  // days pass
  const st = { A: [1, 1], B: [1, 1], C: [1, 1] }; // [oxygen, carbon dioxide], 1 = normal
  const g = () => `<div class="gauge2">${['A', 'B', 'C'].map(c => `<div class="cage"><b>Cage ${c}</b>Oxygen<div class="mini"><i class="o2" style="width:${st[c][0] * 100}%"></i></div>Carbon dioxide<div class="mini"><i class="co2" style="width:${Math.min(1, st[c][1]) * 100}%"></i></div></div>`).join('')}</div>`;
  let p = ctx.showPanel(`<div class="kicker">Fly-in · The sealed cages</div><h2 id="day">Day 1</h2>${show(right ? 'f2ok' : 'f2no', 'f2days')}<div id="g">${g()}</div>`);
  talk(right ? 'f2ok' : 'f2no', 'f2days');
  await ctx.tween(7, k => {
    st.B = [1 - 0.85 * k, 1]; st.C = [1, 1 - 0.88 * k];
    S.cageB.mouse.userData.setLife(1 - 0.65 * k);
    S.cageC.plants.forEach(pl => pl.userData.setLife(1 - 0.7 * k));
    const d = p.querySelector('#day'); if (d) d.textContent = `Day ${1 + Math.floor(k * 3.99)}`;
    const gg = p.querySelector('#g'); if (gg) gg.innerHTML = g();
  }, ease.lin);
  sfx.heartbeat();
  await panelTalk(ctx, { kicker: 'Fly-in · The sealed cages', title: 'Day 4', extra: g(), keys: ['f2fade'], btn: 'Explain it' });
  let pts = 0;
  if (await choose(ctx, { kicker: 'Fly-in · Cage B', top: g(), question: L.f2q2, opts: CHOICES.whyB }) === 0) pts += 50;
  await panelTalk(ctx, { kicker: 'Fly-in · Cage B', keys: ['f2okB'], btn: 'Next: cage C' });
  if (await choose(ctx, { kicker: 'Fly-in · Cage C', top: g(), question: L.f2q3, opts: CHOICES.whyC }) === 0) pts += 50;
  await panelTalk(ctx, { kicker: 'Fly-in · Cage C', keys: ['f2okC', 'f2okA'], btn: 'Save them' });
  if (await choose(ctx, { kicker: 'Fly-in · The rescue', top: g(), question: L.f2q4, opts: CHOICES.save }) === 0) pts += 50;
  // move the mouse from B into C
  const m = S.cageB.mouse;
  const from = new THREE.Vector3(0, 0.86, 0), to = new THREE.Vector3(1.9, 0.86, 0);
  S.bench.add(m); m.position.copy(from);
  await ctx.tween(1.6, k => { m.position.lerpVectors(from, to, k); m.position.y = 0.86 + Math.sin(k * Math.PI) * 1.4; });
  S.cages[2].add(m); m.position.set(0, 0, 0.1);
  sfx.correct();
  st.B = [0, 0];
  p = ctx.showPanel(`<div class="kicker">Fly-in · The rescue</div><h2>Cage C: plants and a mouse</h2>${show('f2save')}<div id="g">${g()}</div>`);
  speak('f2save');
  await ctx.tween(3, k => {
    st.C = [1, 0.12 + 0.88 * k];
    m.userData.setLife(0.35 + 0.65 * k);
    S.cageC.plants.forEach(pl => pl.userData.setLife(0.3 + 0.7 * k));
    const gg = p.querySelector('#g'); if (gg) gg.innerHTML = g();
  });
  if (pts) ctx.award(pts);
  sfx.fanfare();
  S.villain.visible = true; S.villain.position.set(1.2, 4.8, -1.2); S.villain.userData.setMood('grumpy');
  await panelTalk(ctx, { kicker: 'Fly-in · The sealed cages', title: 'Everyone is safe', extra: `<p class="caption">Right first time: <b>+${pts + (right ? 50 : 0)}</b> points.</p>`, keys: ['f2grr'], btn: 'Start the questions' });
}

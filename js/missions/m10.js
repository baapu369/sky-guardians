// Mission 10: Nitrogen Cycle (page 43) — carry nitrogen round the whole cycle before Greedy Gus
// sucks the air dry, then the final boss round.
import E, { THREE, removeLabels, disposeScene, flyCam, ease } from '../engine.js';
import { buildField } from '../scenes/field.js';
import { sfx, say, stop, registerClips, preloadClips } from '../audio.js';
import { makeKit, allText } from './kit.js';
import { L, REACT, BOSS, CHOICES } from './m10-script.js';
import { CLIPS } from '../data/voice-m10.js';

const K = makeKit({ L, REACT });
const { lines, show, talk, speak, choose, clock, panelTalk } = K;
let S;
const CAM = {
  gus: [[2.8, 5.3, 5.8], [3.2, 5.0, -3]],
  wide: [[0, 4.8, 13.5], [0, 1.2, -0.5]],
  storm: [[-0.4, 5.0, 10], [-3.4, 4.0, -1.5]],
  legume: [[-0.8, 0.9, 6], [-2.4, 0.0, 1.6]],
  cow: [[1.6, 2.0, 3.8], [-0.6, 0.8, -1.6]],
  bugs: [[3.2, 0.3, 5.8], [3.2, -0.8, 2]],
  boss: [[2.4, 5.6, 7.5], [3.2, 4.4, -3]],
};
const cam = (k, d = 1.2) => flyCam(CAM[k][0], CAM[k][1], d);

function lay(o = {}) {
  S.villain.visible = o.villain !== false; S.villain.scale.setScalar(1); S.villain.position.set(3.4, 5.4, -3); S.villain.rotation.y = 0;
  S.villain.userData.fx(!!o.fx); S.villain.userData.setMood(o.mood || 'grumpy'); S.villain.userData.showHealth(false);
  S.setAir(o.air ?? 1); S.setCrops(o.crops ?? 1);
  S.setNitrates(o.nitrates ?? 0.4);
  S.rain.on = !!o.rain; S.bugs.on = !!o.bugs;
  S.legume.userData.nodules.emissiveIntensity = o.nodules ? 0.8 : 0;
  S.cow.userData.neck.rotation.z = 0;
  S.carry.visible = false;
  S.showTags(o.tags || []);
  S.drone.position.set(...(o.drone || [1.4, 2.6, 3.6]));
}

export default {
  build() {
    S = buildField();
    registerClips(CLIPS);
    preloadClips(allText(L, REACT, BOSS, CHOICES));
    return () => { if (S) { removeLabels(S); disposeScene(S.scene); } S = null; };
  },

  beats: [
    { title: 'Greedy Gus', lines: lines('b1a', 'b1b', 'b1c'),
      show: async (ctx) => { ctx.setScene(S); lay({ fx: true, air: 0.7, crops: 0.5 }); await cam('gus', 1.2); S.villain.userData.setMood('laugh'); await ctx.wait(2.5); S.villain.userData.setMood('grumpy'); } },
    { title: 'Nitrogen must be fixed', html: '<p>Plants need nitrogen for making <b>proteins</b>, but most plants <b>cannot directly absorb</b> the nitrogen from the air.</p><p>So it must be <b>fixed</b>: converted into <b>soluble compounds</b> that enter the soil and are absorbed by plants. <b>Nitrates</b> and <b>nitrites</b> are soluble compounds of nitrogen.</p>', lines: lines('b2a', 'b2b'),
      show: async (ctx) => { ctx.setScene(S); lay({ villain: false, tags: ['n2', 'nitrate'] }); await cam('wide', 1.2); } },
    { title: 'Lightning and legumes', html: '<p>During <b>thunder and lightning and rain</b>, nitrogen and oxygen of the air combine to form <b>soluble nitrates</b>.</p><p><b>Leguminous plants</b> directly fix atmospheric nitrogen.</p>', lines: lines('b3a', 'b3b'),
      show: async (ctx) => { ctx.setScene(S); lay({ villain: false, rain: true, nodules: true, tags: ['storm', 'legume'] }); await cam('storm', 1.2); await S.strike(); sfx.thunder(); await ctx.wait(1); await cam('legume', 1.2); } },
    { title: 'Nitrogen in animals', html: '<p>When humans and animals <b>eat plants</b>, the nitrogen, in the form of <b>proteins</b>, reaches the body of animals.</p>', lines: lines('b4a'),
      show: async (ctx) => { ctx.setScene(S); lay({ villain: false, tags: ['cow'] }); await cam('cow', 1.2); await ctx.tween(1, k => { S.cow.userData.neck.rotation.z = -0.7 * k; }); } },
    { title: 'Bacteria send it back', html: '<p>When plants and animals die, <b>bacteria in the soil</b> break up the proteins into <b>simple compounds of nitrogen</b> and <b>free nitrogen</b>.</p><p>The compounds are <b>reused by plants</b>; the nitrogen gas is <b>returned to the atmosphere</b>.</p><p>This loop is the <b>nitrogen cycle</b>.</p>', lines: lines('b5a', 'b5b'),
      show: async (ctx) => { ctx.setScene(S); lay({ villain: false, bugs: true, tags: ['bugs', 'free'] }); await cam('bugs', 1.2); } },
    { title: 'Why it must return', html: '<p>If nitrogen were <b>not returned</b> to the atmosphere, the nitrogen in the air would <b>go on decreasing</b>, until none was left.</p>', lines: lines('b6a', 'b6b'),
      show: async (ctx) => { ctx.setScene(S); lay({ fx: true }); await cam('wide', 1.2); await ctx.tween(3, k => S.setAir(1 - 0.7 * k)); } },
  ],

  async flyIn(ctx) { await nitrogenLoop(ctx); },

  quizScene(ctx) { ctx.setScene(S); lay({ villain: false, nodules: true, nitrates: 1, tags: 'all' }); cam('wide', 1.4); },

  flair: K.flair,
  bonusLine: L.bonus,

  async boss(ctx, run) {
    ctx.setScene(S); lay({ fx: true, drone: [2.6, 3.4, 0.2], air: 0.6 });
    await ctx.cam(CAM.boss[0], CAM.boss[1], 1.2);
    const won = await K.bossRound(ctx, run, {
      villain: S.villain, BOSS, who: 'gus', title: 'Greedy Gus', hpLabel: 'Greedy Gus\'s grip on the sack',
      keysStart: ['bossA', 'bossB'], keysWin: ['bossWin1', 'bossWin2'], keysLose: ['bossLose1', 'bossLose2'],
      winTitle: 'Greedy Gus\'s sack burst open!', loseTitle: 'Greedy Gus got away',
      zap: (to) => S.zap(to),
    });
    if (won) S.setAir(1);
  },
};

// move the carried dots along a few points
async function carry(ctx, pts, dur, as) {
  if (as) S.carryAs(as);
  S.carry.visible = true;
  const curve = new THREE.CatmullRomCurve3([S.carry.position.clone(), ...pts.map(p => new THREE.Vector3(...p))]);
  await ctx.tween(dur, k => S.carry.position.copy(curve.getPoint(k)));
}

async function nitrogenLoop(ctx) {
  ctx.setScene(S); lay({ fx: true });
  await ctx.cam(CAM.gus[0], CAM.gus[1], 1.2);
  S.villain.userData.setMood('laugh');
  await panelTalk(ctx, { kicker: 'Fly-in · The nitrogen loop', title: 'Gus is slurping the nitrogen', keys: ['f1a', 'f1b'], btn: 'Start the clock' });
  S.villain.userData.setMood('grumpy');
  const total = ctx.challenge ? 75 : 100;
  const T = clock(ctx, { total, label: 'Nitrogen in the air runs out in', hurryKey: 'hurry' });
  T.start();
  const airK = () => 0.15 + 0.85 * (T.left / total);
  const airTimer = setInterval(() => { if (S) { S.setAir(airK()); S.setCrops(airK()); } }, 300);
  const gauge = () => `<div class="meter"><div class="lab"><span>Nitrogen in the air</span><b>${Math.round(airK() * 100)}%</b></div><div class="mini"><i class="n2" style="width:${airK() * 100}%"></i></div></div>`;
  const step = async (n, camKey) => {
    if (camKey) await ctx.cam(CAM[camKey][0], CAM[camKey][1], 0.9);
    const tries = await choose(ctx, { kicker: `Fly-in · Step ${n} of 7`, top: () => T.html() + gauge(), question: L['n' + n], opts: CHOICES['n' + n], wrongKey: 'nno', onWrong: () => T.penalty(10) });
    ctx.showPanel(`<div class="kicker">Fly-in · Step ${n} of 7</div>${T.html()}${gauge()}${show('n' + n + 'ok')}`);
    speak('n' + n + 'ok');
    return tries === 0 ? 40 : 0;
  };
  let pts = 0;
  try {
    S.carry.position.set(0.5, 4.2, 0.5); S.carryAs('n2'); S.carry.visible = true;
    pts += await step(1, 'wide');
    S.showTags(['n2']);
    await carry(ctx, [[-2, 5, -1], [-3.4, 5.4, -1.6]], 1.6);
    pts += await step(2, 'storm');
    S.rain.on = true; sfx.thunder(); await S.strike();
    await carry(ctx, [[-3.2, 2.5, 0.5], [-3, -0.6, 2.1]], 1.8, 'no3');
    S.setNitrates(0.7); S.showTags(['storm', 'nitrate']);
    S.rain.on = false;
    pts += await step(3, 'legume');
    S.legume.userData.nodules.emissiveIntensity = 0.9; S.showTags(['legume', 'nitrate']);
    S.carry.position.set(-2.2, 3, 1.2); S.carryAs('n2');
    await carry(ctx, [[-2.3, 0.6, 1.8], [-2.3, -0.6, 2.0]], 1.6);
    S.carryAs('no3'); S.setNitrates(1);
    pts += await step(4, 'cow');
    S.showTags(['cow']);
    await carry(ctx, [[0.4, 0.4, 1.0], [0.4, 1.2, 0.4], [-0.1, 0.8, -1.6]], 1.8, 'no3');
    S.carryAs('prot');
    await ctx.tween(1, k => { S.cow.userData.neck.rotation.z = -0.7 * k; });
    pts += await step(5, 'bugs');
    S.bugs.on = true; S.showTags(['bugs']);
    await carry(ctx, [[2.2, 0.8, 1.6], [3.4, -0.7, 2.06]], 1.6, 'prot');
    pts += await step(6);
    S.carryAs('n2');
    pts += await step(7, 'wide');
    S.showTags(['free']);
    await carry(ctx, [[4.4, 1.5, 1.5], [3.5, 4.5, 0], [1, 5, -1]], 2.2, 'n2');
  } finally { T.stop(); clearInterval(airTimer); }
  const inTime = T.inTime();
  S.carry.visible = false;
  if (!inTime) await panelTalk(ctx, { kicker: 'Fly-in · The nitrogen loop', title: 'The gauge hit bottom', keys: ['f1late', 'f1late2'], btn: 'Watch the nitrogen return' });
  const a0 = airK();
  await ctx.tween(2.5, k => { S.setAir(a0 + (1 - a0) * k); S.setCrops(a0 + (1 - a0) * k); });
  const bonus = inTime ? Math.round(T.left) * 3 : 0;
  if (pts + bonus) ctx.award(pts + bonus);
  sfx.fanfare();
  await ctx.cam(CAM.gus[0], CAM.gus[1], 1);
  const keys = inTime ? ['f1win', 'f1grr'] : ['f1grr'];
  await panelTalk(ctx, { kicker: 'Fly-in · The nitrogen loop', title: inTime ? 'The nitrogen is flowing in time!' : 'The nitrogen is flowing again',
    extra: `<p class="caption">${inTime ? `Time bonus: <b>${bonus}</b> points. ` : ''}First-try steps: <b>+${pts}</b> points.</p>`, keys, btn: 'Start the questions' });
}

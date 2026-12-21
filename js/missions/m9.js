// Mission 9: Droplet Ride (pages 40, 42 to 43) — Breeze rides the water cycle as a droplet,
// racing Queen Drought, who is drying up the lake. Then a boss round.
import E, { THREE, removeLabels, disposeScene, flyCam, ease } from '../engine.js';
import { buildValley } from '../scenes/valley.js';
import { sfx, say, stop, registerClips, preloadClips } from '../audio.js';
import { makeKit, allText } from './kit.js';
import { L, REACT, BOSS, CHOICES } from './m9-script.js';
import { CLIPS } from '../data/voice-m9.js';

const K = makeKit({ L, REACT });
const { lines, show, talk, speak, choose, clock, panelTalk } = K;
let S;
const CAM = {
  queen: [[2.0, 5.6, 6.8], [2.4, 5.5, -3.4]],
  wide: [[1, 7.5, 15.5], [-1, 2, 0]],
  sea: [[9.5, 3.2, 8], [5.5, 1.6, 0.5]],
  tree: [[4.2, 3.4, 8], [0.8, 2.2, 1.8]],
  cow: [[1.4, 2.2, 5.6], [-0.4, 1, 1.4]],
  sky: [[3, 7.5, 10], [-2, 5.2, -1.5]],
  lake: [[0.8, 4, 6.5], [-2.6, 0.8, -1]],
  boss: [[4.6, 6.6, 7.2], [2.4, 5.2, -3.4]],
};
const cam = (k, d = 1.2) => flyCam(CAM[k][0], CAM[k][1], d);

function lay(o = {}) {
  S.villain.visible = o.villain !== false; S.villain.scale.setScalar(0.9); S.villain.position.set(2.4, 5.6, -3.4); S.villain.rotation.y = 0;
  S.villain.userData.fx(!!o.fx); S.villain.userData.setMood(o.mood || 'grumpy'); S.villain.userData.showHealth(false);
  S.setLake(o.lake ?? 1);
  S.weather.on = !!o.weather; S.weather.over = o.over || 'mountains';
  S.vapour.sea = !!o.vsea; S.vapour.tree = !!o.vtree; S.vapour.cow = !!o.vcow;
  S.showTags(o.tags || []);
  S.drop.visible = false; S.drone.visible = true;
  S.drone.position.set(...(o.drone || [4, 2.5, 4]));
}

export default {
  build() {
    S = buildValley();
    registerClips(CLIPS);
    preloadClips(allText(L, REACT, BOSS, CHOICES));
    return () => { if (S) { removeLabels(S); disposeScene(S.scene); } S = null; };
  },

  beats: [
    { title: 'Queen Drought', lines: lines('b1a', 'b1b', 'b1c'),
      show: async (ctx) => { ctx.setScene(S); lay({ fx: true, lake: 0.7 }); await cam('queen', 1.2); S.villain.userData.setMood('laugh'); await ctx.wait(2.5); S.villain.userData.setMood('grumpy'); } },
    { title: 'The water cycle', html: '<p>The <b>water cycle</b> is the circulation of water from the surface of the Earth to the atmosphere and back to the Earth.</p><p>Nearly <b>three quarters</b> of the Earth\'s surface is covered with water. The Sun heats the surface, and water from lakes, rivers and oceans <b>evaporates</b> as water vapour.</p>', lines: lines('b2a', 'b2b'),
      show: async (ctx) => { ctx.setScene(S); lay({ villain: false, vsea: true, tags: ['evap', 'sea', 'lake', 'river'] }); await cam('sea', 1.2); } },
    { title: 'Transpiration', html: '<p>Plants absorb water from the soil. The <b>excess water</b> is given off from the <b>aerial parts</b> (above the soil) as water vapour: <b>transpiration</b>.</p><p>Transpiration takes place mostly <b>during the day</b>.</p>', lines: lines('b3a', 'b3b'),
      show: async (ctx) => { ctx.setScene(S); lay({ villain: false, vtree: true, tags: ['trans'] }); await cam('tree', 1.2); } },
    { title: 'Animals give water back', html: '<p>Animals take in water as <b>food</b> and for <b>drinking</b>. They lose some as <b>urine</b>, and some animals also lose water as <b>sweat</b>. Water from urine and sweat <b>vaporises</b> into the air.</p>', lines: lines('b4a', 'b4b'),
      show: async (ctx) => { ctx.setScene(S); lay({ vcow: true, tags: ['cow'] }); await cam('cow', 1.2); } },
    { title: 'Clouds, rain and snow', html: '<p>Water vapour reaching the <b>cooler parts</b> of the atmosphere <b>condenses</b> and forms <b>clouds</b>, and is carried inland.</p><p>Cloud droplets fall as <b>rain and snow</b>, filling oceans, rivers and lakes. Some water <b>seeps through the soil</b>.</p>', lines: lines('b5a', 'b5b', 'b5c'),
      show: async (ctx) => { ctx.setScene(S); lay({ weather: true, vsea: true, tags: 'all' }); await cam('wide', 1.4); } },
  ],

  async flyIn(ctx) { await dropletRide(ctx); },

  quizScene(ctx) { ctx.setScene(S); lay({ villain: false, vsea: true, vtree: true, tags: 'all' }); cam('wide', 1.4); },

  flair: K.flair,
  bonusLine: L.bonus,

  async boss(ctx, run) {
    ctx.setScene(S); lay({ fx: true, drone: [3.4, 4.6, 1.6] });
    await ctx.cam(CAM.boss[0], CAM.boss[1], 1.2);
    await K.bossRound(ctx, run, {
      villain: S.villain, BOSS, who: 'drought', title: 'Queen Drought', hpLabel: 'Queen Drought\'s dust', scale0: 0.9,
      keysStart: ['bossA', 'bossB'], keysWin: ['bossWin1', 'bossWin2'], keysLose: ['bossLose1', 'bossLose2'],
      winTitle: 'Queen Drought is washed away!', loseTitle: 'Queen Drought got away',
      zap: (to) => S.zap(to),
    });
  },
};

// stops on the ride: where the droplet goes, what it looks like, and where the camera looks
const STOPS = [
  { key: 's1', ok: 's1ok', at: [6.5, 0.7, 1.4], cam: [[9.8, 3, 8], [6.2, 1.4, 1]], form: 'drop' },
  { key: 's2', ok: 's2ok', at: [5.5, 4.6, 0.6], path: [[6.5, 3.4, 1.0], [2, 6, -0.8], [-3.6, 6.2, -1.8]], form: 'vapour', cam: [[3, 7.5, 10], [-1.5, 5.6, -1.5]], vsea: true },
  { key: 's3', ok: 's3ok', at: [-3.8, 6.1, -1.9], cam: [[-0.5, 7, 6.5], [-4.2, 5.4, -2]], form: 'drop', weatherAfter: true },
  { key: 's4', ok: 's4ok', at: [-5.6, 4.4, -2.9], form: 'snow', cam: [[-1.5, 5.8, 5.5], [-5, 3.4, -2.4]] },
  { key: 's5', ok: 's5ok', at: [-0.1, 0.75, 1.2], path: [[-4, 2.2, -2], [-2.6, 0.75, -1], [-1.2, 0.7, -0.4], [-0.1, 0.75, 1.0]], form: 'drop', cam: CAM.cow },
  { key: 's6', ok: 's6ok', at: [1.6, 0.2, 2.6], path: [[-0.1, 1.6, 1.4], [0.6, 0.3, 2.0], [1.6, 0.2, 2.6]], form: 'drop', cam: CAM.tree, vcow: true },
  { key: 's7', ok: 's7ok', at: [1.6, 3.9, 2.6], path: [[1.6, 1.4, 2.6], [1.6, 3.9, 2.6]], form: 'drop', cam: CAM.tree, vtree: true },
];

async function dropletRide(ctx) {
  ctx.setScene(S); lay({ fx: true, lake: 1 });
  await ctx.cam(CAM.queen[0], CAM.queen[1], 1.2);
  S.villain.userData.setMood('laugh');
  await panelTalk(ctx, { kicker: 'Fly-in · Droplet ride', title: 'The lake is shrinking', keys: ['f1a', 'f1b'], btn: 'Shrink Breeze' });
  S.villain.userData.setMood('grumpy');
  // Breeze shrinks into a droplet over the sea
  await ctx.cam(STOPS[0].cam[0], STOPS[0].cam[1], 1);
  S.drone.position.set(6.5, 2.2, 1.4);
  await ctx.tween(1.2, k => S.drone.scale.setScalar(0.6 * (1 - k) + 0.001));
  S.drone.visible = false; S.drone.scale.setScalar(0.6);
  S.drop.visible = true; S.dropForm('drop'); S.drop.position.set(6.5, 2.2, 1.4);
  sfx.pop();
  await ctx.tween(0.8, k => S.drop.position.set(6.5, 2.2 - 1.5 * k, 1.4));
  await panelTalk(ctx, { kicker: 'Fly-in · Droplet ride', keys: ['f1c'], btn: 'Start the clock' });
  const total = ctx.challenge ? 75 : 100;
  const T = clock(ctx, { total, label: 'Lake dries up in', hurryKey: 'hurry' });
  T.start();
  S.villain.userData.fx(true);
  const lakeTimer = setInterval(() => { if (S) S.setLake(0.15 + 0.85 * (T.left / total)); }, 250);
  const gauge = () => `<div class="meter"><div class="lab"><span>Water in the lake</span><b>${Math.round(15 + 85 * (T.left / total))}%</b></div><div class="mini"><i class="lake" style="width:${15 + 85 * (T.left / total)}%"></i></div></div>`;
  let pts = 0;
  try {
    for (let i = 0; i < STOPS.length; i++) {
      const s = STOPS[i];
      await ctx.cam(s.cam[0], s.cam[1], 0.9);
      const tries = await choose(ctx, { kicker: `Fly-in · Stop ${i + 1} of ${STOPS.length}`, top: () => T.html() + gauge(), question: L[s.key], opts: CHOICES[s.key], wrongKey: 'sno', onWrong: () => T.penalty(10) });
      if (tries === 0) pts += 40;
      ctx.showPanel(`<div class="kicker">Fly-in · Stop ${i + 1} of ${STOPS.length}</div>${T.html()}${gauge()}${show(s.ok)}`);
      speak(s.ok);
      // move the droplet on
      const next = STOPS[i + 1];
      if (i === 0) { S.dropForm('vapour'); S.vapour.sea = true; }
      if (i === 1) S.dropForm('drop');
      if (i === 2) { S.weather.on = true; S.weather.over = 'mountains'; S.dropForm('snow'); }
      if (i === 3) { S.dropForm('drop'); }
      if (i === 4) { S.vapour.cow = true; }
      if (i === 5) { S.vapour.tree = true; }
      if (i === 6) { S.dropForm('vapour'); }
      const path = next ? (next.path || [next.at]) : [[1.6, 6, 2.6], [-3.6, 6.4, -1.8]];
      const pts3 = [S.drop.position.clone(), ...path.map(p => new THREE.Vector3(...p))];
      const curve = new THREE.CatmullRomCurve3(pts3);
      await ctx.tween(i === 6 ? 2.6 : 2.0, k => S.drop.position.copy(curve.getPoint(k)));
    }
  } finally { T.stop(); clearInterval(lakeTimer); }
  const inTime = T.inTime();
  // rain on the lake
  S.villain.userData.fx(false);
  S.drop.visible = false;
  await ctx.cam(CAM.lake[0], CAM.lake[1], 1.2);
  S.weather.on = true; S.weather.over = 'lake';
  sfx.thunder();
  const k0 = S.lake.scale.x;
  if (!inTime) await panelTalk(ctx, { kicker: 'Fly-in · Droplet ride', title: 'The lake ran dry', keys: ['f1late', 'f1late2'], btn: 'Watch the rain' });
  await ctx.tween(3, k => S.setLake(k0 + (1 - k0) * k));
  S.weather.on = false;
  S.drone.visible = true; S.drone.position.set(-0.8, 2.6, 1.6);
  const bonus = inTime ? Math.round(T.left) * 3 : 0;
  if (pts + bonus) ctx.award(pts + bonus);
  sfx.fanfare();
  S.villain.userData.setMood('grumpy');
  const keys = inTime ? ['f1win', 'f1grr'] : ['f1grr'];
  await panelTalk(ctx, { kicker: 'Fly-in · Droplet ride', title: inTime ? 'The lake is saved!' : 'The lake is full again',
    extra: `<p class="caption">${inTime ? `Time bonus: <b>${bonus}</b> points. ` : ''}First-try stops: <b>+${pts}</b> points.</p>`, keys, btn: 'Start the questions' });
}

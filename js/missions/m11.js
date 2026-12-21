// Mission 11: the Grand Challenge (pages 36 to 46) — all five villains return as the Chaos Council.
// A villain gauntlet against the clock, thinking questions that join two or more missions,
// a boss round against the whole Council, then a second chance at every question missed earlier.
import E, { THREE, removeLabels, disposeScene, flyCam } from '../engine.js';
import { buildArena, COUNCIL } from '../scenes/arena.js';
import { sfx, say, registerClips, preloadClips } from '../audio.js';
import { makeKit, allText } from './kit.js';
import { L, REACT, BOSS, CHOICES } from './m11-script.js';
import { CLIPS } from '../data/voice-m11.js';

const K = makeKit({ L, REACT });
const { lines, show, speak, choose, clock, panelTalk } = K;
let S;
const CAM = {
  wide: [[0, 4.2, 13], [0, 2.4, -2]],
  high: [[0, 7, 12], [0, 3.5, -3]],
  boss: [[0, 3.6, 11.5], [0, 3.0, -3]],
};
const cam = (k, d = 1.2) => flyCam(CAM[k][0], CAM[k][1], d);
const camAt = (v, d = 0.9) => { const p = v.userData.home; return flyCam([p.x * 0.55, 3.0, p.z + 6.2], [p.x, 2.7, p.z], d); };

function lay(o = {}) {
  S.resetVillains();
  S.showTags(o.tags !== false);
  S.council.userData.showHealth(false);
  if (o.fx) S.villains.forEach(v => v.userData.fx(true));
  S.drone.position.set(0, 1.8, 2.4);
}

export default {
  build() {
    S = buildArena();
    registerClips(CLIPS);
    preloadClips(allText(L, REACT, BOSS, CHOICES));
    return () => { if (S) { removeLabels(S); disposeScene(S.scene); } S = null; };
  },

  beats: [
    { title: 'The Chaos Council', lines: lines('b1a', 'b1b', 'b1c', 'b1d', 'b1e'),
      show: async (ctx) => { ctx.setScene(S); lay({ fx: true }); await cam('wide', 1.2); S.villains.forEach(v => v.userData.setMood('laugh')); await ctx.wait(2.5); S.villains.forEach(v => v.userData.setMood('grumpy')); } },
    { title: 'Thinking questions', html: '<p>These questions are <b>not straight from the book</b>. Each one joins ideas from <b>two or more missions</b>, and some are very tricky.</p><p>Questions: <b>300 points</b>. Think! questions: <b>500 points</b>. Three right in a row doubles the next one.</p>', lines: lines('b2a', 'b2b'),
      show: async (ctx) => { ctx.setScene(S); lay({}); await cam('high', 1.2); } },
    { title: 'How it all fits together', html: '<p><b>Air</b> is a mixture of gases held near the Earth by gravity. The <b>ozone layer</b> shields it from ultraviolet rays.</p><p><b>Water vapour</b>, <b>carbon dioxide</b> and <b>nitrogen</b> go round in <b>cycles</b>, so nothing runs out.</p>', lines: lines('b3a', 'b3b', 'b3c'),
      show: async (ctx) => { ctx.setScene(S); lay({ fx: true }); await cam('wide', 1.2); } },
    { title: 'A second chance', html: '<p>At the end, every question you <b>missed in Missions 1 to 10</b> comes back once. Get it right and it is crossed off your list, for <b>half points</b>.</p>', lines: lines('b4a', 'b4b'),
      show: async (ctx) => { ctx.setScene(S); lay({}); await cam('high', 1.2); } },
  ],

  async flyIn(ctx) { await gauntlet(ctx); },

  quizScene(ctx) { ctx.setScene(S); lay({}); cam('wide', 1.4); },

  flair: K.flair,
  bonusLine: L.bonus,
  reviewMissed: { intro: L.rv1, none: L.rv0 },

  async boss(ctx, run) {
    ctx.setScene(S); lay({ fx: false });
    await ctx.cam(CAM.boss[0], CAM.boss[1], 1.2);
    let n = 0;
    const order = [0, 1, 2, 3, 4];
    await K.bossRound(ctx, run, {
      villain: S.council, BOSS, who: 'smog', title: 'The Chaos Council', hpLabel: 'Chaos Council strength',
      keysStart: ['bossA', 'bossB'], keysWin: ['bossWin1', 'bossWin2'], keysLose: ['bossLose1', 'bossLose2'],
      winTitle: 'The Chaos Council is beaten!', loseTitle: 'The Chaos Council got away',
      hitPts: 200, winPts: 600,
      hitLine: (hits) => REACT.hit[order[hits - 1]],
      zap: async () => { const i = order[n++]; await S.zapAt(S.villains[i]); S.knock(i); },
    });
  },
};

// ---------- Fly-in: the villain gauntlet ----------
async function gauntlet(ctx) {
  ctx.setScene(S); lay({ fx: true });
  await ctx.cam(CAM.wide[0], CAM.wide[1], 1.2);
  await panelTalk(ctx, { kicker: 'Fly-in · The villain gauntlet', title: 'Five villains, five puzzles', keys: ['f1a'], btn: 'Start the clock' });
  S.villains.forEach(v => v.userData.fx(false));
  const total = ctx.challenge ? 75 : 100;
  const T = clock(ctx, { total, label: 'The Council attacks in', hurryKey: 'hurry' });
  T.start();
  let pts = 0;
  try {
    for (let i = 0; i < 5; i++) {
      const v = S.villains[i];
      await camAt(v);
      v.userData.setMood('laugh');
      const tries = await choose(ctx, { kicker: `Fly-in · Puzzle ${i + 1} of 5 · ${COUNCIL[i].name}`, top: () => T.html(), question: L['g' + (i + 1)], opts: CHOICES['g' + (i + 1)], wrongKey: 'gno', onWrong: () => T.penalty(10) });
      if (tries === 0) pts += 100;
      v.userData.setMood('hurt'); v.userData.hit();
      ctx.showPanel(`<div class="kicker">Fly-in · Puzzle ${i + 1} of 5</div>${T.html()}${show('g' + (i + 1) + 'ok')}`);
      await speak('g' + (i + 1) + 'ok');
      v.userData.setMood('grumpy');
    }
  } finally { T.stop(); }
  const inTime = T.inTime();
  const bonus = inTime ? Math.round(T.left) * 5 : 0;
  if (pts + bonus) ctx.award(pts + bonus);
  sfx.fanfare();
  await ctx.cam(CAM.wide[0], CAM.wide[1], 1);
  await panelTalk(ctx, { kicker: 'Fly-in · The villain gauntlet', title: inTime ? 'All five puzzles solved in time!' : 'All five puzzles solved',
    extra: `<p class="caption">${inTime ? `Time bonus: <b>${bonus}</b> points. ` : ''}First-try puzzles: <b>+${pts}</b> points.</p>`, keys: inTime ? ['f1win', 'f1grr'] : ['f1late', 'f1grr'], btn: 'Start the questions' });
}

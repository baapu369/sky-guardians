// Mission 7: Ozone Shield (pages 36, 39, 40) — climb to the ozone layer, build ozone to patch it
// before Lord Ultra's ultraviolet storm, and a boss round.
import E, { THREE, removeLabels, disposeScene, flyCam, ease } from '../engine.js';
import { buildOzone } from '../scenes/ozone.js';
import { sfx, say, stop, registerClips, preloadClips, setMusic, droneHum } from '../audio.js';
import { esc } from '../ui.js';
import { makeKit, allText } from './kit.js';
import { L, REACT, BOSS, CHOICES } from './m7-script.js';
import { CLIPS } from '../data/voice-m7.js';

const K = makeKit({ L, REACT });
const { lines, show, talk, speak, choose, clock, panelTalk } = K;
let S;
const CAM = {
  high: [[0, 26.6, 12.5], [0, 27.9, 0]],
  km16: [[0.6, 16.8, 6.4], [0, 16.2, 0]],
  zone: [[0, 24, 11.5], [0, 23.4, 0]],
  mols: [[0, 23.4, 5.2], [0, 23.1, 1.2]],
  rays: [[0, 17, 40], [0, 17, 0]],
  wide: [[0, 23.5, 22], [0, 24.5, 0]],
  beach: [[-4.2, 3.2, 8.5], [-8.2, 1, 1.5]],
  boss: [[0, 25.8, 12.5], [0, 26.8, 0]],
};
const cam = (k, d = 1.2) => flyCam(CAM[k][0], CAM[k][1], d);

function lay(o = {}) {
  S.follow = false;
  S.drone.position.set(o.dx ?? 0, o.dy ?? 24, o.dz ?? 1.6);
  S.villain.visible = o.villain !== false; S.villain.scale.setScalar(1); S.villain.position.set(0, 29, -0.6); S.villain.rotation.y = 0;
  S.villain.userData.fx(!!o.fx); S.villain.userData.setMood(o.mood || 'grumpy'); S.villain.userData.showHealth(false);
  Object.entries(S.marks).forEach(([k, m]) => m.show(!!(o.marks && o.marks.includes(k))));
  S.showMols(!!o.mols);
  S.showRays(!!o.rays);
  S.clearRay();
  S.spots.forEach((s, i) => { s.userData.set(o.fixed === true || (Array.isArray(o.fixed) && o.fixed[i]) ? 1 : 0); S.clearAtoms(s); s.visible = o.spots !== false; });
  S.storm.on = false; S.storm.leak = false;
  S.uvSign.visible = !!o.sign; S.beachTag.show(!!o.sign);
}

export default {
  build() {
    S = buildOzone();
    registerClips(CLIPS);
    preloadClips(allText(L, REACT, BOSS, CHOICES));
    return () => { droneHum.stop(); if (S) { removeLabels(S); disposeScene(S.scene); } S = null; };
  },

  beats: [
    { title: 'Lord Ultra', lines: lines('b1a', 'b1b', 'b1c'),
      show: async (ctx) => { ctx.setScene(S); lay({ fx: true }); await cam('high', 1.2); S.villain.userData.setMood('laugh'); await ctx.wait(2.5); S.villain.userData.setMood('grumpy'); } },
    { title: 'Where ozone is made', html: '<p>Around <b>16 km</b> from the Earth\'s surface, the rays of the Sun <b>convert oxygen into ozone</b>.</p>', lines: lines('b2a', 'b2b'),
      show: async (ctx) => { ctx.setScene(S); lay({ dy: 16, marks: ['thick', 'oz16'], spots: false }); await cam('km16', 1.2); } },
    { title: 'Thickest at 23 km', html: '<p>The blanket of ozone is <b>thickest about 23 km</b> from the Earth\'s surface.</p>', lines: lines('b3a'),
      show: async (ctx) => { ctx.setScene(S); lay({ dy: 16, marks: ['oz16', 'oz23'] }); await cam('zone', 1.2); await ctx.tween(2, k => { S.drone.position.y = 16 + 8 * k; }); } },
    { title: 'Three atoms of oxygen', html: '<p>One molecule of <b>ozone</b> contains <b>three atoms of oxygen</b>.</p><p>Oxygen in the air: two atoms. Ozone: three.</p>', lines: lines('b4a', 'b4b'),
      show: async (ctx) => { ctx.setScene(S); lay({ mols: true, spots: false, villain: false, dy: 22.2, dx: 2.6 }); await cam('mols', 1.2); } },
    { title: 'Three kinds of rays', html: '<p><b>Infrared</b>: cannot be seen, reaches the Earth, heats objects.</p><p><b>Visible light</b>: seen by the eye, reaches the Earth.</p><p><b>Ultraviolet</b>: cannot be seen, <b>does not reach the Earth</b>, because the ozone layer acts as a <b>shield</b>.</p>', lines: lines('b5a', 'b5b', 'b5c'),
      show: async (ctx) => { ctx.setScene(S); lay({ spots: false, fixed: true }); S.showRays(false); await cam('rays', 1.4); for (const r of Object.values(S.rays)) { await ctx.tween(1.2, k => r.userData.grow(k), ease.lin); } Object.values(S.rayTags).forEach(t => t.show(true)); } },
    { title: 'A shield for life', html: '<p>Ultraviolet rays are <b>harmful</b>. They can cause <b>skin cancer</b>.</p><p>The ozone layer <b>protects the internal environment of the Earth</b> from the harmful ultraviolet radiations of the Sun. It is a protective blanket.</p><p>The main components of the atmosphere: <b>air</b> and the <b>ozone layer</b>.</p>', lines: lines('b6a', 'b6b', 'b6c'),
      show: async (ctx) => { ctx.setScene(S); lay({ sign: true, dy: 1, dx: -6.5, dz: 3 }); await cam('beach', 1.4); } },
  ],

  async flyIn(ctx) {
    await climb(ctx);
    await patchShield(ctx);
  },

  quizScene(ctx) { ctx.setScene(S); lay({ fixed: true, villain: false, dx: 1.4, dy: 22.4, dz: 2.4 }); cam('zone', 1.4); },

  flair: K.flair,
  bonusLine: L.bonus,

  async boss(ctx, run) {
    ctx.setScene(S); lay({ fixed: true, dy: 24.2, dz: 1.8 });
    await ctx.cam(CAM.boss[0], CAM.boss[1], 1.2);
    await K.bossRound(ctx, run, {
      villain: S.villain, BOSS, who: 'ultra', title: 'Lord Ultra', hpLabel: 'Lord Ultra\'s power',
      keysStart: ['bossA', 'bossB'], keysWin: ['bossWin1', 'bossWin2'], keysLose: ['bossLose1', 'bossLose2'],
      winTitle: 'Lord Ultra is beaten!', loseTitle: 'Lord Ultra got away',
      zap: (to) => S.zap(to),
    });
  },
};

// ---------- Fly-in 1: climb to the shield ----------
async function climb(ctx) {
  ctx.setScene(S); lay({ dy: 0.6, dz: 0.6, spots: true });
  S.follow = true;
  await ctx.wait(0.8);
  let bonus = 0;
  const t1 = await choose(ctx, { kicker: 'Fly-in · Climb to the shield', question: L.f1a, opts: CHOICES.height });
  if (t1 === 0) bonus += 25;
  await rise(ctx, 16, 'f1ok', ['thick', 'oz16']);
  const t2 = await choose(ctx, { kicker: 'Fly-in · Climb to the shield', question: L.f1b, opts: CHOICES.thick });
  if (t2 === 0) bonus += 25;
  await rise(ctx, 23.6, 'f1ok2', ['oz16', 'oz23']);
  S.follow = false;
  if (bonus) ctx.award(bonus);
  await ctx.cam(CAM.zone[0], CAM.zone[1], 1);
  await panelTalk(ctx, { kicker: 'Fly-in · Climb to the shield', title: 'Three thin spots!', keys: ['f1end'], extra: bonus === 50 ? '<p class="caption">Both heights right first time: <b>+50</b> points.</p>' : '', btn: 'Next: patch the shield' });
}

async function rise(ctx, to, key, marks) {
  const from = S.drone.position.y;
  const p = ctx.showPanel(`<div class="kicker">Fly-in · Climb to the shield</div>${show(key)}
    <div class="meter"><div class="lab"><span>Altitude</span><b id="alt">${from.toFixed(1)} km</b></div><div class="bar"><i id="altB" style="width:${(from / 25) * 100}%"></i></div></div>`);
  speak(key);
  droneHum.start && droneHum.start();
  await ctx.tween(3.2, k => {
    const h = from + (to - from) * k;
    S.drone.position.y = h;
    const a = p.querySelector('#alt'), b = p.querySelector('#altB');
    if (a) a.textContent = `${h.toFixed(1)} km`; if (b) b.style.width = `${Math.min(100, (h / 25) * 100)}%`;
    droneHum.set && droneHum.set(0.3 + h / 30);
  });
  droneHum.stop && droneHum.stop();
  Object.entries(S.marks).forEach(([k2, m]) => m.show(marks.includes(k2)));
  sfx.star();
  await ctx.wait(0.6);
}

// ---------- Fly-in 2: patch the shield before the storm ----------
async function patchShield(ctx) {
  ctx.setScene(S); lay({ dy: 23.6, dz: 2.4 });
  await ctx.cam(CAM.wide[0], CAM.wide[1], 1);
  S.villain.userData.setMood('laugh'); S.villain.userData.fx(true);
  await panelTalk(ctx, { kicker: 'Fly-in · Patch the shield', title: 'The ultraviolet storm is coming', keys: ['f2a', 'f2b'], btn: 'Start the clock' });
  S.villain.userData.setMood('grumpy'); S.villain.userData.fx(false);
  const T = clock(ctx, { total: ctx.challenge ? 60 : 90, label: 'Ultraviolet storm arrives in', hurryKey: 'hurry' });
  T.start();
  let pts = 0;
  const kinds = ['infrared', 'visible', 'ultraviolet'];
  try {
    for (let i = 0; i < 3; i++) {
      const spot = S.spots[i];
      await ctx.cam([spot.position.x, 23.4, 6.6], [spot.position.x, 23, 0.7], 0.9);
      const tb = new THREE.Vector3(spot.position.x + 1.4, 22.6, 2.2);
      const d0 = S.drone.position.clone();
      ctx.tween(0.8, k => S.drone.position.lerpVectors(d0, tb, k));
      // build one molecule of ozone
      let n = 0, wrong = 0, fb = '';
      while (true) {
        const p = ctx.showPanel(`<div class="kicker">Fly-in · Patch ${i + 1} of 3</div>${T.html()}${show('f2build')}
          <p class="caption">Oxygen atoms added: <b>${n}</b></p>${fb}`,
        '<button class="btn" data-act="add">Add an oxygen atom</button><button class="btn primary" data-act="seal">Seal the molecule</button>');
        if (!fb && n === 0) speak('f2build');
        const a = await ctx.act(p, ['add', 'seal']);
        if (a === 'add') { if (n < 6) { S.addAtom(spot, n); n++; sfx.pop ? sfx.pop() : sfx.click(); } fb = ''; continue; }
        if (n === 3) break;
        wrong++; T.penalty(10); sfx.wrong();
        const key = n < 3 ? 'f2two' : 'f2four';
        fb = `<div class="fb bad">${show(key)}<b>−10 seconds.</b></div>`;
        speak(key);
        S.clearAtoms(spot); n = 0;
      }
      sfx.correct();
      if (wrong === 0) pts += 50;
      await ctx.tween(0.8, k => spot.userData.set(k));
      ctx.showPanel(`<div class="kicker">Fly-in · Patch ${i + 1} of 3</div>${T.html()}${show('f2sealed')}`);
      await speak('f2sealed');
      // a ray comes down through the new patch
      const kind = kinds[i];
      await ctx.cam([spot.position.x * 0.5, 17, 26], [spot.position.x * 0.5, 17, 0], 0.9);
      const ray = S.oneRay(kind, kind !== 'ultraviolet');
      await ctx.tween(1.6, k => ray.userData.grow(k), ease.lin);
      const name = { infrared: 'An infrared ray', visible: 'A visible light ray', ultraviolet: 'An ultraviolet ray' }[kind];
      const tries = await choose(ctx, { kicker: `Fly-in · ${name}`, top: () => T.html(), question: L.f2ray, intro: `<p class="caption"><b>${esc(name)}</b> is coming down through the patch.</p>`, opts: CHOICES[kind], wrongKey: 'f2rayno', onWrong: () => T.penalty(10) });
      if (tries === 0) pts += 50;
      const ex = { infrared: 'f2ir', visible: 'f2vis', ultraviolet: 'f2uv' }[kind];
      ctx.showPanel(`<div class="kicker">Fly-in · ${esc(name)}</div>${T.html()}${show('f2rayok', ex)}`);
      await talk('f2rayok', ex);
      S.clearRay();
    }
  } finally { T.stop(); }
  const inTime = T.inTime();
  // the storm
  await ctx.cam(CAM.wide[0], CAM.wide[1], 1);
  S.villain.userData.setMood('laugh'); S.villain.userData.fx(true);
  ctx.showPanel(`<div class="kicker">Fly-in · The storm</div>${show('f2storm')}`);
  sfx.thunder && sfx.thunder();
  S.storm.on = true;
  if (!inTime) { S.storm.leak = true; S.spots[2].userData.set(0); }
  await say(L.f2storm.text, { who: 'ultra' });
  await ctx.wait(1.5);
  if (!inTime) {
    await ctx.cam(CAM.beach[0], CAM.beach[1], 1.2);
    S.uvSign.visible = true; S.beachTag.show(true);
    await panelTalk(ctx, { kicker: 'Fly-in · The storm', title: 'Rays on the beach!', keys: ['f2late', 'f2late2'], btn: 'Seal the last patch' });
    S.storm.leak = false;
    await ctx.cam(CAM.wide[0], CAM.wide[1], 1);
    await ctx.tween(0.8, k => S.spots[2].userData.set(k));
    S.uvSign.visible = false; S.beachTag.show(false);
  }
  S.villain.userData.setMood('grumpy');
  await ctx.wait(1);
  S.storm.on = false; S.villain.userData.fx(false);
  const bonus = inTime ? Math.round(T.left) * 3 : 0;
  if (pts + bonus) ctx.award(pts + bonus);
  sfx.fanfare();
  const keys = inTime ? ['f2win', 'f2grr'] : ['f2fixed', 'f2grr'];
  await panelTalk(ctx, { kicker: 'Fly-in · Patch the shield', title: inTime ? 'Shield patched before the storm!' : 'Shield whole again',
    extra: `<p class="caption">${inTime ? `Time bonus: <b>${bonus}</b> points. ` : ''}First-try builds and rays: <b>+${pts}</b> points.</p>`, keys, btn: 'Start the questions' });
}

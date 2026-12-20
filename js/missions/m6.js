// Mission 6: Drying Race (page 40) — with character voices, a ticking threat, reactions and a boss round
import E, { THREE, addLabel, removeLabels, disposeScene, flyCam, ease, cloudPuff } from '../engine.js';
import { buildYard } from '../scenes/yard.js';
import { sfx, say, sayLines, stop, registerClips, preloadClips, setMusic, setMusicIntensity, CAST } from '../audio.js';
import { esc, shuffle } from '../ui.js';
import { L, REACT, BOSS, CHOICES } from './m6-script.js';
import { CLIPS } from '../data/voice-m6.js';

let Y;
const CAM = {
  wide: [[0, 3.4, 10.5], [0, 2.4, 0]],
  rainy: [[-2.6, 3.0, 6.2], [-3.2, 2.4, 0.3]],
  summer: [[3.8, 3.0, 6.2], [3.2, 2.4, 0.3]],
  muggy: [[0, 4.3, 6.8], [0, 4.5, -1.2]],
  boss: [[0, 3.6, 8.5], [0, 4.0, -0.6]],
};
const cam = (k, d = 1.2) => flyCam(CAM[k][0], CAM[k][1], d);
const name = (w) => (CAST[w] || CAST.vayu).name;
const lineHTML = (l) => `<div class="say ${esc(l.who)}"><span class="who">${esc(name(l.who))}</span>${esc(l.text)}</div>`;
const lines = (...keys) => keys.map(k => (typeof k === 'string' ? L[k] : k));
const talk = (...keys) => sayLines(lines(...keys));
const show = (...keys) => lines(...keys).map(lineHTML).join('');
let lastPick = {};
function pick(kind) {
  const list = REACT[kind] || REACT.correct;
  let i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && i === lastPick[kind]) i = (i + 1) % list.length;
  lastPick[kind] = i;
  return list[i];
}

function lay(o = {}) {
  Y.rain.on = o.rain !== false;
  Y.rainCloud.visible = o.rain !== false;
  Y.shirts[0].userData.setWet(o.wetL ?? 1); Y.shirts[1].userData.setWet(o.wetR ?? 1);
  Y.steam[0].rate = o.steamL ?? 0.05; Y.steam[1].rate = o.steamR ?? 0;
  Y.airVap[0].points.visible = o.vap !== false; Y.airVap[1].points.visible = o.vap !== false;
  Y.airVap[0].reset(); Y.airVap[1].reset();
  Y.airVap[1].points.geometry.setDrawRange(0, o.vapR ?? 25);
  Y.muggy.visible = !!o.muggy; Y.muggy.scale.setScalar(1); Y.muggy.position.set(0, 5.4, -1.4);
  Y.muggy.userData.rain(!!o.muggyRain); Y.muggy.userData.showHealth(false); Y.muggy.userData.setMood(o.mood || 'grumpy');
  Y.newCloud.visible = false;
  Y.tags.forEach(t => t.show(!!o.tags));
}

export default {
  build() {
    Y = buildYard();
    registerClips(CLIPS);
    const all = [...Object.values(L), ...Object.values(REACT).flat(), ...BOSS].map(x => x.text || x.q);
    preloadClips(all);
    // a second vapour cloud on the summer side that Muggy can thicken
    Y.airVap[1].points.geometry.setDrawRange(0, 25);
    Y.newCloud = cloudPuff(0.45); Y.newCloud.position.set(3.2, 8.2, 0); Y.newCloud.visible = false; Y.scene.add(Y.newCloud);
    Y.tags = [addLabel(Y, Y.airVap[0].points, 'Lots of water vapour', 1.9), addLabel(Y, Y.airVap[1].points, 'Little water vapour', 1.9)];
    return () => { setMusicIntensity(1); if (Y) { removeLabels(Y); disposeScene(Y.scene); } Y = null; };
  },

  beats: [
    { title: 'Captain Muggy', lines: lines('b1a', 'b1b', 'b1c'),
      show: async (ctx) => { ctx.setScene(Y); lay({ muggy: true, rain: true }); await cam('muggy', 1.2); Y.muggy.userData.setMood('laugh'); await ctx.wait(2.5); Y.muggy.userData.setMood('grumpy'); } },
    { title: 'Humidity', html: '<p><b>Humidity</b> is the amount of moisture present in the air.</p><p>Only a little water vapour: humidity is <b>low</b>. A lot of moisture: humidity is <b>high</b>.</p>', lines: lines('b2a', 'b2b'),
      show: async (ctx) => { ctx.setScene(Y); lay({ tags: true }); await cam('wide', 1.2); } },
    { title: 'The rainy season', html: '<p>In the rainy season the air contains <b>large amounts of water vapour</b>, so more water <b>cannot evaporate</b> from the clothes. They dry slowly.</p>', lines: lines('b3a', 'b3b'),
      show: async (ctx) => { ctx.setScene(Y); lay({ tags: true, steamL: 0.08 }); await cam('rainy', 1.2); } },
    { title: 'Summer', html: '<p>In summer there is <b>less water vapour</b> in the air, so water <b>evaporates easily</b> from the clothes and enters the air.</p>', lines: lines('b4a', 'b4b'),
      show: async (ctx) => { ctx.setScene(Y); lay({ tags: true, steamR: 1 }); await cam('summer', 1.2); await ctx.tween(5, k => Y.shirts[1].userData.setWet(1 - 0.85 * k), ease.lin); } },
    { title: 'The big rule', html: '<p>The <b>amount of water vapour</b> in the air <b>controls the rate of evaporation</b>.</p><p>So water vapour <b>prevents plant and animal bodies from drying up</b>.</p>', lines: lines('b5a'),
      show: async (ctx) => { ctx.setScene(Y); lay({ tags: true, steamR: 0.8, wetR: 0.3 }); await cam('wide', 1.2); } },
    { title: 'Clouds, rain and water for life', html: '<p>High up, in the <b>cooler regions</b>, water vapour <b>condenses</b> into water droplets that form <b>clouds</b> and fall as <b>rain or snow</b>. So water vapour <b>determines climatic conditions</b>.</p><p>Rain and snow fill <b>oceans, rivers and lakes</b>, giving water for <b>plant and animal growth</b>.</p>', lines: lines('b6a', 'b6b'),
      show: async (ctx) => { ctx.setScene(Y); lay({ muggy: true, muggyRain: true }); await cam('muggy', 1.2); } },
  ],

  async flyIn(ctx) {
    await predictRace(ctx);
    await gaugeCheck(ctx);
    await paradeRescue(ctx);
  },

  quizScene(ctx) {
    ctx.setScene(Y); lay({ tags: true, wetR: 0, steamR: 0.3 });
    cam('wide', 1.4);
  },

  // reactions in the question rounds
  flair: { react: (kind) => pick(kind) },
  bonusLine: L.bonus,

  async boss(ctx, run) { await bossRound(ctx, run); },
};

// ---------- a generic choice panel with retries ----------
async function choose(ctx, { kicker, intro = '', question, opts, top = '', wrongKey = null, onWrong = null, speakQ = true }) {
  let tries = 0, fb = '';
  const list = shuffle(opts);
  if (speakQ) say(question.text, { who: question.who });
  while (true) {
    const p = ctx.showPanel(`<div class="kicker">${esc(kicker)}</div>${top}${intro}${lineHTML(question)}
      <div class="chips col">${list.map((o, i) => `<button class="chip" data-act="o${i}">${esc(o.t)}</button>`).join('')}</div>${fb}`);
    ctx.onPanel && ctx.onPanel(p);
    const a = await ctx.act(p, null);
    const o = list[Number(a.slice(1))];
    if (!o) continue;
    if (o.ok) { sfx.correct(); return tries; }
    tries++; sfx.wrong();
    p.querySelector(`[data-act="${a}"]`).disabled = true;
    if (onWrong) onWrong(o);
    const r = wrongKey ? L[wrongKey] : pick('retry');
    fb = `<div class="fb bad">${lineHTML(r)}</div>`;
    say(r.text, { who: r.who });
    list.splice(list.indexOf(o), 1);
  }
}

// ---------- Fly-in 1: predict first, then watch the race ----------
async function predictRace(ctx) {
  ctx.setScene(Y); lay({ tags: true });
  await ctx.cam(CAM.wide[0], CAM.wide[1], 1.2);
  const tries = await choose(ctx, { kicker: 'Fly-in · Predict first', question: L.f1a, opts: CHOICES.predict, wrongKey: 'f1no' });
  const right = tries === 0;
  const p = ctx.showPanel(`<div class="kicker">Fly-in · The drying race</div>${show(right ? 'f1ok' : 'f1no')}
    <div class="meter"><div class="lab"><span>Rainy-season shirt: still wet</span><b id="wL">100%</b></div><div class="bar"><i id="bL" style="width:100%"></i></div></div>
    <div class="meter"><div class="lab"><span>Summer shirt: still wet</span><b id="wR">100%</b></div><div class="bar"><i id="bR" style="width:100%"></i></div></div>`);
  say((right ? L.f1ok : L.f1no).text, { who: 'breeze' });
  setMusic('tense');
  Y.steam[1].rate = 1; Y.steam[0].rate = 0.08;
  await ctx.tween(6, k => {
    const l = 1 - 0.18 * k, r = 1 - k;
    Y.shirts[0].userData.setWet(l); Y.shirts[1].userData.setWet(r);
    Y.steam[1].rate = 1 - 0.7 * k;
    const set = (id, v) => { const e = p.querySelector('#w' + id), b = p.querySelector('#b' + id); if (e) e.textContent = Math.round(v * 100) + '%'; if (b) b.style.width = v * 100 + '%'; };
    set('L', l); set('R', r);
    setMusicIntensity(1 + 0.4 * k);
  }, ease.lin);
  setMusic('calm');
  sfx.fanfare();
  if (right) ctx.award(50);
  const p2 = ctx.showPanel(`<div class="kicker">Fly-in · The drying race</div><h2>Summer wins the race</h2>${show('f1end', right ? 'f1won' : 'f1lost')}`, '<button class="btn primary pulse" data-act="go">Next: the humidity gauge</button>');
  talk('f1end', right ? 'f1won' : 'f1lost');
  await ctx.act(p2, ['go']); stop();
}

// ---------- Fly-in 2: set the humidity gauge ----------
async function gaugeCheck(ctx) {
  ctx.setScene(Y); lay({ tags: true });
  const hl = [{ t: 'High', ok: true }, { t: 'Low', ok: false }];
  await ctx.cam(CAM.rainy[0], CAM.rainy[1], 1);
  const t1 = await choose(ctx, { kicker: 'Fly-in · Humidity gauge', question: L.f2a, opts: hl, wrongKey: 'f2no' });
  await ctx.cam(CAM.summer[0], CAM.summer[1], 1);
  const t2 = await choose(ctx, { kicker: 'Fly-in · Humidity gauge', question: L.f2b, opts: [{ t: 'High', ok: false }, { t: 'Low', ok: true }], wrongKey: 'f2no' });
  if (t1 + t2 === 0) ctx.award(50);
  const p = ctx.showPanel(`<div class="kicker">Fly-in · Humidity gauge</div>${show('f2end')}`, '<button class="btn primary pulse" data-act="go">Next: the parade uniform</button>');
  say(L.f2end.text, { who: 'breeze' });
  await ctx.act(p, ['go']); stop();
}

// ---------- Fly-in 3: dry the parade uniform before sunrise ----------
async function paradeRescue(ctx) {
  ctx.setScene(Y); lay({ muggy: true, wetR: 1, steamR: 0, vapR: 25 });
  await ctx.cam(CAM.wide[0], CAM.wide[1], 1.2);
  const total = ctx.challenge ? 60 : 90;
  const T = { left: total, end: performance.now() + total * 1000, late: false, warned: false, lastBeat: 0, timer: null };
  const cd = () => `<div class="countdown"><div class="cdlab"><span>Sunrise and the parade in</span><b id="cdS">${Math.ceil(T.left)} s</b></div><div class="bar"><i id="cdB" style="width:${(T.left / total) * 100}%"></i></div></div>`;
  let p = ctx.showPanel(`<div class="kicker">Fly-in · Parade rescue</div>${show('f3a', 'f3b')}`, '<button class="btn primary pulse" data-act="go">Start the clock</button>');
  Y.muggy.userData.setMood('laugh'); Y.muggy.userData.rain(true);
  talk('f3a', 'f3b');
  await ctx.act(p, ['go']); stop();
  Y.muggy.userData.setMood('grumpy'); Y.muggy.userData.rain(false);
  setMusic('tense');
  T.end = performance.now() + total * 1000;
  T.timer = setInterval(() => {
    T.left = Math.max(0, (T.end - performance.now()) / 1000);
    const k = T.left / total;
    const s = document.getElementById('cdS'), b = document.getElementById('cdB');
    if (s) s.textContent = `${Math.ceil(T.left)} s`;
    if (b) { b.style.width = (k * 100).toFixed(1) + '%'; b.classList.toggle('low', k < 0.35); }
    setMusicIntensity(1 + (1 - k) * 0.6);
    if (k < 0.35 && performance.now() - T.lastBeat > (k < 0.15 ? 550 : 900)) { T.lastBeat = performance.now(); sfx.heartbeat(); }
    if (k < 0.3 && !T.warned) { T.warned = true; say(L.hurry.text, { who: 'breeze' }); }
    if (T.left <= 0 && !T.late) { T.late = true; }
  }, 200);
  const penalty = () => { T.end -= 10000; };
  let pts = 0;
  try {
    // A: where to hang it
    const a = await choose(ctx, { kicker: 'Fly-in · Parade rescue', top: cd(), question: L.f3q1, opts: CHOICES.hang, wrongKey: 'f3no', onWrong: penalty });
    if (a === 0) pts += 50;
    say(L.f3ok1.text, { who: 'breeze' });
    p = ctx.showPanel(`<div class="kicker">Fly-in · Parade rescue</div>${cd()}${show('f3ok1')}`);
    await ctx.cam(CAM.summer[0], CAM.summer[1], 1);
    Y.steam[1].rate = 1;
    await ctx.tween(2.2, k => Y.shirts[1].userData.setWet(1 - 0.4 * k), ease.lin);
    // Muggy strikes
    await ctx.cam(CAM.wide[0], CAM.wide[1], 0.8);
    const m0 = Y.muggy.position.clone();
    Y.muggy.userData.setMood('laugh');
    p = ctx.showPanel(`<div class="kicker">Fly-in · Parade rescue</div>${cd()}${show('f3m')}`);
    await say(L.f3m.text, { who: 'muggy' });
    await ctx.tween(1.2, k => { Y.muggy.position.lerpVectors(m0, new THREE.Vector3(3.2, 5.8, -0.6), k); });
    sfx.thunder(); Y.muggy.userData.rain(true);
    await ctx.tween(1.6, k => { Y.airVap[1].points.geometry.setDrawRange(0, Math.round(25 + 125 * k)); Y.steam[1].rate = 1 - 0.95 * k; });
    Y.muggy.userData.rain(false); Y.muggy.userData.setMood('grumpy');
    // B: what happens to drying
    const b = await choose(ctx, { kicker: 'Fly-in · Parade rescue', top: cd(), question: L.f3q2, opts: CHOICES.slow, onWrong: penalty });
    if (b === 0) pts += 50;
    p = ctx.showPanel(`<div class="kicker">Fly-in · Parade rescue</div>${cd()}${show('f3ok2')}`);
    await say(L.f3ok2.text, { who: 'vayu' });
    // C: get the vapour out of the air
    const c = await choose(ctx, { kicker: 'Fly-in · Parade rescue', top: cd(), question: L.f3q3, opts: CHOICES.lift, onWrong: penalty });
    if (c === 0) pts += 50;
    p = ctx.showPanel(`<div class="kicker">Fly-in · Parade rescue</div>${cd()}${show('f3ok3')}`);
    say(L.f3ok3.text, { who: 'breeze' });
    const d0 = Y.drone.position.clone();
    await Promise.all([
      ctx.tween(1.4, k => Y.drone.position.lerpVectors(d0, new THREE.Vector3(3.2, 7.4, 0.6), k)),
      Y.airVap[1].streamTo(new THREE.Vector3(3.2, 8.2, 0), 1.6),
    ]);
    Y.airVap[1].points.geometry.setDrawRange(0, 25); Y.airVap[1].reset();
    Y.newCloud.visible = true; Y.newCloud.scale.setScalar(0.01);
    await ctx.tween(0.8, k => Y.newCloud.scale.setScalar(0.45 * k), ease.back);
    await ctx.tween(1.2, k => { Y.drone.position.lerpVectors(new THREE.Vector3(3.2, 7.4, 0.6), d0, k); Y.muggy.position.lerpVectors(new THREE.Vector3(3.2, 5.8, -0.6), m0, k); });
    Y.steam[1].rate = 1;
    await ctx.tween(2, k => Y.shirts[1].userData.setWet(0.6 * (1 - k)), ease.lin);
    Y.steam[1].rate = 0.15;
  } finally {
    clearInterval(T.timer);
    setMusicIntensity(1); setMusic('calm');
  }
  const inTime = !T.late && T.left > 0;
  const bonus = inTime ? Math.round(T.left) * 3 : 0;
  if (pts + bonus) ctx.award(pts + bonus);
  sfx.fanfare();
  const keys = inTime ? ['f3win', 'f3grr'] : ['f3late', 'f3late2', 'f3grr'];
  p = ctx.showPanel(`<div class="kicker">Fly-in · Parade rescue</div><h2>${inTime ? 'Uniform dry before sunrise!' : 'Dry at last!'}</h2>
    <p class="caption">${inTime ? `Time bonus: <b>${bonus}</b> points. ` : ''}Choices: <b>+${pts}</b> points.</p>${show(...keys)}`, '<button class="btn primary pulse" data-act="go">Start the questions</button>');
  Y.muggy.userData.setMood('grumpy');
  talk(...keys);
  await ctx.act(p, ['go']); stop();
}

// ---------- Boss round: Captain Muggy ----------
async function bossRound(ctx, run) {
  ctx.setScene(Y); lay({ muggy: true, muggyRain: true, wetR: 0, steamR: 0.2 });
  Y.muggy.userData.showHealth(true); Y.muggy.userData.setHealth(1);
  await ctx.cam(CAM.boss[0], CAM.boss[1], 1.2);
  let p = ctx.showPanel(`<div class="kicker">Boss round</div><h2>Captain Muggy</h2>${show('bossA', 'bossB')}`, '<button class="btn primary pulse" data-act="go">Fight!</button>');
  talk('bossA', 'bossB');
  await ctx.act(p, ['go']); stop();
  setMusic('fast');
  const total = ctx.challenge ? 60 : 90, need = 5;
  const end = performance.now() + total * 1000;
  let hits = 0, left = total, over = false, lastBeat = 0;
  const hp = () => `<div class="boss"><div class="bosslab"><span>Captain Muggy's strength</span><b>${need - hits} of ${need}</b></div><div class="hp"><i style="width:${((need - hits) / need) * 100}%"></i></div>
    <div class="countdown"><div class="cdlab"><span>Time left</span><b id="cdS">${Math.ceil(left)} s</b></div><div class="bar"><i id="cdB" style="width:${(left / total) * 100}%"></i></div></div></div>`;
  const timer = setInterval(() => {
    left = Math.max(0, (end - performance.now()) / 1000);
    const k = left / total;
    const s = document.getElementById('cdS'), b = document.getElementById('cdB');
    if (s) s.textContent = `${Math.ceil(left)} s`;
    if (b) { b.style.width = (k * 100).toFixed(1) + '%'; b.classList.toggle('low', k < 0.35); }
    setMusicIntensity(1 + (1 - k) * 0.5);
    if (k < 0.3 && performance.now() - lastBeat > 700) { lastBeat = performance.now(); sfx.heartbeat(); }
    if (left <= 0 && !over) { over = true; document.querySelector('#panel [data-act=timeup]')?.click(); }
  }, 200);
  const qs = shuffle(BOSS);
  let i = 0;
  try {
    while (hits < need && !over && i < qs.length) {
      const q = qs[i++];
      const opts = q.type === 'tf' ? [{ t: 'True', v: true }, { t: 'False', v: false }] : shuffle(q.options.map((t, k) => ({ t, v: k })));
      p = ctx.showPanel(`<div class="kicker">Boss round · question ${i}</div>${hp()}${lineHTML({ who: 'muggy', text: q.q })}
        <div class="chips ${q.type === 'tf' ? '' : 'col'}">${opts.map((o, k) => `<button class="chip" data-act="a${k}">${esc(o.t)}</button>`).join('')}</div><button hidden data-act="timeup"></button>`);
      say(q.q, { who: 'muggy' });
      const a = await ctx.act(p, null);
      if (a === 'timeup') break;
      const o = opts[Number(a.slice(1))];
      const ok = q.type === 'tf' ? o.v === q.answer : o.v === q.correct;
      p.querySelectorAll('.chip').forEach(c => (c.disabled = true));
      p.querySelector(`[data-act="${a}"]`).classList.add(ok ? 'right' : 'wrong');
      if (ok) {
        hits++; run.score += 100; run.onScore && run.onScore(run);
        sfx.zap();
        const mp = Y.muggy.position.clone(); mp.y += 0.1;
        await Y.zap(mp, 0.45);
        Y.muggy.userData.hit(); Y.muggy.userData.setMood('hurt');
        Y.muggy.userData.setHealth((need - hits) / need);
        Y.muggy.scale.setScalar(1 - hits * 0.1);
        const r = pick('hit');
        p.insertAdjacentHTML('beforeend', '');
        p.querySelector('.pbody').insertAdjacentHTML('beforeend', `<div class="fb good">${lineHTML(r)}<b>Direct hit! +100 points.</b></div>`);
        await say(r.text, { who: 'muggy' });
      } else {
        sfx.wrong(); Y.muggy.userData.setMood('laugh'); Y.muggy.userData.rain(true);
        const r = pick('taunt');
        const right = q.type === 'tf' ? (q.answer ? 'True' : 'False') : q.options[q.correct];
        p.querySelector('.pbody').insertAdjacentHTML('beforeend', `<div class="fb bad">${lineHTML(r)}<b>Answer: ${esc(right)}.</b></div>`);
        await say(r.text, { who: 'muggy' });
      }
      Y.muggy.userData.setMood('grumpy');
      await ctx.wait(0.4);
    }
  } finally { clearInterval(timer); setMusicIntensity(1); }
  const won = hits >= need;
  if (won) {
    ctx.award(300);
    sfx.fanfare();
    Y.muggy.userData.rain(true);
    await ctx.tween(1.6, k => { Y.muggy.scale.setScalar((1 - need * 0.1) * (1 - k) + 0.001); Y.muggy.position.y = 5.4 + k * 2; });
    Y.muggy.visible = false;
  }
  setMusic('calm');
  const keys = won ? ['bossWin1', 'bossWin2'] : ['bossLose1', 'bossLose2'];
  p = ctx.showPanel(`<div class="kicker">Boss round</div><h2>${won ? 'Captain Muggy is gone!' : 'Captain Muggy got away'}</h2>
    <p class="caption">${hits} direct hit${hits === 1 ? '' : 's'}: <b>+${hits * 100}</b> points${won ? ', plus a <b>300</b> point victory bonus' : ''}.</p>${show(...keys)}`,
  '<button class="btn primary pulse" data-act="go">Continue</button>');
  talk(...keys);
  await ctx.act(p, ['go']); stop();
}

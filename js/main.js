// Sky Guardians — app flow: title, Sky Station hub, missions, settings, saving
import E, * as ENG from './engine.js';
import * as AUDIO from './audio.js';
import { say, stop, sfx, settings, setMusic } from './audio.js';
import { $, $$, esc, showPanel, hidePanel, waitAct, modal, closeModal, toast, starsSVG, syncInsets } from './ui.js';
import { bindTouch, input as ctlInput, releaseAll } from './controls.js';
import { buildHub } from './scenes/hub.js';
import { MISSIONS } from './data/missions.js';
import { QUESTIONS } from './data/questions.js';
import { runQuestions, runRush, newRun } from './quiz.js';
import M1 from './missions/m1.js';
import M2 from './missions/m2.js';
import M3 from './missions/m3.js';
import M4 from './missions/m4.js';
import M5 from './missions/m5.js';
import M6 from './missions/m6.js';

const DEFS = { 1: M1, 2: M2, 3: M3, 4: M4, 5: M5, 6: M6 };
const KEY = 'skyGuardians.v1';

// ---------------- saving (one save slot per player on this browser) ----------------
const COLORS = ['#3fe0ff', '#ff6b6b', '#ffc93c', '#a78bfa', '#4be3a0', '#ff9f43'];
const state = { name: '', mode: 'learn', progress: {}, missed: {}, settings: { ...settings } };
const store = { profiles: [], current: null };
const curProfile = () => store.profiles.find(p => p.id === store.current) || null;
function useProfile(p) {
  store.current = p ? p.id : null;
  state.name = p ? p.name : '';
  state.mode = p ? (p.mode || 'learn') : 'learn';
  state.progress = p ? (p.progress ||= {}) : {};
  state.missed = p ? (p.missed ||= {}) : {};
}
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s) {
      Object.assign(settings, s.settings || {});
      if (Array.isArray(s.profiles)) { store.profiles = s.profiles; store.current = s.current; }
      else if (s.name || Object.keys(s.progress || {}).length) {
        // older save: one pilot, no profiles
        store.profiles = [{ id: 'p' + Date.now(), name: s.name || 'Guardian', color: COLORS[0], mode: s.mode || 'learn', progress: s.progress || {}, missed: s.missed || {} }];
        store.current = store.profiles[0].id;
      }
    }
  } catch (e) { /* storage blocked: play without saving */ }
  useProfile(curProfile() || store.profiles[0] || null);
}
function save() {
  const p = curProfile();
  if (p) { p.name = state.name || p.name; p.mode = state.mode; p.progress = state.progress; p.missed = state.missed; }
  state.settings = { ...settings };
  try { localStorage.setItem(KEY, JSON.stringify({ v: 2, profiles: store.profiles, current: store.current, settings: state.settings })); } catch (e) { /* ignore */ }
}
function addProfile(name) {
  const p = { id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name, color: COLORS[store.profiles.length % COLORS.length], mode: 'learn', progress: {}, missed: {}, created: Date.now() };
  store.profiles.push(p); useProfile(p); save(); return p;
}
const pStats = p => {
  const v = Object.values(p.progress || {});
  return { stars: v.reduce((a, x) => a + (x.stars || 0), 0), done: v.filter(x => x.done).length, score: v.reduce((a, x) => a + (x.best || 0), 0) };
};
const totalScore = () => Object.values(state.progress).reduce((a, p) => a + (p.best || 0), 0);
const isOpen = m => m.built && (state.mode === 'learn' || m.id === 1 || !!state.progress[m.id - 1]?.done);

// ---------------- boot ----------------
let hub = null;
const view = document.getElementById('view');
function boot() {
  load();
  try { ENG.init(view); } catch (e) {
    document.getElementById('loading').innerHTML = '<div class="logo">Sky Guardians</div><p>This browser could not start 3D graphics (WebGL). Try Microsoft Edge or Google Chrome on a laptop.</p>';
    return;
  }
  bindTouch();
  hub = buildHub();
  hub.onGate = m => openMissionCard(m);
  hub.onNear = m => showGatePrompt(m);
  hub.drawPanels(state.progress); hub.drawGates(state.progress, isOpen);
  hub.flying = false;
  ENG.setScene(hub);
  document.getElementById('loading').classList.add('hidden');
  showTitle();
  wireButtons();
  window.SG = { state, store, settings, E, debug: { lastRun: null } }; // for testing and curious grown-ups
}

function unlock() { AUDIO.unlockAudio(); AUDIO.unlockSpeech(); AUDIO.applyVolumes(); }

// ---------------- title ----------------
function showTitle() {
  stop();
  hub.flying = false;
  $('#hubHud').classList.add('hidden'); $('#misHud').classList.add('hidden'); hidePanel();
  $('#title').classList.remove('hidden');
  drawPlayers();
  ENG.flyCam([0, 7, 16], [0, 2.5, -4], 0);
  setMusic(null);
}
function drawPlayers(adding = false) {
  const list = $('#players');
  const cards = store.profiles.map(p => {
    const st = pStats(p), on = p.id === store.current;
    return `<button class="pcard ${on ? 'on' : ''}" data-pid="${p.id}" role="radio" aria-checked="${on}">
      <span class="av" style="background:${p.color}">${esc((p.name || '?')[0].toUpperCase())}</span>
      <span class="pinfo"><b>${esc(p.name)}</b><span>★ ${st.stars} · ${st.done} mission${st.done === 1 ? '' : 's'} · ${st.score} pts</span></span></button>`;
  }).join('');
  const none = !store.profiles.length;
  list.innerHTML = cards + (adding || none ? '' : '<button class="pcard new" id="addPilot">+ New pilot</button>');
  $('#newPilot').classList.toggle('hidden', !(adding || none));
  $('#pilotTools').classList.toggle('hidden', none || adding);
  if (adding || none) { $('#pilotName').value = ''; setTimeout(() => $('#pilotName').focus({ preventScroll: true }), 30); }
  $('#cancelAdd').classList.toggle('hidden', none);
  const p = curProfile();
  $('#startBtn').textContent = p && !(adding || none) ? `Fly as ${p.name}` : 'Fly to the Sky Station';
  $('#startBtn').disabled = adding || none;
  setModeButtons();
}
function createFromInput() {
  const name = ($('#pilotName').value || '').trim().slice(0, 20);
  if (!name) { toast('Type a name first'); $('#pilotName').focus(); return false; }
  if (store.profiles.some(p => p.name.toLowerCase() === name.toLowerCase())) { toast(`${name} is already a pilot. Tap that card instead.`); return false; }
  addProfile(name); sfx.click(); drawPlayers(); return true;
}
function renamePilot() {
  const p = curProfile(); if (!p) return;
  let val = p.name;
  const c = modal(`<h2>Rename pilot</h2><label class="field">New name<input id="renIn" type="text" maxlength="20" autocomplete="off" value="${esc(p.name)}"></label>
    <div class="row end"><button class="btn ghost" data-act="no">Cancel</button><button class="btn primary" data-act="yes">Save</button></div>`);
  const inp = c.querySelector('#renIn'); inp.oninput = () => { val = inp.value; };
  inp.onkeydown = e => { if (e.key === 'Enter') c.querySelector('[data-act=yes]').click(); };
  waitAct(c).then(a => {
    closeModal();
    const n = (val || '').trim().slice(0, 20);
    if (a === 'yes' && n) { p.name = n; state.name = n; save(); drawPlayers(); toast('Renamed'); }
  });
}
function deletePilot() {
  const p = curProfile(); if (!p) return;
  const c = modal(`<h2>Delete ${esc(p.name)}?</h2><p>This removes ${esc(p.name)}'s stars and scores from this browser. Other pilots are not touched.</p>
    <div class="row end"><button class="btn ghost" data-act="no">Keep</button><button class="btn primary" data-act="yes">Delete</button></div>`);
  waitAct(c).then(a => {
    closeModal();
    if (a !== 'yes') return;
    store.profiles = store.profiles.filter(x => x.id !== p.id);
    useProfile(store.profiles[0] || null); save();
    hub.drawPanels(state.progress); hub.drawGates(state.progress, isOpen);
    drawPlayers(); toast('Pilot deleted');
  });
}
function setModeButtons() { $$('.mode').forEach(b => { const on = b.dataset.mode === state.mode; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); }

function wireButtons() {
  $$('.mode').forEach(b => b.addEventListener('click', () => { state.mode = b.dataset.mode; setModeButtons(); save(); sfx.click(); }));
  $('#players').addEventListener('click', e => {
    if (e.target.closest('#addPilot')) { sfx.click(); drawPlayers(true); return; }
    const c = e.target.closest('[data-pid]'); if (!c) return;
    const p = store.profiles.find(x => x.id === c.dataset.pid);
    if (p) { useProfile(p); save(); sfx.click(); drawPlayers(); }
  });
  $('#createPilot').addEventListener('click', createFromInput);
  $('#cancelAdd').addEventListener('click', () => drawPlayers());
  $('#pilotName').addEventListener('keydown', e => { if (e.key === 'Enter') createFromInput(); });
  $('#renamePilot').addEventListener('click', renamePilot);
  $('#deletePilot').addEventListener('click', deletePilot);
  $('#startBtn').addEventListener('click', () => {
    const p = curProfile(); if (!p) return;
    unlock();
    useProfile(p); save();
    hub.drawPanels(state.progress); hub.drawGates(state.progress, isOpen);
    $('#title').classList.add('hidden');
    enterHub(true);
  });
  $('#titleSettings').addEventListener('click', () => { unlock(); openSettings(); });
  $('#resetBtn').addEventListener('click', confirmReset);
  $('#hubSettings').addEventListener('click', openSettings);
  $('#misSettings').addEventListener('click', openSettings);
  $('#hubMissions').addEventListener('click', openMissionList);
  $('#hubTitle').addEventListener('click', () => { hub.leave(); showTitle(); });
  $('#misExit').addEventListener('click', confirmExitMission);
  $('#misMute').addEventListener('click', () => { settings.muted = !settings.muted; AUDIO.applyVolumes(); if (settings.muted) stop(); updateMute(); save(); });
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').classList.contains('hidden')) closeModal(); });
}
function updateMute() { $('#misMute').textContent = settings.muted ? 'Sound off' : 'Sound on'; }

function confirmReset() {
  if (!curProfile()) { toast('No pilot yet'); return; }
  const c = modal(`<h2>Reset progress?</h2><p>This clears <b>${esc(state.name || 'this pilot')}</b>'s stars, scores and missed questions. Other pilots and your voice and sound settings stay.</p>
    <div class="row end"><button class="btn ghost" data-act="no">Keep my progress</button><button class="btn primary" data-act="yes">Reset</button></div>`);
  waitAct(c).then(a => {
    closeModal();
    if (a === 'yes') { state.progress = {}; state.missed = {}; save(); hub.drawPanels(state.progress); hub.drawGates(state.progress, isOpen); toast('Progress reset'); }
  });
}

// ---------------- hub ----------------
function enterHub(first = false) {
  ENG.clearTweens();
  hidePanel();
  $('#misHud').classList.add('hidden');
  $('#hubHud').classList.remove('hidden');
  $('#hubPilot').innerHTML = `<span class="av sm" style="background:${curProfile()?.color || '#3fe0ff'}">${esc((state.name || 'G')[0].toUpperCase())}</span> Pilot ${esc(state.name || 'Guardian')}`;
  $('#hubMode').textContent = state.mode === 'learn' ? 'Learn mode' : 'Challenge mode';
  $('#hubScore').textContent = totalScore();
  hub.drawPanels(state.progress); hub.drawGates(state.progress, isOpen);
  hub.resetDrone();
  ENG.setScene(hub);
  hub.flying = true;
  setMusic('calm');
  syncInsets();
  if (first) {
    const n = state.name ? `, ${state.name}` : '';
    say(`Welcome to the Sky Station${n}! I am Professor Vayu. Fly Breeze to a glowing gate to start a mission, or open the Missions list.`);
  }
}
function showGatePrompt(m) {
  const box = $('#gatePrompt');
  if (!m) { box.classList.add('hidden'); return; }
  box.classList.remove('hidden');
  if (!m.built) box.innerHTML = `<span><b>Mission ${m.id}: ${esc(m.title)}</b><br><span class="small muted">Coming in the next build of the game.</span></span>`;
  else if (!isOpen(m)) box.innerHTML = `<span><b>Mission ${m.id}: ${esc(m.title)}</b><br><span class="small muted">Finish Mission ${m.id - 1} first to unlock this in Challenge mode.</span></span>`;
  else {
    box.innerHTML = `<span><b>Mission ${m.id}: ${esc(m.title)}</b><br><span class="small muted">Press Enter or tap Start.</span></span><button class="btn primary" id="gateGo">Start</button>`;
    $('#gateGo').onclick = () => startMission(m.id);
  }
}
addEventListener('keydown', e => {
  if (e.key === 'Enter' && hub && hub.flying && hub.nearGate && isOpen(hub.nearGate.m) && $('#modal').classList.contains('hidden') && !/input/i.test(document.activeElement?.tagName)) {
    startMission(hub.nearGate.m.id);
  }
});

function openMissionList() {
  hub.flying = false; releaseAll();
  const cards = MISSIONS.map(m => {
    const p = state.progress[m.id];
    const open = isOpen(m);
    const s = !m.built ? 'Coming in the next build' : !open ? `Finish Mission ${m.id - 1} first` : p?.done ? `${'★'.repeat(p.stars)}${'☆'.repeat(3 - p.stars)} best ${p.best}` : 'Ready to fly';
    return `<button class="mcard ${open ? '' : 'locked'} ${p?.done ? 'done' : ''}" data-m="${m.id}" ${open ? '' : 'aria-disabled="true"'}>
      <span class="n">Mission ${m.id} · pages ${esc(m.pages)}</span><b>${esc(m.title)}</b><span class="s">${esc(s)}</span></button>`;
  }).join('');
  const c = modal(`<h2>Missions</h2><p class="small muted">Missions 1 to 6 are ready. Missions 7 to 10 and the Final Challenge come in the next builds.</p><div class="mgrid">${cards}</div>
    <div class="row end"><button class="btn ghost" data-act="close">Close</button></div>`);
  c.onclick = e => {
    const b = e.target.closest('[data-m]');
    if (b) { const m = MISSIONS[Number(b.dataset.m) - 1]; if (isOpen(m)) { closeModal(); startMission(m.id); } return; }
    if (e.target.closest('[data-act=close]')) { closeModal(); hub.flying = true; }
  };
}
function openMissionCard(m) {
  if (!m.built) { toast(`Mission ${m.id}: ${m.title} comes in the next build.`); return; }
  if (!isOpen(m)) { toast(`Finish Mission ${m.id - 1} first.`); return; }
  startMission(m.id);
}

// ---------------- settings ----------------
function openSettings() {
  const prevFly = hub?.flying; if (hub) hub.flying = false;
  const seg = (name, val, opts) => `<div class="seg" data-seg="${name}">${opts.map(([v, t]) => `<button data-v="${v}" class="${String(val) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  const c = modal(`<h2>Voice and sound</h2>
    <div class="setrow"><span>Narrator voice</span>${seg('voice', settings.voice, [['female', 'Female'], ['male', 'Male']])}<button class="btn small" id="testVoice">Test voice</button></div>
    <p class="voicenote" id="voiceNote"></p>
    <div class="setrow"><span>Speaking speed</span><input type="range" id="setRate" min="0.7" max="1.3" step="0.05" value="${settings.rate}"><b id="rateVal">${settings.rate.toFixed(2)}×</b></div>
    <div class="setrow"><span>Read lessons and questions aloud</span>${seg('narrate', settings.narrate, [[true, 'On'], [false, 'Off']])}</div>
    <div class="setrow"><span>Music volume</span><input type="range" id="setMusic" min="0" max="1" step="0.05" value="${settings.music}"></div>
    <div class="setrow"><span>Sound effects</span><input type="range" id="setSfx" min="0" max="1" step="0.05" value="${settings.sfx}"></div>
    <div class="setrow"><span>All sound</span>${seg('muted', settings.muted, [[false, 'On'], [true, 'Off']])}</div>
    <p class="small muted">Captions always show every word, so the game also works with the sound off.</p>
    <div class="row end"><button class="btn primary" data-act="close">Done</button></div>`);
  const note = () => { const v = AUDIO.voiceInfo(); c.querySelector('#voiceNote').textContent = v.text; };
  AUDIO.pickVoice(); note(); setTimeout(note, 600);
  c.onclick = e => {
    const sb = e.target.closest('.seg button');
    if (sb) {
      const segEl = sb.parentElement, name = segEl.dataset.seg;
      let v = sb.dataset.v; if (v === 'true') v = true; if (v === 'false') v = false;
      settings[name] = v; segEl.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === sb));
      if (name === 'voice') { AUDIO.pickVoice(); note(); }
      if (name === 'muted') { AUDIO.applyVolumes(); if (v) stop(); updateMute(); }
      save(); sfx.click();
    }
    if (e.target.id === 'testVoice') { unlock(); AUDIO.pickVoice(); note(); say('Hello, Sky Guardian! I am Professor Vayu. Air is a mixture of gases.', { force: true }); }
    if (e.target.closest('[data-act=close]')) { closeModal(); if (hub && prevFly) hub.flying = true; }
  };
  c.querySelector('#setRate').oninput = e => { settings.rate = Number(e.target.value); c.querySelector('#rateVal').textContent = settings.rate.toFixed(2) + '×'; save(); };
  c.querySelector('#setMusic').oninput = e => { settings.music = Number(e.target.value); AUDIO.applyVolumes(); save(); };
  c.querySelector('#setSfx').oninput = e => { settings.sfx = Number(e.target.value); AUDIO.applyVolumes(); save(); };
}

// ---------------- missions ----------------
class Abort extends Error {}
let missionToken = 0;
let current = null;

function confirmExitMission() {
  const c = modal(`<h2>Back to the Sky Station?</h2><p>This mission's points are only saved when you finish it.</p>
    <div class="row end"><button class="btn ghost" data-act="stay">Keep playing</button><button class="btn primary" data-act="leave">Leave mission</button></div>`);
  waitAct(c).then(a => { closeModal(); if (a === 'leave') abortMission(); });
}
function abortMission() {
  missionToken++;
  stop(); AUDIO.droneHum.stop();
  ENG.clearTweens();
  if (current?.cleanup) current.cleanup();
  current = null;
  enterHub();
}

let STEPS = ['Briefing', 'Fly-in', 'Questions', 'Think!', 'Debrief'];
function setSteps(def, challenge) {
  STEPS = ['Briefing', 'Fly-in', 'Questions', 'Think!', ...(def.boss ? ['Boss'] : []), ...(challenge ? ['Rush'] : []), 'Debrief'];
}
function setStep(name) {
  const i = STEPS.indexOf(name);
  $('#misSteps').innerHTML = STEPS.map((s, k) => `<li class="${k === i ? 'on' : k < i ? 'done' : ''}">${s}</li>`).join('');
}

async function startMission(id) {
  const def = DEFS[id]; if (!def) return;
  unlock();
  hub.flying = false; hub.leave(); releaseAll();
  $('#gatePrompt').classList.add('hidden');
  $('#hubHud').classList.add('hidden');
  $('#misHud').classList.remove('hidden');
  updateMute();
  const meta = MISSIONS[id - 1];
  $('#misName').textContent = `Mission ${id}: ${meta.title}`;
  const token = ++missionToken;
  const run = newRun(state.mode);
  window.SG.debug.lastRun = run;
  const scoreEl = $('#misScore'), streakEl = $('#misStreak');
  run.onScore = r => {
    scoreEl.textContent = r.score;
    streakEl.classList.toggle('hidden', r.streak < 2);
    streakEl.textContent = `Streak ${r.streak}`;
  };
  run.onScore(run);
  const challenge = state.mode === 'challenge';
  const check = () => { if (token !== missionToken) throw new Abort(); };
  const ctx = {
    E, ENG, run, challenge, mode: state.mode, check,
    async wait(s) { await ENG.wait(s); check(); },
    async cam(p, l, d) { await ENG.flyCam(p, l, d); check(); },
    async act(root, acts) { const a = await waitAct(root, acts); check(); return a; },
    async tween(d, fn, e) { await ENG.tween(d, fn, e); check(); },
    say, sfx, showPanel, esc, toast,
    award(pts, msg) { run.score += pts; run.onScore(run); if (msg) toast(msg); },
    setScene: s => ENG.setScene(s),
  };
  current = { cleanup: null };
  try {
    setMusic('calm');
    current.cleanup = def.build(ctx) || null;
    setSteps(def, challenge);
    // 1. briefing
    setStep('Briefing');
    await briefing(def, ctx);
    // 2. fly-in
    setStep('Fly-in');
    stop();
    await def.flyIn(ctx); check();
    // 3. questions
    setStep('Questions');
    const all = QUESTIONS[id] || [];
    const normal = all.filter(q => !q.think && !q.bonus), think = all.filter(q => q.think), bonus = all.filter(q => q.bonus);
    const flair = def.flair || null;
    setMusic(challenge ? 'fast' : 'calm');
    def.quizScene && def.quizScene(ctx);
    await intro(ctx, 'Question round', `Time to check what you learnt. ${normal.length} questions, about half of them typed.${challenge ? ' The faster you answer, the more points you get.' : ' If you slip, I will explain and you get a second try.'}`, 'Start the questions');
    await runQuestions(normal, run, { kicker: 'Question round', flair }); check();
    // hidden bonus question for sharp players (most answers right first time)
    if (bonus.length && run.results.length && run.results.filter(r => r.correct).length / run.results.length >= 0.7) {
      await bonusIntro(ctx, def);
      await runQuestions(bonus, run, { kicker: 'Hidden bonus', flair }); check();
    }
    // 4. think
    setStep('Think!');
    await intro(ctx, 'Think!', 'Two harder questions. The answers are in your chapter, but you need to think one step further. Each is worth 200 points.', 'Start Think!');
    await runQuestions(think, run, { kicker: 'Think!', flair }); check();
    // boss round (missions that have one)
    if (def.boss) { setStep('Boss'); await def.boss(ctx, run); check(); }
    // 5. rush (challenge only)
    if (challenge) {
      setStep('Rush');
      const pool = Object.entries(QUESTIONS).filter(([m]) => Number(m) <= id).flatMap(([, l]) => l.filter(q => q.rush));
      await runRush(pool, run, 60); check();
    }
    // 6. debrief
    setStep('Debrief');
    setMusic('calm');
    await debrief(id, run, ctx);
  } catch (e) {
    if (!(e instanceof Abort)) { console.error(e); toast('Something went wrong. Back to the Sky Station.'); abortMission(); }
  }
}

async function bonusIntro(ctx, def) {
  const l = def.bonusLine || { who: 'breeze', text: 'You unlocked a hidden bonus question!' };
  sfx.fanfare();
  const p = showPanel(`<div class="kicker">Hidden bonus</div><h2>Bonus unlocked!</h2>${sayHTML(l)}`, '<button class="btn primary pulse" data-act="go">Show me</button>');
  say(l.text, { who: l.who });
  await ctx.act(p, ['go']);
  stop();
}
const sayHTML = (l) => `<div class="say ${esc(l.who)}"><span class="who">${esc((AUDIO.CAST[l.who] || AUDIO.CAST.vayu).name)}</span>${esc(l.text)}</div>`;
async function intro(ctx, kicker, text, btn) {
  const p = showPanel(`<div class="kicker">${esc(kicker)}</div><p class="caption">${esc(text)}</p>`, `<button class="btn primary pulse" data-act="go">${esc(btn)}</button>`);
  say(text);
  await ctx.act(p, ['go']);
  stop();
}

async function briefing(def, ctx) {
  const beats = def.beats;
  let i = 0;
  while (i < beats.length) {
    const b = beats[i];
    const cap = b.lines ? `<div class="caption">${b.lines.map(sayHTML).join('')}</div>` : `<div class="caption"><p>${esc(b.say)}</p></div>`;
    const p = showPanel(`<div class="kicker">Briefing · ${i + 1} of ${beats.length}</div><h2>${esc(b.title)}</h2>${cap}${b.html ? `<div class="beatx">${b.html}</div>` : ''}`,
      `${i > 0 ? '<button class="btn small ghost" data-act="back">Back</button>' : ''}<button class="btn small ghost" data-act="replay">Replay</button><button class="btn primary" data-act="next" id="beatNext">${i === beats.length - 1 ? 'Start the fly-in' : 'Next'}</button>`);
    const showP = runShow(b, ctx);
    const speak = () => (b.lines ? AUDIO.sayLines(b.lines) : say(b.say)).then(done => { if (done) p.querySelector('#beatNext')?.classList.add('pulse'); });
    speak();
    let a;
    while (true) {
      a = await ctx.act(p, ['back', 'replay', 'next']);
      if (a === 'replay') { runShow(b, ctx); speak(); continue; }
      break;
    }
    stop();
    i += a === 'back' ? -1 : 1;
  }
  stopShow();
}

// Each lesson animation runs on its own; moving to another beat stops the old one,
// so a half-finished animation never keeps changing the scene afterwards.
class StaleBeat extends Error {}
let beatSeq = 0;
function stopShow() { beatSeq++; ENG.clearTweens(); }
function runShow(b, ctx) {
  stopShow();
  if (!b.show) return Promise.resolve();
  const my = beatSeq;
  const live = () => { if (my !== beatSeq) throw new StaleBeat(); ctx.check(); };
  const bctx = Object.assign(Object.create(ctx), {
    async wait(s) { live(); await ENG.wait(s); live(); },
    async cam(p, l, d) { live(); await ENG.flyCam(p, l, d); live(); },
    async tween(d, fn, e) { live(); await ENG.tween(d, (k) => { if (my === beatSeq) fn(k); }, e); live(); },
  });
  return Promise.resolve().then(() => b.show(bctx)).catch(e => { if (!(e instanceof StaleBeat) && !(e instanceof Abort)) console.error(e); });
}


async function debrief(id, run, ctx) {
  const qs = run.results;
  const right = qs.filter(r => r.correct).length;
  const acc = qs.length ? right / qs.length : 1;
  const stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1;
  const prev = state.progress[id] || {};
  const newBest = run.score > (prev.best || 0);
  state.progress[id] = { done: true, stars: Math.max(stars, prev.stars || 0), best: Math.max(run.score, prev.best || 0), plays: (prev.plays || 0) + 1 };
  state.missed[id] = [...new Set(run.missed)];
  save();
  hub.drawPanels(state.progress); hub.drawGates(state.progress, isOpen);
  const meta = MISSIONS[id - 1], next = MISSIONS[id];
  const nextReady = next && next.built;
  const missedN = state.missed[id].length;
  const p = showPanel(`<div class="kicker">Debrief · Mission ${id}</div><h2>${esc(meta.title)} complete!</h2>
    ${starsSVG(stars)}
    <div class="bigscore">${run.score}</div><p class="center muted">points${newBest && prev.best ? ' · new best!' : ''}</p>
    <p>You got <b>${right} of ${qs.length}</b> questions right on the first try.</p>
    <p>The <b>${esc(meta.panel)}</b> panel on the Balance Meter is now lit.</p>
    ${missedN ? `<p class="small muted">${missedN} question${missedN > 1 ? 's' : ''} you missed will come back in the Final Challenge.</p>` : '<p class="small muted">No missed questions. Brilliant flying!</p>'}
    ${!nextReady && next ? `<p class="small muted">Mission ${next.id}: ${esc(next.title)} comes in the next build of the game.</p>` : ''}`,
    `<button class="btn small ghost" data-act="replay">Play again</button><button class="btn ${nextReady ? 'ghost' : 'primary'}" data-act="hub">Sky Station</button>${nextReady ? `<button class="btn primary pulse" data-act="next">Next mission</button>` : ''}`);
  sfx.fanfare();
  for (let s = 0; s < stars; s++) setTimeout(() => sfx.star(s), 500 + s * 300);
  say(`Mission complete! You earned ${stars} star${stars > 1 ? 's' : ''} and ${run.score} points. The ${meta.panel} panel on the Balance Meter is now lit.`);
  const a = await ctx.act(p, ['replay', 'hub', 'next']);
  stop();
  if (current?.cleanup) current.cleanup();
  current = null;
  if (a === 'hub') enterHub();
  else if (a === 'replay') startMission(id);
  else if (a === 'next') startMission(id + 1);
}

boot();

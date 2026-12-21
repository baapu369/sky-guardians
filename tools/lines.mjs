// Print every line a mission speaks, as JSON: [{who, text}]
// Usage: node lines.mjs 7   (or: node lines.mjs common)
const n = process.argv[2] || '6';
const out = [];
const add = (who, text) => { if (text && !out.some(o => o.text === text)) out.push({ who, text }); };
if (n === 'common') {
  globalThis.document = {};
  add('breeze', 'Right answer! But check your spelling. The correct spelling is on the screen.');
} else {
  const S = await import(`/home/user/sg/game/js/missions/m${n}-script.js`);
  const { QUESTIONS } = await import('/home/user/sg/game/js/data/questions.js');
  const villain = { 6: 'muggy', 7: 'ultra', 8: 'smog', 9: 'drought', 10: 'gus' }[n];
  for (const l of Object.values(S.L)) add(l.who, l.text);
  for (const l of Object.values(S.REACT).flat()) add(l.who, l.text);
  for (const q of S.BOSS) add(q.who || villain, q.q);
  for (const list of Object.values(S.CHOICES || {})) for (const o of list) if (o.why) add('breeze', o.why);
  for (const q of QUESTIONS[n]) { add('vayu', q.q); add('vayu', q.explain); }
}
console.log(JSON.stringify(out));

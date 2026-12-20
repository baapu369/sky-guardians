// Print every line Mission 6 speaks, as JSON: [{who, text}]
const S = await import('../js/missions/m6-script.js');
const { QUESTIONS } = await import('../js/data/questions.js');
const out = [];
const add = (who, text) => { if (text && !out.some(o => o.text === text)) out.push({ who, text }); };
for (const l of Object.values(S.L)) add(l.who, l.text);
for (const l of Object.values(S.REACT).flat()) add(l.who, l.text);
for (const q of S.BOSS) add('muggy', q.q);
for (const q of QUESTIONS[6]) { add('vayu', q.q); add('vayu', q.explain); }
console.log(JSON.stringify(out));

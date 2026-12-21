// Mission 8: Balance Keepers — everything the characters say.
// who: vayu (Professor Vayu), breeze (Breeze the drone), smog (Baron Smog, the villain)
// Facts from page 41 (balance of gases, biogeochemical cycles, A. Oxygen-carbon dioxide balance),
// page 42 (the island diagram), page 44 (Important Terms 4, 6, 12), page 45 (Summary 6) and Exercise Q6 and Q8.

export const L = {
  // ---------- briefing ----------
  b1a: { who: 'vayu', text: 'Mission 8, Balance Keepers! Sky Guardians, the air on Balance Island is in danger. Someone is upsetting the mix of gases.' },
  b1b: { who: 'smog', text: 'Ah, good evening. Baron Smog, at your service. I burn fuel all day and all night. More carbon dioxide, less oxygen. Delicious!' },
  b1c: { who: 'breeze', text: 'A cloud in a top hat, puffing smoke. Professor, he is ruining the air!' },
  b2a: { who: 'vayu', text: 'Nature has a way to keep the air in balance. The process by which chemical substances are transferred from soil, water and air, the nutrient pool, to living beings and back to the nutrient pool, is called a biogeochemical cycle.' },
  b2b: { who: 'vayu', text: 'Some important cycles are the carbon cycle, the water cycle and the nitrogen cycle. These cycles help to balance the composition of gases in the atmosphere.' },
  b3a: { who: 'vayu', text: 'The percentage of each gas must remain constant. The nitrogen that plants use to make proteins must return to the atmosphere. If it did not, the nitrogen in the air would go on decreasing, until there was none left, and living things could not survive.' },
  b3b: { who: 'vayu', text: 'In the same way, if all the oxygen or all the carbon dioxide were used up and not returned, all life would end, and the Earth would become a dead planet.' },
  b3c: { who: 'smog', text: 'A dead planet. How quiet. How peaceful. Ha ha!' },
  b4a: { who: 'vayu', text: 'Respiration and photosynthesis are the main processes that keep the oxygen and carbon dioxide balance. Green plants use carbon dioxide to prepare food by photosynthesis. The oxygen they give off is used in respiration.' },
  b4b: { who: 'vayu', text: 'Respiration occurs in all living organisms and uses oxygen. Oxygen reacts with food in the body to form carbon dioxide, water vapour and energy. The energy is used for the body\'s work, and the carbon dioxide and water vapour are given off into the surroundings.' },
  b4c: { who: 'breeze', text: 'So plants hand animals oxygen, and animals hand plants carbon dioxide. A swap!' },
  b5a: { who: 'vayu', text: 'Carbon dioxide is released by respiration, by the decay of dead organisms, by burning carbon fuels, and by volcanoes. Photosynthesis is the only natural process that gives out oxygen.' },
  b5b: { who: 'vayu', text: 'Carbon dioxide is removed by photosynthesis, and it is absorbed by large water surfaces like oceans, rivers, lakes and ponds. Oxygen is removed by respiration, burning and rusting.' },
  b5c: { who: 'smog', text: 'Burning! My favourite word!' },

  // ---------- fly-in 1: the sorting desk ----------
  f1a: { who: 'smog', text: 'Watch me burn! Every second I puff, the oxygen falls and the carbon dioxide climbs. You will never balance it in time!' },
  f1b: { who: 'vayu', text: 'To beat him, sort each process into the right bin. Every right answer helps restore the balance. Every mistake costs ten seconds.' },
  f1q: { who: 'vayu', text: 'Which bin does this process belong in?' },
  f1no: { who: 'smog', text: 'Wrong bin! More smoke for everyone!' },
  hurry: { who: 'breeze', text: 'The air is getting smoky! Hurry!' },
  f1win: { who: 'breeze', text: 'Balance restored! Fresh air for Balance Island!' },
  f1grr: { who: 'smog', text: 'Cough, cough! You have spoilt my smoke. Very well, I have another trick.' },
  f1late: { who: 'smog', text: 'Too late! The island is choking. Ha ha!' },
  f1late2: { who: 'vayu', text: 'We were slow, but every process is sorted now. Photosynthesis and the oceans will slowly put the balance right.' },

  // ---------- fly-in 2: the sealed cages ----------
  f2a: { who: 'vayu', text: 'Here is the experiment from your Exercise, question 6. Three sealed glass cages. Cage A has a plant and a mouse. Cage B has only a mouse. Cage C has only plants. No air can get in or out.' },
  f2b: { who: 'smog', text: 'I sealed them myself. Let us see who survives. Ha!' },
  f2q1: { who: 'vayu', text: 'Predict first. After some days, in which cage will everything still be alive?' },
  f2ok: { who: 'breeze', text: 'Prediction locked in. Let the days roll!' },
  f2no: { who: 'breeze', text: 'A bold guess. Let\'s see what the cages say!' },
  f2days: { who: 'vayu', text: 'Watch the gas gauges in each cage as the days pass.' },
  f2fade: { who: 'breeze', text: 'Oh no! The mouse in cage B and the plants in cage C are fading. In the book\'s experiment, they died!' },
  f2q2: { who: 'vayu', text: 'Why is the mouse in cage B dying?' },
  f2okB: { who: 'vayu', text: 'Yes. The mouse uses up the oxygen in respiration, and there is no plant to give out new oxygen by photosynthesis.' },
  f2q3: { who: 'vayu', text: 'And why are the plants in cage C dying?' },
  f2okC: { who: 'vayu', text: 'Right. The plants use up the carbon dioxide for photosynthesis, and there is no animal to give carbon dioxide back by respiration.' },
  f2okA: { who: 'vayu', text: 'Cage A survives because each living thing gives the other the gas it needs. The plant gives the mouse oxygen, and the mouse gives the plant carbon dioxide.' },
  f2q4: { who: 'vayu', text: 'Quick! You may open one cage and move one living thing to save the fading ones. Which move saves them all?' },
  f2save: { who: 'breeze', text: 'The mouse is in with the plants! Oxygen for the mouse, carbon dioxide for the plants. They are perking up!' },
  f2grr: { who: 'smog', text: 'Bah! Balanced again. I shall return for your questions!' },

  // ---------- question round extras ----------
  bonus: { who: 'breeze', text: 'Whoa! A hidden bonus question. Three hundred points!' },

  // ---------- boss round ----------
  bossA: { who: 'smog', text: 'So, you think you can balance my air? Answer my questions, Guardian!' },
  bossB: { who: 'vayu', text: 'Boss round! Each right answer powers Breeze\'s fresh air beam. Five hits and Baron Smog blows away.' },
  bossWin1: { who: 'smog', text: 'Cough! Cough! My hat! My lovely smoke! I am clearing up!' },
  bossWin2: { who: 'breeze', text: 'Bye bye, Baron Smog! Clean, balanced air for everyone!' },
  bossLose1: { who: 'smog', text: 'Ha! Out of time. I shall keep burning!' },
  bossLose2: { who: 'vayu', text: 'Well flown all the same. You can play again to beat him.' },
};

export const REACT = {
  correct: [
    { who: 'breeze', text: 'Nice one!' },
    { who: 'breeze', text: 'Balance restored, a little bit more!' },
    { who: 'breeze', text: 'Spot on!' },
    { who: 'breeze', text: 'Correct! The Professor would be proud.' },
    { who: 'breeze', text: 'Fresh air for that answer!' },
    { who: 'breeze', text: 'That\'s my pilot!' },
  ],
  streak: [
    { who: 'breeze', text: 'Three in a row! Double points on the next one!' },
    { who: 'breeze', text: 'Perfectly balanced! The next question is worth double!' },
    { who: 'breeze', text: 'Unstoppable! Double points coming up!' },
  ],
  second: [
    { who: 'breeze', text: 'Got it on the second go. Nice recovery!' },
    { who: 'breeze', text: 'There you go! Second time lucky.' },
  ],
  near: [
    { who: 'breeze', text: 'Ooh, so close! Check your answer and try again.' },
    { who: 'breeze', text: 'Almost! Just a tiny bit off.' },
  ],
  retry: [
    { who: 'breeze', text: 'Oops, not that one. Here\'s a hint.' },
    { who: 'breeze', text: 'Hmm, not quite. Let\'s think again.' },
    { who: 'smog', text: 'Wrong! Another puff of smoke for me!' },
    { who: 'smog', text: 'Ha! The balance tips my way!' },
  ],
  wrong: [
    { who: 'breeze', text: 'Ah, that one got away. We\'ll get the next one!' },
    { who: 'breeze', text: 'Not this time, but now you know!' },
    { who: 'smog', text: 'Splendid! More carbon dioxide for the Baron!' },
  ],
  hit: [
    { who: 'smog', text: 'Cough! Fresh air! I hate fresh air!' },
    { who: 'smog', text: 'My hat! You dented my hat!' },
    { who: 'smog', text: 'Stop that! I am thinning out!' },
    { who: 'smog', text: 'Ouch! My embers!' },
    { who: 'smog', text: 'How rude! I was smouldering!' },
  ],
  taunt: [
    { who: 'smog', text: 'Wrong! Another log on the fire!' },
    { who: 'smog', text: 'Missed! The air grows smokier!' },
    { who: 'smog', text: 'Ha ha! Is that your best, Guardian?' },
    { who: 'smog', text: 'Dreadful answer. Simply dreadful. I love it!' },
  ],
};

export const BOSS = [
  { type: 'tf', q: 'True or false: burning fuel releases oxygen into the air. Ha ha!', answer: false },
  { type: 'mcq', q: 'Which is the only natural process that gives out oxygen?', options: ['Photosynthesis', 'Respiration', 'Rusting'], correct: 0 },
  { type: 'mcq', q: 'Which of these releases carbon dioxide into the air?', options: ['Volcanoes erupting', 'Rusting', 'Oceans absorbing gas'], correct: 0 },
  { type: 'tf', q: 'True or false: large water surfaces like oceans and lakes absorb carbon dioxide.', answer: true },
  { type: 'mcq', q: 'Which two processes mainly keep oxygen and carbon dioxide in balance?', options: ['Respiration and photosynthesis', 'Rusting and burning', 'Rain and snow'], correct: 0 },
  { type: 'tf', q: 'True or false: respiration occurs only in animals, never in plants.', answer: false },
  { type: 'mcq', q: 'Respiration uses oxygen to break down food. What does it release?', options: ['Carbon dioxide, water vapour and energy', 'Only oxygen', 'Ozone'], correct: 0 },
  { type: 'mcq', q: 'In the sealed cages, why did the mouse alone in cage B die?', options: ['It used up the oxygen, and no plant gave out more', 'It had too much oxygen', 'Mice cannot live in glass'], correct: 0 },
  { type: 'tf', q: 'True or false: rusting removes oxygen from the air.', answer: true },
  { type: 'mcq', q: 'If all the oxygen were used up and not returned, what would the Earth become?', options: ['A dead planet', 'A greenhouse', 'A cloud'], correct: 0 },
];

// the sorting desk: each card goes into one bin (two bins are right for a few)
export const BINS = ['Releases carbon dioxide', 'Releases oxygen', 'Removes carbon dioxide', 'Removes oxygen'];
export const CARDS = [
  { t: 'Decay of dead organisms', ok: ['Releases carbon dioxide'] },
  { t: 'Burning carbon fuels like coal and wood', ok: ['Releases carbon dioxide', 'Removes oxygen'] },
  { t: 'A volcano erupting', ok: ['Releases carbon dioxide'] },
  { t: 'Photosynthesis by green plants', ok: ['Releases oxygen', 'Removes carbon dioxide'] },
  { t: 'Oceans, rivers, lakes and ponds absorbing gas', ok: ['Removes carbon dioxide'] },
  { t: 'Iron rusting', ok: ['Removes oxygen'] },
  { t: 'Respiration by living things', ok: ['Releases carbon dioxide', 'Removes oxygen'] },
];

export const CHOICES = {
  predict: [
    { t: 'Cage A, with the plant and the mouse together', ok: true },
    { t: 'Cage B, with only a mouse', ok: false },
    { t: 'Cage C, with only plants', ok: false },
  ],
  whyB: [
    { t: 'It used up the oxygen in respiration, and no plant gave out new oxygen', ok: true },
    { t: 'It had too much oxygen', ok: false, why: 'Not quite. Think about which gas a mouse uses in respiration, and who makes more of it.' },
    { t: 'There was no carbon dioxide for it to breathe in', ok: false, why: 'Hmm. Animals use oxygen in respiration, not carbon dioxide.' },
  ],
  whyC: [
    { t: 'They used up the carbon dioxide, and no animal gave any back', ok: true },
    { t: 'They had too much carbon dioxide', ok: false, why: 'Not quite. Plants use carbon dioxide to make food. What happens when it runs out?' },
    { t: 'Plants need no gases at all', ok: false, why: 'Plants need carbon dioxide for photosynthesis.' },
  ],
  save: [
    { t: 'Move the mouse from cage B into cage C, with the plants', ok: true },
    { t: 'Move the mouse from cage A into cage B', ok: false, why: 'Then cage A has a plant alone, and cage B has two mice and no plant. That makes it worse!' },
    { t: 'Move the plant from cage A into cage C', ok: false, why: 'Then cage A has a lonely mouse, and cage C still has no animal. Think about swapping gases.' },
  ],
};

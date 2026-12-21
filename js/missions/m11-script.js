// Mission 11: the Grand Challenge — everything the characters say.
// All five villains return together. Each puzzle joins ideas from two or more missions,
// and every fact still comes from pages 36 to 46.

export const L = {
  // ---------- briefing ----------
  b1a: { who: 'vayu', text: 'Mission 11, the Grand Challenge! Sky Guardians, you have repaired every panel of the Balance Meter. But look who has come back.' },
  b1b: { who: 'muggy', text: 'Heh heh. Did you miss me?' },
  b1c: { who: 'ultra', text: 'We have joined forces. We are the Chaos Council!' },
  b1d: { who: 'smog', text: 'Together, we shall upset every balance on Earth at once. How delightful.' },
  b1e: { who: 'breeze', text: 'All five of them? Professor, this is the biggest test yet.' },
  b2a: { who: 'vayu', text: 'This time the questions are different. They are not straight from the book. Each one asks you to join ideas from two or more missions, and some are very tricky. Think before you tap.' },
  b2b: { who: 'vayu', text: 'Every question is worth three hundred points, and the Think questions are worth five hundred. Three right in a row still doubles the next one.' },
  b3a: { who: 'vayu', text: 'Remember how it all fits together. Air is a mixture of gases, held close to the Earth by gravity. The ozone layer shields it from ultraviolet rays. Water vapour, carbon dioxide and nitrogen go round and round in cycles, so the balance never runs out.' },
  b3b: { who: 'drought', text: 'Unless we break the cycles!' },
  b3c: { who: 'gus', text: 'Hee hee! And I keep all the nitrogen!' },
  b4a: { who: 'vayu', text: 'One more thing. At the end, every question you missed in the earlier missions comes back for a second chance. Get it right, and it is crossed off your list.' },
  b4b: { who: 'breeze', text: 'Let\'s show them what a Sky Guardian knows!' },

  // ---------- fly-in: the villain gauntlet ----------
  f1a: { who: 'vayu', text: 'The villain gauntlet! Each villain asks one puzzle that links two missions. Answer all five before the countdown ends. Every mistake costs ten seconds.' },
  g1: { who: 'muggy', text: 'Heh heh. I fill the air with water vapour. But there is one part of the sky where I can never live. Where?' },
  g2: { who: 'ultra', text: 'My ultraviolet rays never reach your hot car. So which rays heated that car in the Hot Car mission?' },
  g3: { who: 'smog', text: 'My fire uses up a gas, the very same gas your candle used up under the glass tumbler. Which gas?' },
  g4: { who: 'drought', text: 'I have dried up the soil, so the plants cannot absorb water. What will stop coming out of their leaves?' },
  g5: { who: 'gus', text: 'I have stolen all the nitrogen compounds from the soil. Hee hee! What can the plants not make any more?' },
  g1ok: { who: 'muggy', text: 'Grr! Above 10 to 12 kilometres there is no water vapour. You know too much!' },
  g2ok: { who: 'ultra', text: 'Infrared! Bah. My rays only matter if the ozone layer breaks.' },
  g3ok: { who: 'smog', text: 'Oxygen. Correct, and most irritating.' },
  g4ok: { who: 'drought', text: 'Water vapour. Transpiration stops. Hmph! You were not supposed to know that.' },
  g5ok: { who: 'gus', text: 'Proteins! No fair! Now give me back my nitrogen!' },
  gno: { who: 'breeze', text: 'Not that one. Think about which two missions this joins.' },
  hurry: { who: 'breeze', text: 'The Council is getting stronger! Hurry!' },
  f1win: { who: 'breeze', text: 'All five puzzles cracked! The Chaos Council is shaking!' },
  f1late: { who: 'vayu', text: 'The clock ran out, but you solved every puzzle. Now for the real test.' },
  f1grr: { who: 'ultra', text: 'This is not over! Answer our hardest questions, if you dare!' },

  // ---------- question round extras ----------
  bonus: { who: 'breeze', text: 'Whoa! The secret Grand Challenge bonus. Six hundred points!' },

  // ---------- boss round ----------
  bossA: { who: 'smog', text: 'Now, all of us at once. The final battle!' },
  bossB: { who: 'vayu', text: 'Final boss round! Five right answers break the Chaos Council apart. Each hit is worth two hundred points.' },
  bossWin1: { who: 'gus', text: 'Nooo! We\'re all falling apart!' },
  bossWin2: { who: 'breeze', text: 'The Chaos Council is beaten! Every balance is safe. You are a true Sky Guardian!' },
  bossLose1: { who: 'muggy', text: 'Ha! Out of time. The Council will meet again!' },
  bossLose2: { who: 'vayu', text: 'Brave flying. Play again to beat them all.' },

  // ---------- second chance ----------
  rv1: { who: 'vayu', text: 'Second chance! Here are the questions you missed in the earlier missions. Each right answer is crossed off your list and earns half points.' },
  rv0: { who: 'breeze', text: 'No missed questions to review. You got every one before. Amazing!' },
};

export const REACT = {
  correct: [
    { who: 'breeze', text: 'Brilliant thinking!' },
    { who: 'breeze', text: 'You joined the dots! Spot on!' },
    { who: 'breeze', text: 'Correct! That one was tricky.' },
    { who: 'breeze', text: 'A true Sky Guardian answer!' },
    { who: 'breeze', text: 'Yes! The Professor would be proud.' },
  ],
  streak: [
    { who: 'breeze', text: 'Three in a row! Double points on the next one!' },
    { who: 'breeze', text: 'Unstoppable! The next question is worth double!' },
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
    { who: 'breeze', text: 'Hmm, not quite. Think about which missions it joins.' },
    { who: 'muggy', text: 'Heh heh. Wrong! Soggy thinking!' },
    { who: 'ultra', text: 'Mwa ha ha! Wrong!' },
    { who: 'smog', text: 'Wrong, dear Guardian. Try again.' },
    { who: 'gus', text: 'Hee hee! Wrong!' },
  ],
  wrong: [
    { who: 'breeze', text: 'That one got away. Now you know how it links up!' },
    { who: 'drought', text: 'Ha! A dry answer!' },
    { who: 'smog', text: 'Splendid! A point for the Council!' },
  ],
  hit: [
    { who: 'muggy', text: 'Ouch! My drizzle!' },
    { who: 'ultra', text: 'Argh! My spikes!' },
    { who: 'smog', text: 'Cough! My hat!' },
    { who: 'drought', text: 'Not the rain!' },
    { who: 'gus', text: 'Ow! My sack!' },
  ],
  taunt: [
    { who: 'ultra', text: 'Wrong! The Council grows stronger!' },
    { who: 'muggy', text: 'Missed! Heh heh!' },
    { who: 'gus', text: 'Mine, mine, all mine!' },
    { who: 'drought', text: 'Is that your best? How dry.' },
  ],
};

// boss questions, each asked by one villain, each joining two missions
export const BOSS = [
  { who: 'muggy', type: 'mcq', q: 'My water vapour condenses into clouds. Where does that happen?', options: ['In the upper, cooler parts of the atmosphere', 'Above 23 kilometres, in the ozone layer', 'Deep in the soil'], correct: 0 },
  { who: 'ultra', type: 'tf', q: 'True or false: the ozone layer is made from the same gas that supports burning.', answer: true },
  { who: 'smog', type: 'mcq', q: 'Which gas do both my fire and your respiration give out?', options: ['Carbon dioxide', 'Oxygen', 'Ozone'], correct: 0 },
  { who: 'drought', type: 'mcq', q: 'Which process adds water vapour to the air and also needs a plant?', options: ['Transpiration', 'Combustion', 'Rusting'], correct: 0 },
  { who: 'gus', type: 'mcq', q: 'Lightning joins nitrogen with which gas, the same gas that relights a glowing splinter?', options: ['Oxygen', 'Carbon dioxide', 'Water vapour'], correct: 0 },
  { who: 'smog', type: 'tf', q: 'True or false: carbon dioxide traps heat rays, and green plants remove it from the air.', answer: true },
  { who: 'ultra', type: 'mcq', q: 'Which rays do the glass panes of a car let in, and the ozone layer let through?', options: ['Infrared rays', 'Ultraviolet rays', 'No rays at all'], correct: 0 },
  { who: 'muggy', type: 'tf', q: 'True or false: on a humid day, sweat dries quickly. Heh heh.', answer: false },
  { who: 'gus', type: 'mcq', q: 'Animals get nitrogen as proteins. Who gives it back to the air when they die?', options: ['Bacteria in the soil', 'Lightning', 'The ozone layer'], correct: 0 },
  { who: 'drought', type: 'mcq', q: 'Rain fills lakes, and the Sun makes their water evaporate. What is this circulation called?', options: ['The water cycle', 'The nitrogen cycle', 'The greenhouse effect'], correct: 0 },
];

export const CHOICES = {
  g1: [
    { t: 'High above 10 to 12 km, where water vapour is absent', ok: true },
    { t: 'Near the ground, over the sea', ok: false },
    { t: 'Inside rain clouds', ok: false },
  ],
  g2: [
    { t: 'Infrared rays', ok: true },
    { t: 'Ultraviolet rays', ok: false },
    { t: 'No rays: cars heat up by themselves', ok: false },
  ],
  g3: [
    { t: 'Oxygen', ok: true },
    { t: 'Nitrogen', ok: false },
    { t: 'Carbon dioxide', ok: false },
  ],
  g4: [
    { t: 'Water vapour, given off by transpiration', ok: true },
    { t: 'Oxygen, given off by respiration', ok: false },
    { t: 'Ozone', ok: false },
  ],
  g5: [
    { t: 'Proteins', ok: true },
    { t: 'Oxygen', ok: false },
    { t: 'Rain', ok: false },
  ],
};

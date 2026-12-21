// Mission 9: Droplet Ride — everything the characters say.
// who: vayu (Professor Vayu), breeze (Breeze the drone), drought (Queen Drought, the villain)
// Facts from page 40 (water vapour: climate and water for growth), pages 42 and 43 (B. The Water Cycle,
// Transpiration, the water cycle diagram), page 44 (Important Terms 13 and 14) and page 45 (Summary 7).

export const L = {
  // ---------- briefing ----------
  b1a: { who: 'vayu', text: 'Mission 9, Droplet Ride! Sky Guardians, the lake in Green Valley is shrinking, and nobody knows why.' },
  b1b: { who: 'drought', text: 'I know why. I am Queen Drought! I shall stop the water from ever coming back. Dry lakes, dry rivers, dry everything!' },
  b1c: { who: 'breeze', text: 'A whirlwind of sand wearing a crown. Professor, how do we keep the water coming back?' },
  b2a: { who: 'vayu', text: 'With the water cycle. The circulation of water from the surface of the Earth to the atmosphere and back to the Earth is called the water cycle.' },
  b2b: { who: 'vayu', text: 'Nearly three quarters of the Earth\'s surface is covered with water. During the day, the Sun heats up the Earth\'s surface. Water from large water surfaces like lakes, rivers and oceans evaporates as water vapour.' },
  b3a: { who: 'vayu', text: 'Plants help too. Plants absorb water from the soil. The excess water is given off from the aerial parts of the plant, the parts above the soil, in the form of water vapour. This is called transpiration. Transpiration takes place mostly during the day.' },
  b3b: { who: 'breeze', text: 'So trees breathe out water vapour from their leaves. Cool!' },
  b4a: { who: 'vayu', text: 'Animals take in water as part of their food and for drinking. They lose some of this water in the form of urine. Some animals also lose water in the form of sweat. Water from urine and sweat vaporises into the air.' },
  b4b: { who: 'drought', text: 'Eww. And yet it all goes back into the air. How annoying.' },
  b5a: { who: 'vayu', text: 'The water vapour, coming from all these sources, rises. On reaching the cooler parts of the atmosphere, it condenses and forms clouds. Water vapour is carried inland.' },
  b5b: { who: 'vayu', text: 'The water droplets that make up the clouds fall to the Earth\'s surface as rain and snow. Rain and snow fill the oceans, rivers and lakes, and some water seeps through the soil. Plants and animals use this water for their growth.' },
  b5c: { who: 'drought', text: 'Not if I catch it first!' },

  // ---------- fly-in: the droplet ride against the clock ----------
  f1a: { who: 'drought', text: 'Watch my whirlwind drink up your lake! By the time your countdown ends, it will be dust!' },
  f1b: { who: 'vayu', text: 'Breeze will shrink into a water droplet and ride the whole water cycle. At every stop, name what happens next, and the droplet moves on. Finish the ride to bring rain back to the lake. Every mistake costs ten seconds.' },
  f1c: { who: 'breeze', text: 'Shrinking now. I am a droplet! Splash!' },
  s1: { who: 'vayu', text: 'Stop 1, the sea. The Sun heats the sea. How does the droplet get into the air?' },
  s1ok: { who: 'breeze', text: 'Evaporating! I am water vapour now, floating up!' },
  s2: { who: 'vayu', text: 'Stop 2. The water vapour is carried inland and rises. It reaches the cooler parts of the atmosphere. What happens now?' },
  s2ok: { who: 'breeze', text: 'Condensing into a tiny droplet. I am part of a cloud!' },
  s3: { who: 'vayu', text: 'Stop 3. The cloud is over the cold, high mountains. How do the droplets come down?' },
  s3ok: { who: 'breeze', text: 'Whee! Falling as snow and rain on the mountain!' },
  s4: { who: 'vayu', text: 'Stop 4. The water runs down the mountain. Where does it go?' },
  s4ok: { who: 'breeze', text: 'Into the lake and down the river. Splash!' },
  s5: { who: 'vayu', text: 'Stop 5. A cow drinks from the river, and the droplet goes in with the water. How can it get back into the air?' },
  s5ok: { who: 'breeze', text: 'Out with the sweat and urine, and then I vaporise into the air. Free again!' },
  s6: { who: 'vayu', text: 'Stop 6. Some water seeps through the soil, and a tree\'s roots absorb it. The tree has more water than it needs. How does the extra water leave the tree?' },
  s6ok: { who: 'breeze', text: 'Out through the leaves as water vapour. Transpiration!' },
  s7: { who: 'vayu', text: 'Last stop. When does transpiration mostly take place?' },
  s7ok: { who: 'breeze', text: 'Mostly during the day. Up I go again. The cycle is complete!' },
  sno: { who: 'drought', text: 'Wrong! My whirlwind drinks faster!' },
  hurry: { who: 'breeze', text: 'The lake is almost dry! Hurry!' },
  f1win: { who: 'breeze', text: 'The clouds are full! Rain is falling on the lake. It is filling up again!' },
  f1grr: { who: 'drought', text: 'No! My lovely dust! You have not seen the last of me. I shall be back after your questions!' },
  f1late: { who: 'drought', text: 'Ha! The lake is dry! You were too slow!' },
  f1late2: { who: 'vayu', text: 'The lake dried up, but the water cycle never stops. Here comes the rain, filling it again.' },

  // ---------- question round extras ----------
  bonus: { who: 'breeze', text: 'Whoa! A hidden bonus question. Three hundred points!' },

  // ---------- boss round ----------
  bossA: { who: 'drought', text: 'So, you think you understand water? Answer my questions, little droplet!' },
  bossB: { who: 'vayu', text: 'Boss round! Each right answer powers Breeze\'s rain beam. Five hits and Queen Drought is washed away.' },
  bossWin1: { who: 'drought', text: 'No! Rain! I am turning into mud! Ugh!' },
  bossWin2: { who: 'breeze', text: 'Bye bye, Queen Drought! The water cycle keeps on turning!' },
  bossLose1: { who: 'drought', text: 'Ha! Out of time. I shall dry you out next time!' },
  bossLose2: { who: 'vayu', text: 'Well flown all the same. You can play again to beat her.' },
};

export const REACT = {
  correct: [
    { who: 'breeze', text: 'Nice one!' },
    { who: 'breeze', text: 'Splash! Spot on!' },
    { who: 'breeze', text: 'Correct! The Professor would be proud.' },
    { who: 'breeze', text: 'That answer is pure rain!' },
    { who: 'breeze', text: 'Yes! Queen Drought won\'t like that.' },
    { who: 'breeze', text: 'That\'s my pilot!' },
  ],
  streak: [
    { who: 'breeze', text: 'Three in a row! Double points on the next one!' },
    { who: 'breeze', text: 'You\'re flowing! The next question is worth double!' },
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
    { who: 'drought', text: 'Wrong! Another puddle dries up!' },
    { who: 'drought', text: 'Ha! Dry as a desert, that answer.' },
  ],
  wrong: [
    { who: 'breeze', text: 'Ah, that one got away. We\'ll get the next one!' },
    { who: 'breeze', text: 'Not this time, but now you know!' },
    { who: 'drought', text: 'Delightful! Dust for everyone!' },
  ],
  hit: [
    { who: 'drought', text: 'Argh! I\'m getting wet!' },
    { who: 'drought', text: 'Stop it! My sand is turning soggy!' },
    { who: 'drought', text: 'My crown! It\'s dripping!' },
    { who: 'drought', text: 'Ouch! Not the rain!' },
    { who: 'drought', text: 'How dare you splash a queen!' },
  ],
  taunt: [
    { who: 'drought', text: 'Wrong! Another river runs dry!' },
    { who: 'drought', text: 'Missed! Try harder, little droplet.' },
    { who: 'drought', text: 'Ha! Dusty answer, dusty valley!' },
    { who: 'drought', text: 'Is that your best? How dry.' },
  ],
};

export const BOSS = [
  { type: 'tf', q: 'True or false: water vapour condenses in the warm air near the ground. Ha!', answer: false },
  { type: 'mcq', q: 'What do we call water lost as vapour from the leaves of plants?', options: ['Transpiration', 'Combustion', 'Respiration'], correct: 0 },
  { type: 'mcq', q: 'About how much of the Earth\'s surface is covered with water?', options: ['Nearly three quarters', 'About one tenth', 'None of it'], correct: 0 },
  { type: 'tf', q: 'True or false: transpiration takes place mostly during the day.', answer: true },
  { type: 'mcq', q: 'The water droplets in clouds fall to the Earth as what?', options: ['Rain and snow', 'Ozone', 'Dust'], correct: 0 },
  { type: 'mcq', q: 'What heats the Earth\'s surface so that water evaporates?', options: ['The Sun', 'The Moon', 'Volcanoes'], correct: 0 },
  { type: 'tf', q: 'True or false: water from urine and sweat vaporises into the air.', answer: true },
  { type: 'mcq', q: 'Which parts of a plant give off the extra water as vapour?', options: ['The aerial parts, above the soil', 'Only the roots', 'The seeds'], correct: 0 },
  { type: 'tf', q: 'True or false: rain and snow fill up oceans, rivers and lakes.', answer: true },
  { type: 'mcq', q: 'From which places does water evaporate as water vapour?', options: ['Lakes, rivers and oceans', 'Only from glass', 'Only from clouds'], correct: 0 },
];

export const CHOICES = {
  s1: [
    { t: 'It evaporates as water vapour', ok: true },
    { t: 'It condenses into a cloud', ok: false, why: 'Condensing happens high up, where it is cool. Down here the Sun is heating the water.' },
    { t: 'It is given off by transpiration', ok: false, why: 'Transpiration is water leaving plants. This droplet is in the sea.' },
  ],
  s2: [
    { t: 'It condenses and forms clouds', ok: true },
    { t: 'It evaporates again', ok: false, why: 'It is already vapour. In the cool upper air, vapour does the opposite.' },
    { t: 'It turns into ozone', ok: false, why: 'Ozone is made from oxygen, not water vapour.' },
  ],
  s3: [
    { t: 'They fall as snow and rain', ok: true },
    { t: 'They float up into space', ok: false, why: 'Cloud droplets fall back to the Earth\'s surface.' },
    { t: 'They turn into carbon dioxide', ok: false, why: 'Water stays water. Think about what falls from clouds.' },
  ],
  s4: [
    { t: 'It fills the lakes and rivers, and flows to the sea', ok: true },
    { t: 'It disappears forever', ok: false, why: 'Water is never lost in the cycle. It goes round and round.' },
    { t: 'It goes straight back up as a cloud', ok: false, why: 'Not straight away. First the rain and snow fill something on the ground.' },
  ],
  s5: [
    { t: 'The cow loses water as sweat and urine, which vaporises into the air', ok: true },
    { t: 'The water stays inside the cow forever', ok: false, why: 'Animals lose some of the water they take in. Think about how.' },
    { t: 'The cow turns the water into oxygen', ok: false, why: 'No. Animals lose water in two ways your book names.' },
  ],
  s6: [
    { t: 'It is given off from the aerial parts as water vapour, by transpiration', ok: true },
    { t: 'It goes back down through the roots as rain', ok: false, why: 'The extra water leaves from the parts above the soil.' },
    { t: 'It is burnt in combustion', ok: false, why: 'Combustion is burning. This is about plants losing water.' },
  ],
  s7: [
    { t: 'Mostly during the day', ok: true },
    { t: 'Mostly at night', ok: false, why: 'Think about when the Sun is out.' },
    { t: 'Only in winter', ok: false, why: 'Your book gives a time of day. Think about when the Sun is out.' },
  ],
};

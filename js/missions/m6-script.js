// Mission 6: Drying Race — everything the characters say.
// Plain data, so the recording script can read it too (tools/voices.py makes one clip per line).
// who: vayu (Professor Vayu, the narrator), breeze (Breeze the drone), muggy (Captain Muggy, the villain cloud)
// Facts come from page 40 (water vapour and humidity) and pages 44 to 45 (Important Terms, Summary).

export const L = {
  // ---------- briefing ----------
  b1a: { who: 'vayu', text: 'Mission 6, Drying Race! Sky Guardians, we have a problem. Tomorrow morning is the Sky Parade, and every Guardian needs a dry uniform. But someone has other plans.' },
  b1b: { who: 'muggy', text: 'Heh heh heh. I am Captain Muggy! I fill the air with water vapour, and I will keep your uniforms soggy forever!' },
  b1c: { who: 'breeze', text: 'Uh oh. A grumpy cloud with a face. Professor, what do we do?' },
  b2a: { who: 'vayu', text: 'Here is our first clue. Humidity is the amount of moisture present in the air. If the air contains only a little water vapour, the humidity is low. When the air contains a lot of moisture, the humidity is said to be high.' },
  b2b: { who: 'breeze', text: 'So humidity is just how much water vapour is floating around. Got it!' },
  b3a: { who: 'vayu', text: 'Look at the two washing lines. During the rainy season, clothes put out to dry do not dry as quickly as they do in summer. In the rainy season, the air contains large amounts of water vapour. Since water vapour is already present in the air, more water cannot evaporate from the clothes.' },
  b3b: { who: 'muggy', text: 'My favourite season. Drip, drip, drip!' },
  b4a: { who: 'vayu', text: 'During summer, there is less water vapour in the air, so water can evaporate easily from the clothes and enter the air.' },
  b4b: { who: 'breeze', text: 'Look at those little puffs leaving the summer shirt. Zoom!' },
  b5a: { who: 'vayu', text: 'So it is the amount of water vapour in the air that controls the rate of evaporation. That is also why water vapour helps living things. If there is water vapour in the air, plants and animals will not lose water easily from their bodies. Water vapour prevents plant and animal bodies from drying up.' },
  b6a: { who: 'vayu', text: 'Water vapour does two more jobs. In the upper, cooler regions of the atmosphere, it condenses into water. The droplets collect to form clouds, and then fall to the Earth\'s surface as rain or snow. So water vapour determines climatic conditions. Rain and snow fill oceans, rivers and lakes, and plants and animals use this water for their growth.' },
  b6b: { who: 'muggy', text: 'Bah! Facts will not save your uniforms. The parade starts at sunrise!' },

  // ---------- fly-in 1: predict, then race ----------
  f1a: { who: 'vayu', text: 'Fly-in! Two identical wet shirts. One hangs in the rainy season, one in summer. Before we start the clock, predict: which shirt will dry first?' },
  f1ok: { who: 'breeze', text: 'Prediction locked in. Let\'s watch!' },
  f1no: { who: 'breeze', text: 'Hmm, a bold guess. Let\'s see if the shirts agree!' },
  f1end: { who: 'vayu', text: 'The summer shirt is dry, and the rainy-season shirt is still dripping. In summer the air has less water vapour, so water evaporates easily from the clothes.' },
  f1won: { who: 'breeze', text: 'You called it! Fifty points!' },
  f1lost: { who: 'breeze', text: 'The shirts have spoken. Summer wins!' },

  // ---------- fly-in 2: humidity gauge ----------
  f2a: { who: 'vayu', text: 'Breeze has a humidity gauge. Is the humidity high or low on the rainy-season side?' },
  f2b: { who: 'vayu', text: 'And on the summer side?' },
  f2no: { who: 'breeze', text: 'Hmm, my gauge disagrees. Think about how much water vapour is in the air.' },
  f2end: { who: 'breeze', text: 'Gauge calibrated! High on the rainy side, low on the summer side.' },

  // ---------- fly-in 3: parade rescue against the clock ----------
  f3a: { who: 'muggy', text: 'Ha! I have soaked your parade uniform. You will never dry it before sunrise!' },
  f3b: { who: 'vayu', text: 'The parade starts when the countdown runs out. Make the right choices to dry the uniform in time. Every wrong choice gives Captain Muggy more time.' },
  f3q1: { who: 'vayu', text: 'Where should Breeze hang the soaked uniform?' },
  f3ok1: { who: 'breeze', text: 'Hanging it in the dry summer air. Drying has started!' },
  f3no: { who: 'muggy', text: 'Heh heh. Wrong choice. Tick tock, Guardian!' },
  f3m: { who: 'muggy', text: 'Not so fast! I will pump water vapour into the courtyard air!' },
  f3q2: { who: 'vayu', text: 'Captain Muggy has filled the air with water vapour. What happens to the drying now?' },
  f3ok2: { who: 'vayu', text: 'Exactly. The air already holds a lot of water vapour, so more water cannot evaporate from the uniform.' },
  f3q3: { who: 'vayu', text: 'How can Breeze get that water vapour out of the courtyard air? Remember what happens to water vapour high up.' },
  f3ok3: { who: 'breeze', text: 'Up, up and away! The vapour is turning into a cloud!' },
  f3win: { who: 'breeze', text: 'Dry! Crisp! Parade ready! Woohoo!' },
  f3grr: { who: 'muggy', text: 'Grr! This is not over. I will be back after your questions!' },
  f3late: { who: 'muggy', text: 'Sunrise! Soggy uniforms! Ha ha ha!' },
  f3late2: { who: 'vayu', text: 'The parade is delayed a little, but we can still finish the job. Let\'s get that vapour out of the air.' },
  hurry: { who: 'breeze', text: 'Hurry! The sun is nearly up!' },

  // ---------- question round extras ----------
  bonus: { who: 'breeze', text: 'Whoa! You unlocked a hidden bonus question. Three hundred points!' },

  // ---------- boss round ----------
  bossA: { who: 'muggy', text: 'So you think you know water vapour? Answer my questions, if you dare!' },
  bossB: { who: 'vayu', text: 'Boss round! Each right answer powers Breeze\'s sunbeam. Five hits and Captain Muggy drifts away for good.' },
  bossWin1: { who: 'muggy', text: 'Nooo! I\'m breaking up into little droplets. See you in the rainy season!' },
  bossWin2: { who: 'breeze', text: 'Bye bye, Captain Muggy! Sunny skies ahead!' },
  bossLose1: { who: 'muggy', text: 'Ha! You ran out of time. I\'ll be back to soak you again!' },
  bossLose2: { who: 'vayu', text: 'Well flown all the same. You can play again to beat him.' },
};

// reaction lines; one is picked at random each time so it never sounds the same twice
export const REACT = {
  correct: [
    { who: 'breeze', text: 'Nice one!' },
    { who: 'breeze', text: 'Yes! Spot on!' },
    { who: 'breeze', text: 'Boom! Nailed it!' },
    { who: 'breeze', text: 'Correct! The Professor would be proud.' },
    { who: 'breeze', text: 'Easy peasy, breezy!' },
    { who: 'breeze', text: 'That\'s my pilot!' },
  ],
  streak: [
    { who: 'breeze', text: 'Three in a row! Double points on the next one!' },
    { who: 'breeze', text: 'Streak power! The next question is worth double!' },
    { who: 'breeze', text: 'Unstoppable! Double points coming up!' },
  ],
  second: [
    { who: 'breeze', text: 'Got it on the second go. Nice recovery!' },
    { who: 'breeze', text: 'There you go! Second time lucky.' },
  ],
  near: [
    { who: 'breeze', text: 'Ooh, so close! Check your answer and try again.' },
    { who: 'breeze', text: 'Almost! Just a tiny bit off.' },
    { who: 'breeze', text: 'So close I could feel it! One more try.' },
  ],
  retry: [
    { who: 'breeze', text: 'Oops, not that one. Here\'s a hint.' },
    { who: 'breeze', text: 'Hmm, not quite. Let\'s think again.' },
    { who: 'muggy', text: 'Heh heh. Wrong! My clouds are getting bigger.' },
    { who: 'muggy', text: 'Ha! Is that all you\'ve got?' },
  ],
  wrong: [
    { who: 'breeze', text: 'Ah, that one got away. We\'ll get the next one!' },
    { who: 'breeze', text: 'Not this time, but now you know!' },
    { who: 'muggy', text: 'Ha ha! Another point for Captain Muggy!' },
  ],
  hit: [
    { who: 'muggy', text: 'Ouch! My drizzle!' },
    { who: 'muggy', text: 'Hey! That tickles!' },
    { who: 'muggy', text: 'No fair! I\'m shrinking!' },
    { who: 'muggy', text: 'My puffs! My beautiful puffs!' },
    { who: 'muggy', text: 'Stop that, you pesky drone!' },
  ],
  taunt: [
    { who: 'muggy', text: 'Ha! Wrong! More drizzle for everyone!' },
    { who: 'muggy', text: 'Missed me! Try harder, Guardian.' },
    { who: 'muggy', text: 'Heh heh. Soggy socks forever!' },
    { who: 'muggy', text: 'Is that your best? I have seen damper answers.' },
  ],
};

// boss-round questions, asked by Captain Muggy himself (quick answers only)
export const BOSS = [
  { type: 'tf', q: 'True or false: humidity is the amount of moisture present in the air.', answer: true },
  { type: 'tf', q: 'True or false: clothes dry faster in the rainy season. Heh heh.', answer: false },
  { type: 'mcq', q: 'Which season has large amounts of water vapour in the air?', options: ['The rainy season', 'Summer'], correct: 0 },
  { type: 'mcq', q: 'When the air holds a lot of moisture, is the humidity high or low?', options: ['High', 'Low'], correct: 0 },
  { type: 'tf', q: 'True or false: water vapour prevents plant and animal bodies from drying up.', answer: true },
  { type: 'mcq', q: 'When water vapour condenses high up, what do the droplets form?', options: ['Clouds', 'Ozone', 'Limewater'], correct: 0 },
  { type: 'tf', q: 'True or false: the amount of water vapour in the air has nothing to do with evaporation. Ha!', answer: false },
  { type: 'mcq', q: 'Rain and snow come from which gas in the air?', options: ['Water vapour', 'Ozone', 'Carbon dioxide'], correct: 0 },
  { type: 'mcq', q: 'In summer, is there more or less water vapour in the air?', options: ['Less', 'More'], correct: 0 },
  { type: 'tf', q: 'True or false: in the upper, cooler regions of the atmosphere, water vapour condenses into water.', answer: true },
];

// the choices in the fly-ins (kept here so the recording script sees the questions)
export const CHOICES = {
  predict: [{ t: 'The summer shirt', ok: true }, { t: 'The rainy-season shirt', ok: false }, { t: 'Both at the same time', ok: false }],
  hang: [
    { t: 'Out in the summer courtyard, where the air holds little water vapour', ok: true },
    { t: 'Right under Captain Muggy, where the air is full of water vapour', ok: false },
    { t: 'On the rainy-season line, next to the rain cloud', ok: false },
  ],
  slow: [
    { t: 'It slows down, because more water cannot evaporate when the air already holds a lot of water vapour', ok: true },
    { t: 'It speeds up, because water vapour pulls water out of clothes', ok: false },
    { t: 'Nothing changes, because water vapour has nothing to do with drying', ok: false },
  ],
  lift: [
    { t: 'Carry it up to the cooler upper regions, where it condenses into water droplets and forms a cloud', ok: true },
    { t: 'Blow it into the uniform', ok: false },
    { t: 'Leave it there, because water vapour never moves', ok: false },
  ],
};

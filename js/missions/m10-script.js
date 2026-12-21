// Mission 10: Nitrogen Cycle — everything the characters say.
// who: vayu (Professor Vayu), breeze (Breeze the drone), gus (Greedy Gus, the villain)
// Facts from page 43 (C. The Nitrogen Cycle and its diagram), page 41 (why nitrogen must return),
// page 44 (Important Term 15), page 45 (Summary 3) and Exercise Q7 on page 46.

export const L = {
  // ---------- briefing ----------
  b1a: { who: 'vayu', text: 'Mission 10, Nitrogen Cycle! Sky Guardians, this is our last mission. The nitrogen in the air over Bean Farm is falling, and the crops are turning yellow.' },
  b1b: { who: 'gus', text: 'Hee hee! That\'s me, Greedy Gus! I grab nitrogen and stuff it in my sack. Mine, mine, all mine! And I never, ever give it back!' },
  b1c: { who: 'breeze', text: 'A green blob with a sack full of nitrogen. Professor, why does it matter?' },
  b2a: { who: 'vayu', text: 'Plants need nitrogen for making proteins, and proteins are needed for growth. However, most plants cannot directly absorb the nitrogen from the air.' },
  b2b: { who: 'vayu', text: 'So the nitrogen has to be fixed. That means it has to be converted into soluble compounds of nitrogen that can enter the soil and then be absorbed by the plants. Nitrates and nitrites are some soluble compounds of nitrogen.' },
  b3a: { who: 'vayu', text: 'How does nitrogen get fixed? During thunder and lightning and rain, the nitrogen and oxygen of the air combine to form soluble nitrates, which enter the soil. And leguminous plants can directly fix atmospheric nitrogen.' },
  b3b: { who: 'breeze', text: 'Lightning makes plant food. Whoa!' },
  b4a: { who: 'vayu', text: 'When humans and animals eat plants, the nitrogen, in the form of proteins, reaches the body of animals.' },
  b5a: { who: 'vayu', text: 'When plants and animals die, certain microorganisms like bacteria present in the soil break up the proteins into simple compounds of nitrogen, as well as into free nitrogen. The compounds of nitrogen are reused by plants for their growth, while the nitrogen gas is returned to the atmosphere.' },
  b5b: { who: 'vayu', text: 'The process of converting nitrogen of the air into useful compounds, and the decomposing of these compounds back into gaseous nitrogen, is called the nitrogen cycle.' },
  b6a: { who: 'vayu', text: 'Remember page 41. If the nitrogen were not returned to the atmosphere, the nitrogen in the air would go on decreasing, until none was left.' },
  b6b: { who: 'gus', text: 'Exactly my plan! Hee hee hee!' },

  // ---------- fly-in: the nitrogen loop against the clock ----------
  f1a: { who: 'gus', text: 'Slurp! I\'m sucking up the nitrogen right now. When your countdown ends, there won\'t be any left!' },
  f1b: { who: 'vayu', text: 'Breeze will carry nitrogen round the whole cycle. Choose the right step each time, and the nitrogen keeps flowing. Every mistake costs ten seconds.' },
  n1: { who: 'vayu', text: 'Step 1. A wheat plant needs nitrogen to make proteins, but it cannot take nitrogen straight from the air. What must happen first?' },
  n1ok: { who: 'breeze', text: 'Right! The nitrogen has to be fixed into soluble compounds first.' },
  n2: { who: 'vayu', text: 'Step 2. A storm rolls in, with thunder and lightning and rain. What happens to the nitrogen in the air?' },
  n2ok: { who: 'breeze', text: 'Kaboom! Nitrogen and oxygen combine into soluble nitrates, and the rain carries them into the soil!' },
  n3: { who: 'vayu', text: 'Step 3. Which kind of plant can fix nitrogen from the air directly?' },
  n3ok: { who: 'breeze', text: 'Leguminous plants! They fix atmospheric nitrogen directly.' },
  n4: { who: 'vayu', text: 'Step 4. The plants take in the soluble nitrogen compounds and grow. Now a cow eats the plants. In what form does the nitrogen reach the cow\'s body?' },
  n4ok: { who: 'breeze', text: 'As proteins! Munch, munch.' },
  n5: { who: 'vayu', text: 'Step 5. Plants and animals die one day. Who breaks up the proteins in their dead bodies?' },
  n5ok: { who: 'breeze', text: 'The soil bacteria! Tiny, but mighty.' },
  n6: { who: 'vayu', text: 'Step 6. What do the bacteria break the proteins into?' },
  n6ok: { who: 'breeze', text: 'Simple compounds of nitrogen, and free nitrogen!' },
  n7: { who: 'vayu', text: 'Last step. Where do the compounds and the free nitrogen go?' },
  n7ok: { who: 'breeze', text: 'The compounds are reused by plants for growth, and the nitrogen gas goes back to the air. The cycle is complete!' },
  nno: { who: 'gus', text: 'Wrong! More nitrogen for my sack!' },
  hurry: { who: 'breeze', text: 'The nitrogen is running out! Hurry!' },
  f1win: { who: 'breeze', text: 'The nitrogen is flowing back into the air. The crops are green again!' },
  f1grr: { who: 'gus', text: 'Hey! My sack is leaking! I\'ll be back after your questions, and I\'m bringing a bigger sack!' },
  f1late: { who: 'gus', text: 'Ha! The gauge hit bottom! My sack is full!' },
  f1late2: { who: 'vayu', text: 'It took a while, but the cycle is complete. The bacteria are already returning nitrogen to the air.' },

  // ---------- question round extras ----------
  bonus: { who: 'breeze', text: 'Whoa! A hidden bonus question. Three hundred points!' },

  // ---------- boss round ----------
  bossA: { who: 'gus', text: 'Want your nitrogen back? Answer my questions first! Hee hee!' },
  bossB: { who: 'vayu', text: 'Final boss round! Each right answer powers Breeze\'s beam. Five hits and Greedy Gus\'s sack bursts open.' },
  bossWin1: { who: 'gus', text: 'Nooo! My sack! All my lovely nitrogen is going back to the air!' },
  bossWin2: { who: 'breeze', text: 'Bye bye, Greedy Gus! Sharing is caring!' },
  bossLose1: { who: 'gus', text: 'Ha! Time is up. My sack stays shut!' },
  bossLose2: { who: 'vayu', text: 'Well flown all the same. You can play again to beat him.' },
};

export const REACT = {
  correct: [
    { who: 'breeze', text: 'Nice one!' },
    { who: 'breeze', text: 'Spot on! Nitrogen flowing!' },
    { who: 'breeze', text: 'Correct! The Professor would be proud.' },
    { who: 'breeze', text: 'Yes! Greedy Gus won\'t like that.' },
    { who: 'breeze', text: 'That answer is pure protein!' },
    { who: 'breeze', text: 'That\'s my pilot!' },
  ],
  streak: [
    { who: 'breeze', text: 'Three in a row! Double points on the next one!' },
    { who: 'breeze', text: 'Round and round like a cycle! The next question is worth double!' },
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
    { who: 'gus', text: 'Wrong! Slurp! Another bit of nitrogen for me!' },
    { who: 'gus', text: 'Hee hee! Keep guessing!' },
  ],
  wrong: [
    { who: 'breeze', text: 'Ah, that one got away. We\'ll get the next one!' },
    { who: 'breeze', text: 'Not this time, but now you know!' },
    { who: 'gus', text: 'Yummy! That one goes in my sack!' },
  ],
  hit: [
    { who: 'gus', text: 'Ow! My sack!' },
    { who: 'gus', text: 'Hey! That\'s not fair!' },
    { who: 'gus', text: 'No! It\'s leaking!' },
    { who: 'gus', text: 'Ouch! My wobbly bits!' },
    { who: 'gus', text: 'Stop it, you pesky drone!' },
  ],
  taunt: [
    { who: 'gus', text: 'Wrong! Into the sack it goes!' },
    { who: 'gus', text: 'Missed me! Hee hee!' },
    { who: 'gus', text: 'Mine, mine, all mine!' },
    { who: 'gus', text: 'Is that the best you can do? Slurp!' },
  ],
};

export const BOSS = [
  { type: 'tf', q: 'True or false: most plants can take nitrogen straight from the air. Hee hee!', answer: false },
  { type: 'mcq', q: 'Why do plants need nitrogen?', options: ['To make proteins for growth', 'To make ozone', 'To make rain'], correct: 0 },
  { type: 'mcq', q: 'Which of these is a soluble compound of nitrogen?', options: ['Nitrates', 'Ozone', 'Carbon dioxide'], correct: 0 },
  { type: 'mcq', q: 'During thunder and lightning, nitrogen combines with which gas to form nitrates?', options: ['Oxygen', 'Carbon dioxide', 'Water vapour'], correct: 0 },
  { type: 'tf', q: 'True or false: leguminous plants can fix nitrogen from the air directly.', answer: true },
  { type: 'mcq', q: 'In what form does nitrogen reach an animal\'s body when it eats plants?', options: ['Proteins', 'Nitrogen gas', 'Ozone'], correct: 0 },
  { type: 'mcq', q: 'Who breaks up the proteins of dead plants and animals?', options: ['Bacteria in the soil', 'The Sun', 'Clouds'], correct: 0 },
  { type: 'tf', q: 'True or false: the nitrogen gas made by soil bacteria is returned to the atmosphere.', answer: true },
  { type: 'mcq', q: 'What does it mean to fix nitrogen?', options: ['Convert it into soluble compounds that can enter the soil', 'Freeze it into ice', 'Burn it in a fire'], correct: 0 },
  { type: 'mcq', q: 'If nitrogen were never returned to the air, what would happen?', options: ['The nitrogen in the air would go on decreasing', 'The air would fill with more nitrogen', 'Nothing at all'], correct: 0 },
];

export const CHOICES = {
  n1: [
    { t: 'It must be fixed: converted into soluble compounds that enter the soil', ok: true },
    { t: 'The plant must breathe it in through its leaves', ok: false, why: 'Most plants cannot directly absorb the nitrogen from the air.' },
    { t: 'It must be turned into ozone', ok: false, why: 'Ozone is made from oxygen, high up. Plants need nitrogen in the soil.' },
  ],
  n2: [
    { t: 'Nitrogen and oxygen combine to form soluble nitrates', ok: true },
    { t: 'The lightning burns all the nitrogen away', ok: false, why: 'Nitrogen does not burn. Think about what it joins with.' },
    { t: 'Nitrogen turns into water vapour', ok: false, why: 'Not water vapour. Look at the nitrogen cycle diagram on page 43.' },
  ],
  n3: [
    { t: 'Leguminous plants', ok: true },
    { t: 'Any plant at all', ok: false, why: 'Most plants cannot use nitrogen from the air. Only one kind can fix it directly.' },
    { t: 'No plant can do it', ok: false, why: 'One kind of plant can. Your book names it on page 43.' },
  ],
  n4: [
    { t: 'As proteins', ok: true },
    { t: 'As nitrogen gas', ok: false, why: 'The plant has already made the nitrogen into something. What did plants need nitrogen for?' },
    { t: 'As nitrates', ok: false, why: 'Nitrates are in the soil. Inside the plant, nitrogen is part of something else.' },
  ],
  n5: [
    { t: 'Bacteria present in the soil', ok: true },
    { t: 'Lightning', ok: false, why: 'Lightning fixes nitrogen from the air. Something tiny in the soil does this job.' },
    { t: 'The cow', ok: false, why: 'Think smaller. Much, much smaller.' },
  ],
  n6: [
    { t: 'Simple compounds of nitrogen, and free nitrogen', ok: true },
    { t: 'Oxygen and ozone', ok: false, why: 'Proteins contain nitrogen, so the bacteria release nitrogen.' },
    { t: 'Carbon dioxide only', ok: false, why: 'This is the nitrogen cycle. What do the bacteria give back?' },
  ],
  n7: [
    { t: 'The compounds are reused by plants, and the nitrogen gas returns to the atmosphere', ok: true },
    { t: 'Both stay in the soil forever', ok: false, why: 'Then the nitrogen in the air would go on decreasing. The cycle sends one back up.' },
    { t: 'Both go into Greedy Gus\'s sack', ok: false, why: 'Not if we can help it!' },
  ],
};

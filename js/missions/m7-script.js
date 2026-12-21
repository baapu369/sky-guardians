// Mission 7: Ozone Shield — everything the characters say.
// who: vayu (Professor Vayu), breeze (Breeze the drone), ultra (Lord Ultra, the villain)
// Facts from page 36 (ozone layer), page 39 (Important Radiations of the Sun), page 40 (5. Ozone layer),
// page 44 (Important Terms 3, 9, 10) and page 45 (Summary 1 and 8).

export const L = {
  // ---------- briefing ----------
  b1a: { who: 'vayu', text: 'Mission 7, Ozone Shield! Sky Guardians, something is circling high above the sky. Our sensors show thin spots in the ozone layer.' },
  b1b: { who: 'ultra', text: 'Mwa ha ha! I am Lord Ultra, master of ultraviolet rays! Once your flimsy shield breaks, my rays will rain down on your beaches!' },
  b1c: { who: 'breeze', text: 'A spiky purple star with a crown. Professor, I do not like the look of him.' },
  b2a: { who: 'vayu', text: 'First, where does the shield come from? Around 16 kilometres from the Earth\'s surface, the rays of the Sun convert oxygen into ozone.' },
  b2b: { who: 'breeze', text: 'Sixteen kilometres. That is just above the first 15 kilometres, where the atmosphere is thickest.' },
  b3a: { who: 'vayu', text: 'The blanket of ozone is thickest about 23 kilometres from the Earth\'s surface. That is where Lord Ultra is attacking.' },
  b4a: { who: 'vayu', text: 'What is ozone made of? One molecule of ozone contains three atoms of oxygen. The oxygen we breathe has two.' },
  b4b: { who: 'breeze', text: 'Two atoms, oxygen. Three atoms, ozone. Easy to count!' },
  b5a: { who: 'vayu', text: 'Sunlight consists of mainly three types of rays. Infrared rays cannot be seen by the human eye, but they reach the Earth and heat up objects. Visible light rays can be seen, and they reach the Earth too.' },
  b5b: { who: 'vayu', text: 'Ultraviolet rays are not visible to the human eye. They do not reach the Earth, because the ozone layer in the upper parts of the atmosphere acts as a shield.' },
  b5c: { who: 'ultra', text: 'For now! Mwa ha ha!' },
  b6a: { who: 'vayu', text: 'Why does that matter? Ultraviolet rays are harmful. They can cause skin cancer. The ozone layer protects the internal environment of the Earth from the harmful ultraviolet radiations of the Sun. It is a protective blanket.' },
  b6b: { who: 'vayu', text: 'Remember, the two main components of the Earth\'s atmosphere are air and the ozone layer.' },
  b6c: { who: 'breeze', text: 'Then let\'s go and fix that blanket!' },

  // ---------- fly-in 1: climb to the shield ----------
  f1a: { who: 'vayu', text: 'Fly-in! Breeze is on the ground. Before we climb, tell Breeze: at about what height do the rays of the Sun start turning oxygen into ozone?' },
  f1ok: { who: 'breeze', text: 'Sixteen kilometres it is. Climbing!' },
  f1b: { who: 'vayu', text: 'Here at 16 kilometres the ozone begins. Keep climbing. Where is the ozone blanket thickest?' },
  f1ok2: { who: 'breeze', text: 'Twenty three kilometres. Here we are, right in the thickest part of the shield!' },
  f1no: { who: 'breeze', text: 'Hmm, my altimeter disagrees. Think about page 36.' },
  f1end: { who: 'breeze', text: 'Whoa, I can see the thin spots from here. Three of them!' },

  // ---------- fly-in 2: patch the shield against the clock ----------
  f2a: { who: 'ultra', text: 'My ultraviolet storm is coming! When it arrives, it will pour through every hole in your shield!' },
  f2b: { who: 'vayu', text: 'Patch the three thin spots before the storm. For each one, build ozone from oxygen atoms. Every mistake costs ten seconds.' },
  f2build: { who: 'vayu', text: 'Add oxygen atoms to make one molecule of ozone, then seal it.' },
  f2two: { who: 'breeze', text: 'That is only two atoms. That is ordinary oxygen, not ozone. Ozone needs three!' },
  f2four: { who: 'breeze', text: 'Too many atoms! One molecule of ozone contains exactly three atoms of oxygen.' },
  f2sealed: { who: 'breeze', text: 'Ozone made! Patch sealed!' },
  f2ray: { who: 'vayu', text: 'A ray is coming down through the patch. What happens to it?' },
  f2rayok: { who: 'breeze', text: 'Right! That is exactly how the real shield works.' },
  f2rayno: { who: 'ultra', text: 'Wrong! Tick tock, little drone!' },
  f2ir: { who: 'vayu', text: 'Infrared rays cannot be seen, but they reach the Earth and heat up objects.' },
  f2vis: { who: 'vayu', text: 'Visible light reaches the Earth. That is the light we see by.' },
  f2uv: { who: 'vayu', text: 'Ultraviolet rays do not reach the Earth. The ozone layer acts as a shield.' },
  hurry: { who: 'breeze', text: 'The storm is nearly here! Hurry!' },
  f2storm: { who: 'ultra', text: 'Now, my ultraviolet storm! Fire!' },
  f2win: { who: 'breeze', text: 'Ha! Every ray bounced off the shield. The beach is safe!' },
  f2grr: { who: 'ultra', text: 'Grr! You patched it! This is not over. I will return after your questions!' },
  f2late: { who: 'ultra', text: 'Too slow! Some of my rays slipped through the last hole!' },
  f2late2: { who: 'vayu', text: 'A warning sign is up on the beach. Ultraviolet rays can cause skin cancer. Quick, seal the last patch!' },
  f2fixed: { who: 'breeze', text: 'Last patch sealed. The shield is whole again!' },

  // ---------- question round extras ----------
  bonus: { who: 'breeze', text: 'Whoa! You found a hidden bonus question. Three hundred points!' },

  // ---------- boss round ----------
  bossA: { who: 'ultra', text: 'So you think you know my rays? Answer my questions, if you can!' },
  bossB: { who: 'vayu', text: 'Boss round! Each right answer charges Breeze\'s shield beam. Five hits and Lord Ultra is beaten.' },
  bossWin1: { who: 'ultra', text: 'Nooo! My rays! I am fading! You have not seen the last of me!' },
  bossWin2: { who: 'breeze', text: 'Bye bye, Lord Ultra! The ozone shield stays strong!' },
  bossLose1: { who: 'ultra', text: 'Ha! Time is up. My rays will be back!' },
  bossLose2: { who: 'vayu', text: 'Well flown all the same. You can play again to beat him.' },
};

export const REACT = {
  correct: [
    { who: 'breeze', text: 'Nice one!' },
    { who: 'breeze', text: 'Shield strength rising!' },
    { who: 'breeze', text: 'Spot on! Three atoms of genius!' },
    { who: 'breeze', text: 'Correct! The Professor would be proud.' },
    { who: 'breeze', text: 'Yes! Lord Ultra won\'t like that.' },
    { who: 'breeze', text: 'That\'s my pilot!' },
  ],
  streak: [
    { who: 'breeze', text: 'Three in a row! Double points on the next one!' },
    { who: 'breeze', text: 'You\'re glowing! The next question is worth double!' },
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
    { who: 'ultra', text: 'Mwa ha ha! Wrong! My rays grow stronger!' },
    { who: 'ultra', text: 'Is that all you know? Pathetic!' },
  ],
  wrong: [
    { who: 'breeze', text: 'Ah, that one got away. We\'ll get the next one!' },
    { who: 'breeze', text: 'Not this time, but now you know!' },
    { who: 'ultra', text: 'Ha! Another crack in your precious shield!' },
  ],
  hit: [
    { who: 'ultra', text: 'Argh! My spikes!' },
    { who: 'ultra', text: 'Ow! That beam stings!' },
    { who: 'ultra', text: 'No! I am losing my sparkle!' },
    { who: 'ultra', text: 'Stop it, you pesky drone!' },
    { who: 'ultra', text: 'My crown! You bent my crown!' },
  ],
  taunt: [
    { who: 'ultra', text: 'Wrong! More rays for the beach!' },
    { who: 'ultra', text: 'Missed me! Try harder, Guardian.' },
    { who: 'ultra', text: 'Mwa ha ha! My shine grows brighter!' },
    { who: 'ultra', text: 'Is that your best? I expected more.' },
  ],
};

export const BOSS = [
  { type: 'tf', q: 'True or false: my ultraviolet rays reach the Earth easily. Mwa ha ha!', answer: false },
  { type: 'mcq', q: 'At about what height do the Sun\'s rays begin to turn oxygen into ozone?', options: ['About 16 kilometres', 'About 2 kilometres', 'About 100 metres'], correct: 0 },
  { type: 'mcq', q: 'Where is that annoying ozone blanket thickest?', options: ['About 23 kilometres up', 'About 5 kilometres up', 'At the ground'], correct: 0 },
  { type: 'mcq', q: 'How many atoms of oxygen are in one molecule of ozone?', options: ['Three', 'Two', 'Four'], correct: 0 },
  { type: 'tf', q: 'True or false: ultraviolet rays are not visible to the human eye.', answer: true },
  { type: 'mcq', q: 'Which rays heat up the objects on the Earth?', options: ['Infrared rays', 'Ultraviolet rays', 'No rays at all'], correct: 0 },
  { type: 'tf', q: 'True or false: visible light rays reach the Earth.', answer: true },
  { type: 'mcq', q: 'What disease can my ultraviolet rays cause?', options: ['Skin cancer', 'A common cold', 'Tooth decay'], correct: 0 },
  { type: 'tf', q: 'True or false: the ozone layer is a component of the Earth\'s atmosphere.', answer: true },
  { type: 'mcq', q: 'Which layer protects living things from my ultraviolet rays?', options: ['The ozone layer', 'A layer of water vapour', 'A layer of dust particles'], correct: 0 },
];

export const CHOICES = {
  height: [
    { t: 'About 16 kilometres', ok: true },
    { t: 'About 2 kilometres', ok: false, why: 'Too low. Two kilometres is down among the clouds. Ozone starts higher.' },
    { t: 'About 100 kilometres', ok: false, why: 'Way too high! Ozone starts well below that.' },
  ],
  thick: [
    { t: 'About 23 kilometres', ok: true },
    { t: 'About 16 kilometres', ok: false, why: 'Sixteen kilometres is where ozone begins. The blanket gets thicker above it.' },
    { t: 'About 10 kilometres', ok: false, why: 'Ten kilometres is below where ozone even begins.' },
  ],
  infrared: [
    { t: 'It reaches the Earth and heats up objects', ok: true },
    { t: 'The ozone layer stops it', ok: false },
  ],
  visible: [
    { t: 'It reaches the Earth, and we can see it', ok: true },
    { t: 'The ozone layer stops it', ok: false },
  ],
  ultraviolet: [
    { t: 'The ozone layer stops it, so it does not reach the Earth', ok: true },
    { t: 'It reaches the Earth and heats up objects', ok: false },
  ],
};

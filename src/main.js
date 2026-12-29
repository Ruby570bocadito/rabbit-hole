// Rabbit Hole: little games that turn out to be health tests from the internet, and a mole with a trick to catch them.

import { copy, lang } from './copy.js';
import { friend } from './friend.js';
import { lesson } from './lesson.js';
import { sound } from './sound.js';
import { visit } from './visit.js';

const stage = document.querySelector('#stage');
const step = (name) => { stage.dataset.step = name; };

stage.addEventListener('click', (e) => { if (e.target.closest('.go, .link')) sound.play('tap'); });
// Not every phone takes the same touch as a yes to sound
for (const type of ['pointerup', 'touchend', 'click']) addEventListener(type, () => sound.wake());
document.documentElement.lang = lang;
document.querySelector('#tilt').textContent = copy.intro.tilt;

// ?test=yawn starts with that one, ?class is for a whole class and ?friend asks before and after.
(async () => {
  const asked = new URLSearchParams(location.search);
  let from = asked.get('test');
  while (asked.has('class') || asked.has('clase')) await lesson({ stage, copy, step });
  if (asked.has('friend') || asked.has('amigo')) { await friend({ stage, copy, step }); from = 'games'; }
  for (;;) { await visit({ stage, copy, step, from }); from = null; }
})();

// Rabbit Hole: health tests from the internet, tried on a stone by a mole who is not a doctor.

import { copy, lang } from './copy.js';
import { avatar } from './face.js';
import { friend } from './friend.js';
import { lesson } from './lesson.js';
import { sound } from './sound.js';
import { visit } from './visit.js';

const stage = document.querySelector('#stage');
const step = (name) => { stage.dataset.step = name; };

const face = avatar();

stage.addEventListener('click', (e) => { if (e.target.closest('.go, .link')) sound.play('tap'); });
addEventListener('pointerup', () => sound.wake());
document.documentElement.lang = lang;
document.querySelector('#tilt').textContent = copy.intro.tilt;

// ?test=picture starts with that one, ?class is for a whole class and ?friend asks before and after.
(async () => {
  const asked = new URLSearchParams(location.search);
  let from = asked.get('test');
  while (asked.has('class') || asked.has('clase')) await lesson({ stage, copy, step, avatar: face });
  if (asked.has('friend') || asked.has('amigo')) await friend({ stage, copy, step, avatar: face });
  for (;;) { await visit({ stage, copy, step, avatar: face, from }); from = null; }
})();

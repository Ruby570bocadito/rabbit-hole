// The paper that you write yourself, down there. The others talked about you without asking you anything. This one asks
// three things, one at a time, and writes down what you say. It only lives here, and the rabbit keeps it behind its ear.

import { send } from './dom.js';
import { Paper } from './paper.js';
import { sound } from './sound.js';

// What you have answered, in your own voice. `picks`: for each question, which answers
export const letter = ({ starts, three, all }, attention, picks) => [starts[attention ? 1 : 0], ...three.map(([, line, list], i) => {
  const told = picks[i].map((n) => list[n][1]).filter(Boolean);
  return told.length ? line.replace('…', all(told)) : '';
})].filter(Boolean).join(' ');

export function yours({ place, words, stage, copy, step }) {
  const { world } = place;
  const { rabbit, you } = world;
  const { sheet: s, story: t } = copy;
  let said = null; // once it is written, it isn't asked again
  const ear = () => ({ x: you.x - 14, y: you.y - 58, w: 13 });

  return { write, get written() { return Boolean(said); } };

  // `paper`: the one that you are reading, and it turns over. If there is none, this one comes `from` somebody's hands.
  // `attention`: about that, and not about how you are. `done`: the button that goes on
  async function write({ paper, from, attention = false, done }) {
    step('yours');
    words.hush();
    const told = said ?? { attention, picks: [] };
    const line = ([, text, list], i) => {
      const word = told.picks[i] && list[told.picks[i][0]][1];
      return word === '' ? '' : `<p>${text.replace('…', `<i${word ? ' class="ink"' : ''}>${word ?? ''}</i>`)}</p>`;
    };
    const side = { title: s.mine, kind: 'yours', html: `<div class="lines" aria-live="polite" aria-atomic="true"><p>${s.starts[told.attention ? 1 : 0]}</p>${s.three.map(line).join('')}</div>` };
    if (paper) await paper.turn(side);
    else {
      paper = new Paper(stage, world, copy);
      if (said) rabbit.keep(false);
      await paper.show(side, said ? ear() : from);
    }
    const gaps = paper.leaf.querySelectorAll('i');
    for (const [i, [question, , list]] of s.three.entries()) {
      if (told.picks[i]) continue;
      gaps[i].classList.add('now');
      const n = await words.ask(question, list.map(([label]) => label), { pairs: true });
      told.picks[i] = [n];
      await ink(gaps[i], list[n][1]);
    }
    said = told;
    // Nobody eats this one
    sound.play('seeing');
    words.say(s.keep, { small: s.whom, help: s.help });
    while (await words.answers([s.give, done]) === 0) {
      send(letter(s, told.attention, told.picks), false).then((copied) => { if (copied) words.note(t.passed); }); // and nobody waits for it
    }
    words.hush();
    await paper.back(ear());
    rabbit.keep();
    sound.play('effect', { name: 'snap' });
  }

  // It writes itself, like a pen: what is left of the word has its place from the start
  async function ink(gap, text) {
    const line = gap.parentElement;
    if (!text) { line.remove(); return; }
    line.parentElement.setAttribute('aria-busy', 'true');
    gap.className = 'ink';
    gap.innerHTML = '<span></span><span class="rest"></span>';
    const [now, rest] = gap.children;
    let heard = 0;
    await world.tween(Math.min(480, 160 + 16 * text.length), (k) => {
      const n = Math.ceil(k * text.length);
      if (n - heard > 3) { heard = n; sound.play('effect', { name: 'tick' }); }
      now.textContent = text.slice(0, n);
      rest.textContent = text.slice(n);
    });
    line.parentElement.removeAttribute('aria-busy');
  }
}

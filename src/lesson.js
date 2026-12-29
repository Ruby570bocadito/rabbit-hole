// Fifteen minutes in a class, on a big screen: the same question before and after, and in between two tests that go to
// everybody and then to the stone. The hands are counted here and nothing leaves the page.

import { $, byHand, tapped } from './dom.js';
import { at } from './ink.js';
import { muteButton } from './mute.js';
import { sheet } from './pages.js';
import { practice } from './practice.js';
import { stone } from './slip.js';
import { sound } from './sound.js';
import { tongues } from './tongues.js';

export async function lesson({ stage, copy, step }) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const l = copy.lesson;
  // The same tests, spoken to a whole class
  const tests = { ...copy.tests, yawn: { ...copy.tests.yawn, ...l.yawn }, breath: { ...copy.tests.breath, ...l.breath } };
  stage.replaceChildren();
  stage.classList.add('room'); // everything bigger, for the last row
  sound.rest();
  muteButton(stage, copy);
  const place = practice({ stage, copy: { ...copy, tests }, step, still });
  place.indoors();

  // A page over the whole window. Gives the page, to look things up in it before it goes
  const show = async (name, inner, buttons) => {
    step(name);
    const paper = Object.assign(document.createElement('section'), { className: `keep lesson ${name}`, tabIndex: -1 });
    paper.innerHTML = `${inner}<div class="foot">${buttons.map(([text, type]) => `<button class="${type}" type="button">${text}</button>`).join('')}</div>`;
    stage.append(paper);
    paper.focus({ preventScroll: true });
    sound.play('page');
    return paper;
  };
  const over = async (paper) => { await tapped($(paper, '.go')); paper.remove(); };

  const first = await show('class', `<canvas width="440" height="300" aria-hidden="true"></canvas><h1>${l.title}</h1><p class="lead">${l.lead}</p>`, [[l.start, 'go'], [l.print, 'link print']]);
  first.append(tongues());
  at($(first, 'canvas').getContext('2d'), 220, 176, 0, 8, 8, () => stone($(first, 'canvas').getContext('2d')));
  const guide = Object.assign(document.createElement('section'), { className: 'teacher', innerHTML: l.teacher });
  document.body.append(guide);
  $(first, '.print').addEventListener('click', () => print());
  await over(first);
  sound.wake();

  const before = await hands(l.before);
  const stay = (e) => e.preventDefault(); // the hands are only on this page: ask before leaving
  window.addEventListener('beforeunload', stay);
  await place.take('yawn');
  await place.take('breath');
  const [title, ...three] = l.three;
  await over(await show('three', `<h2>${title}</h2><ol>${three.map(([q, a]) => `<li><b>${q}</b>${a}</li>`).join('')}</ol><p>${l.diagnosed}</p>`, [[l.back, 'go']]));
  const after = await hands(l.after);
  await result(before, after);
  window.removeEventListener('beforeunload', stay);
  place.pace.end();
  step('sheet');
  await sheet({ stage, copy, attention: false });
  guide.remove();
  stage.classList.remove('room');
  place.world.destroy();

  // The question, and a box for each answer
  async function hands(ask) {
    const paper = await show('hands', `<h2>${l.question}</h2><ul>${l.options.map((x, i) => `<li><label for="hand${i}"><i>${'abcd'[i]}</i>${x}</label><input id="hand${i}" type="number" inputmode="numeric" min="0" max="99" placeholder="0"></li>`).join('')}</ul><p class="lead">${ask}</p>`, [[l.done, 'go']]);
    const boxes = [...paper.querySelectorAll('input')];
    await tapped($(paper, '.go'));
    paper.remove();
    return boxes.map((box) => Math.min(99, Math.max(0, Math.round(Number(box.value)) || 0)));
  }

  async function result(a, b) {
    const sum = (list) => list.reduce((all, n) => all + n, 0);
    if (!sum(a) || !sum(b)) return over(await show('result', `<h2>${l.none[0]}</h2><p>${l.none[1]}</p>`, [[l.last, 'go']])); // nobody counted
    const good = ([, , c, d]) => c + d;
    const most = Math.max(1, ...a, ...b);
    const bar = (n, when) => `<span class="${when}"><i style="width:${(100 * n) / most}%"></i>${n}</span>`;
    const paper = await show('result', `<h2>${l.hands(good(a), sum(a), good(b), sum(b))}</h2>
      <p class="key"><span class="before"><i></i>${l.when[0]}</span><span class="after"><i></i>${l.when[1]}</span></p>
      <dl>${l.options.map((x, i) => `<dt>${x}</dt><dd>${bar(a[i], 'before')}${bar(b[i], 'after')}</dd>`).join('')}</dl><p>${l.honest}</p>`, [[l.last, 'go'], [l.copy, 'link copy']]);
    $(paper, '.copy').addEventListener('click', async ({ target }) => {
      const text = l.text(a.join(', '), b.join(', '));
      try { await navigator.clipboard.writeText(text); } catch { byHand(text); }
      target.textContent = l.copied;
    });
    await over(paper);
  }
}

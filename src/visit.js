// One visit. The cover says who is who. Then you do a test everybody shares, a slip of paper comes out, and the next
// patient, who is a stone, gets the same test. Whatever a stone can get says nothing about you.

import { $, sender, tapped } from './dom.js';
import { TITLE } from './logo.js';
import { muteButton } from './mute.js';
import { file, own, sheet } from './pages.js';
import { DEN } from './plot.js';
import { practice } from './practice.js';
import { sound } from './sound.js';
import { TESTS } from './tests.js';

// `from` is the test of the link you got, if you got one. With `only`, a list, those tests are the whole visit.
export async function visit({ stage, copy, step, avatar, from, only }) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const done = {}; // what each test said, [you, the stone], and when the stone began
  const brought = []; // and the ones you brought yourself
  let attention = false; // what the last page is about
  let me = false; // it may really be them: straight to that page

  stage.replaceChildren();
  sound.rest();
  muteButton(stage, copy);
  const place = practice({ stage, copy, step, avatar, still });
  const { world, pace } = place;
  place.indoors();

  let next = 'own';
  if (from !== 'own') {
    next = only?.[0] ?? (TESTS[from] ? from : copy.file.order[0]);
    await cover(next);
    await take(next, true);
    next = null;
  }
  for (const id of only?.slice(1) ?? []) if (!me) await take(id);
  while (!me && !only) {
    if (!next) {
      step('file');
      next = await file({ stage, copy, done, brought });
    }
    if (!next) break;
    if (next === 'own') {
      step('own');
      address('own'); // you leave to look for it, and the phone may drop this page meanwhile
      const mine = await own({ stage, copy, still, brought });
      address(null);
      if (mine) [me, attention] = [true, mine.kind === copy.own.kinds[0]];
    } else await take(next);
    next = null;
  }
  pace.end();
  if (me || !only) {
    step('sheet');
    await sheet({ stage, copy, attention });
  }
  world.destroy();

  async function take(id, first) {
    const { papers, really, since } = await place.take(id, first);
    delete done[id]; // the last one done goes last
    done[id] = { papers, since };
    attention = copy.tests[id].papers.maybe?.includes(copy.own.kinds[0]) ?? false;
    me = really;
  }

  function address(test) {
    const asked = new URLSearchParams(location.search);
    if (test) asked.set('test', test); else asked.delete('test');
    try { history.replaceState(null, '', location.pathname + (String(asked) && `?${asked}`)); } catch { /* inside somebody else's page */ }
  }

  // A mole, a stone on a stool and a test. If you only see this, you know what it is about.
  async function cover(id) {
    step('start');
    const { title, sub, asks = title, cover: line = sub } = copy.tests[id];
    const front = Object.assign(document.createElement('section'), { className: 'cover', innerHTML: `<h1 aria-label="Rabbit Hole">${TITLE}</h1><p class="motto">${copy.file.rule}</p>
      <div class="card"><div class="by"></div><h2>${asks}<small>${line}</small></h2><button class="go" type="button">${copy.start}</button></div>` });
    $(front, '.by').append(...sender({ sender: copy.tests[id].when }, avatar));
    stage.append(front);
    const [motto, card] = [$(front, '.motto'), $(front, '.card')];
    const { mole } = world;
    mole.holding = (ctx) => TESTS[id].holding?.(ctx, world.clock);
    if (TESTS[id].holding) { mole.n.reach.set(0.27); mole.n.right.set(0.95); mole.n.reach.target = 0.27; mole.n.right.target = 0.95; }
    // The picture goes in whatever room the words leave
    const frame = () => {
      const { w, h } = world.size;
      const [top, bottom] = world.split ? [0, h] : [motto.offsetTop + motto.offsetHeight, card.offsetTop];
      const room = world.split ? world.size.wide - front.offsetWidth : w;
      world.camera.side.set((world.split ? front.offsetWidth : 0) / 2);
      world.camera.side.target = world.camera.side.value;
      const middle = (top + bottom) / 2;
      const deep = ((DEN.y - 25) * w) / middle; // any wider, and the sky would show
      world.cut({ x: DEN.x + 5, y: DEN.y + 1, w: Math.min(deep, Math.max((w * 232) / room, (w * 232) / (bottom - top))), ay: middle / h });
    };
    const resized = new ResizeObserver(frame);
    resized.observe(front);
    // Nobody has touched anything, and the stone is already taking the test. It gets a result, and it starts again
    const off = place.show();
    let n = 0;
    const beat = () => {
      const k = still ? 6 : n++ % 17;
      TESTS[id].alone?.(k);
      if (k === 6) place.give(id); else if (!k) place.give(null);
    };
    beat();
    const beats = still ? 0 : setInterval(beat, 330);
    await tapped($(front, '.go'));
    clearInterval(beats);
    off();
    sound.wake();
    resized.disconnect();
    const [a, b] = [stage.getBoundingClientRect(), card.getBoundingClientRect()];
    stage.style.setProperty('--card', `${b.top - a.top}px ${a.right - b.right}px ${a.bottom - b.bottom}px ${b.left - a.left}px`);
    setTimeout(() => {
      front.remove();
      mole.holding = null;
      mole.n.reach.target = mole.n.right.target = 0;
      world.camera.side.set(0);
      world.camera.side.target = 0;
    }, still ? 0 : 420);
  }
}

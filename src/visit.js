// One visit. Up in the meadow you answer a question about some flowers, and it was a health test. Down in the hall a mole
// shows you his trick to catch bad tests: he gives them to a rock. And then there are more games, each one hiding another.

import { muteButton } from './mute.js';
import { opening } from './opening.js';
import { games, own, sheet } from './pages.js';
import { practice } from './practice.js';
import { sound } from './sound.js';
import { TESTS } from './tests.js';

// `from` is the test of the link you got, if you got one. A `short` visit is only the flowers and the rock.
export async function visit({ stage, copy, step, from, short }) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const done = {}; // what each test said, [you, the rock] or [before, after], and when the rock began
  const brought = []; // and the ones you brought yourself
  let attention = false; // what the last page is about
  let me = false; // it may really be them: straight to that page

  stage.replaceChildren();
  sound.rest();
  const place = practice({ stage, copy, step, still, more: short ? copy.next : copy.more });
  const { world, pace } = place;

  let next = null;
  if (from === 'own' || from === 'games') {
    place.indoors();
    muteButton(stage, copy);
    if (from === 'own') next = from;
  } else if (from !== 'flowers' && TESTS[from]) {
    muteButton(stage, copy);
    keep(from, await place.take(from, { first: true }));
  } else {
    const { papers, moves } = await opening({ place, stage, copy, step, still });
    muteButton(stage, copy);
    done.flowers = { papers: moves ? papers : [papers[0], null] }; // with the yellow, and without it
    await place.down(true);
    keep('fingers', await place.trial('fingers'));
  }

  while (!me && !short) {
    if (!next) {
      step('games');
      next = await games({ stage, copy, done, brought });
    }
    if (!next) break;
    if (next === 'own') {
      step('own');
      address('own'); // you leave to look for it, and the phone may drop this page meanwhile
      const mine = await own({ stage, copy, still, brought });
      address(null);
      if (mine) [me, attention] = [true, mine.kind === copy.own.kinds[0]];
    } else if (next === 'flowers') me = await place.truth(next);
    else keep(next, await place.take(next, { known: Boolean(done[next]?.papers[1]) }));
    next = null;
  }
  pace.end();
  if (me || !short) {
    step('sheet');
    await sheet({ stage, copy, attention });
  }
  world.destroy();

  function keep(id, { papers, really, since }) {
    done[id] = { papers: papers.map((x, i) => x ?? done[id]?.papers[i] ?? null), since: done[id]?.since ?? since };
    attention = copy.tests[id].kind === copy.own.kinds[0];
    me = really;
  }

  function address(test) {
    const asked = new URLSearchParams(location.search);
    if (test) asked.set('test', test); else asked.delete('test');
    try { history.replaceState(null, '', location.pathname + (String(asked) && `?${asked}`)); } catch { /* inside somebody else's page */ }
  }
}

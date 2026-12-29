// One visit. A friend sends you some flowers, and they were a health test. You know the trick, and your friend needs
// something else. Then you go down to see who hands out the papers, and it is a mole who never looks at anybody: he gives
// the same tests to a rock. At the end somebody asks how you are. And if you go down again, the hall is full of things, each one hiding another test.

import { below } from './below.js';
import { chat } from './chat.js';
import { TITLE } from './logo.js';
import { muteButton } from './mute.js';
import { above, opening } from './opening.js';
import { catches, corner } from './pages.js';
import { practice } from './practice.js';
import { sound } from './sound.js';
import { things } from './things.js';
import { send } from './dom.js';
import { HOLE } from './plot.js';
import { Words } from './words.js';

// `from` is the thing you got a link to, if you got one. A `short` visit ends the first time you come up.
export async function visit({ stage, copy, step, from, short }) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  stage.replaceChildren();
  stage.classList.add('open');
  sound.rest();
  const place = practice({ stage, copy, step, still });
  const words = new Words(stage, `<h1 aria-label="Rabbit Hole">${TITLE}</h1>`);
  const scene = { place, words, stage, copy, step, still, short };
  const tale = below(scene);
  const hall = things({ ...scene, tale });
  const { world, pace } = place;
  let papers = 0; // how many have talked about you
  let friend = null; // what a test said about them
  const waiting = (on) => { words.held = on; pace.held = on; };

  if (hall.has(from)) {
    // A link to one of them, or to the hall
    words.page.classList.add('on');
    muteButton(stage, copy);
    corner({ stage, copy, waiting });
    papers += await hall.visit(from);
  } else {
    const talk = chat(scene);
    await opening({
      ...scene,
      ready: tale.ready,
      hello: tale.hello,
      async friend(moves) { // from here on, there is always somebody to ask for help
        muteButton(stage, copy);
        corner({ stage, copy, waiting });
        await talk(moves);
        place.lose();
      },
    });
    friend = copy.tests.flowers.papers.much;
    await tale.story();
    papers = 2;
  }
  for (;;) {
    const view = () => above(world, words, { x: friend ? HOLE + 19 : HOLE, y: -62, w: world.wide ? (world.size.w * 250) / world.size.h : Math.max(friend ? 232 : 200, (world.size.w * 380) / world.size.h), ay: 0.4 });
    let next = await tale.ending({ papers, friend, view, left: hall.left, links: [copy.catch.link] });
    while (next !== 'down' && !short) {
      if (next === 'catch') { waiting(true); await catches({ stage, copy }); waiting(false); }
      // Nobody waits for the menu of the phone: the buttons are there again
      if (next === 'pass') send(copy.story.message).then((copied) => { if (copied) words.note(copy.story.passed); });
      next = await tale.again();
    }
    if (short) break;
    await tale.down();
    papers += await hall.visit();
  }
  pace.end();
  words.end();
  world.destroy();
}

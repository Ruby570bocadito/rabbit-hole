// The first minute, up in the meadow. The flowers seem to spin and they are perfectly still. Nobody says this is a test
// until its paper comes out of the ground. Then the yellow goes away, and the same test changes its mind about you.

import { C, Spring, at } from './ink.js';
import { HOLE } from './plot.js';
import { RULES } from './rules.js';
import { offer } from './slip.js';
import { sound } from './sound.js';

// The grass hangs down a little, and it ends above the words in any window
export const above = (world, words, view) => ({ ...view, ay: Math.min(view.ay, (words.box.offsetTop - 14 - ((LIP - view.y) * world.size.w) / view.w) / world.size.h) });

// `ready` prepares what is under the ground
export async function opening({ place, words, stage, copy, step, still, ready }) {
  const { world, pace } = place;
  const { rabbit } = world;
  const f = copy.tests.flowers;
  place.outdoors();
  const { garden } = world;
  stage.classList.add('open');
  document.body.classList.remove('night');

  const ask = (title, small, answers, flat) => words.ask(title, answers, { small, flat });

  // The hand of somebody very polite. It comes up with a paper, waits, and goes down again
  const claw = { up: new Spring(0, 150, 13), lean: new Spring(0, 90, 7), paper: null };
  let calls = 0; // it waves you down
  world.sprout = (ctx) => {
    if (claw.up.value < 0.01) return;
    const { x, y } = WHERE;
    at(ctx, x, y - claw.up.value * 58, claw.lean.value + Math.sin(calls) * 11, 1, 1, () => {
      offer(ctx, claw.paper, true);
    });
  };
  let waves = false;
  world.until((ms) => {
    for (const s of [claw.up, claw.lean]) if (still) s.set(s.target); else s.step(ms / 1000);
    calls = waves && !still ? calls + ms / 105 : calls * 0.9;
    return !world.alive;
  }, Infinity);
  const crumbs = { size: 2.6, push: 50, up: 110, colours: [C.grass, C.soil[0], C.grassDark] };
  const rises = async (paper) => {
    world.burst(WHERE.x, -4, 10, crumbs);
    world.shake = 0.35;
    sound.play('claw');
    navigator.vibrate?.([20, 30, 30]);
    claw.paper = paper;
    claw.up.target = 1;
    claw.lean.speed = still ? 0 : 160;
    await pace.wait(330);
    sound.play('effect', { name: 'snap' });
  };
  const sinks = async () => {
    claw.up.target = -0.15;
    world.burst(WHERE.x, -4, 5, crumbs);
    await pace.wait(330);
  };

  /* ---- A picture that doesn't move at all ---- */

  step('start');
  const far = () => world.cut(above(world, words, world.wide ? { x: HOLE, y: -132, w: (world.size.w * 372) / world.size.h, ay: 0.36 } : { x: HOLE, y: -124, w: Math.max(236, (world.size.w * 505) / world.size.h), ay: 0.35 }));
  const answer = ask(f.ask, f.small, f.answers, true);
  far();
  rabbit.lookUp(true);
  rabbit.settle();
  world.frozen = true;
  const resized = new ResizeObserver(() => { if (world.frozen) far(); });
  resized.observe(stage);
  resized.observe(words.box);
  document.fonts.ready.then(async () => { await place.rehearse(); if (!world.frozen) return; ready(); sound.build(); });
  const moves = 1 - await answer; // 1, they move; 0, they don't
  resized.disconnect();
  world.frozen = false;
  sound.wake();
  sound.bed('meadow', 1, 1);

  /* ---- And its paper ---- */

  step('paper');
  words.page.classList.add('on');
  const papers = [moves, 0].map((m) => f.papers[RULES.flowers({ moves: m })]);
  const near = world.wide ? { x: HOLE + 22, y: -52, w: (world.size.w * 215) / world.size.h, ay: 0.36 } : { x: HOLE + 22, y: -56, w: Math.max(150, (world.size.w * 320) / world.size.h), ay: 0.34 };
  world.look(near, 14);
  words.hush();
  rabbit.lookUp(false);
  await pace.wait(240);
  await rises(papers[0]);
  rabbit.feel('alert');
  rabbit.n.turn.target = 0.8;
  rabbit.act('hop');
  await pace.wait(420);
  const fits = await ask(f.was, f.says, f.fits);
  rabbit.act(fits ? 'doubt' : 'nod');

  /* ---- Without the yellow ---- */

  // Nothing moves for you: the yellow has nothing to show you
  let last = [f.still[2], f.spared];
  if (moves) {
    step('trick');
    await ask(f.still[fits], f.trick, [f.take]);
    rabbit.lookUp(true);
    world.look({ ...near, y: near.y - 26, w: near.w * 1.32 }, 16);
    sound.play('sniff');
    await garden.shed();
    rabbit.lookUp(false);
    await sinks();
    await rises(papers[1]);
    rabbit.act('gasp');
    world.look(near, 16);
    await pace.wait(300);
    const who = await ask(f.now, f.who, f.whos);
    rabbit.feel('happy');
    rabbit.act(who ? 'yay' : 'nod');
    last = [f.right[who], f.next];
  }

  /* ---- Who gives out these papers? ---- */

  step('down');
  waves = true;
  await ask(...last, [f.down]);
  waves = false;
  rabbit.take(claw.paper);
  claw.paper = null;
  sound.play('page');
  words.hush();
  await sinks();
  world.sprout = null;
  return { moves, papers, fits: moves && fits === 0 };
}

const WHERE = { x: HOLE + 52, y: 30 }; // the hand comes out here
const LIP = 11; // how far the grass hangs

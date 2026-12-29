// The first minute, up in the meadow. A friend has sent you some flowers: they seem to spin, and they are perfectly still.
// Nobody says this is a test until its paper comes out of the ground. Then the yellow goes away, the same test changes its
// mind about you, and you can't wait to tell your friend.

import { ALEX } from './chat.js';
import { C, Spring, at } from './ink.js';
import { HOLE } from './plot.js';
import { RULES } from './rules.js';
import { offer } from './slip.js';
import { sound } from './sound.js';
import { tongues } from './tongues.js';

// The grass hangs down a little, and it ends above the words in any window
export const above = (world, words, view) => ({ ...view, ay: Math.min(view.ay, (words.box.offsetTop - 14 - ((LIP - view.y) * world.size.w) / view.w) / world.size.h) });

// `ready` prepares what is under the ground, `friend` is the chat, and `hello` says whose hand it is
export async function opening({ place, words, stage, copy, step, still, ready, friend, hello }) {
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
  let calls = 0; // it waves at you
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
  const rises = async (paper) => { // without one, it calls you
    world.burst(WHERE.x, -4, 10, crumbs);
    world.shake = 0.35;
    sound.play('claw');
    navigator.vibrate?.([20, 30, 30]);
    claw.paper = paper;
    claw.up.target = 1;
    claw.lean.speed = still ? 0 : 160;
    if (!paper) return;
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
  const from = Object.assign(document.createElement('p'), { className: 'ping', innerHTML: `${ALEX.replace('>', ' data-mood="glad">')}<span><b>${copy.chat.name}</b>${copy.chat.look}</span>` });
  stage.prepend(from); // it is the first thing that you read
  const other = tongues();
  stage.append(other);
  let far = () => world.cut(above(world, words, world.wide ? { x: HOLE, y: -132, w: (world.size.w * 372) / world.size.h, ay: 0.36 } : { x: HOLE, y: -124, w: Math.max(236, (world.size.w * 505) / world.size.h), ay: 0.35 }));
  const answer = ask(f.ask, f.small, f.answers, true);
  far();
  rabbit.lookUp(true);
  rabbit.settle();
  world.frozen = true;
  const resized = new ResizeObserver(() => { if (world.frozen) far(); });
  resized.observe(stage);
  resized.observe(words.box);
  document.fonts.ready.then(async () => { await place.rehearse(); if (!world.frozen) return; ready(); sound.build(); });
  let moves = 1 - await answer; // 1, they move; 0, they don't
  for (const one of [from, other]) {
    one.classList.add('gone');
    setTimeout(() => one.remove(), 400);
  }
  // On a small screen, or from far away, they look still. Closer, the same flowers may not
  let nearer = false;
  if (!moves) {
    step('closer');
    words.page.classList.add('deep'); // the camera goes up, and the words need some ground
    far = () => world.cut({ x: HOLE, y: -168, w: world.wide ? (world.size.w * 290) / world.size.h : Math.max(180, (world.size.w * 400) / world.size.h), ay: 0.33 });
    const again = ask(f.closer, f.brighter, f.nows, true);
    far();
    world.drawn = false; // one more picture, and it is as still as the other
    moves = 1 - await again;
    nearer = Boolean(moves);
  }
  resized.disconnect();
  words.page.classList.remove('deep');
  world.frozen = false;
  sound.wake();
  sound.bed('meadow', 1, 1);

  /* ---- And its paper ---- */

  step('paper');
  words.page.classList.add('on');
  const papers = [moves, 0].map((m) => f.papers[RULES.flowers({ moves: m })]);
  const near = () => world.wide ? { x: HOLE + 22, y: -52, w: (world.size.w * 215) / world.size.h, ay: 0.36 } : { x: HOLE + 22, y: -56, w: Math.max(150, (world.size.w * 320) / world.size.h), ay: 0.34 };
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
  if (moves) {
    step('trick');
    const all = ask(nearer ? f.nearer : f.still[fits], f.trick, [f.take]);
    rabbit.lookUp(true);
    world.look(() => above(world, words, world.wide ? { x: HOLE + 22, y: -100, w: (world.size.w * 300) / world.size.h, ay: 0.36 } : { x: HOLE + 6, y: -118, w: Math.max(222, (world.size.w * 475) / world.size.h), ay: 0.35 }), 16);
    const hand = rubbing({ world, stage, garden, still, first: () => words.note(f.one) });
    await Promise.race([all, hand.done]);
    hand.end();
    words.hush();
    sound.play('sniff');
    await garden.shed(garden.clean.size ? 800 : 1100);
    rabbit.lookUp(false);
    world.look(near, 16);
    await sinks();
    await rises(papers[1]);
    rabbit.act('gasp');
    await pace.wait(300);
  }

  /* ---- You know the trick, and somebody doesn't. And then, who makes the tests ---- */

  step('down');
  await ask(moves ? f.now : f.still[2], f.spared, [f.tell]);
  if (world.split) world.look(() => ({ ...near(), x: HOLE + 92 }), 12); // the phone in the middle, and next to it somebody who reads
  sinks();
  await friend(moves);
  world.look(near, 18);
  waves = true;
  rises(null);
  rabbit.feel('alert');
  rabbit.act('hop');
  rabbit.n.turn.target = 0.8;
  await pace.wait(still ? 0 : 470); // when the phone is gone, there is room for his words
  hello(); // they stay there while you fall
  await pace.wait(800);
  waves = false;
  await sinks();
  world.sprout = null;
  return { moves, papers, fits: moves && fits === 0 };
}

// A finger, or a mouse, takes the yellow away from the flowers it goes over. `first` is when one of them has none left. With
// two it is `done`, and also when the finger rests: you have had time to look at the next one
function rubbing({ world, stage, garden, still, first }) {
  const stop = new AbortController();
  const over = { signal: stop.signal, capture: true };
  let last = null;
  let heard = 0;
  let rest;
  let end;
  const done = new Promise((resolve) => { end = resolve; });
  const point = (e) => world.toWorld(e.clientX - world.size.left, e.clientY - world.size.top);
  const pass = (e) => {
    const now = point(e);
    const clean = garden.rub(last ?? now, now, (e.pointerType === 'mouse' ? 30 : 36) / world.view.z);
    const way = last ? Math.hypot(now.x - last.x, now.y - last.y) : 0;
    last = now;
    if (e.timeStamp - heard > 110 && way > 1.5) { heard = e.timeStamp; sound.play('effect', { name: 'brush' }); }
    if (garden.clean.size && way > 1.5) { clearTimeout(rest); rest = setTimeout(end, REST); }
    if (!clean) return;
    sound.play('effect', { name: 'ting' });
    navigator.vibrate?.(14);
    if (garden.clean.size === 1) first();
    if (garden.clean.size >= 2) setTimeout(end, still ? 0 : 700);
  };
  const skip = (e) => e.target.closest('button, a');
  stage.classList.add('rub');
  stage.addEventListener('pointerdown', (e) => { if (skip(e)) return; e.stopPropagation(); last = null; pass(e); }, over); // this touch hurries nobody
  stage.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || last) pass(e); }, over);
  for (const type of ['pointerup', 'pointercancel']) stage.addEventListener(type, (e) => { if (e.pointerType !== 'mouse') last = null; }, over);
  return { done, end() { clearTimeout(rest); stop.abort(); stage.classList.remove('rub'); } };
}

const WHERE = { x: HOLE + 52, y: 30 }; // the hand comes out here
const REST = 9000;
const LIP = 11; // how far the grass hangs

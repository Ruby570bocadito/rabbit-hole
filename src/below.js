// What happens down there. You fall into the dark, somebody very polite gives you a test and a paper, and then the light
// goes on: he has been giving his tests to a rock, and he is sure that it is you.

import { stopwatch } from './breath.js';
import { inTheDark } from './dark.js';
import { wait } from './dom.js';
import { ending } from './ending.js';
import { Spring, at, clamp, ease } from './ink.js';
import { Paper, cite } from './paper.js';
import { ASIDE, BELOW, FLOOR, SEAT } from './plot.js';
import { TALL } from './practice.js';
import { RULES, STONE } from './rules.js';
import { slip } from './slip.js';
import { sound } from './sound.js';
import { yours } from './yours.js';

// Where each paper stays on the rock: from its middle, how it is turned
const PLACES = [[-22, 9, -11], [21, 3, 9], [1, 21, -3]];
const PATIENCE = 12000; // if nobody shouts, the rabbit does

export function below({ place, words, stage, copy, step, still, short }) {
  const { world, pace, patient } = place;
  const { rabbit, mole, den } = world;
  const t = copy.story;
  const own = yours({ place, words, stage, copy, step });
  let quiet;
  let low = false; // you said that you are so-so

  // The mole says something. It stays on the screen, and this waits until there has been time to read it
  const says = (text, { pose, tail = 0.74, small } = {}) => {
    if (pose) mole.pose(pose);
    words.say(text, { mole: true, tail, small });
    const long = sound.play('speak', { text }) ?? 0;
    mole.talking = true;
    clearTimeout(quiet);
    quiet = setTimeout(() => { mole.talking = false; }, Math.max(500, long * 1000));
    return pace.wait(Math.max(700 + text.length * 40, long * 1000 + 200));
  };
  // A paper on the rock: first big, to read it, and then it stays there
  const stick = async (text) => {
    const [x, y, turn] = PLACES[patient.papers.length % PLACES.length];
    const spring = (v, force = 210, brake = 19) => new Spring(v, force, brake);
    const one = { text, x: spring(44), y: spring(-40), turn: spring(20), k: spring(0.15, 260, 17) };
    patient.papers.push(one);
    Object.assign(one.x, { target: 0 });
    Object.assign(one.y, { target: -78 });
    Object.assign(one.turn, { target: -3 });
    Object.assign(one.k, { target: 0.94 });
    sound.play('effect', { name: 'snap' });
    navigator.vibrate?.(20);
    await pace.wait(1250);
    one.x.target = x; one.y.target = y; one.turn.target = turn; one.k.target = 0.27;
    await pace.wait(230);
    patient.wobble.speed = 110;
    sound.play('effect', { name: 'toc' });
  };
  // The same, out of the mole's own hand: he holds it up, very proud, and on it goes
  const award = async (text) => {
    mole.holding = (ctx) => at(ctx, -10, -24, 0, 1.75, 1.75, () => slip(ctx, text));
    mole.pose('show');
    sound.play('effect', { name: 'snap' });
    await pace.wait(1300);
    mole.pose('slap');
    await pace.wait(300);
    mole.holding = null;
    const [x, y, turn] = PLACES[patient.papers.length % PLACES.length];
    patient.papers.push({ text, x: new Spring(x), y: new Spring(y), turn: new Spring(turn), k: Object.assign(new Spring(0.42, 260, 15), { target: 0.27 }) });
    patient.wobble.speed = 150;
    navigator.vibrate?.(20);
    sound.play('effect', { name: 'toc' });
  };
  const stones = (id) => copy.tests[id].papers[RULES[id](STONE)];
  const had = (text, [x, y, turn]) => ({ text, x: new Spring(x), y: new Spring(y), turn: new Spring(turn), k: new Spring(0.27) }); // one that it got before
  const inHands = () => ({ x: world.you.x, y: world.you.y - 7.5, w: 48 });
  // Everybody looks at a paper, and the light is only there
  const lit = (on) => { rabbit.lookUp(on); world.dark.target = on ? 0.55 : 0; world.light.target = on ? 60 : 200; if (on) mole.talking = false; };

  // The dark is ready before you fall into it
  let dark = null;
  const ready = () => { dark ??= inTheDark({ stage, place, words, copy, step, still, says }); };

  const hello = () => says(t.me[0], { tail: 0.68, small: t.me[1] }); // up there you only see his hand

  const papers = () => (own.written ? 0 : low ? 1 : null); // yours, and what to do with it
  return { ready, hello, story, says, stick, stones, read, ...ending({ place, words, copy, step, still, short, papers }) };

  /* ---- The dark, the light and the rock ---- */

  async function story() {
    ready();
    const night = dark;
    await place.fall(night.begin);
    night.begin();
    const paper = await night.play();

    /* ---- Only you ---- */
    step('hall');
    place.indoors();
    patient.papers = [had(stones('dots'), PLACES[0])]; // the same as yours
    world.showPhone = false;
    for (const s of [world.warm, world.light]) s.set(0);
    world.dark.set(1);
    world.light.set(47);
    world.light.target = 47;
    world.cut({ x: ASIDE + 14, y: FLOOR, w: 178, ay: 0.55, beside: { x: ASIDE + 14, w: 150, ay: 0.55 } });
    words.hush();
    rabbit.take(paper);
    rabbit.feel('curious');
    rabbit.n.turn.target = 0.5;
    mole.doctor = true;
    mole.pose('pat');
    mole.holding = stopwatch;
    mole.pose('show');
    await night.out();

    /* ---- And him, testing somebody else ---- */
    world.dark.target = 0;
    world.warm.target = 1;
    sound.play('seeing');
    sound.bed('cave', 1, 1.5);
    world.look(BELOW, 13);
    rabbit.n.turn.target = 0.85;
    await pace.wait(400);
    step('rock');
    says(t.rock, { small: t.same });
    let counting = true;
    (async () => { // he counts the seconds, and nobody breathes
      for (let i = 0; counting && i < 10; i++) {
        await pace.wait(500, true);
        if (counting) sound.play('effect', { name: 'tick' });
        if (i === 2) rabbit.act('doubt');
      }
    })();
    await words.answers([t.thats], { patience: PATIENCE });
    counting = false;

    /* ---- A rock? ---- */
    step('knock');
    words.hush();
    rabbit.act('point');
    mole.holding = null;
    mole.pose('pat');
    for (const ms of [60, 230]) {
      await pace.wait(ms);
      sound.play('effect', { name: 'toc' });
      patient.wobble.speed = 70;
      navigator.vibrate?.(14);
    }
    says(t.blind);
    await pace.wait(260);
    mole.pose('listen'); // and what he hears is a rock
    rabbit.act('doubt');
    await pace.wait(1750);
    sound.play('effect', { name: 'ting' });
    const second = award(stones('breath'));
    await pace.wait(300);
    step('perfect');
    rabbit.act('laugh');
    says(t.perfect, { small: t.danger });
    await words.answers([t.mine], { patience: PATIENCE });
    await second;

    /* ---- Now, you ---- */
    step('mine');
    words.hush();
    const [rx, ry] = [patient.x, patient.y];
    const jump = place.hop(SEAT.x, FLOOR - TALL, 34);
    await pace.wait(210);
    patient.wobble.speed = -160;
    world.tween(560, (k) => { // it rolls off, papers and all
      patient.x = rx - 62 * ease(clamp(k * 1.2, 0, 1));
      patient.y = ry - 20 * k * k;
      patient.turn = -360 * ease(k);
    }).then(() => { patient.turn = 0; sound.play('effect', { name: 'thud' }); world.burst(SEAT.x + patient.x, FLOOR, 8, { size: 2.6, push: 70, up: 50 }); });
    await jump;
    rabbit.n.turn.target = 0.8;
    mole.n.turn.target = -0.7;
    mole.pose('rest');
    await pace.wait(250);
    const lunch = async () => { // he takes off the mirror, and hears something
      mole.pose('doff');
      const eating = place.eat(true);
      await pace.wait(820);
      mole.pose('ear');
      await eating;
      world.look({ ...BELOW, x: BELOW.x + 30, w: 178, beside: { x: BELOW.x + 24, w: 140, ay: 0.58 } }, 30);
      says(t.crunch);
      await pace.wait(1250);
      rabbit.act('slurp');
      sound.play('effect', { name: 'slurp' });
      await pace.wait(330);
      sound.play('effect', { name: 'gulp' });
      setTimeout(() => sound.play('effect', { name: 'hic' }), still ? 0 : 670);
      await pace.wait(420);
    };
    await read({ text: paper, html: truth(), button: t.eat, eat: lunch });

    /* ---- And you? He has run out of papers, so he has to ask ---- */
    step('how');
    says(t.how, { pose: 'ask', small: t.secret });
    world.look({ ...BELOW, x: BELOW.x + 34, w: 196, beside: { x: BELOW.x + 26, w: 158, ay: 0.58 } }, 9);
    let how = await words.answers(t.hows, { patience: PATIENCE });
    low = how === 1;
    const bye = { small: short ? '' : t.left(copy.hall.order.length) }; // there is more where these came from
    mole.pose(how === 0 ? 'glad' : 'hear');
    rabbit.act(how === 0 ? 'nod' : 'doubt');
    if (how === 0) {
      says(t.well, bye);
      await pace.wait(short ? 1000 : 1900);
      return;
    }
    // If you are not that well, you can tell somebody
    says(how ? t.soso : t.free);
    if (how && await words.answers([t.who], { links: [t.up] }) === 0) {
      lit(true);
      rabbit.feel('curious'); // it listens
      await own.write({ from: inHands(), done: copy.sheet.store });
      lit(false);
      rabbit.feel('calm');
      step('how');
      says(t.about, bye);
      how = null;
    }
    if (how === null) await words.answers([t.up]);
  }

  // The back of your paper: little to read, and how we know it one touch away
  function truth() {
    const { tests: { dots, breath }, sheet: s } = copy;
    const sources = [...dots.sources, breath.sentBy];
    return `<h2>${dots.lesson}</h2><p>${s.no} <b>${s.yes}</b></p><details><summary>${copy.why(sources.length)}</summary>${dots.why.map((p) => `<p>${p}</p>`).join('')}<p><b>${breath.kind}.</b> ${breath.truth}</p>${cite(sources, copy)}</details>`;
  }

  /* ---- A paper, both sides ---- */

  // Out of the rabbit's hands, over, and down its throat. `front`: it stays a moment on the side that you know.
  async function read({ text, html, button, front, eat = place.eat }) {
    step('paper');
    words.hush();
    const paper = new Paper(stage, world, copy);
    const from = inHands();
    rabbit.paper = null;
    rabbit.feel('curious');
    lit(true);
    await paper.show(text, from);
    if (front) await front();
    else await pace.wait(260);
    step('truth');
    await paper.turn({ title: t.truth, html, kind: 'truth' });
    await words.answers([button]);
    lit(false);
    words.hush();
    await paper.back(inHands());
    rabbit.take(text);
    await eat();
  }
}

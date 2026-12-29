// Under the ground: a big hall, a mole who is not a doctor, and a trick to catch bad tests. You play a game, out comes
// the paper of the health test it was hiding, and then a rock gets the same test. The visit and the class both come here.

import { Burrow } from './burrow.js';
import { $, page } from './dom.js';
import { Garden } from './garden.js';
import { C, Spring, at, clamp, ease } from './ink.js';
import { Pace } from './pace.js';
import { cite, openPanel } from './panel.js';
import { Phone, shout } from './phone.js';
import { ASIDE, BELOW, FLOOR, HOST, SEAT } from './plot.js';
import { thought } from './props.js';
import { RULES, STONE } from './rules.js';
import { slip, slipSvg, stone, stool } from './slip.js';
import { sound } from './sound.js';
import { TESTS } from './tests.js';
import { Turn } from './turn.js';
import { HOME, newPlace } from './world.js';

const TALL = 21; // the stool

// `plain` is for a class: nothing to send, and nobody leaves halfway.
export function practice({ stage, copy, step, still, plain, more = copy.next }) {
  const world = new Burrow(newPlace(stage), { still, chart: copy.chart });
  const { rabbit, mole, den, host } = world;
  world.bare();
  const pace = new Pace(stage, world);
  // The rock, what it is thinking about (it isn't) and its paper
  const patient = { x: 0, y: 0, turn: 0, wobble: new Spring(0, 130, 5), pop: new Spring(0, 300, 15), idea: new Spring(0, 260, 16), about: 0, here: false, paper: null };
  let convinced = false; // you have already said who is wrong
  let greeting = ''; // what the mole says as soon as he comes out
  world.practice = true;
  mole.doctor = true;
  Object.assign(den, HOST);
  world.between = (ctx) => at(ctx, SEAT.x, SEAT.y, 0, 1, 1, () => {
    stool(ctx);
    if (patient.here) at(ctx, patient.x, -37 - patient.y, patient.turn + patient.wobble.value, 1.42, 1.42, () => stone(ctx));
  });
  world.over = (ctx) => {
    const k = patient.pop.value * 0.52;
    if (patient.paper && k > 0.01) at(ctx, SEAT.x + 2, SEAT.y - 5, 3, k, k, () => slip(ctx, patient.paper));
    if (patient.idea.value > 0.02) at(ctx, SEAT.x - 11, SEAT.y - 71, 0, patient.idea.value, patient.idea.value, () => thought(ctx, patient.about, still ? 0 : world.clock));
  };
  world.until((ms) => { for (const s of [patient.wobble, patient.pop, patient.idea]) if (still) s.set(s.target); else s.step(ms / 1000); return !host.isConnected; }, 1e9);

  // The two papers of a test, yours and the rock's, out of the same rule.
  const slips = (id, did) => [did, STONE].map((who) => copy.tests[id].papers[RULES[id](who)]);
  const whole = (id) => ({ ...copy.tests[id], ...TESTS[id] });

  return { world, pace, indoors, outdoors, down, take, trial, truth: (id, did) => truth(id, whole(id), did) };

  /* ---- Up and down ---- */

  function put(values) { for (const [spring, value] of values) { spring.set(value); spring.target = value; } }

  // Down in the hall, with the lamps on and everybody in place.
  function indoors() {
    stage.classList.add('open');
    document.body.classList.remove('night');
    Object.assign(world.you, { x: ASIDE, y: FLOOR, where: 'air', spin: 0 });
    put([[world.hole, 1], [world.dark, 0], [world.warm, 1], [world.light, 200], [den.rise, 1]]);
    world.showPhone = true;
    patient.here = true;
    world.cut(BELOW);
  }

  // Up in the grass, as if there was nothing down there.
  function outdoors(phone = false) {
    world.garden ??= new Garden(world);
    stage.classList.toggle('open', !phone);
    document.body.classList.toggle('night', phone);
    Object.assign(world.you, { x: HOME.x, y: HOME.y + 2, vy: 0, where: 'grass', spin: 0 });
    put([[world.hole, 0], [world.dark, 0], [world.warm, 0], [world.light, 30], [den.rise, 0]]);
    world.showPhone = false;
    patient.here = false;
    patient.paper = null;
    patient.pop.set(0);
  }

  // The ground opens. Whoever lives there comes out to say sorry
  async function down(mine) {
    await fall();
    await meet(mine);
  }

  async function fall() {
    step('fall');
    const { you } = world;
    const crumbs = { size: 2.6, push: 50, up: 110, colours: [C.grass, C.soil[0], C.grassDark] };
    world.look({ x: HOME.x, y: -30, w: 190, ay: 0.5 }, 40);
    world.shake = 0.5;
    navigator.vibrate?.([40, 60, 40]);
    rabbit.feel('alert');
    for (const [side, claw] of [[-34, world.claws.left], [34, world.claws.right]]) {
      sound.play('claw');
      claw.target = 1;
      world.burst(HOME.x + side, -4, 9, crumbs);
      await pace.wait(140);
    }
    await pace.wait(200);
    for (const claw of Object.values(world.claws)) Object.assign(claw, { target: 0, force: 200, brake: 24 });
    sound.play('open');
    sound.bed('meadow', 0, 0.8);
    sound.bed('wind', 1, 0.2);
    world.hole.target = 1;
    world.light.set(120);
    world.shake = 0.8;
    world.burst(HOME.x, 6, 26, { size: 4.4, push: 70, up: 60, colours: [C.grass, C.soil[0], C.soil[1], C.grassDark] });
    navigator.vibrate?.([60, 40, 90]);
    rabbit.feel('falling');
    you.where = 'air';
    const end = SEAT.y - TALL;
    if (still) { you.y = end; world.look(BELOW); } else {
      rabbit.kick({ lt: 300, rt: -300 });
      await world.until((ms) => {
        const dt = ms / 1000;
        you.vy = Math.min(430, you.vy + 560 * dt);
        you.y = Math.min(end, you.y + you.vy * dt);
        you.spin = Math.sin(you.y / 55) * 9;
        rabbit.n.squash.target = Math.min(0.16, you.vy / 3200);
        if (you.y > 120) { world.dark.target = 0.8; world.light.target = 60; }
        world.look({ x: HOME.x, y: you.y + 20, w: 172, ay: 0.46 }, 110);
        return you.y >= end;
      });
    }
    Object.assign(you, { spin: 0, vy: 0, x: SEAT.x });
    rabbit.n.squash.target = 0;
    if (!still) { rabbit.kick({ squash: -5.5, lt: -420, rt: 420 }); world.shake = 0.9; }
    world.burst(you.x, FLOOR, 16, { size: 3.4, push: 90, up: 70 });
    navigator.vibrate?.(80);
    sound.bed('wind', 0, 0.1);
    sound.bed('cave', 1, 1.5);
    sound.play('land');
    rabbit.feel('dizzy');
    world.look(BELOW, 20);
    // The lamps go on by themselves, one after another
    await pace.wait(260);
    world.dark.target = 0;
    world.warm.target = 1;
    sound.play('seeing');
  }

  async function meet(mine) {
    step('mole');
    greeting = mine ? copy.mole.sorry : copy.mole.hello;
    await pace.wait(120);
    sound.play('sniff');
    den.rise.target = 1;
    sound.play('rise');
    world.burst(HOST.x, FLOOR, 9, { size: 3, push: 60, up: 60 });
    rabbit.feel('curious');
    rabbit.n.turn.target = 0.9;
    world.look({ ...BELOW, x: BELOW.x + 14 }, 20); // room for the hand that waves
    await pace.wait(260);
  }

  /* ---- The mole talks, the rock doesn't ---- */

  // His words go over their heads, where there is nothing but wall
  function voice() {
    const speech = document.createElement('p');
    speech.className = 'speech';
    speech.setAttribute('aria-live', 'polite');
    host.append(speech);
    let quiet;
    const say = (text, pose) => {
      if (pose) mole.pose(pose);
      speech.style.setProperty('--n', Math.max(...text.split('\n').map((x) => x.length))); // the longest line fits
      shout(speech, text);
      const long = sound.play('speak', { text }) ?? 0;
      const ms = Math.max(620 + text.length * 34, long * 1000 + 120);
      mole.talking = true;
      clearTimeout(quiet);
      quiet = setTimeout(() => { mole.talking = false; }, Math.max(500, long * 1000));
      return pace.wait(ms);
    };
    say.hush = () => { speech.classList.remove('in'); speech.textContent = ''; mole.talking = false; };
    say.end = () => { mole.talking = false; speech.remove(); };
    return say;
  }

  // Out of the way: there is somebody waiting.
  async function moveOver() {
    const { you } = world;
    const [x, y] = [you.x, you.y];
    if (!still && Math.abs(x - ASIDE) > 1) {
      rabbit.kick({ squash: 2.4, lt: 160, rt: -160 });
      sound.play('rise');
      await world.tween(430, (t) => {
        you.x = x + (ASIDE - x) * ease(t);
        you.y = y + (FLOOR - y) * t - Math.sin(t * Math.PI) * 24;
      });
      rabbit.kick({ squash: 2.6, lt: -200, rt: 200 });
      sound.play('land');
    }
    Object.assign(you, { x: ASIDE, y: FLOOR });
  }

  // The rock comes down the same hole. It lands on its feet, or whatever that is
  async function seat() {
    patient.here = true;
    if (!still) {
      patient.y = 420;
      await world.tween(560, (t) => { patient.y = 420 * (1 - t * t); patient.turn = -200 * (1 - t); });
    }
    Object.assign(patient, { x: 0, y: 0, turn: 0 });
    patient.wobble.speed = 190;
    sound.play('effect', { name: 'thud' });
    world.burst(SEAT.x, SEAT.y, 12, { size: 3, push: 90, up: 60 });
    world.shake = 0.6;
    rabbit.act('hop');
    mole.kick({ lean: 50 });
    navigator.vibrate?.(40);
    await pace.wait(420);
  }

  // The same test, for the next one.
  async function exam(id, test) {
    step('stone');
    const say = voice();
    const turn = plain ? null : new Turn(host, copy.turn);
    const { mole: words } = copy;
    world.look(BELOW, 26);
    patient.pop.target = 0;
    rabbit.n.turn.target = 0.8;
    if (!patient.here) {
      const hello = say(greeting, 'wave');
      await (turn ? turn.ask([words.how], '') : hello);
      if (!turn) await say(words.doctor, 'secret');
      const said = say(turn ? words.no : words.rock, 'point');
      await moveOver();
      await seat();
      if (!turn || !test.tap) await said; // with the five sentences you can start while the mole is still talking
    } else if (world.you.x !== ASIDE) await moveOver();
    rabbit.feel('curious');
    mole.holding = test.holding ? (ctx) => test.holding(ctx, world.clock) : null;
    if (test.exam[0]) await say(test.exam[0], test.holding ? 'show' : 'point');
    const room = { host, pace, world, patient, still, say, turn, mole };
    const after = await test.during?.(room, test);
    if (turn && test.answer) await test.answer(room, test);
    else if (test.exam[1]) {
      await say(test.exam[1]);
      await pace.wait(850); // it takes its time. It is a rock
    }
    after?.();
    await say(test.exam[2], 'cheer');
    // And out comes its paper
    mole.holding = null;
    mole.pose('give');
    await pace.wait(360);
    patient.paper = slips(id, STONE)[1];
    Object.assign(patient.pop, { value: 1.5, target: 1 });
    patient.wobble.speed = 90;
    sound.play('effect', { name: 'snap' });
    navigator.vibrate?.(20);
    rabbit.feel('alert');
    rabbit.act('gasp');
    world.look({ x: SEAT.x + 14, y: FLOOR, w: 250, ay: 0.72, beside: { x: SEAT.x + 14, w: 165, ay: 0.78 } }, 40); // close enough to read it
    say.hush();
    await pace.wait(900);
    await verdict(test, say, turn);
    turn?.end();
    say.end();
  }

  // A rock can't have that. So who is wrong? The first time, you say it
  async function verdict(test, say, turn) {
    const { mole: words } = copy;
    if (!turn || convinced) {
      await say(test.cant, 'think');
      rabbit.act('nod');
      await say(words.bad, 'shrug');
      return;
    }
    for (;;) {
      say(test.can, 'think');
      if (await turn.ask(words.failers, '') !== 1) break;
      await say(test.cant, 'shrug');
    }
    convinced = true;
    rabbit.feel('happy');
    rabbit.act('yay');
    sound.play('seeing');
    await say(words.right, 'cheer');
  }

  /* ---- The slip ---- */

  // It comes out of the phone, line by line, and now you know what the game was. It ends in the rabbit's hands. With a
  // link to one test, all of this is up in the grass.
  async function printed(screen, from, text, test, home) {
    step('slip');
    screen.dataset.now = 'said';
    const box = $(screen, '.slip');
    box.innerHTML = slipSvg(text, copy.result);
    const big = $(screen, '.big');
    big.style.setProperty('--n', Math.max(...test.was.split(' ').map((x) => x.length)));
    shout(big, test.was);
    box.style.top = `${Math.max(box.offsetTop, big.offsetTop + big.offsetHeight + 16)}px`; // it comes out under the words, however many
    await pace.wait(620);
    box.classList.add('in');
    for (let i = 0; i < 4; i++) { sound.play('effect', { name: 'snap' }); await pace.wait(120); }
    navigator.vibrate?.(20);
    await pace.wait(1500);
    sound.play('effect', { name: 'rip' });
    box.classList.add('off');
    document.body.style.background = '';
    from.peek();
    await pace.wait(420);
    stage.classList.add('open');
    document.body.classList.remove('night');
    sound.play('shrink');
    if (home) sound.bed('meadow', 1, 1.4);
    const away = from.leave(home ? { x: HOME.x - 4, y: -40, w: 170, ay: 0.54 } : BELOW, home ? 1400 : 1000);
    await world.tween(home ? 1150 : 780, () => {});
    rabbit.take(text);
    sound.play('page');
    await away;
    if (home) await pace.wait(500);
  }

  // What is true, in two lines, and the rest for whoever asks why. True if it may really be them.
  async function truth(id, test, did) {
    step('truth');
    sound.bed('cave', 0.4, 2);
    rabbit.feel('curious');
    mole.pose('rest');
    const first = !did && test.hers; // the rock alone: you take three questions home, not your score
    const [ask, ...three] = copy.menu.ask;
    const panel = openPanel(world, copy);
    panel.view((free) => world.look({ x: SEAT.x + 13, y: FLOOR - 50, w: 276 * Math.max(1, 0.5 / (1 - free)), ay: (1 - free) / 2 + 0.02, beside: { x: SEAT.x + 13, w: 205, ay: 0.6 } }, 30));
    const read = panel.step(`<h2>${test.lesson}</h2>${test.show?.(test) ?? ''}${first ? '' : `<p>${test.rule(did)}</p>`}<p>${test.truth}</p>${first ? `<h3>${ask}</h3><ol class="home">${three.map((x) => `<li>${x}</li>`).join('')}</ol>` : ''}
      <details${world.split && world.size.high > 820 ? ' open' : ''}><summary>${copy.why(test.sources.length)}</summary>${test.why.map((p) => `<p>${p}</p>`).join('')}${cite(test.sources, copy)}</details>`, more, plain ? '' : copy.menu.out);
    test.wire?.($(stage, '.panel'), test, still);
    const me = await read;
    panel.close();
    if (!me) await eat();
    return me;
  }

  // What a rabbit does with a paper that is no use.
  async function eat() {
    if (!rabbit.paper) return;
    step('eat');
    const { you } = world;
    world.look({ x: you.x + 14, y: you.y - 44, w: 150, ay: 0.6 }, 40);
    await pace.wait(260);
    const { paper } = rabbit;
    rabbit.feel('alert');
    paper.eating = true;
    for (let i = 1; i <= 4; i++) {
      await pace.wait(150);
      paper.eaten = i / 4;
      sound.play('effect', { name: i % 2 ? 'rip' : 'snap' });
      rabbit.kick({ squash: 1.9, lt: 130 * (i % 2 ? 1 : -1), rt: -120 });
      await pace.wait(150);
    }
    rabbit.paper = null;
    rabbit.feel('happy');
    rabbit.act('laugh');
    await pace.wait(700);
    rabbit.feel('calm');
  }

  /* ---- A whole test ---- */

  // Only the rock: you have not done it yet
  async function trial(id) {
    const test = whole(id);
    const since = performance.now(); // nobody has told the rock to stop
    await exam(id, test);
    return { papers: [null, slips(id, STONE)[1]], really: await truth(id, test), since };
  }

  // From the screen to the paper: you play, and then the rock does, unless it already has. With a link to one test you
  // are up in the grass, and there is a long way down. Gives both papers, when the rock began, and whether it may
  // really be them.
  async function take(id, { first = false, known = false } = {}) {
    const test = whole(id);
    const screen = test.page?.(test, still) ?? page(`<h1>${test.title}<small>${test.sub}</small></h1>${test.lines ? '<h2 class="line" aria-live="polite"></h2>' : ''}
      <div class="foot">${test.ask ? `<h2>${test.ask}</h2>` : ''}<div class="answers">${test.answers.map((x, i) => `<button type="button" value="${i}">${x}</button>`).join('')}</div></div>
      <h2 class="big" aria-live="assertive"></h2><div class="slip"></div>`, 'ask');
    screen.classList.add(id);
    let ready = Promise.resolve();
    if (first) stage.append(screen);
    else {
      screen.style.visibility = 'hidden';
      stage.append(screen);
      ready = new Phone(world, screen, 1).enter(900);
    }
    const played = test.play(screen, test, { still, ready, step });
    await ready;
    document.body.style.background = getComputedStyle(screen).backgroundColor; // on a wide window, from side to side
    if (!screen.contains(document.activeElement)) screen.focus({ preventScroll: true });
    if (first) outdoors(true);
    step(`${id}-ask`);
    const did = await played;
    const [text, hers] = slips(id, did);
    const out = new Phone(world, screen);
    out.inside();
    await printed(screen, out, text, test, first);
    test.off?.();
    if (first) await down();
    const since = performance.now();
    if (test.remark) {
      const say = voice();
      if (first) {
        await say(greeting, 'wave');
        say.hush();
        await moveOver();
        await seat();
        await say(copy.mole.doctor, 'secret');
      }
      await say(test.remark, 'shrug');
      say.end();
    } else if (!known) await exam(id, test);
    await test.after?.({ world, pace, stage, step, copy, still }, test, did);
    return { papers: [text, test.remark ? null : hers], really: await truth(id, test, did), since };
  }
}

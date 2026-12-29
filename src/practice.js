// The place where everything happens: the meadow, the fall, a big hall, a stool and a rock. The story and the class both
// come here. The class also gets its own two tests, which go to a rock in front of everybody.

import { Burrow } from './burrow.js';
import { $, page } from './dom.js';
import { miniDots } from './dots.js';
import { Garden } from './garden.js';
import { C, Spring, at, clamp, ease } from './ink.js';
import { Pace } from './pace.js';
import { cite } from './paper.js';
import { openPanel } from './panel.js';
import { Phone, shout } from './phone.js';
import { ASIDE, BELOW, FLOOR, HOST, SEAT } from './plot.js';
import { RULES, STONE } from './rules.js';
import { cell, offer, slip, slipSvg, stone, stool } from './slip.js';
import { sound } from './sound.js';
import { TESTS } from './tests.js';
import { HOME, newPlace } from './world.js';

export const TALL = 21; // the stool

export function practice({ stage, copy, step, still }) {
  const world = new Burrow(newPlace(stage), { still, chart: copy.chart });
  const { rabbit, mole, den, host } = world;
  world.bare();
  let met = false; // the class already knows the mole
  const pace = new Pace(stage, world);
  // The rock and its papers. `papers` are the ones that stay on it: { text, x, y, turn, k }, all of them springs
  const patient = { x: 0, y: 0, turn: 0, wobble: new Spring(0, 130, 5), pop: new Spring(0, 300, 15), here: false, paper: null, papers: [] };
  const loose = { on: false, x: 0, y: 0, turn: 0 }; // your phone, when it slips out of your paws
  world.practice = true;
  mole.doctor = true;
  Object.assign(den, HOST);
  world.between = (ctx) => {
    at(ctx, SEAT.x, SEAT.y, 0, 1, 1, () => stool(ctx));
    if (!patient.here) return;
    at(ctx, SEAT.x + patient.x, SEAT.y - 37 - patient.y, patient.turn + patient.wobble.value, 1, 1, () => {
      at(ctx, 0, 0, 0, 1.42, 1.42, () => stone(ctx));
      for (const { text, x, y, turn, k } of patient.papers) at(ctx, x.value, y.value, turn.value, k.value, k.value, () => slip(ctx, text));
    });
  };
  world.over = (ctx) => {
    const k = patient.pop.value * 0.52;
    if (patient.paper && k > 0.01) at(ctx, SEAT.x + 2, SEAT.y - 5, 3, k, k, () => slip(ctx, patient.paper));
    if (loose.on) at(ctx, loose.x, loose.y, loose.turn, 0.86, 0.86, () => cell(ctx, still ? 0 : world.clock));
    place.over?.(ctx);
  };
  world.until((ms) => {
    for (const s of [patient.wobble, patient.pop, ...patient.papers.flatMap(({ x, y, turn, k }) => [x, y, turn, k])]) if (still) s.set(s.target); else s.step(ms / 1000);
    return !host.isConnected;
  }, 1e9);

  // The two papers of a test, yours and the rock's, out of the same rule.
  const slips = (id, did) => [did, STONE].map((who) => copy.tests[id].papers[RULES[id](who)]);
  const whole = (id) => ({ ...copy.tests[id], ...TESTS[id] });

  const place = { world, pace, patient, indoors, outdoors, lose, fall, seat, moveOver, hop, eat, play, take, whole, slips, rehearse, first: [] };
  return place;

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

  // What comes later, painted once behind the first picture: the way down, the hall in the dark and with the light on
  function rehearse() {
    const down = (dark, light) => put([[world.hole, 1], [world.dark, dark], [world.warm, 1 - dark], [world.light, light], [den.rise, 1]]);
    const hall = (dark) => () => {
      down(dark, 60);
      world.cut(BELOW);
      Object.assign(world.you, { x: ASIDE, y: FLOOR });
      Object.assign(patient, { here: true, papers: [{ text: copy.tests.dots.papers.maybe, ...Object.fromEntries(['x', 'y', 'turn', 'k'].map((k) => [k, new Spring(k === 'k' ? 0.4 : 0)])) }] });
      place.over = (ctx) => { offer(ctx, null, true); miniDots(ctx, 1); };
      return () => { Object.assign(patient, { here: false, papers: [] }); place.over = null; };
    };
    const shaft = () => {
      down(0.4, 90);
      world.cut({ x: HOME.x, y: 130, w: 172, ay: 0.46 });
      Object.assign(world.you, { y: 110, spin: 7 });
      Object.assign(loose, { on: true, x: HOME.x, y: 80, turn: 20 });
      return () => { loose.on = false; };
    };
    return world.rehearse([shaft, hall(0), hall(0.7), ...place.first]); // and whatever others have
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
    patient.papers = [];
    patient.pop.set(0);
  }

  // The phone slips out of its paws, and stays in the grass with somebody in it, still writing
  function lose() {
    const { x, y } = world.phone;
    world.showPhone = false;
    loose.on = true;
    return world.tween(430, (k) => Object.assign(loose, { x: x + (HOME.x - 32 - x) * k, y: y + (-13 - y) * k * k - Math.sin(k * Math.PI) * 12, turn: -14 * ease(k) }));
  }

  // The ground opens. `black`: down there nobody has turned the lights on, and there is nothing to see on the way
  async function fall(black) {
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
      await pace.wait(110);
    }
    await pace.wait(120);
    for (const claw of Object.values(world.claws)) Object.assign(claw, { target: 0, force: 200, brake: 24 });
    sound.play('open');
    sound.bed('meadow', 0, 0.8);
    sound.bed('wind', 1, 0.2);
    world.hole.target = 1;
    world.light.set(120);
    world.shake = 0.8;
    world.burst(HOME.x, 6, 26, { size: 4.4, push: 70, up: 60, colours: [C.grass, C.soil[0], C.soil[1], C.grassDark] });
    navigator.vibrate?.([60, 40, 90]);
    you.where = 'air';
    const end = SEAT.y - TALL;
    if (still) { you.y = end; world.look(BELOW); } else {
      // There is no ground, and for a moment it doesn't know
      let hang = 0;
      rabbit.feel('hanging');
      await world.until((ms) => {
        hang += ms / 300;
        loose.x += ms * 0.02; // the phone does
        loose.y -= ms * 0.07 * (1 - hang);
        loose.turn += ms * 0.08;
        return hang >= 1;
      });
      rabbit.feel('falling');
      rabbit.kick({ lt: 300, rt: -300 });
      await world.until((ms) => {
        const dt = ms / 1000;
        you.vy = Math.min(560, you.vy + 760 * dt);
        you.y = Math.min(end, you.y + you.vy * dt);
        you.spin = Math.sin(you.y / 55) * 9;
        rabbit.n.squash.target = Math.min(0.24, you.vy / 1700);
        loose.y += you.vy * 0.8 * dt;
        loose.x += 9 * dt;
        loose.turn += 105 * dt;
        if (black && you.y > 200) black();
        if (you.y > 150) { world.dark.target = 0.8; world.light.target = 60; }
        world.look({ x: HOME.x, y: you.y + 20, w: 172, ay: 0.46 }, 110);
        return you.y >= end;
      });
    }
    loose.on = false;
    if (black) black();
    Object.assign(you, { spin: 0, vy: 0, x: black ? ASIDE : SEAT.x, y: black ? FLOOR : end });
    rabbit.n.squash.target = 0;
    if (!still) { rabbit.kick({ squash: -5.5, lt: -420, rt: 420 }); world.shake = 0.9; }
    world.burst(you.x, FLOOR, 16, { size: 3.4, push: 90, up: 70 });
    navigator.vibrate?.(80);
    sound.bed('wind', 0, 0.1);
    sound.bed('cave', 1, 1.5);
    sound.play('land');
    rabbit.feel('dizzy');
    world.look(BELOW, 20);
    if (black) return;
    // The lamps go on by themselves, one after another
    await pace.wait(260);
    world.dark.target = 0;
    world.warm.target = 1;
    sound.play('seeing');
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

  // From one place to another, in as many hops as it takes
  async function hop(x, y = FLOOR, high = 24) {
    const { you } = world;
    const from = { x: you.x, y: you.y };
    const many = Math.max(1, Math.round(Math.abs(x - from.x) / 95));
    if (still) { Object.assign(you, { x, y }); return; }
    if (Math.abs(x - from.x) + Math.abs(y - from.y) < 2) return;
    for (let i = 0; i < many; i++) {
      rabbit.kick({ squash: 2.4, lt: 160, rt: -160 });
      sound.play('rise');
      const [a, b] = [i / many, (i + 1) / many];
      await world.tween(many > 1 ? 330 : 430, (t) => {
        const k = a + (b - a) * ease(t);
        you.x = from.x + (x - from.x) * k;
        you.y = from.y + (y - from.y) * k - Math.sin(t * Math.PI) * high;
      });
      rabbit.kick({ squash: 2.6, lt: -200, rt: 200 });
      sound.play('land');
    }
    Object.assign(you, { x, y });
  }

  // Out of the way: there is somebody waiting.
  function moveOver() { return hop(ASIDE); }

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

  // For a class: the same test, for a rock.
  async function exam(id, test) {
    step('stone');
    const say = voice();
    const { mole: words } = copy;
    world.look(BELOW, 26);
    patient.pop.target = 0;
    rabbit.n.turn.target = 0.8;
    if (!patient.here) await seat();
    if (world.you.x !== ASIDE) await moveOver();
    if (!met) {
      met = true;
      await say(words.doctor, 'wave');
      await say(words.rock, 'point');
    }
    rabbit.feel('curious');
    mole.holding = test.holding ? (ctx) => test.holding(ctx, world.clock) : null;
    await say(test.exam[0], test.holding ? 'show' : 'point');
    const after = await test.during?.({ host, pace, world, patient, still, say, mole }, test);
    await say(test.exam[1]);
    await pace.wait(600); // it takes its time. It is a rock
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
    rabbit.feel('alert');
    rabbit.act('gasp');
    world.look({ x: SEAT.x + 14, y: FLOOR, w: 250, ay: 0.72, beside: { x: SEAT.x + 14, w: 165, ay: 0.7 } }, 40); // close enough to read it
    say.hush();
    await pace.wait(900);
    // A rock can't have that
    await say(test.cant, 'think');
    rabbit.act('nod');
    await say(words.bad, 'shrug');
    say.end();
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

  // For a class: what is true, in two lines, and the rest for whoever asks why.
  async function truth(id, test, did) {
    step('truth');
    sound.bed('cave', 0.4, 2);
    rabbit.feel('curious');
    mole.pose('rest');
    const panel = openPanel(world, copy);
    panel.view((free) => world.look({ x: SEAT.x + 13, y: FLOOR - 50, w: 276 * Math.max(1, 0.5 / (1 - free)), ay: (1 - free) / 2 + 0.02, beside: { x: SEAT.x + 13, w: 205, ay: 0.6 } }, 30));
    await panel.step(`<h2>${test.lesson}</h2><p>${test.rule(did)}</p><p>${test.truth}</p>
      <details${world.split && world.size.high > 820 ? ' open' : ''}><summary>${copy.why(test.sources.length)}</summary>${test.why.map((p) => `<p>${p}</p>`).join('')}${cite(test.sources, copy)}</details>`, copy.next);
    panel.close();
    await eat();
  }

  // What a rabbit does with a paper that is no use. `wide`: it has company, and its mouth stays full
  async function eat(wide) {
    if (!rabbit.paper) return;
    step('eat');
    const { you } = world;
    world.look({ x: you.x + 8, y: you.y - 38, w: 124, ay: 0.58 }, 60);
    const { paper } = rabbit;
    rabbit.feel('alert');
    paper.eating = true; // first of all, a mouth that big
    await pace.wait(330);
    for (let i = 1; i <= 4; i++) { // a row, and back along the next one
      paper.eaten = i / 4;
      sound.play('effect', { name: 'munch' });
      rabbit.kick({ squash: 1.9, lt: 90 * (i % 2 ? 1 : -1), rt: -80 });
      await pace.wait(245);
      if (i < 4) sound.play('effect', { name: 'row' });
      await pace.wait(30);
    }
    rabbit.paper = null;
    rabbit.feel('calm');
    if (wide) return rabbit.act('stuffed'); // somebody has heard it
    await pace.wait(300);
    sound.play('effect', { name: 'gulp' });
    setTimeout(() => sound.play('effect', { name: 'hic' }), still ? 0 : 580); // on its way to the next thing
  }

  /* ---- A game ---- */

  // From the screen to the paper in the rabbit's hands. `first`: you came with a link, and you are up in the grass.
  // `spot`: the thing in the hall where the game is. Gives what you did, and what the test says about it
  async function play(id, { first = false, spot } = {}) {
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
      ready = new Phone(world, screen, { turned: 1, spot }).enter(900);
    }
    const played = test.play(screen, test, { still, ready, step });
    await ready;
    if (first) document.body.style.background = getComputedStyle(screen).backgroundColor;
    if (!screen.contains(document.activeElement)) screen.focus({ preventScroll: true });
    if (first) outdoors(true);
    step(`${id}-ask`);
    const did = await played;
    const [text, hers] = slips(id, did);
    const out = new Phone(world, screen, { spot });
    out.inside();
    await printed(screen, out, text, test, first);
    test.off?.();
    return { did, text, hers };
  }

  // For a class: you play, the rock takes the same test, and then what is true.
  async function take(id) {
    const test = whole(id);
    const { did } = await play(id);
    await exam(id, test);
    await truth(id, test, did);
  }
}

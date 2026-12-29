// The practice: a mole who is not a doctor, a stool, and whoever is sitting on it. The visit and the class both come
// here. You do a test everybody shares, a slip of paper comes out, and then a stone gets the same test.

import { Burrow } from './burrow.js';
import { $, opened, page, sender } from './dom.js';
import { C, Spring, at, clamp, ease } from './ink.js';
import { Pace } from './pace.js';
import { cite, openPanel } from './panel.js';
import { Phone, shout } from './phone.js';
import { BELOW, DEN, FLOOR, SEAT } from './plot.js';
import { RULES, STONE } from './rules.js';
import { answer } from './send.js';
import { slip, slipSvg, stone, stool } from './slip.js';
import { sound } from './sound.js';
import { TESTS } from './tests.js';
import { Turn } from './turn.js';
import { HOME, newPlace } from './world.js';

const ASIDE = DEN.x - 27; // where the last patient waits

// `plain` is for a class: no pictures to send, and nobody leaves halfway.
export function practice({ stage, copy, step, avatar, still, plain }) {
  const world = new Burrow(newPlace(stage), { still, chart: copy.chart });
  const { rabbit, mole, den, host } = world;
  world.bare();
  const pace = new Pace(stage, world);
  const patient = { x: 0, y: 0, turn: 0, wobble: new Spring(0, 130, 5), pop: new Spring(0, 300, 15), size: 0.36, x0: 2, y0: -9, here: false, paper: null };
  world.practice = true;
  mole.doctor = true;
  world.between = (ctx) => at(ctx, SEAT.x, SEAT.y, 0, 1, 1, () => {
    stool(ctx);
    if (patient.here) at(ctx, patient.x, -37 - patient.y, patient.turn + patient.wobble.value, 1.42, 1.42, () => stone(ctx));
  });
  world.over = (ctx) => {
    const k = patient.pop.value * patient.size;
    if (patient.paper && k > 0.01) at(ctx, SEAT.x + patient.x0, SEAT.y + patient.y0, 4, k, k, () => slip(ctx, patient.paper));
  };

  world.until((ms) => { for (const s of [patient.wobble, patient.pop]) s.step(ms / 1000); return !host.isConnected; }, 1e9);

  // The two papers of a test, yours and the stone's, out of the same rule.
  const slips = (id, did) => [did, STONE].map((who) => copy.tests[id].papers[RULES[id](who)]);

  return { world, pace, indoors, show, give, take };

  function furnish() {
    Object.assign(den, { x: DEN.x + 6, y: DEN.y + 50, s: 0.62, floor: { y: DEN.y + 56, get colour() { return world.warm.value > 0.5 ? '#3a7f62' : '#143a33'; } }, room: { ...DEN, k: 3 } });
  }

  function put(values) { for (const [spring, value] of values) { spring.set(value); spring.target = value; } }

  // Down in the practice, with the lamps on and everybody in place.
  function indoors() {
    stage.classList.add('open');
    document.body.classList.remove('night');
    furnish();
    Object.assign(world.you, { x: ASIDE, y: FLOOR, where: 'air' });
    put([[world.hole, 1], [world.dark, 0], [world.warm, 1], [world.light, 200], [den.rise, 1]]);
    world.showPhone = true;
    patient.here = true;
    world.cut(BELOW);
  }

  // Up in the grass, with a phone, as if there was nothing down there.
  function outdoors() {
    stage.classList.remove('open');
    document.body.classList.add('night');
    Object.assign(world.you, { x: HOME.x, y: HOME.y + 2, vy: 0, where: 'grass', spin: 0 });
    put([[world.hole, 0], [world.dark, 0], [world.warm, 0], [world.light, 30], [den.rise, 0]]);
    world.showPhone = false;
    patient.here = false;
    patient.paper = null;
    patient.pop.set(0);
  }

  // For the cover: which one is the stone, and its paper bigger and lower, to read it from there
  function show() {
    Object.assign(patient, { size: 0.47, x0: 9, y0: 6 });
    const off = world.label({ text: copy.rock, x: SEAT.x + 43, y: SEAT.y + 17, size: 13, colour: C.cream, back: C.ink, arrow: 'M5 -13Q5 -27 -5 -35M-5.500 -26.500L-6 -36L3 -33.500' });
    return () => { off(); Object.assign(patient, { size: 0.36, x0: 2, y0: -9 }); };
  }

  // The stone gets what the rule of that test says. Without a test, nothing
  function give(id) {
    if (!id) { patient.pop.target = 0; return; }
    drop(slips(id, STONE)[1]);
    rabbit.kick({ lt: -260, rt: 260 });
  }

  function drop(paper) {
    patient.paper = paper;
    Object.assign(patient.pop, { value: 1.5, target: 1 });
    patient.wobble.speed = 90;
  }

  function voice() {
    const speech = document.createElement('p');
    speech.className = 'speech';
    speech.setAttribute('aria-live', 'polite');
    host.append(speech);
    const say = (text) => {
      speech.classList.toggle('long', text.length > 24);
      shout(speech, text);
      const long = sound.play('speak', { text }) ?? 0;
      return pace.wait(Math.max(700 + text.length * 34, long * 1000 + 120));
    };
    say.near = () => speech.classList.add('near');
    say.hush = () => { speech.classList.remove('in'); speech.textContent = ''; };
    say.end = () => speech.remove();
    return say;
  }

  // Out of the way: there is somebody waiting.
  async function moveOver() {
    const { you } = world;
    const from = you.x;
    if (!still) {
      rabbit.kick({ squash: 2.4, lt: 160, rt: -160 });
      sound.play('rise');
      await world.tween(340, (t) => {
        you.x = from + (ASIDE - from) * ease(t);
        you.y = FLOOR - Math.sin(t * Math.PI) * 17;
      });
      rabbit.kick({ squash: 2.6, lt: -200, rt: 200 });
      sound.play('land');
    }
    Object.assign(you, { x: ASIDE, y: FLOOR });
  }

  // The stone comes in by itself. Nobody finds that strange.
  async function seat() {
    patient.here = true;
    const thud = () => { sound.play('effect', { name: 'thud' }); world.burst(SEAT.x + patient.x, SEAT.y, 4, { size: 2, push: 40, up: 40 }); };
    if (still) { patient.x = patient.y = patient.turn = 0; thud(); return; }
    let landed = 0;
    await world.tween(1050, (t) => {
      const hop = Math.min(2, Math.floor(t * 3));
      if (hop > landed) { landed = hop; thud(); }
      patient.x = 104 * (1 - t);
      patient.y = Math.abs(Math.sin(t * Math.PI * 3)) * (hop === 2 ? 40 : 24) - 22 * (1 - ease(clamp((t - 0.66) / 0.2, 0, 1)));
      patient.turn = -330 * (1 - t);
    });
    Object.assign(patient, { x: 0, y: 0, turn: 0 });
    patient.wobble.speed = 150;
    thud();
    world.shake = 0.35;
    rabbit.kick({ squash: 1.6, lt: 200, rt: -200 });
    navigator.vibrate?.(30);
  }

  function lights(on) {
    world.dark.target = on ? 0 : 1;
    world.warm.target = on ? 1 : 0;
    world.light.target = 200;
  }

  // The same test, for the next one.
  async function exam({ hold, lines: [look, ask, none], paper, last, during, answer, itself }) {
    step('stone');
    const { n } = mole;
    const say = voice();
    const yours = plain ? null : new Turn(host, copy.turn.label); // you call it in, and you answer for it
    world.look(BELOW, 26);
    lights(false);
    if (!patient.here) {
      n.lean.target = 8;
      n.mouth.target = 1;
      if (yours) {
        say(copy.mole.both);
        await yours.ask([copy.turn.next], '', 7000);
      }
      const called = say(copy.mole.next);
      await pace.wait(260);
      await Promise.all([plain && called, moveOver().then(seat)]);
    }
    rabbit.feel('curious');
    patient.pop.target = 0;
    mole.holding = hold;
    n.reach.target = hold ? 0.27 : 0;
    n.right.target = hold ? 0.95 : 0;
    n.lean.target = 5;
    n.noseX.target = 0.7;
    n.mouth.target = 0.4;
    if (yours && itself) mole.n.mouth.target = 0.4;
    else {
      await say(look);
      await pace.wait(420);
    }
    const after = await during?.({ host, pace, world, patient, still, say, yours });
    if (yours && answer) await answer({ say, yours, pace });
    else {
      await say(ask);
      await pace.wait(during ? 450 : 850); // it takes its time. It is a stone
    }
    after?.();
    yours?.end();
    n.mouth.target = 0.9;
    await say(none);
    // And out comes its slip
    mole.holding = (ctx) => slip(ctx, paper);
    n.reach.target = 0.52;
    n.right.target = 0.66;
    await pace.wait(420);
    n.right.target = 0.1;
    n.right.speed = still ? 0 : -9;
    await pace.wait(150);
    mole.holding = null;
    drop(paper);
    sound.play('effect', { name: 'snap' });
    navigator.vibrate?.(20);
    world.look({ x: SEAT.x - 6, y: SEAT.y - 30, w: 142, ay: 0.68, beside: { w: 120, ay: 0.66 } }, 60); // close enough to read it
    say.near();
    n.right.target = 0;
    n.reach.target = 0;
    n.lean.target = 2;
    n.noseX.target = 0;
    rabbit.feel('alert');
    rabbit.kick({ lt: -260, rt: 260 });
    await say(last);
    await pace.wait(500);
    say.end();
  }

  /* ---- Down ---- */

  async function fall() {
    step('fall');
    const crumbs = { size: 2.6, push: 50, up: 110, colours: [C.grass, C.soil[0], C.grassDark] };
    world.shake = 0.5;
    navigator.vibrate?.([40, 60, 40]);
    world.burst(HOME.x - 34, -4, 7, { ...crumbs, up: 90 });
    await pace.wait(260);
    for (const [side, claw] of [[-34, world.claws.left], [34, world.claws.right]]) {
      sound.play('claw');
      claw.target = 1;
      world.burst(HOME.x + side, -4, 9, crumbs);
      await pace.wait(200);
    }
    rabbit.feel('curious');
    await pace.wait(380);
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
    const { you } = world;
    you.where = 'air';
    if (still) { you.y = FLOOR; world.dark.target = 1; world.light.target = 34; world.look(BELOW); } else {
      rabbit.kick({ lt: 300, rt: -300 });
      await world.until((ms) => {
        const dt = ms / 1000;
        you.vy += 560 * dt;
        you.y = Math.min(FLOOR, you.y + you.vy * dt);
        you.spin = Math.sin(you.y / 55) * 7;
        rabbit.n.squash.target = Math.min(0.16, you.vy / 3200);
        if (you.y > 150) { world.dark.target = 1; world.light.target = 34; }
        world.look({ x: DEN.x, y: you.y + 26, w: 128, ay: 0.46 }, 110);
        return you.y >= FLOOR;
      });
    }
    Object.assign(you, { spin: 0, x: DEN.x - 20 });
    rabbit.n.squash.target = 0;
    if (!still) { rabbit.kick({ squash: -5.5, lt: -420, rt: 420 }); world.shake = 1; }
    world.burst(you.x, FLOOR, 16, { size: 3.4, push: 90, up: 70 });
    navigator.vibrate?.(80);
    sound.bed('wind', 0, 0.1);
    sound.bed('cave', 1, 1.5);
    sound.play('land');
    rabbit.feel('glued');
    world.look(BELOW, 26);
  }

  // Whoever is down here is very polite, and has never seen anybody.
  async function meet() {
    step('mole');
    furnish();
    const { n } = mole;
    const say = voice();
    await pace.wait(150);
    sound.play('sniff');
    den.rise.target = 0.7;
    n.lean.target = 7;
    n.noseX.target = 0.6;
    world.light.target = 52;
    await pace.wait(250);
    sound.play('rise');
    // It says hello to the wrong side
    den.rise.target = 1;
    world.light.target = 200;
    n.mouth.target = 0.8;
    n.left.target = 0.7;
    n.lean.target = 9;
    mole.kick({ lean: 60 });
    const { mole: words } = copy;
    if (plain) await say(words.hello); // in a visit it says who it is while you call the stone
    n.left.target = 0;
    n.lean.target = -6;
    n.noseX.target = -0.5;
    n.mouth.target = 0.3;
    if (plain) await say(words.doctor);
    n.lean.target = -2;
    say.end();
  }

  /* ---- The slip ---- */

  // It comes out of the phone, line by line, and ends in the hands of whoever was holding it. The first time, up
  // in the grass.
  async function printed(screen, from, text, words, home) {
    step('slip');
    screen.dataset.now = 'said';
    const box = $(screen, '.slip');
    box.innerHTML = slipSvg(text, copy.result);
    if (words) shout($(screen, '.big'), words);
    await pace.wait(words ? 700 : 120);
    box.classList.add('in');
    for (let i = 0; i < 4; i++) { sound.play('effect', { name: 'snap' }); await pace.wait(120); }
    navigator.vibrate?.(20);
    await pace.wait(1200);
    sound.play('effect', { name: 'rip' });
    box.classList.add('off');
    from.peek();
    await pace.wait(480);
    stage.classList.add('open');
    document.body.classList.remove('night');
    sound.play('shrink');
    if (home) sound.bed('meadow', 1, 1.4);
    const away = from.leave(home ? { x: HOME.x - 4, y: -26, w: 104, ay: 0.54 } : BELOW, home ? 1500 : 1100);
    await world.tween(home ? 1250 : 850, () => {});
    rabbit.take(text);
    rabbit.feel('bored');
    sound.play('page');
    await away;
    if (!home) return;
    const off = world.label({ text: copy.you, x: HOME.x + 23, y: -66, size: 17, colour: C.cream, back: C.ink, arrow: 'M4 4Q3 13 -8 14M-3.500 9.500L-8.500 14L-2.500 17.500' });
    await pace.wait(600);
    off();
  }

  // What is true, in two lines, and the rest for whoever asks why. True if it may really be them.
  async function truth(id, test, title, rule) {
    step('truth');
    sound.bed('cave', 0.4, 2);
    lights(true);
    rabbit.feel('curious');
    const panel = openPanel(world, copy);
    panel.view((free) => world.look({ x: DEN.x + 4, y: DEN.y + 22, w: 232, ay: (1 - free) / 2, beside: { w: 196 } }, 14));
    const read = panel.step(`<h2>${title}</h2>${test.show?.(test) ?? ''}<p>${rule}</p><p>${test.truth}</p>
      <details${world.split && world.size.high > 820 ? ' open' : ''}><summary>${copy.why(test.sources.length)}</summary>${test.why.map((p) => `<p>${p}</p>`).join('')}${cite(test.sources, copy)}</details>`, copy.eat, plain ? '' : copy.file.out, plain ? '' : `<button class="send" type="button">${copy.send.button}</button>`);
    test.wire?.($(stage, '.panel'), test, still);
    stage.querySelector('.panel .send')?.addEventListener('click', () => answer({ stage, copy, id }));
    const me = await read;
    panel.close();
    if (!me) await eat();
    return me;
  }

  // What a rabbit does with a paper that is no use.
  async function eat() {
    step('eat');
    const { you } = world;
    world.look({ x: you.x + 14, y: you.y - 34, w: 150, ay: 0.6 }, 40);
    await pace.wait(300);
    const { paper } = rabbit;
    rabbit.feel('alert');
    paper.eating = true;
    for (let i = 1; i <= 4; i++) {
      await pace.wait(170);
      paper.eaten = i / 4;
      sound.play('effect', { name: i % 2 ? 'rip' : 'snap' });
      rabbit.kick({ squash: 1.9, lt: 130 * (i % 2 ? 1 : -1), rt: -120 });
      world.burst(you.x - 5, you.y - 33, 4, { size: 1.8, push: 34, up: 26, floor: you.y + 1, colours: ['#fffaf0', '#f3e6c8', C.lie] });
      await pace.wait(170);
    }
    rabbit.paper = null;
    rabbit.lookUp(true);
    rabbit.kick({ squash: 2.2, lt: 280, rt: -280 });
    await pace.wait(650);
    rabbit.lookUp(false);
  }

  /* ---- The other tests ---- */

  /* ---- A whole test ---- */

  // From the screen to the paper: you do it, and then the stone does. The first one is taken up in the grass, and there
  // is a long way down. Gives both papers, when the stone began, and
  // whether it may really be them.
  async function take(id, first = false) {
    const test = { ...copy.tests[id], ...TESTS[id] };
    const screen = test.page?.(test, still) ?? page(`<div class="by"></div>
      <h1>${test.title}<small>${test.sub}</small></h1>${test.lines ? '<h2 class="line" aria-live="polite"></h2>' : ''}
      <div class="foot">${test.ask ? `<h2>${test.ask}</h2>` : ''}<div class="answers">${test.answers.map((x, i) => `<button type="button" value="${i}">${x}</button>`).join('')}</div></div>
      <h2 class="big" aria-live="assertive"></h2><div class="slip"></div>`, 'ask');
    screen.classList.add(id);
    $(screen, '.by').append(...sender(copy, avatar));
    let ready;
    if (first) {
      stage.append(screen);
      ready = opened(screen);
    } else {
      screen.style.visibility = 'hidden';
      stage.append(screen);
      ready = new Phone(world, screen, 1).enter(900);
    }
    const played = test.play(screen, test, { still, ready, step });
    await ready;
    if (!screen.contains(document.activeElement)) screen.focus({ preventScroll: true });
    if (first) outdoors();
    step(`${id}-ask`);
    const did = await played;
    const [text, hers] = slips(id, did);
    const out = new Phone(world, screen);
    if (!first) put([[world.dark, 1], [world.warm, 0]]);
    out.inside();
    await printed(screen, out, text, test.aloud?.(test, did), first);
    test.off?.();
    if (first) { await fall(); await meet(); }
    const same = text === hers;
    const since = performance.now(); // nobody has told the stone to stop
    await exam({ hold: test.holding && ((ctx) => test.holding(ctx, world.clock)), lines: test.exam, paper: hers, last: same ? test.same : test.unlike ?? test.same, during: test.during && ((room) => test.during(room, test)), answer: test.answer && ((room) => test.answer(room, test)), itself: test.itself });
    await test.after?.({ world, pace, stage, step, copy }, test, did);
    const really = await truth(id, test, same ? test.lesson : test.odd ?? test.lesson, test.rule(did));
    return { papers: [text, hers], really, since };
  }
}

// What happens down there. You fall into the dark, somebody very polite gives you a test and a paper, and then the light
// goes on: he has been giving his tests to a rock, and he is sure that it is you.

import { stopwatch } from './breath.js';
import { chat } from './chat.js';
import { inTheDark } from './dark.js';
import { wait } from './dom.js';
import { miniDots } from './dots.js';
import { C, Spring, at, clamp, ease } from './ink.js';
import { hand } from './mole.js';
import { Paper, cite } from './paper.js';
import { ASIDE, BELOW, FLOOR, SEAT } from './plot.js';
import { TALL } from './practice.js';
import { RULES, STONE } from './rules.js';
import { slip, stone } from './slip.js';
import { sound } from './sound.js';
import { HOME } from './world.js';
import { yours } from './yours.js';

// Where each paper stays on the rock: from its middle, how it is turned
const PLACES = [[-22, 9, -11], [21, 3, 9], [1, 21, -3]];
const PATIENCE = 12000; // if nobody shouts, the rabbit does

export function below({ place, words, stage, copy, step, still }) {
  const { world, pace, patient } = place;
  const { rabbit, mole, den } = world;
  const t = copy.story;
  const own = yours({ place, words, stage, copy, step });
  const friend = chat({ place, words, stage, copy, step, still });
  let quiet;
  let last = {}; // the words of the end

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
  const stones = (id) => copy.tests[id].papers[RULES[id](STONE)];
  const inHands = () => ({ x: world.you.x, y: world.you.y - 7.5, w: 48 });
  // Everybody looks at a paper, and the light is only there
  const lit = (on) => { rabbit.lookUp(on); world.dark.target = on ? 0.55 : 0; world.light.target = on ? 60 : 200; if (on) mole.talking = false; };

  // The dark is ready before you fall into it
  let dark = null;
  const ready = () => { dark ??= inTheDark({ stage, place, words, copy, step, still, says }); };

  return { ready, story, ending, again, says, stick, stones, read, up, down };

  /* ---- The dark, the light and the rock ---- */

  async function story() {
    ready();
    const night = dark;
    await place.fall(night.begin);
    night.begin();
    const { gone, paper } = await night.play();

    /* ---- Only you ---- */
    step('hall');
    place.indoors();
    patient.papers = [];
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
    mole.holding = (ctx) => miniDots(ctx, world.clock);
    mole.pose('show');
    await night.out();

    /* ---- And him, doing the same test to somebody else ---- */
    world.dark.target = 0;
    world.warm.target = 1;
    sound.play('seeing');
    sound.bed('cave', 1, 1.5);
    world.look(BELOW, 13);
    rabbit.n.turn.target = 0.85;
    await pace.wait(400);
    step('rock');
    says(t.rock);
    const cry = words.answers([t.thats], { patience: PATIENCE });
    await pace.wait(1000);
    rabbit.act('doubt');
    mole.pose('think');
    mole.holding = null;
    const stuck = stick(stones('dots')); // the same paper as yours
    await pace.wait(350);
    rabbit.act('gasp');
    await cry;
    await stuck;

    /* ---- A rock? ---- */
    step('knock');
    words.hush();
    rabbit.act('point');
    mole.pose('pat');
    for (const ms of [60, 230]) {
      await pace.wait(ms);
      sound.play('effect', { name: 'toc' });
      patient.wobble.speed = 70;
      navigator.vibrate?.(14);
    }
    await pace.wait(260);
    mole.pose('oops');
    world.shake = 0.3;
    await says(t.blind);
    await pace.wait(200);

    /* ---- Your turn: you know what a rock does ---- */
    step('lungs');
    mole.holding = stopwatch;
    says(t.lungs, { pose: 'show' });
    const fails = await words.answers(t.lung, { patience: PATIENCE });
    words.hush();
    step('ticking');
    for (let i = 0; i < 4; i++) { sound.play('effect', { name: 'tick' }); await pace.wait(170); }
    mole.holding = null;
    mole.pose('think');
    const second = stick(stones('breath')).then(() => mole.pose('cheer')); // his hands stay out of the way of the paper
    await pace.wait(300);
    step('perfect');
    rabbit.act('laugh');
    says(t.perfect[fails ? 1 : 0], { small: t.danger });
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
    const next = () => { // he takes off the mirror while you chew
      world.look({ ...BELOW, x: BELOW.x + 30, w: 214 }, 16);
      mole.pose('doff');
    };
    await read({ text: paper, html: truth(), button: t.eat, link: t.real, meanwhile: next });

    /* ---- Somebody else needs you ---- */
    const tries = await friend();

    /* ---- And you? He has just seen how it is done ---- */
    step('how');
    says(t.how, { pose: 'think', small: t.secret });
    const how = await words.answers(t.hows, { patience: PATIENCE });
    mole.pose(how === 0 ? 'cheer' : 'open');
    rabbit.act(how === 0 ? 'nod' : 'doubt');
    if (how === 0) {
      says(t.well);
      await pace.wait(1000);
      return { gone, tries };
    }
    // If you are not that well, you can tell somebody
    let [line, links] = how ? [t.soso, [t.who]] : [t.free, []];
    for (;;) {
      says(line);
      if (await words.answers([t.up], { links }) !== 1) break;
      lit(true);
      rabbit.feel('curious'); // it listens
      await own.write({ from: inHands(), done: copy.sheet.store });
      lit(false);
      rabbit.feel('calm');
      step('how');
      [line, links] = [t.about, []];
    }
    return { gone, tries };
  }

  // The back of your paper: little to read, and how we know it one touch away
  function truth() {
    const { tests: { dots, breath }, sheet: s } = copy;
    const sources = [...dots.sources, breath.sentBy];
    return `<h2>${dots.lesson}</h2><p>${s.no} <b>${s.yes}</b></p><details><summary>${copy.why(sources.length)}</summary>${dots.why.map((p) => `<p>${p}</p>`).join('')}<p><b>${breath.kind}.</b> ${breath.truth}</p>${cite(sources, copy)}</details>`;
  }

  /* ---- A paper, both sides ---- */

  // Out of the rabbit's hands, over, and down its throat. `front`: it stays a moment on the side that you know.
  // `link`: something else to ask before you eat it
  async function read({ text, html, button, link, front, meanwhile }) {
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
    let wrote = false; // your own: that one isn't eaten
    while (!wrote && await words.answers([button], { links: link ? [link] : [] }) === 1) {
      await own.write({ paper, attention: true, done: copy.sheet.eat });
      wrote = true;
    }
    lit(false);
    words.hush();
    if (!wrote) await paper.back(inHands());
    rabbit.take(text);
    meanwhile?.();
    const eating = place.eat(Boolean(meanwhile)); // somebody else is doing something: not so close
    await (meanwhile ? pace.wait(900) : eating); // and he can talk while you chew
  }

  /* ---- Up and down ---- */

  // The way out: up the light. The rock comes too
  async function up(view) {
    step('up');
    words.hide();
    const { you } = world;
    if (Math.abs(you.x - SEAT.x) > 2) await place.hop(SEAT.x, FLOOR - TALL, 34);
    mole.pose('cheer');
    rabbit.feel('happy');
    sound.bed('cave', 0, 1);
    sound.play('shrink');
    const from = { ...you };
    const land = HOME.x - 58;
    rabbit.kick({ squash: 5, lt: 300, rt: -300 });
    await world.tween(1500, (k) => {
      const e = ease(k);
      you.y = from.y + (-70 - from.y) * e;
      you.spin = Math.sin(k * 9) * 7;
      world.look({ x: HOME.x, y: you.y + 10, w: 200, ay: 0.46 }, 90);
    });
    sound.bed('meadow', 1, 1);
    world.look(view, 14);
    await world.tween(520, (k) => { you.x = HOME.x + (land - HOME.x) * k; you.y = -70 + 72 * k * k; you.spin = -20 * (1 - k); });
    Object.assign(you, { x: land, y: 2, spin: 0, where: 'grass' });
    rabbit.kick({ squash: -4, lt: -300, rt: 300 });
    sound.play('land');
    world.burst(land, -2, 8, { size: 2.6, push: 60, up: 80, colours: [C.grass, C.grassDark] });
    // And somebody else, thrown from below
    const rock = { x: HOME.x, y: 40, turn: 0, papers: [...patient.papers] };
    place.over = (ctx) => at(ctx, rock.x, rock.y, rock.turn, 1, 1, () => {
      at(ctx, 0, 0, 0, 1.2, 1.2, () => stone(ctx));
      for (const { text, x, y, turn, k } of rock.papers) at(ctx, x.value * 0.85, y.value * 0.85, turn.value, k.value * 0.85, k.value * 0.85, () => slip(ctx, text));
    });
    patient.here = false;
    words.hide(false);
    await world.tween(760, (k) => { rock.x = HOME.x + 62 * k; rock.y = 30 - 46 * k - Math.sin(k * Math.PI) * 96; rock.turn = 360 * k; });
    Object.assign(rock, { x: HOME.x + 62, y: -15, turn: 0 });
    sound.play('effect', { name: 'thud' });
    world.shake = 0.4;
    rabbit.act('hop');
    // Somebody says goodbye
    const bye = { up: new Spring(0, 150, 13) };
    bye.up.target = 1;
    world.sprout = (ctx) => at(ctx, HOME.x, 26 - bye.up.value * 34, still ? 0 : Math.sin(world.clock * 9) * 11, 0.3, 0.3, () => hand(ctx, 0.4));
    world.until((ms) => { if (still) bye.up.set(1); else bye.up.step(ms / 1000); return !world.alive; }, Infinity);
  }

  // Down again, with the lights on
  async function down() {
    words.hide();
    const { you } = world;
    world.sprout = null;
    setTimeout(() => { words.hush(); words.page.classList.remove('deep'); }, 300);
    await world.tween(420, (k) => { you.x = HOME.x - 58 + 58 * k; you.y = 2 - Math.sin(k * Math.PI) * 34; });
    place.over = null;
    Object.assign(patient, { here: true, x: 0, y: 0, turn: 0, papers: [] });
    den.rise.set(1);
    await place.fall();
    await place.moveOver();
    words.hide(false);
  }

  /* ---- The meadow again ---- */

  async function ending({ papers, fitted, view, links = [], short }) {
    last = { title: t.end(papers, own.written), small: `${fitted ? `${t.fitted}\n` : ''}${t.next}`, list: short ? [copy.next] : [t.pass, t.again], links };
    // The words are in their place before anybody sees them: the camera has to know how high they are
    words.hide();
    await wait(still ? 0 : 260);
    words.page.classList.add('deep');
    const answer = again();
    await up(view());
    step('end');
    rabbit.feel('happy');
    return answer;
  }

  // The same words again
  function again() { return words.ask(last.title, last.list, { small: last.small, tall: last.list.length > 1, links: last.links }); }
}

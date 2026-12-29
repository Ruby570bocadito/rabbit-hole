// What happens down there. You fall into the dark, somebody very polite gives you a test and a paper, and then the light
// goes on: he has been giving his tests to a rock, and he is sure that it is you.

import { stopwatch } from './breath.js';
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
import { YAWN } from './yawn.js';

// Where each paper stays on the rock: from its middle, how it is turned
const PLACES = [[-22, 9, -11], [21, 3, 9], [1, 21, -3]];
const PATIENCE = 12000; // if nobody shouts, the rabbit does

export function below({ place, words, stage, copy, step, still }) {
  const { world, pace, patient } = place;
  const { rabbit, mole, den } = world;
  const t = copy.story;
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
  // The rabbit shouts what you have pressed
  const shout = async (text, act = 'wave') => {
    words.hush();
    rabbit.act(act);
    const gone = world.label({ x: world.you.x - 34, y: world.you.y - 78, text, size: 15, colour: C.cream, back: C.ink });
    await pace.wait(950);
    gone();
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

  // What the mole does before each paper of the rock's.
  const TRICKS = {
    async breath() {
      mole.holding = stopwatch;
      mole.pose('show');
      for (let i = 0; i < 4; i++) { sound.play('effect', { name: 'tick' }); await pace.wait(270); }
    },
    async yawn() {
      mole.holding = null;
      mole.pose('rest');
      sound.play('yawn');
      const his = world.tween(YAWN, (k) => { mole.yawning = still ? 0.63 : k; });
      // Somebody catches it, and it is not the rock
      await world.until(((left) => (ms) => { left -= ms; return left <= 0; })(still ? 900 : 2100));
      world.look({ x: ASIDE + 44, y: FLOOR, w: 196, ay: BELOW.ay, beside: { ...BELOW.beside, x: ASIDE + 60, w: 176 } }, 14);
      sound.play('yawn', { small: true });
      await world.tween(1700, (k) => { rabbit.yawning = still ? 0.63 : k; });
      if (still) await pace.wait(1200);
      rabbit.yawning = 0;
      await his;
      mole.yawning = 0;
      patient.wobble.speed = 40;
      await pace.wait(350);
      world.look(BELOW, 16);
    },
    async dots() {
      mole.holding = (ctx) => miniDots(ctx, world.clock);
      mole.pose('show');
      await pace.wait(1300);
    },
  };

  return { story, ending, again, says, shout, stick, stones, read, up, down };

  /* ---- The dark, the light and the rock ---- */

  async function story() {
    let dark;
    const black = () => { dark ??= inTheDark({ stage, place, words, copy, step, still, says }); };

    await place.fall(() => { black(); });
    const night = await dark;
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
    await night.out();
    await pace.wait(420);
    await says(t.quiet, { tail: 0.9 });

    /* ---- And him, talking to somebody ---- */
    world.dark.target = 0;
    world.warm.target = 1;
    mole.pose('pat');
    sound.play('seeing');
    sound.bed('cave', 1, 1.5);
    world.look(BELOW, 13);
    rabbit.n.turn.target = 0.85;
    await pace.wait(850);
    rabbit.act('doubt');
    await words.answers([t.here], { patience: PATIENCE });
    await shout(t.here);
    await says(t.sure, { pose: 'pat' });

    for (const [i, [id, line, answer]] of t.rock.entries()) {
      step(`rock-${id}`);
      await TRICKS[id]();
      const said = says(line, { pose: id === 'yawn' ? 'shrug' : id === 'breath' ? 'cheer' : 'think' });
      await pace.wait(700);
      mole.holding = null;
      await stick(stones(id));
      rabbit.act(['gasp', 'shake', 'gasp'][i]);
      await words.answers([answer], { patience: PATIENCE });
      await said;
      await shout(answer, i < 2 ? 'wave' : 'point');
    }

    /* ---- A rock? ---- */
    step('knock');
    await says(t.what, { pose: 'think' });
    mole.pose('pat');
    for (const ms of [560, 320]) {
      await pace.wait(ms);
      sound.play('effect', { name: 'toc' });
      patient.wobble.speed = 70;
      navigator.vibrate?.(14);
    }
    await pace.wait(1100); // nobody says a word
    mole.pose('oops');
    world.shake = 0.3;
    says(t.blind);
    await words.answers([t.mine], { patience: PATIENCE });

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
    says(t.same, { pose: 'give' });
    await words.answers([t.turn]);
    await read({ text: paper, html: `<h2>${copy.tests.dots.lesson}</h2><p>${copy.sheet.no} <b>${copy.sheet.yes}</b></p>${cite(copy.tests.dots.sources, copy)}`, button: t.eat });

    /* ---- And you? ---- */
    step('how');
    world.look({ ...BELOW, x: BELOW.x + 30, w: 214 }, 16);
    mole.pose('doff');
    await pace.wait(1300);
    says(t.how, { pose: 'rest' });
    let how = await words.answers(t.hows, { patience: PATIENCE });
    mole.pose('open');
    rabbit.act(how === 0 ? 'nod' : 'scratch');
    for (;;) {
      says([t.well, t.soso][how] ?? t.free);
      if (await words.answers([t.up], { links: how === 1 ? [t.who] : [] }) !== 1) break;
      await stage.help?.();
    }
    return { gone };
  }

  /* ---- A paper, both sides ---- */

  // Out of the rabbit's hands, over, and down its throat. `front`: it stays a moment on the side that you know
  async function read({ text, html, button, front }) {
    step('paper');
    words.hush();
    const paper = new Paper(stage, world, copy);
    const from = inHands();
    rabbit.paper = null;
    rabbit.feel('curious');
    rabbit.lookUp?.(true);
    world.dark.target = 0.55;
    world.light.target = 60;
    await paper.show(text, from);
    if (front) await front();
    else await pace.wait(260);
    step('truth');
    await paper.turn(html);
    await words.answers([button]);
    rabbit.lookUp?.(false);
    world.dark.target = 0;
    world.light.target = 200;
    words.hush();
    await paper.back(inHands());
    rabbit.take(text);
    await place.eat();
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
    words.hide(false);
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
    last = { title: t.end(papers), small: `${fitted ? `${t.fitted} ` : ''}${t.next}`, list: short ? [copy.next] : [t.pass, t.again], links };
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

// The meadow again, where the story ends. Alex is waiting up there with that paper in both hands, and sees who comes up
// behind you: a rock that has got the same ones. Nobody says it, and it is what to do with the next test.

import { Alex, PAPER } from './alex.js';
import { wait } from './dom.js';
import { C, Spring, at, clamp, daisy, fill, line } from './ink.js';
import { hand } from './mole.js';
import { FLOOR, SEAT } from './plot.js';
import { TALL } from './practice.js';
import { slip, stone } from './slip.js';
import { sound } from './sound.js';
import { HOME, RABBIT } from './world.js';

// Two friends on one side of the hole, and on the other one the one who takes the tests
const YOU = HOME.x + 47;
const FRIEND = HOME.x + 98;
const ROCK = { x: HOME.x - 54, y: -15 };
const TOP = { x: 2, y: -15, turn: -5, k: 0.25 }; // where Alex's paper goes, on the rock
const SIGN = HOME.x - 27;

export function ending({ place, words, copy, step, still, short, papers: mine }) {
  const { world, patient } = place;
  const { rabbit, mole, den } = world;
  const t = copy.story;
  const rock = { out: false, x: 0, y: 0, turn: 0, papers: [], wobble: new Spring(0, 150, 8) };
  let last = {}; // the words, to say them again
  let alex = null;
  let held = null; // the paper that Alex has
  let flying = null; // Alex's paper, on its way
  let said = null; // what Alex was writing when you lost the phone
  let trip = 0; // what was half done the time before doesn't go on
  const bye = new Spring(0, 150, 13); // the hand that says goodbye
  let flower = null; // what it has found on its head
  const post = new Spring(0, 210, 13); // a sign by the hole
  let more = 0; // and what it says: how many tests there are down there

  // Everybody looks at the same thing
  const see = (x, y) => {
    alex?.look((x - FRIEND) / RABBIT, (y - 2) / RABBIT);
    rabbit.n.turn.target = clamp((x - YOU) / 50, -0.9, 0.9);
  };

  function sign(ctx) {
    if (post.value < 0.02) return;
    at(ctx, SIGN, 3 + (1 - post.value) * 104, -3, 1, 1, () => {
      line(ctx, '#5b3a22', 7.4, 'M.6 0V-70');
      line(ctx, '#8d5a34', 5.4, 'M-.4 0V-70');
      fill(ctx, '#5b3a22', 'M-34 -98L36 -96.500L35 -64L10.500 -62.500L1 -51L-8.500 -62L-34.500 -63Z');
      fill(ctx, '#c08349', 'M-35.500 -100L34.500 -98.500L33.500 -66L9.500 -64.500L0 -53L-9.500 -64L-36 -65Z');
      line(ctx, '#a86f3b', 1.3, 'M-31 -92L-12 -93M10 -69L29 -70M-32 -71L-21 -70.500');
      Object.assign(ctx, { fillStyle: '#fffaf0', textAlign: 'center' });
      const [title, small] = t.sign(more);
      ctx.font = '800 13px "Album", Georgia, serif';
      ctx.fillText(title, -1, -84);
      ctx.font = '700 9.500px "Page", system-ui, sans-serif';
      ctx.fillText(small, -1, -72);
      ctx.textAlign = 'left';
    });
  }

  function scene(ctx) {
    sign(ctx);
    if (alex) at(ctx, FRIEND, 2, 0, RABBIT, RABBIT, () => alex.draw(ctx));
    if (rock.out) {
      at(ctx, rock.x, rock.y, rock.turn + rock.wobble.value, 1, 1, () => {
        at(ctx, 0, 0, 0, 1.2, 1.2, () => stone(ctx));
        for (const { text, x, y, turn, k } of rock.papers) at(ctx, x, y, turn, k, k, () => slip(ctx, text));
      });
    }
    if (flying) at(ctx, flying.x, flying.y, flying.turn, flying.k, flying.k, () => slip(ctx, flying.text));
    if (flower?.x) daisy(ctx, flower.x, flower.y, 7.6, flower.turn);
    talk(ctx);
  }

  // Alex says it here, in the same bubble, as big as in the chat: next to Alex, or over everybody's ears if there is no room
  function talk(ctx) {
    if (!said) return;
    const { view, size, wide } = world;
    const px = (wide ? clamp(size.h * 0.03, 16, 27) : Math.min(17, size.w * 0.043)) / view.z;
    const [high, y] = [px * 2.1, wide ? -76 : -93];
    const tail = -64 - y;
    ctx.font = `600 ${px}px "Page", system-ui, sans-serif`;
    const w = ctx.measureText(said.text).width + px * 1.8;
    const left = wide ? px * -1.7 : Math.min(view.right - 9 / view.z, FRIEND + 58) - w - FRIEND - 4;
    at(ctx, FRIEND + 4, y, 0, said.pop.value, said.pop.value, () => {
      const box = new Path2D();
      box.roundRect(left, -high, w, high, [px * 1.1, px * 1.15, px * 1.05, px * 1.1]);
      box.addPath(new Path2D(`M${-px * 0.9} -1H${px * 0.7}Q${px * 0.3} ${tail * 0.6} ${-px * 0.1} ${tail}Q${-px * 0.7} ${tail * 0.55} ${-px * 0.9} -1Z`));
      fill(ctx, '#fffaf0', box);
      ctx.fillStyle = C.ink;
      ctx.fillText(said.text, left + px * 0.9, -px * 0.72);
    });
  }

  // Painted once behind the first picture, as the rest
  place.first.push(() => {
    alex = new Alex();
    alex.hold(copy.tests.flowers.papers.much);
    place.over = scene;
    world.cut({ x: HOME.x + 19, y: -62, w: 232, ay: 0.4 });
    return () => { alex = null; place.over = null; };
  });

  // Alex notices when you touch them. The rock, in its way
  world.others = (x, y, reach) => {
    if (place.over !== scene) return false;
    if (post.target > 0 && Math.abs(x - SIGN) < 36 && y < -44 && y > -102) { words.box.querySelector('.answers button')?.click(); return true; } // down you go
    if (alex && Math.abs(x - FRIEND) < 16 + reach * 0.5 && y < 6 && y > -54) alex.act(alex.mood === 'glad' ? 'laugh' : 'startle');
    else if (rock.out && Math.hypot(x - rock.x, y - rock.y) < 20 + reach * 0.5) { rock.wobble.speed = 170; sound.play('effect', { name: 'toc' }); } else return false;
    navigator.vibrate?.(9);
    return true;
  };

  // The way out: up the light. The rock comes too
  async function up(view) {
    const now = ++trip;
    step('up');
    words.hide();
    const { you } = world;
    if (Math.abs(you.x - SEAT.x) > 2) await place.hop(SEAT.x, FLOOR - TALL, 34);
    mole.pose('toss');
    rabbit.feel('happy');
    sound.bed('cave', 0, 1);
    sound.play('shrink');
    const from = { ...you };
    Object.assign(rock, { out: false, papers: patient.papers.map(({ text, x, y, turn, k }) => ({ text, x: x.value * 0.85, y: y.value * 0.85, turn: turn.value, k: k.value * 0.85 })) });
    place.over = scene;
    if (!still) { // he takes you by the feet, and up you go
      rabbit.n.squash.target = -0.2;
      await wait(230);
      rabbit.n.squash.target = 0;
    }
    rabbit.feel('flying');
    rabbit.kick({ squash: 8, lt: 300, rt: -300 });
    world.until((ms) => {
      if (still) alex?.settle(); else { alex?.update(ms / 1000); rock.wobble.step(ms / 1000); said?.pop.step(ms / 1000); post.step(ms / 1000); }
      return !world.alive || now !== trip;
    }, Infinity);
    // Fast out of his hands, slower and slower, and for a moment it stays up there. The camera goes with it
    rabbit.doing = null;
    const { camera } = world;
    const late = camera.y.value - from.y;
    world.look({ x: HOME.x, w: 200, ay: 0.5 }, 60);
    await world.tween(1290, (k) => {
      const e = 1 - (1 - k) ** 2.5;
      you.y = from.y + (-86 - from.y) * e;
      you.spin = Math.sin(k * 9) * 6 * (1 - k);
      rabbit.n.squash.target = 0.22 * (1 - k);
      camera.y.set(you.y + 12 + (late - 12) * (1 - k) ** 4);
      if (k > 0.75) see(FRIEND, -30);
    });
    rabbit.feel('happy');
    sound.bed('meadow', 1, 1);
    world.look(view, 30);
    await world.tween(430, (k) => { you.x = HOME.x + (YOU - HOME.x) * k; you.y = -86 + 88 * k * k; you.spin = 14 * Math.sin(k * Math.PI); });
    Object.assign(you, { x: YOU, y: 2, spin: 0, where: 'grass' });
    rabbit.kick({ squash: -6.5, lt: -340, rt: 340 });
    sound.play('land');
    world.burst(YOU, -2, 8, { size: 2.6, push: 60, up: 80, colours: [C.grass, C.grassDark] });
    patient.here = false;
    setTimeout(() => words.hide(false), still ? 0 : 220); // when the ground stops moving
    meet(() => now !== trip || !world.alive);
    // Somebody plants a sign, and says goodbye. It stays there until there are no more tests
    if (more && !post.target) {
      post.target = 1;
      if (still) post.set(1);
      sound.play('effect', { name: 'pop' });
      world.burst(SIGN, -2, 8, { size: 2.4, push: 45, up: 95, colours: [C.grass, C.soil[0], C.grassDark] });
    }
    bye.set(0);
    bye.target = 1;
    world.sprout = (ctx) => at(ctx, HOME.x, 26 - bye.value * 34, still ? 0 : flower ? 14 : Math.sin(world.clock * 9) * 11, 0.3, 0.3, () => {
      if (flower && !flower.x) { line(ctx, '#7eae34', 6, 'M0 -20Q-6 -60 2 -96'); daisy(ctx, 3, -102, 25, 10); }
      hand(ctx, flower && !flower.x ? -0.75 : 0.4);
    });
    world.until((ms) => { if (still) bye.set(1); else bye.step(ms / 1000); return !world.alive || now !== trip; }, Infinity);
  }

  // Alex says hello, and somebody else is thrown from below
  async function meet(gone) {
    alex?.act('wave');
    if (!still) await wait(alex ? 330 : 0);
    if (gone()) return;
    if (held) {
      said = { text: copy.chat.thanks[1], pop: Object.assign(new Spring(still ? 1 : 0, 260, 15), { target: 1 }) };
      sound.play('effect', { name: 'pop' });
      await wait(still ? 0 : 1000);
      if (gone()) return;
    }
    rock.out = true;
    await world.tween(760, (k) => {
      Object.assign(rock, { x: HOME.x + (ROCK.x - HOME.x) * k, y: 30 + (ROCK.y - 30) * k - Math.sin(k * Math.PI) * 96, turn: -360 * k });
      see(rock.x, rock.y);
    });
    if (gone()) return;
    Object.assign(rock, { ...ROCK, turn: 0 });
    sound.play('effect', { name: 'thud' });
    world.shake = 0.4;
    rabbit.act('hop');
    if (!alex) return;
    const text = held;
    const drop = () => { alex.hold(null); held = null; };
    if (still) { alex.mood = 'glad'; drop(); if (text) rock.papers.push({ text, ...TOP }); mole.gave = true; rabbit.wear(); return; }
    alex.act('startle');
    await wait(900); // and Alex reads what the rock has got
    if (gone()) return;
    if (!text) alex.mood = 'glad';
    alex.act('laugh');
    rabbit.act('laugh');
    sound.play('effect', { name: 'giggle' });
    if (!text) return;
    await wait(900);
    if (gone()) return;
    // So that is where it goes
    const start = { x: FRIEND + PAPER.x * RABBIT, y: 2 + PAPER.y * RABBIT, k: PAPER.k * RABBIT };
    const end = { x: ROCK.x + TOP.x, y: ROCK.y + TOP.y };
    drop();
    alex.act('hop');
    sound.play('page');
    await world.tween(620, (k) => {
      flying = { text, x: start.x + (end.x - start.x) * k, y: start.y + (end.y - start.y) * k - Math.sin(k * Math.PI) * 62, turn: -365 * k, k: start.k + (TOP.k - start.k) * k };
      see(flying.x, flying.y);
    });
    flying = null;
    if (gone()) return;
    rock.papers.push({ text, ...TOP });
    rock.wobble.speed = -150;
    sound.play('effect', { name: 'toc' });
    navigator.vibrate?.(15);
    rabbit.act('hop');
    await wait(480);
    if (gone()) return;
    alex.mood = 'glad'; // a deep breath, and down go all the spines
    alex.act('relief');
    sound.play('effect', { name: 'sigh' });
    await wait(900);
    if (!gone() && !mole.gave) await gift(gone);
    await wait(450);
    if (!gone()) see(YOU + 24, -30); // and now, at each other
  }

  // That hand has only given papers. It has found what it had on its head all this time
  async function gift(gone) {
    bye.target = -0.3;
    await wait(420);
    if (gone()) return;
    Object.assign(mole, { gave: true });
    flower = {};
    bye.target = 1.16;
    see(HOME.x, -30);
    rabbit.feel('curious');
    await wait(720);
    if (gone()) { flower = null; mole.gave = false; return; }
    const [from, to] = [{ x: HOME.x + 8, y: -40 }, { x: YOU + 13, y: -52 }];
    sound.play('effect', { name: 'pop' });
    await world.tween(360, (k) => { flower = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * 24, turn: 200 * k }; });
    flower = null;
    rabbit.wear();
    if (gone()) return;
    bye.target = 1;
    rabbit.feel('happy');
    alex.act('hop');
  }

  // Down again, with the lights on. The rock goes first, and Alex stays up there
  async function down() {
    trip++;
    words.hide();
    said = null;
    const { you } = world;
    const [low, from] = [bye.value, { x: rock.x, y: rock.y }];
    rabbit.n.turn.target = 0;
    alex?.act('wave');
    world.until((ms) => { alex?.update(ms / 1000); return !world.alive || place.over !== scene; }, Infinity);
    setTimeout(() => { words.hush(); words.page.classList.remove('deep'); }, 300);
    await world.tween(420, (k) => {
      bye.set(low * (1 - k));
      Object.assign(rock, { x: from.x + (HOME.x - from.x) * k, y: from.y + (50 - from.y) * k * k - Math.sin(k * Math.PI) * 30, turn: 240 * k });
      you.x = YOU + (HOME.x - YOU) * k; you.y = 2 - Math.sin(k * Math.PI) * 34;
    });
    world.sprout = null;
    rock.out = false;
    Object.assign(patient, { here: true, x: 0, y: 0, turn: 0, papers: [] });
    den.rise.set(1);
    await place.fall();
    place.over = null;
    await place.moveOver();
    words.hide(false);
  }

  // `friend`: the paper that Alex got, the first time that you come up
  // `left`: how many tests you have not done yet. Gives what you want now: 'down', 'pass' or the first of the `links`, 'catch'
  async function end({ papers, friend, view, links = [], left = 0 }) {
    const first = friend && !alex;
    if (first) { alex = new Alex(); held = friend; alex.hold(held); }
    last = { title: first ? t.asked : t.end(papers, mine() === 0), small: [t.next, t.yours[mine()]].filter(Boolean).join('\n'), list: [copy.next], links: [], order: ['next'] };
    more = short ? 0 : left;
    if (!more) { post.set(0); post.target = 0; }
    if (more) Object.assign(last, { list: [t.more(more), t.pass], links, order: ['down', 'pass', 'catch'] });
    else if (!short) Object.assign(last, { list: [t.pass], links: [t.again, ...links], order: ['pass', 'down', 'catch'] });
    // The words are in their place before anybody sees them: the camera has to know how high they are
    words.hide();
    await wait(still ? 0 : 260);
    words.page.classList.add('deep');
    const answer = again();
    if (first) words.tell(`${copy.chat.name}: ${copy.chat.thanks[1]}.`);
    await up(view);
    step('end');
    rabbit.feel('happy');
    return answer;
  }

  // The same words again
  async function again() { return last.order[await words.ask(last.title, last.list, { small: last.small, links: last.links, tall: true })]; }

  return { ending: end, again, down, up };
}

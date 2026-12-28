// The turn: the video stops, the phone turns around, and behind it there is a
// rabbit. Then somebody digs. From here to the last page the camera never cuts.

import { Burrow } from './burrow.js';
import { C, mix } from './ink.js';
import { Pace } from './pace.js';
import { cite, lessons, notes, openPanel } from './panel.js';
import { Phone, shout } from './phone.js';
import { DEN } from './plot.js';
import { OFF, explain, stayed, withoutLies } from './session.js';
import { sound } from './sound.js';
import { follow } from './walk.js';
import { wayOut } from './way-out.js';
import { HOME, newPlace } from './world.js';

const FLOOR = DEN.y + 78;

const $ = (root, selector) => root.querySelector(selector);

// Of the topics that somebody has counted in real videos, the one that lied to them the most.
function riskiest(lies) {
  const count = (topic) => lies.filter((p) => p.post.topic === topic).length;
  return ['gym', 'food', 'mind'].reduce((best, topic) => (count(topic) > count(best) ? topic : best));
}

export async function turn({ stage, root, feed, session, copy, step: at, onAgain, lend, lastly }) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  at('caught');
  const seconds = feed.dwell.bind(feed);
  const lingered = feed.dwell() > 1.5;
  const liked = feed.likes.has(session.current.id);
  const refused = session.path.some((s) => s.weight > 1);
  feed.freeze();
  root.classList.add('turning');
  stage.classList.add('open');
  navigator.vibrate?.(30);
  sound.play('caught');

  const info = explain(session);
  const { deep, pivot, ends } = info;
  const world = new Burrow(newPlace(stage), session.path, copy, { still });
  const { rabbit, mole, den, host } = world;
  const phone = new Phone(world, root);
  phone.inside();
  const pace = new Pace(stage, world);

  await caught();
  await fall();
  at('mole');
  world.paintAhead();
  await meet();
  at('path');
  await digIt();
  pace.end();
  await facts();
  onAgain();

  // The words are on the screen of the phone, so they shrink with it.
  async function caught() {
    const veil = document.createElement('div');
    veil.className = 'caught';
    veil.innerHTML = '<h2 aria-live="assertive"></h2><p></p>';
    root.append(veil);
    const [h, clock] = veil.children;
    let running = true;
    (function tick() {
      clock.textContent = `${copy.number(seconds())} s`;
      if (running) requestAnimationFrame(tick);
    })();
    const building = world.build(pivot.at);
    const { caught: say } = copy;
    shout(h, lingered ? say.still : say.enough);
    await pace.wait(1900);
    shout(h, refused ? say.refused : liked ? say.liked : say.untouched);
    await pace.wait(1700);
    shout(h, refused ? say.refusedHeard : liked ? say.likeIgnored : say.notNeeded);
    phone.peek();
    sound.bed('scratch', 0, 0.8); // whoever was scratching stops, and there is nothing to hear
    await pace.wait(1200);
    await building;
    running = false;
    sound.play('shrink');
    sound.bed('meadow', 1, 1.4);
    await phone.leave({ x: HOME.x, y: -26, w: 96, ay: 0.54 });
    if (!still) { rabbit.kick({ squash: 1.6, lt: 160, rt: -200 }); navigator.vibrate?.(18); }
    sound.play('you');
    const off = world.label({ text: copy.you, x: HOME.x + 23, y: -61, size: 17, colour: C.cream, back: C.ink, arrow: 'M4 4Q3 13 -8 14M-3.500 9.500L-8.500 14L-2.500 17.500' });
    await pace.wait(1700);
    off();
  }

  async function fall() {
    // Something is under the grass
    const crumbs = { size: 2.6, push: 50, up: 110, colours: [C.grass, C.soil[0], C.grassDark] };
    world.shake = 0.5;
    navigator.vibrate?.([40, 60, 40]);
    world.burst(HOME.x - 34, -4, 7, { ...crumbs, up: 90 });
    await pace.wait(480);
    sound.play('claw');
    world.claws.left.target = 1;
    world.burst(HOME.x - 34, -4, 9, crumbs);
    await pace.wait(260);
    sound.play('claw');
    world.claws.right.target = 1;
    world.burst(HOME.x + 34, -4, 9, crumbs);
    rabbit.feel('curious');
    await pace.wait(760);
    // And takes the ground away, very politely
    for (const c of Object.values(world.claws)) Object.assign(c, { target: 0, force: 200, brake: 24 });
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
    const below = { x: DEN.x + 4, y: DEN.y + 6, w: 196, ay: 0.665 };
    if (still) { you.y = FLOOR; world.dark.target = 1; world.light.target = 34; world.look(below); } else {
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
    you.spin = 0;
    rabbit.n.squash.target = 0;
    if (!still) { rabbit.kick({ squash: -5.5, lt: -420, rt: 420 }); world.shake = 1; }
    world.burst(you.x, FLOOR, 16, { size: 3.4, push: 90, up: 70 });
    navigator.vibrate?.(80);
    sound.bed('wind', 0, 0.1);
    sound.bed('cave', 1, 1.5);
    sound.play('land');
    rabbit.feel('glued');
    world.look(below, 26);
  }

  async function meet() {
    const speech = document.createElement('p');
    speech.className = 'speech';
    speech.setAttribute('aria-live', 'polite');
    host.append(speech);
    Object.assign(den, { x: DEN.x + 6, y: DEN.y + 50, s: 0.62, floor: { y: DEN.y + 56, get colour() { return world.warm.value > 0.5 ? '#3a7f62' : '#143a33'; } }, room: { ...DEN, k: 3 } });
    // First, just a nose
    await pace.wait(700);
    sound.play('sniff');
    den.rise.target = 0.7;
    mole.n.lean.target = 7;
    mole.n.noseX.target = 0.6;
    world.light.target = 52;
    await pace.wait(1000);
    sound.play('rise');
    const acts = [
      () => { den.rise.target = 1; world.light.target = 200; mole.n.mouth.target = 0.8; mole.n.right.target = 0.7; mole.kick({ lean: 60 }); }, // greets the wrong side
      () => { mole.n.right.target = 0; mole.n.lean.target = 3; mole.n.mouth.target = 0.2; },
      () => { mole.n.lean.target = 9; mole.n.noseX.target = 1; mole.kick({ daisy: 240 }); },
      () => { mole.n.lean.target = -11; mole.n.noseX.target = -1; mole.n.noseY.target = 0.7; mole.sniffing = 1.7; mole.n.left.target = 0.12; navigator.vibrate?.([20, 500, 20]); },
      () => { mole.n.lean.target = 5; mole.n.noseX.target = 0.4; mole.n.noseY.target = 0; mole.sniffing = 1; mole.n.right.target = 0.85; mole.n.mouth.target = 1; },
    ];
    for (const [i, text] of copy.mole(session.path.length).entries()) {
      speech.classList.toggle('long', text.length > 24);
      shout(speech, text);
      const voice = sound.play('speak', { text }) ?? 0;
      acts[i]?.();
      await pace.wait(Math.max(900 + text.length * 39, voice * 1000 + 160));
    }
    speech.remove();
  }

  async function digIt() {
    const cap = document.createElement('div');
    cap.className = 'cap tap';
    cap.setAttribute('aria-live', 'polite');
    cap.innerHTML = '<h2></h2><p></p>';
    host.append(cap);
    const say = (title, text = '') => {
      $(cap, 'h2').textContent = title;
      $(cap, 'p').textContent = text;
      cap.classList.remove('in');
      void cap.offsetWidth;
      if (title) { cap.classList.add('in'); sound.play('page'); }
    };
    den.rise.target = 0;
    world.burst(den.x, den.y, 18, { size: 5, push: 120 });
    // The lamps go on. The rabbit has not noticed any of this
    world.dark.target = 0;
    world.warm.target = 1;
    const { you } = world;
    const from = { x: you.x, y: you.y };
    const to = world.trail.at(-1);
    say(copy.dig.title, copy.dig.size);
    world.look({ x: DEN.x + 80, y: DEN.y + 30, w: 400, ay: 0.42 }, 14);
    await world.tween(500, (t) => { you.x = mix(from.x, to.x, t); you.y = mix(from.y, to.y + 17, t); });
    you.where = 'tunnel';
    await pace.wait(700);
    world.onDig = (p, seen) => sound.play(seen ? 'seeing' : 'dig', { depth: p.share, seconds: p.seconds, lies: p.lies });
    const speed = Math.min(300, Math.max(125, 7200 / session.path.length));
    await world.dig(pivot.at, speed);
    await world.focus(pivot.at);
    at('pivot');
    sound.play('here');
    // The stop that taught the most. The video goes on, and so does the clock
    const p = world.points[pivot.at];
    const off = world.label({ text: copy.keyLabel, x: p.x, y: p.y - p.r * 1.36, size: 30, colour: '#ffffff', align: 'center' });
    say(copy.dig.here, copy.dig.pivot(copy.quote(p.post.beats[0]), copy.number(p.seconds)));
    const tally = { p, share: 0 };
    world.tally = tally;
    world.tween(1900, (t) => { tally.share = t; }); // it may still be counting when somebody in a hurry moves on
    await pace.wait(4400);
    say(copy.dig.on);
    off();
    world.tally = null;
    world.playing = false;
    at('rest');
    await world.dig(world.end, speed);
    world.resting = true;
    say(deep ? copy.dig.deep : world.points.some((q) => q.share >= 0.6) ? copy.dig.back : copy.dig.shallow);
    world.label({ text: copy.keyLabel, ...world.beside(p, 104, 40), size: 46, colour: '#ffffff' });
    world.whole({ free: world.split ? 0.04 : Math.max(0.2, (cap.offsetHeight + 6) / host.clientHeight) });
    sound.play('whole');
    await world.arrived(0.05);
    await pace.wait(1500);
    say('');
  }

  async function facts() {
    const panel = openPanel(world, copy);
    follow(world, copy, panel.free);
    world.onRoom = (p) => sound.play('room', { depth: p.share, lies: p.lies });

    sound.bed('cave', 0.4, 2); // time to read
    const { misleadingAtRandom: a, misleadingLast: b } = info;
    const fell = deep ? 'deep' : b > a ? 'mild' : 'shallow';
    const lies = world.points.filter((p) => p.lies);
    const number = (n, text, lies) => `<div${lies ? ' class="lies"' : ''}><b>${n}<small>${copy.facts.of(ends)}</small></b><span>${text}</span></div>`;
    at('facts');
    world.quietKey = true;
    world.light4((p) => p.i > world.end - ends);
    panel.view((free) => world.look(world.frame4([...world.lastOnes(ends), ...world.words], { free, pad: 16, widest: 760 }), 34));
    const [study, by] = copy.facts.real[riskiest(lies)];
    await panel.step(`<h2>${copy.facts[fell].title}</h2>
      <div class="duel">${number(a, copy.facts.first)}${number(b, copy.facts.last, deep)}</div>
      <p>${copy.facts[fell].note} ${study}${cite(by, copy)}</p>`, copy.next, { text: copy.proof.button, act: () => panel.read(notes(copy.proof, copy)) });

    // One of them told in full: a long stop, with a source, and rather one of the dangerous ones
    world.light4();
    if (lies.length) {
      at('lie');
      const weight = ({ seconds, post }) => seconds + (post.sources.length ? 10 : 0) + (post.depth > 2 ? 2 : 0);
      const worst = lies.reduce((best, p) => (weight(p) > weight(best) ? p : best));
      await panel.room(worst, copy.next, lies.length > 1 && { text: copy.lies.all(lies.length), act: () => panel.read(lessons(lies, copy)) });
    }

    at('beliefs');
    panel.view((free) => world.look(world.frame4([...world.points, { x: 500, y: 0, r: 1 }], { free, top: 90, pad: 10 }), 16));
    const top = info.beliefs.filter((x) => x.seconds > 0.25).slice(0, 3);
    const widest = Math.max(1, ...top.map((x) => x.seconds));
    const bars = top.map((x) => `<li><span>${copy.features[x.feature]}</span><i style="width:${(x.seconds / widest) * 100}%"></i><b>+${copy.number(x.seconds)} s</b></li>`).join('');
    await panel.step(`<h2>${copy.beliefs.title}</h2>${bars ? `<ul class="bars">${bars}</ul>` : `<p>${copy.beliefs.none}</p>`}
      <p>${copy.beliefs.note(session.path.length)}</p><p>${copy.beliefs.others}${cite(['kaplan'], copy)}</p>`, copy.next);

    // At the very bottom, the mole again. It still cannot see who it works on
    at('eyes');
    const honest = withoutLies(session);
    const ready = world.compare(honest.path);
    world.rooms.hidden = true;
    const bottom = world.downstairs();
    panel.view((free) => world.look({ ...bottom, ay: (1 - free) / 2 }, 18));
    const rule = `<h2>${copy.eyes.title}</h2><p>${copy.eyes.note}</p>`;
    await panel.step(rule, copy.eyes.button);

    // It opens its eyes, and the first thing it sees is you
    sound.play('eyes');
    world.you.where = 'free';
    world.dawn.target = 1;
    mole.n.eyes.target = 1;
    mole.n.lookY.target = -0.7;
    mole.kick({ lean: -40, daisy: 200 });
    navigator.vibrate?.([10, 60, 10]);
    panel.show(`<h2>${copy.eyes.hello}</h2>`);
    sound.play('speak', { text: copy.eyes.hello });
    await pace.wait(900);
    world.gazeAt(-0.5, 0.8);
    mole.n.lean.target = -5;
    mole.n.mouth.target = 1;
    await pace.wait(700);
    rabbit.lookUp(true);
    rabbit.kick({ squash: 2 });
    await pace.wait(1900);
    await ready;

    // The other burrow, the one it would have dug
    panel.show(rule);
    panel.view((free) => world.look(world.frame4([...world.other, { x: 1600, y: 0, r: 1 }], { free, top: 120, pad: 8 }), 9));
    await world.arrived(0.2);
    await world.digOther(2300);
    at('seeing');
    const off = world.label({ text: copy.withEyes, x: 1600, y: -44, size: 74, colour: '#ffffff', back: '#1c6f93', align: 'center', turn: -3, keep: true });
    const both = setTimeout(() => panel.view((free) => world.look(world.frame4([...world.points, ...world.other, world.deep, { x: 60, y: 0, r: 1 }], { free, top: 190, pad: 10 }), 5)), 1700);
    const [seen, blind] = [stayed(honest), stayed(session)].map(Math.round);
    await panel.step(`<h2>${blind - seen > OFF ? copy.eyes.lose(blind - seen) : copy.eyes.nothing}</h2>
      <p>${copy.eyes.cost(seen, blind)} <strong>${copy.eyes.decision}</strong></p><p><small>${copy.eyes.simulated(OFF)}</small></p>`, copy.next);
    clearTimeout(both);
    off();
    await wayOut({ stage, session, copy, step: at, info, world, panel, lend, lastly });
  }
}

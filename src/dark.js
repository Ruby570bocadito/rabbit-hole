// The end of the fall: no light at all, and the hand from the meadow. It lights three yellow lights around another one,
// asks you to look, and counts them without seeing them: there were always three. And you get a paper all the same.

import { Dots } from './dots.js';
import { Spring, at, clamp, fill, mix } from './ink.js';
import { Mole } from './mole.js';
import { RULES } from './rules.js';
import { offer } from './slip.js';
import { sound } from './sound.js';
import { RABBIT } from './world.js';

const LONG = 7000; // with your eyes on the middle light. The first one goes after some five seconds (Bonneh and others, 2014), and when the clock is over you can also say that none does
const FONT = '800 #px "Album", "Segoe UI Black", system-ui, sans-serif';
const WORDS = 230; // on a wide window they are in the middle, and take this much at each side

// Somebody in the dark: the same drawing, by the very little light that comes from above. `lit` is what shines by itself
function shade(paint, [left, top, wide, high], lit) {
  const canvas = document.createElement('canvas');
  const c = canvas.getContext('2d');
  return {
    paint(k, side) {
      const [w, h] = [Math.ceil(wide * k), Math.ceil(high * k)];
      if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, w, h);
      c.setTransform(k, 0, 0, k, -left * k, -top * k);
      paint(c);
      const dusk = c.createLinearGradient(side * wide * 0.4, top, -side * wide * 0.3, top + high * 0.95);
      for (const [at, colour] of [[0, '#17225acc'], [0.45, '#0d1338dd'], [1, '#02040cf7']]) dusk.addColorStop(at, colour);
      Object.assign(c, { globalCompositeOperation: 'source-atop', fillStyle: dusk });
      c.fillRect(left, top, wide, high);
      c.globalCompositeOperation = 'source-over';
      lit?.(c);
    },
    draw(ctx, { x, y, k }) { ctx.drawImage(canvas, x + left * k, y + top * k, wide * k, high * k); },
  };
}

// It gets ready while you are still up there, unseen, and `begin()` is when you fall into it. `play()` gives
// its paper. `out()` turns the light on.
export function inTheDark({ stage, place, words, copy, step, still, says }) {
  const { world, pace } = place;
  const { story: t, tests: { dots: test } } = copy;
  const root = Object.assign(document.createElement('section'), { className: 'dark', innerHTML: '<canvas aria-hidden="true"></canvas>' });
  const spring = (v, force = 150, brake = 15) => new Spring(v, force, brake);
  // You are the last thing that is seen on the way down: `home` is 0 where you fall, and 1 in your place. `calm`: nobody moves
  const { rabbit } = world;
  const him = new Mole();
  him.pose('dusk');
  const home = spring(still ? 1 : 0, 170, 15);
  const dusk0 = { from: null, calm: false, held: false, size: 0 };
  const claw = { x: spring(1.9, 90, 15), y: spring(AWAY, 90, 14), lean: spring(0, 90, 7), point: spring(0, 260, 24) };
  let note = null; // its paper
  const counted = [0, 1, 2].map(() => spring(0, 300, 13));
  const glint = { at: null, k: 0 }; // the light that you have touched, and it was on
  const all = [home, ...Object.values(claw), ...counted];

  // Where each one is: over the words, or at both sides of them if there is room
  const seats = ({ w, h, s, x, y }) => {
    if (w > h * 1.15) {
      const k = s * 0.031;
      return { you: { x: x - WORDS - 26 - k * 52, y: h * 0.745, k }, him: { x: x + WORDS + 34 + k * 88, y: h * 0.765, k: k * 0.8 } };
    }
    const k = s * 0.021;
    return { you: { x: x - s * 1.9, y: y + s * EYES + 75 * k, k }, him: { x: x + s * 2.75, y: y + s * (EYES + 0.5) + 128 * k, k: k * 0.8 } };
  };
  const [you, mole] = [shade((c) => rabbit.draw(c, { phone: false }), [-125, -215, 250, 227], (c) => rabbit.eyes(c)), shade((c) => him.body(c), [-165, -352, 330, 362])];
  // The floor, by the light of all that
  const under = (ctx, { w, h, x, y, s, on }) => {
    const much = on.middle * 0.35 + on.blue * 0.65;
    if (much < 0.02) return;
    const floor = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    floor.addColorStop(0, `rgba(47, 98, 255, ${0.2 * much})`);
    floor.addColorStop(1, 'rgba(47, 98, 255, 0)');
    at(ctx, x, w > h * 1.15 ? h * 0.745 : y + s * 7.4, 0, Math.min(w * 0.62, s * 15), s * 3.4, () => { ctx.fillStyle = floor; ctx.fillRect(-1, -1, 2, 2); });
  };
  const over = (ctx, dots, dt) => {
    const { s, x, y, u, spots, h, dpr, on } = dots;
    for (const one of all) if (still) one.set(one.target); else one.step(dt);
    if (!home.target && world.view) { const { you: { x: a, y: b }, view: { z, ox, oy } } = world; dusk0.from = { x: a * z + ox, y: b * z + oy, k: RABBIT * z }; } // both cover the whole window
    const { you: mine, him: his } = seats(dots);
    const size = mine.k * dpr;
    if (!dusk0.held || size !== dusk0.size) {
      if (still) him.settle(); else him.step(dt);
      you.paint(size, 1);
      mole.paint(his.k * dpr, -1);
      Object.assign(dusk0, { size, held: dusk0.calm && !rabbit.shut }); // with its eyes open
    }
    const { from } = dusk0;
    const now = from ? { x: mix(from.x, mine.x, home.value), y: mix(from.y, mine.y, home.value), k: mix(from.k, mine.k, home.value) } : mine;
    ctx.globalAlpha = clamp(on.middle * 0.45 + on.yellow[2] * 0.2 + on.blue * 0.2, 0, 1);
    mole.draw(ctx, his);
    ctx.globalAlpha = 1;
    you.draw(ctx, now);
    const q = s / 19.4; // the hand and its paper fit between the last light and the edge
    const [cx, cy] = [x + claw.x.value * s, y + claw.y.value * s];
    if (cy < h + s * 3) {
      at(ctx, cx, cy, claw.lean.value, q, q, () => {
        // Its arm comes out of nowhere
        for (const [colour, shape] of [['#3b2647', 'M-9 14C-10 30 -13 46 -18 66H18C13 46 10 30 9 14Z'], ['#543a61', 'M-9 14C-10 30 -13 46 -18 66H6C5 46 4 30 4 14Z']]) {
          const fade = ctx.createLinearGradient(0, 18, 0, 60);
          fade.addColorStop(0, colour);
          fade.addColorStop(1, `${colour}00`);
          fill(ctx, fade, shape);
        }
        offer(ctx, note, true, clamp(claw.point.value, 0, 1));
      });
    }
    if (glint.at && glint.k < 1) {
      glint.k = Math.min(1, glint.k + dt * 1.4);
      Object.assign(ctx, { strokeStyle: '#ffe600', lineWidth: 2.4 * u * (1 - glint.k), globalAlpha: 1 - glint.k });
      ctx.beginPath();
      ctx.arc(...glint.at, (13 + 34 * glint.k) * u, 0, 7);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    counted.forEach((one, i) => {
      on.glow[i] = 1 + one.value * 0.8;
      if (one.value < 0.02) return;
      Object.assign(ctx, { font: FONT.replace('#', s * 0.95 * one.value), fillStyle: '#fff3d6', textAlign: 'center' });
      ctx.fillText(String(i + 1), spots[i][0] + s * (spots[i][1] > y ? -0.66 : 0.66), spots[i][1] + s * 0.32); // the lowest one has the paper on its right
      ctx.textAlign = 'left';
    });
  };

  stage.append(root);
  const lights = new Dots(root.firstChild, { centre: 0.28, under, over });
  // Everything is painted once before anybody looks: the first time takes a phone a moment, and nobody wants it on the way down
  note = test.papers.maybe;
  claw.y.set(2);
  for (const one of counted) one.set(1);
  for (const k of [1, 0.5]) { Object.assign(lights.on, { middle: k, blue: k }); Object.assign(lights, { angle: 1 - k, ring: 1 - k }); lights.shoot(); }
  note = null;
  claw.y.set(AWAY);
  for (const one of counted) one.set(0);
  dusk0.from = null;
  Object.assign(lights, { asleep: true, angle: 0, ring: 0 });
  Object.assign(lights.on, { middle: 0, yellow: [0, 0, 0], blue: 0 });
  const grow = (ms, draw) => new Promise((resolve) => {
    if (still) { draw(1); resolve(); return; }
    let past = 0;
    world.until((dt) => { past += dt; draw(Math.min(1, past / ms)); return past >= ms; }, Infinity).then(resolve);
  });
  const look = (x, y, turn = 0.45) => { Object.assign(rabbit.gaze, { x, y }); rabbit.n.turn.target = turn; };
  // You go for the one that went out, and there it is. Anywhere on the screen will do. The first moment doesn't count: that
  // finger was in a hurry
  const touched = () => new Promise((resolve) => {
    const from = lights.clock;
    const touch = (e) => {
      if (words.held || lights.clock - from < 2.5 || e.target.closest('button, a')) return;
      stage.removeEventListener('pointerdown', touch);
      if (!lights.turning) return;
      const box = root.getBoundingClientRect();
      const near = lights.spots.map(([a, b]) => [Math.hypot(e.clientX - box.left - a, e.clientY - box.top - b), [a, b]]).sort((p, q) => p[0] - q[0])[0];
      if (near[0] < 80 * lights.u) Object.assign(glint, { at: near[1], k: 0 });
      resolve(0);
    };
    stage.addEventListener('pointerdown', touch);
  });
  const tail = () => (lights.w > lights.h * 1.15 ? 0.92 : 0.74); // to where he is
  const pop = (i) => grow(260, (k) => { lights.on.yellow[i] = k < 0.7 ? k * 1.9 : 1.33 - (k - 0.7) * 1.1; }).then(() => { lights.on.yellow[i] = 1; });
  // It puts a finger on something: up from under his words, and there
  const reach = (a, b) => { claw.x.target = a; claw.y.target = b + 1.62; };
  const tap = (name) => { claw.y.speed = still ? 0 : -5; sound.play('effect', { name }); };
  // You are still falling, and somebody is already busy down there: the hand that you know, one light after another
  let lit = null;
  const light = async () => {
    claw.x.set(1.7);
    claw.y.set(8.5);
    for (const one of [claw.x, claw.y]) Object.assign(one, { force: 260, brake: 25 }); // it has done this before
    reach(0, 0);
    await pace.wait(200);
    tap('ting');
    await grow(130, (k) => { lights.on.middle = k; });
    for (const [i, [a, b]] of lights.spots.entries()) {
      reach((a - lights.x) / lights.s, (b - lights.y) / lights.s);
      await pace.wait(190);
      tap('pop');
      pop(i);
      if (i === 2) says(t.stare, { tail: tail(), small: t.wait }); // you have had time to read who it was
      await pace.wait(90);
    }
    for (const one of [claw.x, claw.y]) Object.assign(one, { force: 90, brake: 15 });
    claw.x.target = 2.4;
    claw.y.target = AWAY;
  };

  return {
    // It gets dark on the way down
    begin() {
      if (!lights.asleep) return;
      lights.asleep = false;
      root.classList.add('in');
      lit = still ? null : light();
    },
    async play() {
      step('dark');
      // It lands, and looks up
      home.target = 1;
      rabbit.feel('alert');
      look(0.7, -1);
      let skip = false;
      if (still) {
        skip = Boolean(await words.ask(t.moves, t.moving, { mole: true }));
        Object.assign(lights.on, { middle: 1, yellow: [1, 1, 1] });
      } else await lit;
      let gone = null;
      if (!skip) {
        step('lights');
        lights.turning = true;
        grow(900, (k) => { lights.on.blue = k; });
        if (still) says(t.stare, { tail: tail(), small: t.wait });
        sound.bed('scratch', 0.16, 4); // somebody is busy in there
        dusk0.calm = true; // nothing else moves
        const from = lights.clock;
        const timer = setInterval(() => { lights.ring = (lights.clock - from) * 1000 / LONG; }, 60);
        // One of them goes out, and you say so. Later on you can also say that none has: that button has its place from the
        // start, so that nothing moves under your finger
        const early = (on) => words.box.classList.toggle('early', on);
        early(true);
        pace.wait(LONG, true).then(() => early(false));
        const seen = await Promise.race([words.answers([t.one], { links: [t.none] }), touched()]);
        early(false);
        clearInterval(timer);
        lights.ring = 0;
        Object.assign(dusk0, { calm: false, held: false });
        lights.turning = false; // everything stops, and there are three
        sound.play('effect', { name: 'ting' });
        sound.bed('scratch', 0, 0.4);
        gone = seen ? 0 : 1;
        await pace.wait(glint.at ? 600 : 250);
        /* ---- It counts them ---- */
        step('three');
        says(t.counts[gone], { tail: tail() });
        grow(400, (k) => { lights.on.blue = 1 - k; });
        for (const one of [claw.x, claw.y]) Object.assign(one, { force: 230, brake: 23 });
        claw.point.target = 1; // with one finger: he can't see them
        for (const [i, [a, b]] of lights.spots.entries()) {
          reach((a - lights.x) / lights.s + 0.27, (b - lights.y) / lights.s + 0.12);
          look(claw.x.target / 4 + 0.4, -1);
          await pace.wait(i ? 230 : 330);
          counted[i].target = 1;
          tap('toc');
          navigator.vibrate?.(12);
          await pace.wait(160);
        }
        await pace.wait(260);
        for (const one of [claw.x, claw.y]) Object.assign(one, { force: 90, brake: 15 });
        claw.x.target = 2.4;
        claw.y.target = AWAY;
        await pace.wait(180);
        claw.point.target = 0;
      }
      /* ---- And its paper, all the same ---- */
      step('paper');
      words.hush();
      note = test.papers[RULES.dots({ gone })];
      sound.play('claw');
      claw.x.target = 2.28;
      claw.y.target = EYES + 0.7;
      claw.lean.speed = still ? 0 : 130;
      navigator.vibrate?.([20, 30, 30]);
      look(1, 0.1);
      rabbit.act('doubt');
      await pace.wait(340);
      sound.play('effect', { name: 'snap' });
      await words.ask(gone === null ? t.skipped : t.was, [t.light], { small: t.viral[gone ?? 1] });
      return note;
    },
    async out() {
      sound.play('effect', { name: 'switch' });
      Object.assign(rabbit.gaze, { x: 0, y: 0 });
      root.classList.add('off');
      setTimeout(() => { lights.destroy(); root.remove(); }, still ? 0 : 260);
    },
  };
}

const EYES = 5.1; // how far they are under the middle light
const AWAY = 16; // where the hand can't be seen

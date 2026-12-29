// The end of the fall: no light at all, and the hand from the meadow. It lights three yellow lights around another one,
// asks you to look, and hands you a paper. Then it counts the lights without seeing them, and there were always three.

import { Dots } from './dots.js';
import { C, Spring, at, clamp, fill, line, mix, oval } from './ink.js';
import { RULES } from './rules.js';
import { offer } from './slip.js';
import { sound } from './sound.js';
import { RABBIT } from './world.js';

const LONG = 8000; // with your eyes on the middle light. The first one goes after some five seconds (Bonneh and others, 2014), and when the clock is over you can also say that none does
const FONT = '800 #px "Album", "Segoe UI Black", system-ui, sans-serif';
// The rabbit against the dark, from between its eyes: one ear up, the other one down
const SHAPE = 'M-22 -23C-35 -52 -39 -86 -27 -101C-16 -103 -5 -68 -4 -32H5C7 -54 16 -74 28 -76C43 -77 60 -63 64 -44C53 -45 43 -50 37 -55C35 -42 30 -31 25 -25C33 -20 40.500 -5 40.500 8C40.500 18 31 24 21 26C32 36 37 52 36 72H-36C-37 52 -32 36 -21 26C-31 24 -40.500 18 -40.500 8C-40.500 -5 -33 -18 -22 -23Z';

// It gets ready while you are still up there, unseen, and `begin()` is when you fall into it. `play()` gives how many lights
// went out for you (null, if you skipped it) and its paper. `out()` turns the light on.
export function inTheDark({ stage, place, words, copy, step, still, says }) {
  const { world, pace } = place;
  const { story: t, tests: { dots: test } } = copy;
  const root = Object.assign(document.createElement('section'), { className: 'dark', innerHTML: '<canvas aria-hidden="true"></canvas>' });
  const spring = (v, force = 150, brake = 15) => new Spring(v, force, brake);
  // Everything goes in steps of the grid, from the middle light. The eyes are the last thing you see on the way down
  const eyes = { open: spring(1.25, 420, 26), x: spring(0, 200, 20), y: spring(1, 200, 20), home: spring(still ? 1 : 0, 170, 15), from: null, next: 2.4, shut: 0 };
  const claw = { x: spring(1.9, 90, 15), y: spring(AWAY, 90, 14), lean: spring(0, 90, 7) };
  const note = { x: spring(1.9), y: spring(AWAY), k: spring(1), text: null, mine: false };
  const counted = [0, 1, 2].map(() => spring(0, 300, 13));
  const glint = { at: null, k: 0 }; // the light that you have touched, and it was on
  const all = [eyes.open, eyes.x, eyes.y, eyes.home, ...Object.values(claw), note.x, note.y, note.k, ...counted];

  // Where the eyes are: they fall with the rabbit, and then they have their place
  const face = ({ s, x, y }) => [x - s * 1.9, y + s * EYES].map((to, i) => (eyes.from ? mix(eyes.from[i ? 'y' : 'x'], to, eyes.home.value) : to));
  // By the light of the middle one you can tell whose they are
  const under = (ctx, dots) => {
    if (dots.on.middle < 0.02) return;
    const [ex, ey] = face(dots);
    ctx.globalAlpha = dots.on.middle;
    at(ctx, ex, ey, 0, dots.s * 0.021, dots.s * 0.021, () => {
      const fur = ctx.createLinearGradient(20, -100, -10, 70);
      for (const [k, colour] of [[0, '#2a3350'], [0.55, '#1a2034'], [1, '#000']]) fur.addColorStop(k, colour);
      fill(ctx, fur, SHAPE);
    });
    ctx.globalAlpha = 1;
  };
  const over = (ctx, dots, dt) => {
    const { s, x, y, u, spots, h } = dots;
    for (const one of all) if (still) one.set(one.target); else one.step(dt);
    eyes.next -= dt;
    if (!eyes.home.target && world.view) { const { you, view: { z, ox, oy } } = world; eyes.from = { x: you.x * z + ox, y: (you.y - 75 * RABBIT) * z + oy }; } // both cover the whole window
    const [ex, ey] = face(dots);
    if (eyes.next < 0 && !eyes.still) { eyes.shut = 0.13; eyes.next = 1.6 + Math.random() * 2.6; }
    eyes.shut = Math.max(0, eyes.shut - dt);
    // The rabbit, or what you can see of it
    const wide = clamp(eyes.shut ? 0.06 : eyes.open.value, 0, 1.25);
    if (eyes.open.value > 0.03) for (const side of [-1, 1]) at(ctx, ex + s * side * 0.34, ey, 0, s, s, () => {
      if (wide < 0.16) return line(ctx, '#fffaf0', 0.07, 'M-0.200 0H0.200');
      oval(ctx, '#fffaf0', 0, 0, 0.23, 0.33 * wide);
      oval(ctx, C.ink, eyes.x.value * 0.08, eyes.y.value * 0.13 * wide, 0.13, 0.17 * Math.min(1, wide));
      return oval(ctx, '#ffffff', eyes.x.value * 0.08 - 0.04, eyes.y.value * 0.13 * wide - 0.06, 0.04);
    });
    const q = s / 19.4; // the hand and its paper fit between the last light and the edge
    const [cx, cy] = [x + claw.x.value * s, y + claw.y.value * s];
    if (cy < h + s * 3) {
      at(ctx, cx, cy, claw.lean.value, q, q, () => offer(ctx, note.mine ? null : note.text, true));
      // Its arm comes out of nowhere
      const [top, low] = [cy + s * 0.55, cy + s * 2.1];
      const fade = ctx.createLinearGradient(0, top, 0, low);
      fade.addColorStop(0, '#0000');
      fade.addColorStop(0.6, '#000');
      ctx.fillStyle = fade;
      ctx.fillRect(cx - s * 0.75, top, s * 1.5, s * 3); // no wider: the eyes are near
    }
    if (note.text && note.mine) at(ctx, x + note.x.value * s, y + note.y.value * s, -4, note.k.value * q, note.k.value * q, () => offer(ctx, note.text));
    if (glint.at && glint.k < 1) {
      glint.k = Math.min(1, glint.k + dt * 1.4);
      Object.assign(ctx, { strokeStyle: '#ffe600', lineWidth: 2.4 * u * (1 - glint.k), globalAlpha: 1 - glint.k });
      ctx.beginPath();
      ctx.arc(...glint.at, (13 + 34 * glint.k) * u, 0, 7);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    counted.forEach((one, i) => {
      if (one.value < 0.02) return;
      Object.assign(ctx, { font: FONT.replace('#', s * 0.95 * one.value), fillStyle: '#fff3d6', textAlign: 'center' });
      ctx.fillText(String(i + 1), spots[i][0] + s * 0.66, spots[i][1] + s * 0.32);
      ctx.textAlign = 'left';
    });
  };

  stage.append(root);
  const lights = new Dots(root.firstChild, { centre: 0.28, under, over });
  // Everything is painted once before anybody looks: the first time takes a phone a moment, and nobody wants it on the way down
  Object.assign(note, { text: test.papers.maybe });
  for (const s of [claw.y, note.y]) s.set(2);
  for (const one of counted) one.set(1);
  for (const middle of [1, 0.5]) { lights.on.middle = middle; lights.shoot(); }
  Object.assign(note, { text: null });
  for (const s of [claw.y, note.y]) s.set(AWAY);
  for (const one of counted) one.set(0);
  Object.assign(eyes, { from: null });
  Object.assign(lights, { asleep: true, on: { middle: 0, yellow: [0, 0, 0], blue: 0 } });
  const grow = (ms, draw) => new Promise((resolve) => {
    if (still) { draw(1); resolve(); return; }
    let past = 0;
    world.until((dt) => { past += dt; draw(Math.min(1, past / ms)); return past >= ms; }, Infinity).then(resolve);
  });
  const look = (x, y) => { eyes.x.target = x; eyes.y.target = y; };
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
    await pace.wait(330);
    tap('ting');
    await grow(130, (k) => { lights.on.middle = k; });
    for (const [i, [a, b]] of lights.spots.entries()) {
      reach((a - lights.x) / lights.s, (b - lights.y) / lights.s);
      await pace.wait(190);
      tap('pop');
      pop(i);
      if (!i) says(t.stare, { tail: 0.72, small: t.wait }); // you have had time to read who it was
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
      // It lands, and shuts its eyes
      Object.assign(eyes, { shut: 0.3, next: 3 });
      eyes.home.target = 1;
      eyes.open.target = 1;
      look(0.8, -1);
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
        if (still) says(t.stare, { tail: 0.72, small: t.wait });
        sound.bed('scratch', 0.16, 4); // somebody is busy in there
        eyes.still = true; // nothing else moves
        const from = lights.clock;
        const timer = setInterval(() => { lights.ring = (lights.clock - from) * 1000 / LONG; }, 60);
        // One of them goes out, and you say so. Later on you can also say that none has
        const touch = touched();
        const late = pace.wait(LONG, true).then(() => null);
        let seen = await Promise.race([words.answers([t.one]), touch, late]);
        if (seen === null) seen = await Promise.race([words.answers([t.one], { links: [t.none] }), touch]);
        clearInterval(timer);
        lights.ring = 0;
        eyes.still = false;
        lights.turning = false; // everything stops, and there are three
        sound.play('effect', { name: 'ting' });
        sound.bed('scratch', 0, 0.4);
        gone = seen ? 0 : 1;
        await pace.wait(glint.at ? 750 : 300);
      }
      /* ---- And its paper ---- */
      step('paper');
      words.hush();
      note.text = test.papers[RULES.dots({ gone })];
      sound.play('claw');
      claw.x.target = 2.28;
      claw.y.target = EYES + 0.7;
      claw.lean.speed = still ? 0 : 130;
      navigator.vibrate?.([20, 30, 30]);
      look(1, 0.1);
      eyes.open.target = 1.2;
      await pace.wait(420);
      sound.play('effect', { name: 'snap' });
      await words.ask(gone === null ? t.skipped : t.was, [t.some], { small: t.viral });
      /* ---- It counts them ---- */
      step('three');
      Object.assign(note, { mine: true });
      for (const k of ['x', 'y']) note[k].set(claw[k].value);
      Object.assign(note.x, { target: -1.9 });
      Object.assign(note.y, { target: EYES + 1.9 });
      note.k.target = 0.72;
      sound.play('page');
      grow(500, (k) => { lights.on.blue = 1 - k; });
      eyes.open.target = 1;
      const [big, small] = gone ? t.never : t.always;
      words.say(big, { small });
      let counting = true;
      (async () => {
        for (const i of [0, 1, 2]) {
          const [a, b] = lights.spots[i];
          reach((a - lights.x) / lights.s, (b - lights.y) / lights.s);
          look(claw.x.target / 2, -1);
          await pace.wait(330);
          if (!counting) return;
          counted[i].target = 1;
          tap('toc');
          navigator.vibrate?.(12);
          await pace.wait(240);
          if (!counting) return;
        }
        claw.x.target = 2.4;
        claw.y.target = AWAY;
      })();
      await words.answers([t.light]);
      counting = false;
      return { gone, paper: note.text };
    },
    async out() {
      sound.play('effect', { name: 'switch' });
      root.classList.add('off');
      setTimeout(() => { lights.destroy(); root.remove(); }, still ? 0 : 260);
    },
  };
}

const EYES = 5.1; // how far they are under the middle light
const AWAY = 16; // where the hand can't be seen

// The cover: a hill, somebody looking at a phone, and a row of molehills that
// comes all the way from the horizon. The last one is still moving.
// It fills the window, so a computer sees more meadow than a phone.

import { seededRandom } from './belief.js';
import { C, Spring, at, daisy, fill, leaf, line, oval } from './ink.js';
import { Rabbit } from './rabbit.js';
import { cloud, tree } from './soil.js';

// From far to near: x, y, size. They follow a wandering line that ends behind the rabbit.
const TRAIL = [[470, 19, 0.09], [424, 20, 0.1], [384, 21, 0.115], [352, 24, 0.13], [331, 29, 0.17], [300, 35, 0.22], [262, 43, 0.29], [222, 52, 0.36], [190, 64, 0.45], [174, 80, 0.56], [184, 100, 0.68], [216, 124, 0.82]];
const HILL = 'M-33 4C-30 -6 -22 -22 -9 -27C-2 -31 8 -29 13 -23C24 -16 30 -4 34 4Q0 11 -33 4Z';
const LIT = 'M-33 4C-30 -6 -22 -22 -9 -27C-2 -31 2 -30 5 -28C-6 -22 -10 -8 -8 7Q-22 7 -33 4Z';
const FLOWERS = [[52, 206, 30, 9, -8], [86, 236, 24, 7.5, 10], [330, 236, 34, 10, 9], [368, 214, 22, 7, -6], [28, 262, 26, 9, 6]];
const BLADES = [[124, 230, 26, -9], [132, 232, 17, 5], [214, 231, 20, 8], [222, 230, 30, 12], [16, 236, 30, -8], [64, 262, 24, 6], [292, 256, 26, -7], [302, 258, 18, 8], [386, 250, 34, 9]];

// What grows on both sides of the part that every phone sees
const random = seededRandom(4);
const between = (a, b) => a + random() * (b - a);
for (let i = 0; i < 74; i++) {
  const x = i % 2 ? between(-1300, -20) : between(420, 1700);
  const y = between(176, 420);
  if (i % 3) BLADES.push([x, y, between(16, 34), between(-9, 9)]);
  else FLOWERS.push([x, y, between(20, 34), between(6.5, 10), between(-9, 9)]);
}
for (const list of [FLOWERS, BLADES]) list.sort((a, b) => a[1] - b[1]);

function molehill(ctx, x, y, s) {
  at(ctx, x, y, 0, s, s, () => {
    oval(ctx, C.grassDark, 5, 6, 44, 6);
    fill(ctx, C.soil[1], HILL);
    fill(ctx, C.soil[0], LIT);
    oval(ctx, C.soil[2], 15, -11, 5, 4);
    oval(ctx, C.soil[2], 3, -20, 3.6, 2.8);
    oval(ctx, C.soil[2], 21, -1, 3.4, 2.6);
    oval(ctx, C.soil[0], -40, 5, 5, 4);
    oval(ctx, C.soil[1], 42, 6, 4.6, 3.6);
  });
}

// `host` is the page. The canvas goes behind it, all over the window.
export function cover(host) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.className = 'ground';
  host.prepend(canvas);
  const ctx = canvas.getContext('2d', { alpha: false });
  const rabbit = new Rabbit();
  const heave = new Spring(0, 90, 7);
  const ear = host.querySelector('.ear.two');
  let crumbs = [];
  let size;
  const measure = () => {
    const { left, top, width: w, height: h } = host.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(4.2e6 / (innerWidth * innerHeight)));
    size = { w, h, left, top, dpr };
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    Object.assign(canvas.style, { left: `${-left}px`, top: `${-top}px`, width: `${innerWidth}px`, height: `${innerHeight}px` });
  };
  measure();
  addEventListener('resize', measure);

  let clock = 0;
  let next = 1.4;
  let last = performance.now();
  let frame;
  const draw = () => {
    // 400 units across a phone. The hill starts where the words end.
    const z = Math.max(size.w / 400, size.h / 1000);
    const top = size.h / z - 372;
    const low = (innerHeight - size.top) / z - top;
    ctx.setTransform(size.dpr * z, 0, 0, size.dpr * z, size.left * size.dpr, size.top * size.dpr);
    ctx.fillStyle = C.sky;
    ctx.fillRect(-size.left / z, -size.top / z, innerWidth / z, innerHeight / z);
    for (const [x, y, s] of [[54, -36, 0.5], [318, -74, 0.62], [430, -28, 0.4], [-190, -210, 0.9], [-520, -70, 0.6], [640, -250, 1], [980, -110, 0.7], [-840, -260, 1.1], [1330, -220, 0.9]]) cloud(ctx, x + Math.sin(clock * 0.12 + x) * 9, top + y, s);
    at(ctx, 0, top, 0, 1, 1, () => {
      fill(ctx, C.far, 'M-1400 60V-30C-1000 -90 -760 -50 -480 0S-60 34 0 0C60 -34 130 -20 210 4S360 26 900 -22S1500 -70 1800 -20V80Z');
      fill(ctx, '#74bfae', 'M-1400 80V0C-1100 -40 -800 30 -500 46S-60 62 0 38C60 14 150 12 240 26S380 14 900 6S1500 30 1800 0V90Z');
      // The meadow, in three steps
      fill(ctx, '#8fc04a', 'M-1400 900V20C-1000 -10 -600 60 -300 64S-70 50 0 40C70 30 160 34 250 24S420 14 900 22S1500 60 1800 30V900Z');
      for (const [x, y, s] of [[-300, 66, 0.78], [-720, 52, 0.55], [760, 40, 0.84], [1290, 58, 0.6]]) at(ctx, x, y, 0, s, s, () => tree(ctx, Math.sin(clock * 0.7 + x) * 1.2));
      fill(ctx, '#9bc848', 'M-1400 900V60C-1000 100 -560 110 -280 108S-60 94 0 78C60 62 150 70 250 58S420 66 900 60S1500 100 1800 80V900Z');
      fill(ctx, C.grass, 'M-1400 900V150C-1000 110 -600 190 -300 188S-60 164 0 138C60 112 160 120 262 118S420 140 900 134S1400 110 1800 150V900Z');
      for (const [x, y, s] of TRAIL) molehill(ctx, x, y, s);
      // The last one is alive, and it is right behind
      const k = heave.value;
      at(ctx, 276, 168, 0, 1 + k * 0.05, 1 + k * 0.2, () => molehill(ctx, 0, 0, 1.02));
      for (const c of crumbs) at(ctx, c.x, c.y, c.turn, 1, 1, () => fill(ctx, c.colour, 'M-4 -2.500L3 -4L4 2L-1.500 4Z'));
      fill(ctx, C.grassDark, 'M112 226Q170 214 232 226Q174 240 112 226Z');
      for (const [x, y, h, r, t] of FLOWERS) {
        if (y > low + 40) continue;
        const sway = t + Math.sin(clock * 1.1 + x) * 3;
        at(ctx, x, y, sway, 1, 1, () => { line(ctx, C.grassDark, 3.6, `M0 2Q-5 ${(-h / 2).toFixed(1)} 0 ${(-h).toFixed(1)}`); daisy(ctx, 0, -h, r, x); });
      }
      at(ctx, 172, 224, 0, 0.92, 0.92, () => rabbit.draw(ctx));
      for (const [x, y, h, l] of BLADES) if (y < low + 40) leaf(ctx, C.grassDark, [x, y], [x + l * 0.2, y - h * 0.6], [x + l, y - h], (t) => 3.6 * (1 - t) + 0.3);
    });
  };
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    if (clock > next) {
      next = clock + 2.2 + Math.random() * 1.6;
      heave.speed += 7;
      for (let i = 0; i < 9; i++) crumbs.push({ x: 268 + Math.random() * 22, y: 140, vx: (Math.random() - 0.5) * 110, vy: -70 - Math.random() * 90, turn: Math.random() * 360, spin: (Math.random() - 0.5) * 700, colour: [C.soil[0], C.soil[1], C.grassDark][i % 3] });
      if (Math.random() < 0.7) { // one ear hears it, here and in the title. Only one
        rabbit.kick({ rt: -130 });
        ear?.animate?.([{ rotate: '0deg' }, { rotate: '-9deg', offset: 0.25 }, { rotate: '5deg', offset: 0.55 }, { rotate: '-2deg', offset: 0.8 }, { rotate: '0deg' }], 620);
      }
    }
    heave.step(dt);
    rabbit.step(dt);
    for (const c of crumbs) { c.vy += 420 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.turn += c.spin * dt; }
    crumbs = crumbs.filter((c) => c.y < 176);
    draw();
    frame = requestAnimationFrame(loop);
  };
  if (still) { rabbit.settle(); draw(); addEventListener('resize', draw); } else frame = requestAnimationFrame(loop);
  return { stop() { cancelAnimationFrame(frame); removeEventListener('resize', measure); removeEventListener('resize', draw); } };
}

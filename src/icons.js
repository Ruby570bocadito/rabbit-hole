// A small picture for each game. None of them says what it is really about.

import { stopwatch } from './breath.js';
import { STRIPES, stripe } from './colours.js';
import { miniDots } from './dots.js';
import { paw } from './fingers.js';
import { ballOf } from './flies.js';
import { flower } from './garden.js';
import { at, fill, line, oval } from './ink.js';
import { Mole } from './mole.js';

// Each one around (0, 0), in a card of 150 x 85
const ICONS = {
  flowers: ['#a4e2f7', (ctx) => {
    for (const [x, y, r, dir, colour] of [[-44, 4, 27, 1, '#c02468'], [44, 6, 27, -1, '#7a35c9'], [0, -4, 32, -1, '#2a4fd0']]) {
      line(ctx, '#5f9a2c', 5, `M${x} ${y}V60`);
      flower(ctx, { x, y, r, dir, colour }, true);
    }
  }],
  fingers: ['#f7c62f', (ctx) => at(ctx, 0, 58, 0, 0.3, 0.3, () => paw(ctx, [0, 0, 0, 1, 1]))],
  letter: ['#b79ac4', (ctx) => at(ctx, 0, 2, -5, 1, 1, () => {
    fill(ctx, '#0002', 'M-37 -21H41V29H-37Z');
    fill(ctx, '#fffaf0', 'M-40 -25H40V25H-40Z');
    fill(ctx, '#e9dcc0', 'M-40 25L-8 -2H8L40 25Z');
    fill(ctx, '#f3e6c8', 'M-40 -25H40L4 6Q0 9 -4 6Z');
    oval(ctx, '#7a35c9', 0, 4, 8.5, 8.5);
    oval(ctx, '#e6d5f2', 0, 5.5, 3.4, 2.8);
    for (const [x, y] of [[-4, 0.5], [0, -1], [4, 0.5]]) oval(ctx, '#e6d5f2', x, y, 1.4, 1.8);
  })],
  flies: ['#0d1a33', (ctx) => ballOf(ctx, 0, 0, 36, { angle: 0.7, size: 1.5 })],
  colours: ['#d6348c', (ctx) => {
    for (let i = 0; i < STRIPES; i++) { ctx.fillStyle = `rgb(${stripe(i).join(' ')})`; ctx.fillRect(-90 + (i * 180) / STRIPES, -60, 180 / STRIPES + 0.6, 120); }
  }],
  find: ['#fffaf0', (ctx) => {
    Object.assign(ctx, { fillStyle: '#1a1d2b', font: '800 23px "Page", system-ui, sans-serif', textAlign: 'center' });
    for (let y = 0; y < 3; y++) for (let x = 0; x < 6; x++) ctx.fillText(x === 4 && y === 1 ? 'C' : 'O', -55 + x * 22, -14 + y * 23);
    ctx.textAlign = 'left';
  }],
  dots: ['#24345e', (ctx) => at(ctx, 0, 2, 7, 0.96, 0.96, () => miniDots(ctx, 1.3))],
  yawn: ['#e9a36b', (ctx) => {
    const mole = new Mole();
    Object.assign(mole, { yawning: 0.63, clock: 0.4, sniffing: 0 });
    at(ctx, 0, 104, 0, 0.42, 0.42, () => mole.body(ctx));
  }],
  breath: ['#7fc0a4', (ctx) => at(ctx, 0, 2, 0, 1, 1, () => stopwatch(ctx, 3))],
};

export function icon(canvas, id) {
  const ctx = canvas.getContext('2d');
  const [colour, draw] = ICONS[id];
  const k = canvas.width / 150;
  ctx.setTransform(k, 0, 0, k, canvas.width / 2, canvas.height / 2);
  ctx.fillStyle = colour;
  ctx.fillRect(-90, -60, 180, 120);
  draw(ctx);
}

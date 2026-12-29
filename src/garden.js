// A garden of flowers as tall as a house. They seem to spin, and they are perfectly still: they are drawn once, on a sheet
// that nobody touches again. Without the yellow they stop, although they had never moved.

import { C, at, fill, leaf, line, oval, page, seededRandom } from './ink.js';
import { HOLE } from './plot.js';
import { wheel } from './wheels.js';

const COLOURS = ['#2a4fd0', '#7a35c9', '#c02468', '#1c7f4a'];
const PETALS = 12;
export const TALL = 300; // from the grass to the top of the highest one

// Three rows, each one between the flowers of the next. In the first there is a gap for a rabbit.
const FLOWERS = (() => {
  const random = seededRandom(8);
  const all = [];
  for (const [row, [y, r, shift]] of [[-252, 45, 0], [-166, 43, 42], [-84, 36, 0]].entries()) {
    for (let i = -9; i <= 9; i++) {
      const x = HOLE + i * 86 + shift;
      if (row === 2 && !i) continue;
      all.push({ x: x + (random() - 0.5) * 9, y: y + (random() - 0.5) * 12, r: r * (0.95 + random() * 0.08), dir: (i + row) % 2 ? -1 : 1, colour: COLOURS[(((i * 2 + row * 3) % 4) + 4) % 4] });
    }
  }
  return all;
})();

// Round petals, as many as the wheel has parts
const bloom = (r) => {
  const p = new Path2D();
  for (let i = 0; i <= PETALS; i++) {
    const a = (i / PETALS) * Math.PI * 2;
    const m = a - Math.PI / PETALS;
    const to = [Math.cos(a) * r * 0.93, Math.sin(a) * r * 0.93];
    if (i) p.quadraticCurveTo(Math.cos(m) * r * 1.1, Math.sin(m) * r * 1.1, ...to); else p.moveTo(...to);
  }
  return p;
};

function stem(ctx, { x, y, r }, i) {
  const lean = (i % 3) - 1;
  line(ctx, '#5f9a2c', 5, new Path2D(`M${x + lean * 9} 6Q${x - lean * 7} ${y * 0.45} ${x} ${y + r * 0.6}`));
  line(ctx, '#8dbb3a', 1.8, new Path2D(`M${x + lean * 9 - 1.2} 6Q${x - lean * 7 - 1.2} ${y * 0.45} ${x - 1.2} ${y + r * 0.6}`));
  const side = i % 2 ? 1 : -1;
  const [ax, ay] = [x - lean * 1.5, y * 0.33];
  leaf(ctx, '#7eae34', [ax, ay], [ax + side * 17, ay - 19], [ax + side * 34, ay - 11], (t) => 6.6 * Math.sin(Math.PI * Math.min(1, t * 0.94 + 0.05)));
}

export function flower(ctx, { x, y, r, dir, colour }, trick) {
  at(ctx, x, y, 0, 1, 1, () => {
    ctx.save();
    ctx.clip(bloom(r));
    wheel(ctx, 0, 0, r * 1.06, dir, { units: PETALS, trick, colour });
    ctx.restore();
    oval(ctx, '#d99a1e', 0, 0.6, r * 0.3);
    oval(ctx, '#f7c62f', 0, 0, r * 0.27);
    oval(ctx, '#ffe07a', -r * 0.07, -r * 0.08, r * 0.11);
  });
}

export class Garden {
  constructor(world) {
    this.world = world;
    this.yellow = 1; // how much of the yellow is left
  }

  // Everything is drawn once, for the window there is now
  #plant({ left, right, z }) {
    const more = (right - left) * 0.45; // for when the camera moves
    const box = { x: left - more, y: -TALL - 14, w: right - left + 2 * more, h: TALL + 24 };
    const scale = Math.min(z * this.world.dpr, 5200 / box.w);
    this.near = FLOWERS.filter((f) => f.x + f.r > box.x && f.x - f.r < box.x + box.w);
    const draw = (trick) => {
      const sheet = page(Math.ceil(box.w * scale), Math.ceil(box.h * scale));
      const ctx = sheet.getContext('2d');
      ctx.scale(scale, scale);
      ctx.translate(-box.x, -box.y);
      this.near.forEach((f, i) => stem(ctx, f, i));
      this.near.forEach((f) => flower(ctx, f, trick));
      return sheet;
    };
    this.sheet = { ...box, z, sheets: [true, false].map((trick) => (trick ? this.yellow > 0 : this.yellow < 1) && draw(trick)), draw };
  }

  // The window is another size, and so are the flowers
  grow() { this.sheet = null; }

  // The yellow falls off all of them, and that is all that happens to them
  async shed(ms = 1100) {
    const { world } = this;
    this.sheet.sheets[1] ||= this.sheet.draw(false);
    for (const f of this.near) for (let i = 0; i < 3; i++) world.burst(f.x + (Math.random() - 0.5) * f.r, f.y + (Math.random() - 0.5) * f.r, 1, { colours: ['#f2dc2a', '#ffe96a'], size: 4.4, push: 26, up: 16, g: 0.32, floor: 0 });
    await world.tween(ms, (t) => { this.yellow = 1 - t; });
    this.sheet.sheets[0] = null;
  }

  draw(ctx, view) {
    if (view.top > 10) return;
    const old = this.sheet;
    // Much closer than when they were drawn, they would look blurred
    if (!old || (view.z > old.z * 1.15 && this.world.quiet)) this.#plant(view);
    const { sheets, x, y, w, h } = this.sheet;
    if (sheets[1]) ctx.drawImage(sheets[1], x, y, w, h);
    if (!sheets[0]) return;
    ctx.globalAlpha = Math.min(1, this.yellow);
    ctx.drawImage(sheets[0], x, y, w, h);
    ctx.globalAlpha = 1;
  }
}

// A few of them in a small picture, on the sky.
export function bunch(canvas, trick) {
  const { clientWidth: w, clientHeight: h } = canvas;
  if (!w || !h) return;
  const dpr = Math.min(3, devicePixelRatio || 1);
  Object.assign(canvas, { width: Math.round(w * dpr), height: Math.round(h * dpr) });
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = C.sky;
  ctx.fillRect(0, 0, w, h);
  const n = Math.max(3, Math.round(w / h));
  for (let i = 0; i < n; i++) flower(ctx, { x: (w * (i + 0.5)) / n, y: h / 2, r: Math.min(h * 0.47, (w / n) * 0.49), dir: i % 2 ? -1 : 1, colour: ['#2a4fd0', '#c02468', '#1f7a3a', '#7a35c9'][i % 4] }, trick);
}

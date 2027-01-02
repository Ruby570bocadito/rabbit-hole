// A garden of flowers as tall as a house. They seem to spin, and they are perfectly still: they are drawn once, on a sheet
// that nobody touches again. Without the yellow they stop, although they had never moved.

import { C, at, fill, leaf, line, oval, page, seededRandom } from './ink.js';
import { HOLE } from './plot.js';
import { wheel } from './wheels.js';

const COLOURS = ['#3f73ff', '#9457f5', '#e0357a', '#1f8f50']; // each one, as bright as a fifth of the white
const PETALS = 12;
export const TALL = 300; // from the grass to the top of the highest one

// Few and very big: they spin more the further they are from where you look, so on a phone the next one has to be a hand
// away. Two rows, each one between the flowers of the other. The one in the middle is higher: under it there is a rabbit.
const FLOWERS = (() => {
  const random = seededRandom(8);
  const all = [];
  for (const [row, [y, r, shift]] of [[-234, 62, 63], [-103, 53, 0]].entries()) {
    for (let i = -7; i <= 7; i++) {
      const middle = row && !i;
      const x = HOLE + i * 126 + shift - (row ? Math.sign(i) * 11 : 0);
      all.push({ n: all.length, x: x + (random() - 0.5) * 6, y: (middle ? -127 : y) + (random() - 0.5) * 8, r: middle ? 46 : r * (0.97 + random() * 0.06), dir: (i + row) % 2 ? -1 : 1, colour: COLOURS[(((i + row * 2) % 4) + 4) % 4] });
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
  line(ctx, '#5f9a2c', 6.5, new Path2D(`M${x + lean * 9} 6Q${x - lean * 7} ${y * 0.45} ${x} ${y + r * 0.6}`));
  line(ctx, '#8dbb3a', 2.2, new Path2D(`M${x + lean * 9 - 1.5} 6Q${x - lean * 7 - 1.5} ${y * 0.45} ${x - 1.5} ${y + r * 0.6}`));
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

// Around a flower, and how far a point is from the way of a finger
const SPOTS = [[0, 0], ...Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4) * 0.66, Math.sin(i * Math.PI / 4) * 0.66])];
const away = (a, b, p, q) => {
  const [dx, dy] = [q.x - p.x, q.y - p.y];
  const t = Math.max(0, Math.min(1, ((a - p.x) * dx + (b - p.y) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(a - p.x - dx * t, b - p.y - dy * t);
};

export class Garden {
  constructor(world) {
    this.world = world;
    this.yellow = 1; // how much of the yellow is left
    this.clean = new Set(); // the flowers that a finger has cleaned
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
      for (const f of this.near) stem(ctx, f, f.n); // its own number: counting only the ones in view, they would turn round when the camera moves
      this.near.forEach((f) => flower(ctx, f, trick));
      return sheet;
    };
    this.sheet = { ...box, z, sheets: [true, false].map((trick) => (trick ? this.yellow > 0 : this.yellow < 1 || this.clean.size) && draw(trick)), draw };
    // The ones that were clean, still are
    if (this.clean.size && this.yellow > 0) {
      const were = [...this.clean];
      this.clean.clear();
      for (const f of were) { f.left = null; this.rub(f, f, f.r); }
    }
  }

  // The window is another size, and so are the flowers
  grow() { this.sheet = null; }

  // The yellow falls off all of them, and that is all that happens to them
  async shed(ms = 1100) {
    const { world } = this;
    this.sheet.sheets[1] ||= this.sheet.draw(false);
    for (const f of this.near) if (!this.clean.has(f)) this.#pollen(f.x, f.y, 3, f.r);
    await world.tween(ms, (t) => { this.yellow = 1 - t; });
    this.sheet.sheets[0] = null;
  }

  #pollen(x, y, n, wide) {
    for (let i = 0; i < n; i++) this.world.burst(x + (Math.random() - 0.5) * wide, y + (Math.random() - 0.5) * wide, 1, { colours: ['#f2dc2a', '#ffe96a'], size: 4.4, push: 26, up: 16, g: 0.32, floor: 0 });
  }

  // The yellow comes off where a finger goes, from one point to another. The flowers don't notice: they stay as they are.
  // Gives the flower that has just lost the last of it, if there is one
  rub(from, to, reach) {
    const { sheets, x, y, w, draw } = this.sheet;
    if (!sheets[0]) return null;
    sheets[1] ||= draw(false);
    const ctx = sheets[0].getContext('2d');
    const k = sheets[0].width / w;
    ctx.setTransform(k, 0, 0, k, -x * k, -y * k);
    Object.assign(ctx, { globalCompositeOperation: 'destination-out', lineWidth: reach * 2, lineCap: 'round' });
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x + 0.01, to.y);
    ctx.stroke();
    let done = null;
    for (const f of this.near) {
      if (this.clean.has(f) || Math.hypot(to.x - f.x, to.y - f.y) > f.r + reach) continue;
      f.left ??= SPOTS.map(([a, b]) => [f.x + a * f.r, f.y + b * f.r]);
      const before = f.left.length;
      f.left = f.left.filter(([a, b]) => away(a, b, from, to) > reach);
      if (f.left.length < before) this.#pollen(to.x, to.y, 2, reach);
      if (f.left.length > SPOTS.length / 2) continue;
      // The rest of it falls by itself
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r * 1.14, 0, 7);
      ctx.fill();
      this.#pollen(f.x, f.y, 9, f.r * 1.5);
      this.clean.add(f);
      done = f;
    }
    ctx.globalCompositeOperation = 'source-over';
    return done;
  }

  draw(ctx, view) {
    if (view.top > 10) return;
    const old = this.sheet;
    // Much closer than when they were drawn, they would look blurred. And there are flowers as far as you can see
    if (!old || (view.z > old.z * 1.15 && this.world.quiet) || view.left < old.x || view.right > old.x + old.w) this.#plant(view);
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
  for (let i = 0; i < n; i++) flower(ctx, { x: (w * (i + 0.5)) / n, y: h / 2, r: Math.min(h * 0.47, (w / n) * 0.49), dir: i % 2 ? -1 : 1, colour: COLOURS[i % 4] }, trick);
}

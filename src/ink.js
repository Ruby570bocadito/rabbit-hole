// Ink: flat shapes on a canvas, springs, and the palette of the book.
// One light, always from the upper left.

export const C = {
  // The ground: one bottle green in flat steps, darker as it goes down.
  soil: ['#23664f', '#1b5344', '#154138', '#0f302c', '#0a2122'],
  vein: ['#2f7a5e', '#266551', '#1e5145', '#173f39', '#122f2e'], // things buried in each layer
  tunnel: '#4c9a78',
  tunnelDark: '#0c2723',
  night: '#06130f',
  grass: '#a8cf45',
  grassDark: '#7eae34',
  sky: '#a4e2f7', // the colour of "with eyes": the sky and the mole's iris
  glow: '#d9f5ff',
  skyDeep: '#4fbfe8',
  far: '#8fd0d6',
  cream: '#fff3d6',
  lie: '#ff5a3d', // misleads. Nothing else in the page may use it
  lieDark: '#c23a2a',
  ink: '#1a1d2b',
};

const paths = new Map();
export const path = (d) => {
  let p = paths.get(d);
  if (!p) paths.set(d, (p = new Path2D(d)));
  return p;
};

export function fill(ctx, colour, d) {
  ctx.fillStyle = colour;
  ctx.fill(typeof d === 'string' ? path(d) : d);
}

export function line(ctx, colour, width, d) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(typeof d === 'string' ? path(d) : d);
}

export function oval(ctx, colour, x, y, rx, ry = rx, turn = 0) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), turn, 0, Math.PI * 2);
  ctx.fill();
}

// Runs `draw` moved, turned (degrees) and scaled.
export function at(ctx, x, y, turn, sx, sy, draw) {
  ctx.save();
  ctx.translate(x, y);
  if (turn) ctx.rotate((turn * Math.PI) / 180);
  if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);
  draw();
  ctx.restore();
}

// A number that chases its target. `force` pulls, `brake` calms it down.
export class Spring {
  constructor(value = 0, force = 170, brake = 17) {
    Object.assign(this, { value, target: value, speed: 0, force, brake });
  }

  set(value) {
    this.value = this.target = value;
    this.speed = 0;
  }

  step(dt) {
    for (let left = dt; left > 0; left -= 1 / 120) {
      const t = Math.min(left, 1 / 120);
      this.speed += ((this.target - this.value) * this.force - this.speed * this.brake) * t;
      this.value += this.speed * t;
    }
    return this.value;
  }
}

// A sheet to draw on once and stamp many times. `dry` hands it over finished,
// so the browser paints it now and not in the middle of a camera move.
export const page = (w, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export const sheet = (w, h = w) => {
  const c = globalThis.OffscreenCanvas && new OffscreenCanvas(w, h);
  return c?.getContext('2d') ? c : page(w, h); // some browsers have one that cannot draw
};
export const dry = (c) => c.transferToImageBitmap?.() ?? c;

export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const easeOut = (t) => 1 - (1 - t) ** 3;

// A closed soft curve through points.
export function loop(points) {
  const p = new Path2D();
  const n = points.length;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const first = mid(points[n - 1], points[0]);
  p.moveTo(...first);
  for (let i = 0; i < n; i++) p.quadraticCurveTo(...points[i], ...mid(points[i], points[(i + 1) % n]));
  p.closePath();
  return p;
}

// A leaf that bends: ears, roots, petals. `width(t)` is half the thickness at t.
export function leaf(ctx, colour, from, knee, to, width) {
  const left = [];
  const right = [];
  const N = 18;
  for (let i = 0; i <= N; i++) {
    const t = 1 - (1 - i / N) ** 1.7; // finer near the tip, so that it ends round
    const u = 1 - t;
    const x = u * u * from[0] + 2 * u * t * knee[0] + t * t * to[0];
    const y = u * u * from[1] + 2 * u * t * knee[1] + t * t * to[1];
    const dx = 2 * u * (knee[0] - from[0]) + 2 * t * (to[0] - knee[0]);
    const dy = 2 * u * (knee[1] - from[1]) + 2 * t * (to[1] - knee[1]);
    const l = Math.hypot(dx, dy) || 1;
    const w = width(t);
    left.push([x - (dy / l) * w, y + (dx / l) * w]);
    right.push([x + (dy / l) * w, y - (dx / l) * w]);
  }
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(...left[0]);
  for (const p of left) ctx.lineTo(...p);
  for (const p of right.reverse()) ctx.lineTo(...p);
  ctx.closePath();
  ctx.fill();
}

// The same daisy grows in the meadow and, later, on the mole's head.
export function daisy(ctx, x, y, r, turn = 0) {
  at(ctx, x, y, turn, 1, 1, () => {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      oval(ctx, i % 9 < 5 ? '#ffffff' : '#dfe8ee', Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.42, r * 0.2 + (i % 3) * r * 0.02, a);
    }
    oval(ctx, '#f7c62f', 0, 0, r * 0.32);
    oval(ctx, '#ffe07a', -r * 0.09, -r * 0.1, r * 0.13);
  });
}

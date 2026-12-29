// The test that goes round the feeds: a grid of blue crosses turns, you look at the middle, and the yellow lights around
// it seem to go out. They never do: once they are on, nothing here moves, hides or dims a yellow light, and nothing
// touches the black next to it. Sizes after Bonneh, Cooperman and Sagi (2001) and Michael Bach's demonstration, for a
// phone at a forearm.

import { clamp } from './ink.js';

const PER_MINUTE = 13; // turns of the grid
const DOTS = [-150, -30, 90]; // where they are around it, in degrees
const YELLOW = '#ffe600';
const BLUE = '#2f62ff';
const LOOK = '#8cb8ff'; // the one in the middle

export class Dots {
  // `under` paints behind the crosses, and `over` on top of everything. `on` says how much of each light there is, from 0 to 1, and `ring` how long is left
  constructor(canvas, { centre = 0.46, size = 1, under, over } = {}) {
    Object.assign(this, { centre, size, under, over, canvas, ctx: canvas.getContext('2d', { alpha: false }), angle: 0, pace: 0, turning: false, clock: 0, alive: true, asleep: false });
    this.on = { middle: 1, yellow: [1, 1, 1], blue: 1 };
    this.ring = 0;
    this.sizes = new ResizeObserver(() => this.#measure());
    this.sizes.observe(canvas);
    this.#measure();
    this.last = performance.now();
    this.frame = requestAnimationFrame((now) => this.#loop(now));
  }

  #measure() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    const dpr = Math.min(3, devicePixelRatio || 1, Math.sqrt(5e6 / (w * h)));
    Object.assign(this.canvas, { width: Math.round(w * dpr), height: Math.round(h * dpr) });
    const s = Math.min(w * 0.118, h * 0.056) * this.size; // from one cross to the next
    const [x, y] = [Math.round(w / 2), Math.round(h * this.centre)];
    const spots = DOTS.map((turn) => [x + Math.round(Math.cos((turn * Math.PI) / 180) * s * 2), y + Math.round(Math.sin((turn * Math.PI) / 180) * s * 2)]);
    const r = s * 0.1;
    const grid = [];
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (i || j) grid.push([i * s, j * s]);
    const arm = s * 0.25;
    const cross = new Path2D(`M${-arm} 0H${arm}M0 ${-arm}V${arm}`);
    Object.assign(this, { w, h, dpr, s, x, y, r, spots, grid, cross });
    this.#draw(0);
  }

  #loop(now) {
    if (!this.alive) return;
    this.frame = requestAnimationFrame((t) => this.#loop(t));
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (this.asleep) return;
    this.clock += dt;
    this.pace += ((this.turning ? 1 : 0) - this.pace) * Math.min(1, dt * 6);
    this.angle += PER_MINUTE * (Math.PI / 30) * this.pace * dt;
    this.#draw(dt);
  }

  #draw(dt) {
    const { ctx, w, h, dpr, s, x, y, r, spots, grid, cross, on } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    this.under?.(ctx, this);
    Object.assign(ctx, { strokeStyle: BLUE, lineWidth: s * 0.075, lineCap: 'butt' });
    const [cos, sin] = [Math.cos(this.angle), Math.sin(this.angle)];
    if (on.blue > 0) for (const [i, j] of grid) {
      // A cross goes out before it gets to a light: its place and the black around it never change
      const [a, b] = [x + i * cos - j * sin, y + i * sin + j * cos];
      const far = Math.min(...spots.map(([p, q]) => Math.hypot(p - a, q - b)));
      ctx.globalAlpha = clamp((far - r * 4.4) / (r * 2.6), 0, 1) * on.blue;
      if (!ctx.globalAlpha) continue;
      ctx.setTransform(dpr * cos, dpr * sin, -dpr * sin, dpr * cos, dpr * a, dpr * b);
      ctx.stroke(cross);
    }
    ctx.globalAlpha = 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const light = (colour, a, b, size) => { if (size <= 0) return; ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(a, b, size, 0, 7); ctx.fill(); };
    spots.forEach(([a, b], i) => light(YELLOW, a, b, r * on.yellow[i]));
    light(LOOK, x, y, r * (1.05 + 0.2 * Math.sin(this.clock * 5)) * on.middle);
    // How long is left, where you are looking
    if (this.ring > 0) {
      Object.assign(ctx, { strokeStyle: LOOK, lineWidth: Math.max(1.5, s * 0.04), lineCap: 'round' });
      ctx.beginPath();
      ctx.arc(x, y, r * 2.7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, this.ring));
      ctx.stroke();
    }
    this.over?.(ctx, this, dt);
  }

  // One picture, now
  shoot() { this.#draw(0); }

  destroy() {
    this.alive = false;
    cancelAnimationFrame(this.frame);
    this.sizes.disconnect();
  }
}

// The same test, small, on a phone about 56 wide and 76 tall.
export function miniDots(ctx, clock) {
  ctx.fillStyle = '#12141f';
  ctx.beginPath();
  ctx.roundRect(-30, -40, 60, 80, 8);
  ctx.fill();
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.roundRect(-26, -36, 52, 72, 5);
  ctx.fill();
  const [cos, sin] = [Math.cos(clock * PER_MINUTE * Math.PI / 30), Math.sin(clock * PER_MINUTE * Math.PI / 30)];
  Object.assign(ctx, { strokeStyle: BLUE, lineWidth: 1.6 });
  ctx.beginPath();
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
    if (!i && !j) continue;
    const [a, b] = [(i * cos - j * sin) * 8, (i * sin + j * cos) * 8];
    ctx.moveTo(a - 2.6 * cos, b - 2.6 * sin);
    ctx.lineTo(a + 2.6 * cos, b + 2.6 * sin);
    ctx.moveTo(a + 2.6 * sin, b - 2.6 * cos);
    ctx.lineTo(a - 2.6 * sin, b + 2.6 * cos);
  }
  ctx.stroke();
  for (const [colour, x, y] of [[YELLOW, -13, -9], [YELLOW, 13, -9], [YELLOW, 0, 15], [LOOK, 0, 0]]) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, 7);
    ctx.fill();
  }
}

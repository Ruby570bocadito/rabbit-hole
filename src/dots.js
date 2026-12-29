// The test that goes round the feeds: a grid of blue crosses turns, you look at the middle, and the yellow lights around
// it seem to go out. They never do: once they are on, nothing here moves, hides or dims a yellow light, and nothing
// touches the black next to it. The sizes come from two studies, for a phone at a forearm: a light 0.2° wide with nothing
// blue within 0.4° of it (Libedinsky and others, 2009), and 11 by 11 crosses, 0.8° wide, one every 1.2° (Bonneh and others, 2014).

import { clamp } from './ink.js';

const PER_MINUTE = 13; // turns of the grid
const DOTS = [-135, -45, 90]; // where they are around it, in degrees
const FAR = 160; // and how far from it, on a phone: the further, the sooner they go
const YELLOW = '#ffe600';
const WARM = '#ffc23a'; // what it lights around it
const BLUE = '#2f62ff';
const LOOK = '#8cb8ff'; // the one in the middle
const [WHOLE, GONE] = [5, 8.4]; // in steps from the middle: up to where the crosses are whole, and where there are none. A wheel with no edge

export class Dots {
  // `under` paints behind the crosses, and `over` on top of everything. `on` says how much of each light there is, from 0 to 1, and `ring` how long is left
  constructor(canvas, { centre = 0.46, size = 1, under, over } = {}) {
    Object.assign(this, { centre, size, under, over, canvas, ctx: canvas.getContext('2d', { alpha: false }), angle: 0, pace: 0, turning: false, clock: 0, alive: true, asleep: false });
    this.on = { middle: 1, yellow: [1, 1, 1], blue: 1, glow: [1, 1, 1] };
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
    const s = Math.min(w * 0.118, h * 0.056) * this.size; // how big everybody else is
    const u = Math.min(w / 390, h / 700, 1.35) * this.size;
    const [x, y] = [Math.round(w / 2), Math.round(h * this.centre)];
    const spots = DOTS.map((turn) => [x + Math.round(Math.cos((turn * Math.PI) / 180) * FAR * u), y + Math.round(Math.sin((turn * Math.PI) / 180) * FAR * u)]);
    const r = 3.2 * u;
    const [step, arm] = [35 * u, 11.5 * u];
    const grid = new Path2D();
    for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) {
      if ((!i && !j) || Math.hypot(i, j) > GONE) continue;
      const [a, b] = [i * step, j * step];
      grid.moveTo(a - arm, b); grid.lineTo(a + arm, b); grid.moveTo(a, b - arm); grid.lineTo(a, b + arm);
    }
    const fade = (from, to, colour, a = 0, b = 0) => {
      const soft = this.ctx.createRadialGradient(a, b, from, a, b, to);
      soft.addColorStop(0, colour);
      soft.addColorStop(1, `${colour.slice(0, 7)}00`);
      return soft;
    };
    const wheel = fade(WHOLE * step, GONE * step, BLUE);
    const halos = spots.map(([a, b]) => {
      const halo = fade(r * 0.6, 30 * u, `${WARM}c8`, a, b);
      halo.addColorStop(0.18, `${WARM}62`);
      halo.addColorStop(0.5, `${WARM}1c`);
      return halo;
    });
    Object.assign(this, { w, h, dpr, s, u, x, y, r, spots, grid, wheel, halos });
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
    const { ctx, w, h, dpr, u, x, y, r, spots, grid, wheel, halos, on } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    this.under?.(ctx, this);
    const light = (colour, a, b, size) => { if (size <= 0) return; ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(a, b, size, 0, 7); ctx.fill(); };
    if (on.blue > 0) {
      const [cos, sin] = [dpr * Math.cos(this.angle), dpr * Math.sin(this.angle)];
      ctx.setTransform(cos, sin, -sin, cos, dpr * x, dpr * y);
      Object.assign(ctx, { strokeStyle: wheel, lineWidth: 3 * u, lineCap: 'butt', globalAlpha: clamp(on.blue, 0, 1) });
      ctx.stroke(grid);
      ctx.globalAlpha = 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // The crosses go behind these: the place of each light, and the black around it, never change
      for (const [a, b] of [...spots, [x, y]]) light('#000', a, b, 12 * u);
    }
    // A little light around each one, and none at all while you look at the middle: then they are as in the studies
    const soft = 1 - Math.min(1, this.pace * 1.6);
    spots.forEach(([a, b], i) => {
      if (soft > 0.01 && on.yellow[i] > 0.01) {
        ctx.globalAlpha = Math.min(1, soft * on.yellow[i] * on.glow[i] * 0.7);
        light(halos[i], a, b, 30 * u);
        ctx.globalAlpha = 1;
      }
      light(YELLOW, a, b, r * on.yellow[i]);
    });
    light(LOOK, x, y, u * (4.2 + 0.7 * Math.sin(this.clock * 5)) * on.middle);
    // How long is left, where you are looking
    if (this.ring > 0) {
      // A clock, right where you are looking
      Object.assign(ctx, { strokeStyle: LOOK, lineWidth: 2.2 * u, lineCap: 'round', globalAlpha: 0.3 });
      ctx.beginPath();
      ctx.arc(x, y, 9.5 * u, 0, 7);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(x, y, 9.5 * u, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, this.ring));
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

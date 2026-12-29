// The test that goes round the feeds: a grid of blue crosses turns, you look at the middle, and the
// yellow dots around it seem to go away. They never do. Nothing here moves, hides or dims a yellow dot,
// and nothing touches the black next to it. A robot compares their pixels, frame by frame, to prove it.
// Sizes after Bonneh, Cooperman and Sagi (2001) and Michael Bach's demonstration, for a phone at a forearm.

import { clamp } from './ink.js';

const PER_MINUTE = 13; // turns of the grid
const CENTRE = 0.46; // where the middle goes, from top to bottom
const DOTS = [-150, -30, 90]; // where they are around it, in degrees
const YELLOW = '#ffe600';
const BLUE = '#2f62ff';
const LOOK = '#8cb8ff'; // the one in the middle

export class Dots {
  constructor(canvas, { centre = CENTRE, size = 1 } = {}) {
    Object.assign(this, { centre, size, canvas, ctx: canvas.getContext('2d', { alpha: false }), angle: 0, pace: 0, turning: false, clock: 0, alive: true });
    this.sizes = new ResizeObserver(() => this.#measure());
    this.sizes.observe(canvas);
    this.#measure();
    this.last = performance.now();
    this.frame = requestAnimationFrame((now) => this.#loop(now));
  }

  #measure() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    const dpr = Math.min(3, devicePixelRatio || 1);
    Object.assign(this.canvas, { width: Math.round(w * dpr), height: Math.round(h * dpr) });
    const s = Math.min(w * 0.118, h * 0.062) * this.size; // from one cross to the next
    const [x, y] = [Math.round(w / 2), Math.round(h * this.centre)];
    const spots = DOTS.map((turn) => [x + Math.round(Math.cos((turn * Math.PI) / 180) * s * 2), y + Math.round(Math.sin((turn * Math.PI) / 180) * s * 2)]);
    const r = s * 0.1;
    const grid = [];
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) if (i || j) grid.push([i * s, j * s]);
    const arm = s * 0.25;
    const cross = new Path2D(`M${-arm} 0H${arm}M0 ${-arm}V${arm}`);
    Object.assign(this, { w, h, dpr, s, x, y, r, spots, grid, cross });
    this.#draw();
  }

  #loop(now) {
    if (!this.alive) return;
    this.frame = requestAnimationFrame((t) => this.#loop(t));
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.clock += dt;
    this.pace += ((this.turning ? 1 : 0) - this.pace) * Math.min(1, dt * 6);
    this.angle += PER_MINUTE * (Math.PI / 30) * this.pace * dt;
    this.#draw();
  }

  #draw() {
    const { ctx, w, h, dpr, s, x, y, r, spots, grid, cross } = this;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    Object.assign(ctx, { strokeStyle: BLUE, lineWidth: s * 0.075, lineCap: 'butt' });
    const [cos, sin] = [Math.cos(this.angle), Math.sin(this.angle)];
    for (const [i, j] of grid) {
      // A cross goes out before it gets to a dot: its place and the black around it never change
      const [a, b] = [x + i * cos - j * sin, y + i * sin + j * cos];
      const far = Math.min(...spots.map(([p, q]) => Math.hypot(p - a, q - b)));
      ctx.globalAlpha = clamp((far - r * 4.4) / (r * 2.6), 0, 1);
      if (!ctx.globalAlpha) continue;
      ctx.setTransform(dpr * cos, dpr * sin, -dpr * sin, dpr * cos, dpr * a, dpr * b);
      ctx.stroke(cross);
    }
    ctx.globalAlpha = 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    spots.forEach(([a, b]) => {
      ctx.fillStyle = YELLOW;
      ctx.beginPath();
      ctx.arc(a, b, r, 0, 7);
      ctx.fill();
    });
    ctx.fillStyle = LOOK;
    ctx.beginPath();
    ctx.arc(x, y, r * (1.05 + 0.2 * Math.sin(this.clock * 5)), 0, 7);
    ctx.fill();
  }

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

// When somebody keeps a finger down, anywhere: [from, to] in seconds, for as long as `signal` says.
export function holds(target, signal) {
  let start = performance.now();
  let left = 0; // when the page was last hidden: that time doesn't count
  const now = () => (performance.now() - start) / 1000;
  const gaps = [];
  let since = null;
  const down = () => { since ??= now(); target.classList.add('held'); };
  const up = () => { if (since === null) return; gaps.push([since, Math.max(now(), since + 0.25)]); since = null; target.classList.remove('held'); };
  const on = (what, type, fn) => what.addEventListener(type, fn, { signal });
  on(document, 'visibilitychange', () => { if (document.hidden) { up(); left = performance.now(); } else if (left) { start += performance.now() - left; left = 0; } });
  on(target, 'pointerdown', (e) => { if (e.isPrimary && !e.button) down(); });
  for (const type of ['pointerup', 'pointercancel', 'blur']) on(window, type, up);
  on(window, 'keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); down(); } });
  on(window, 'keyup', up);
  on(target, 'contextmenu', (e) => e.preventDefault());
  return { gaps, now, get down() { return since !== null; }, end: up };
}

// Two bands of the same length: one with the holes you saw, and one with what there was.
export const band = (gaps, total) => `<svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path fill="${YELLOW}" d="M0 0H100V10H0z"/>${gaps.map(([a, b]) => `<path fill="#000" d="M${((a / total) * 100).toFixed(2)} 0H${((Math.min(b, total) / total) * 100).toFixed(2)}V10H${((a / total) * 100).toFixed(2)}z"/>`).join('')}</svg>`;

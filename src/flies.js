// A ball of fireflies. It turns to the left, or to the right: nothing in it says which. Every light goes from side to side
// along its own line, all the same size and just as bright, and your head does the rest.

import { clamp, seededRandom } from './ink.js';

const HOW_MANY = 84;
const TURN = 0.95; // radians a second

const LIGHTS = (() => {
  const random = seededRandom(23);
  // Evenly spread over a ball, with a little disorder
  return Array.from({ length: HOW_MANY }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / HOW_MANY;
    return { y: y + (random() - 0.5) * 0.03, r: Math.sqrt(1 - y * y), a: i * 2.39996 + random() * 0.5 };
  });
})();

export class Flies {
  // It fits between `above` and `below`
  constructor(canvas, { above, below, centre = 0.44, still = false, lines = 0 }) {
    Object.assign(this, { canvas, above, below, centre, still, lines, angle: 0, cue: 0, side: 1, clock: 0 });
    let last = performance.now();
    const loop = (now) => {
      if (this.gone) return;
      requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      this.clock += dt;
      this.angle += TURN * dt * (still ? 0.45 : 1);
      this.cue = Math.max(0, this.cue - dt / 2.4);
      this.#draw();
    };
    requestAnimationFrame(loop);
  }

  // For a moment, the ones in front are bigger. Then they are all the same again, and you go on seeing it that way
  flip() {
    this.side = -this.side;
    this.cue = 1;
  }

  #draw() {
    const { canvas, above, below, side, clock } = this;
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) Object.assign(canvas, { width: Math.round(w * dpr), height: Math.round(h * dpr) });
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0d1a33';
    ctx.fillRect(0, 0, w, h);
    const [top, bottom] = [above.offsetTop + above.offsetHeight + 16, below.offsetTop - 14];
    const R = Math.min(w * 0.37, h * 0.2, (bottom - top) / 2);
    ballOf(ctx, w / 2, clamp(h * this.centre, top + R, bottom - R), R, { angle: this.angle, cue: Math.min(1, this.cue * 1.5) * side, clock, lines: this.lines });
  }

  end() { this.gone = true; }
}

export function ballOf(ctx, x, y, R, { angle, cue = 0, clock = 0, lines = 0, size = 1 }) {
  if (lines) {
    Object.assign(ctx, { strokeStyle: `rgba(255, 240, 150, ${lines})`, lineWidth: 1 });
    ctx.beginPath();
    for (const l of LIGHTS) { ctx.moveTo(x - l.r * R, y + l.y * R); ctx.lineTo(x + l.r * R, y + l.y * R); }
    ctx.stroke();
  }
  for (const [halo, colour] of [[2.5, 'rgba(255, 224, 80, .2)'], [1, '#ffe98a']]) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    for (const l of LIGHTS) {
      const a = l.a + angle;
      const near = 1 + cue * Math.cos(a) * l.r * 0.62;
      const r = Math.max(0.2, R * 0.024 * size * near * halo * (1 + 0.08 * Math.sin(clock * 3)));
      const px = x + Math.sin(a) * l.r * R;
      ctx.moveTo(px + r, y + l.y * R);
      ctx.arc(px, y + l.y * R, r, 0, 7);
    }
    ctx.fill();
  }
}

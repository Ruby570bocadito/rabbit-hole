// "If you don't catch it, you are a psychopath." A mole, very close, that has not slept well.
// It has to be an animal that people catch: they catch yawns from all of them, even from fish.

import { C, at, fill, line, oval, seededRandom } from './ink.js';
import { Mole } from './mole.js';

export const YAWN = 3400; // one yawn, in milliseconds
const EDGE = 78; // how high the edge is on it, from its feet

export class Yawner {
  // It fits between `above` and `below`, with its two hands on an edge
  constructor(canvas, { above, below, still }) {
    Object.assign(this, { canvas, above, below, still, mole: new Mole(), past: 0, until: 0 });
    this.mole.sniffing = 0.5;
    this.mole.pose('edge');
    const go = (now) => {
      if (this.done) return;
      const dt = Math.min(50, now - (this.last ?? now));
      this.last = now;
      if (this.until) this.past = Math.min(YAWN, this.past + dt);
      this.mole.yawning = still ? (this.until ? 0.63 : 0) : this.past / YAWN;
      if (this.until && this.past >= YAWN) { this.past = 0; this.until = 0; this.mole.yawning = 0; this.finish(); }
      if (still) this.mole.settle(); else this.mole.step(dt / 1000);
      this.draw();
      requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  }

  yawn() { this.until = 1; return new Promise((resolve) => { this.finish = resolve; }); }

  end() { this.done = true; }

  draw() {
    const { canvas, mole } = this;
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w) return;
    const dpr = Math.min(3, devicePixelRatio || 1);
    const [cw, ch] = [Math.round(w * dpr), Math.round(h * dpr)];
    if (canvas.width !== cw || canvas.height !== ch) Object.assign(canvas, { width: cw, height: ch });
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const top = this.above.offsetTop + this.above.offsetHeight + 6;
    const room = this.below.offsetTop - top - 8;
    // From the daisy to the edge there are 292 of its units, and its fingers hang 40 more
    const k = Math.min(w / 284, room / 334, 1.9);
    const edge = top + 292 * k + Math.max(0, room - 334 * k) / 2;
    night(ctx, w, edge, top);
    at(ctx, w / 2, edge + EDGE * k, 0, k, k, () => mole.body(ctx));
    // The grass around its hole
    fill(ctx, C.soil[0], new Path2D(`M0 ${edge + 4}H${w}V${h}H0Z`));
    fill(ctx, '#5f9a2c', new Path2D(lawn(w, edge)));
    at(ctx, w / 2, edge + EDGE * k, 0, k, k, () => mole.hands(ctx));
  }
}

const STARS = (() => { const random = seededRandom(4); return Array.from({ length: 26 }, () => [random(), random(), 0.7 + random() * 1.5]); })();

function night(ctx, w, edge, top) {
  const sky = ctx.createLinearGradient(0, 0, 0, edge);
  sky.addColorStop(0, '#1d2a5c');
  sky.addColorStop(1, '#4a61a8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, edge + 6);
  for (const [x, y, r] of STARS) oval(ctx, '#fff3d6cc', x * w, y * edge * 0.9, r);
  oval(ctx, '#fff3d61f', w * 0.83, top + 26, 47);
  oval(ctx, '#fff3d6', w * 0.83, top + 26, 27);
  oval(ctx, '#e8d9ae', w * 0.83 - 8, top + 20, 6, 5);
  oval(ctx, '#e8d9ae', w * 0.83 + 8, top + 34, 4);
  fill(ctx, '#33508c', new Path2D(`M0 ${edge - 34}Q${w * 0.26} ${edge - 78} ${w * 0.56} ${edge - 30}T${w} ${edge - 46}V${edge + 6}H0Z`));
}

// A strip of grass, with its blades up and its roots down
function lawn(w, y) {
  let d = `M0 ${y + 15}V${y}`;
  for (let x = 0; x < w; x += 22) d += `Q${x + 4} ${y - 1} ${x + 7} ${y - 8 - (x % 5)}Q${x + 9} ${y - 1} ${x + 22} ${y}`;
  d += `V${y + 14}`;
  for (let x = Math.ceil(w / 26) * 26; x > 0; x -= 26) d += `Q${x - 7} ${y + 24 + (x % 7)} ${x - 13} ${y + 15}T${x - 26} ${y + 15}`;
  return `${d}Z`;
}

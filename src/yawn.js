// "If you don't catch it, you are a psychopath." A mole, very close, that has not slept well.
// It has to be an animal that people catch: they catch yawns from all of them, even from fish.

import { at, fill, line } from './ink.js';
import { Mole } from './mole.js';

export const YAWN = 3400; // one yawn, in milliseconds

export class Yawner {
  // It fits between `above` and `below`, with its claws
  constructor(canvas, { above, below, still }) {
    Object.assign(this, { canvas, above, below, still, mole: new Mole(), past: 0, until: 0 });
    this.mole.sniffing = 0.5;
    const go = (now) => {
      if (this.done) return;
      const dt = Math.min(50, now - (this.last ?? now));
      this.last = now;
      if (this.until) this.past = Math.min(YAWN, this.past + dt);
      this.mole.yawning = still ? (this.until ? 0.63 : 0) : this.past / YAWN;
      if (this.until && this.past >= YAWN) { this.past = 0; this.until = 0; this.mole.yawning = 0; this.finish(); }
      const { left, right } = this.mole.n;
      left.target = right.target = this.until && this.past < YAWN * 0.8 ? 0.55 : 0;
      this.mole.step(dt / 1000);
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
    const claws = room / 394 > 0.8; // no room, no hands
    const tall = claws ? 394 : 312;
    const k = Math.min(w / 292, room / tall, 1.7);
    const floor = top + 290 * k + Math.max(0, room - tall * k) / 2;
    at(ctx, w / 2, floor, 0, k, k, () => mole.body(ctx));
    // The edge of whatever it leans on
    fill(ctx, '#000000', new Path2D(`M0 ${floor}H${w}V${h}H0Z`));
    line(ctx, '#2f5bff', 5, new Path2D(`M${Math.max(14, w / 2 - 170 * k)} ${floor}H${Math.min(w - 14, w / 2 + 170 * k)}`));
    if (claws) at(ctx, w / 2, floor + 4 * k, 0, k, k, () => mole.hands(ctx));
  }
}

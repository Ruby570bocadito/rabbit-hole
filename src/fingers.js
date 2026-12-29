// A paw with its five fingers up, and one goes down every time something happens to you.

import { Spring, at, fill, line, oval } from './ink.js';
import { FUR, PINK, SHADE } from './rabbit.js';

// Where each finger starts, where it points, how long and how wide it is
const FINGERS = [[-62, -128, -46, 62, 34], [-41, -168, -15, 84, 35], [-8, -181, -3, 97, 36], [26, -175, 9, 88, 35], [55, -153, 22, 68, 32]];

// About 230 wide and 300 tall, standing on (0, 0). `folds` goes from 0, up, to 1, down.
export function paw(ctx, folds) {
  fill(ctx, SHADE, 'M-50 40C-46 -20 -78 -76 -74 -118C-70 -160 -44 -176 2 -178C48 -178 78 -158 80 -112C80 -70 52 -20 58 40Z');
  fill(ctx, FUR, 'M-50 40C-46 -20 -78 -76 -74 -118C-70 -160 -44 -176 2 -178C38 -178 62 -160 64 -114C64 -72 36 -20 40 40Z');
  for (const [i, [x, y, turn, long, wide]] of FINGERS.entries()) {
    const up = 1 - folds[i];
    if (up < 0.12) continue;
    at(ctx, x, y, turn, 1, 1, () => {
      const top = -long * up;
      line(ctx, SHADE, wide + 3, new Path2D(`M2 14L2 ${top + 2}`));
      line(ctx, FUR, wide, new Path2D(`M0 14L0 ${top}`));
      if (up > 0.6) oval(ctx, PINK, 0, top + 3, wide * 0.27, wide * 0.32);
      if (up > 0.6) oval(ctx, PINK, 0, top + 34, wide * 0.24, wide * 0.17);
    });
  }
  // The pads of the palm
  fill(ctx, PINK, 'M-34 -78C-38 -104 -16 -122 4 -122C26 -122 42 -104 38 -78C35 -58 14 -64 2 -64C-10 -64 -30 -58 -34 -78Z');
  // Fingers that are down rest on it
  for (const [i, [x, y, , , wide]] of FINGERS.entries()) {
    const down = Math.min(1, Math.max(0, (folds[i] - 0.5) * 2));
    if (!down) continue;
    const [a, b] = i ? [x * 0.94, y + 16] : [x + 24, y + 26];
    at(ctx, a, b, i ? 0 : 62, down, down, () => {
      oval(ctx, SHADE, 1.5, 5, wide * 0.53, wide * 0.72);
      oval(ctx, FUR, 0, 2, wide * 0.5, wide * 0.68);
      line(ctx, SHADE, 2.6, `M${-wide * 0.26} -10Q0 -15 ${wide * 0.26} -10`);
    });
  }
}

export class Paw {
  constructor(canvas, still) {
    this.canvas = canvas;
    this.still = still;
    this.folds = FINGERS.map(() => new Spring(0, 260, 15));
    this.shake = new Spring(0, 190, 7);
    this.clock = 0;
    let last = performance.now();
    const loop = (now) => {
      if (this.gone) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      this.clock += dt;
      for (const s of [...this.folds, this.shake]) s.step(dt);
      this.draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  fold(i) {
    this.folds[i].target = 1;
    this.shake.speed = this.still ? 0 : i % 2 ? 60 : -60;
  }

  draw() {
    const { canvas } = this;
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const dpr = Math.min(2, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) Object.assign(canvas, { width: Math.round(w * dpr), height: Math.round(h * dpr) });
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    // Between the sentence and the buttons
    const k = Math.min(w / 300, (h * 0.385) / 290);
    const breath = this.still ? 0 : Math.sin(this.clock * 1.7) * 0.9;
    at(ctx, w / 2, h * 0.79 - 4 * k, this.shake.value * 0.12 + breath, k, k, () => paw(ctx, this.folds.map((s) => s.value)));
  }

  end() { this.gone = true; }
}

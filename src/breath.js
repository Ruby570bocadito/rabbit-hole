// "Hold your breath until the dot gets to the end." A dot goes round a pair of lungs in ten seconds.

import { clamp, oval } from './ink.js';

export const HOLD = 10; // seconds, as the message says

// One line: down the throat, round one lung, round the other
const SIDE = [[-6, -34, -16, -30, -22, -26], [-26, -62, -40, -78, -52, -74], [-78, -64, -92, -10, -90, 40], [-90, 72, -74, 80, -54, 70], [-38, 62, -24, 56, -22, 34], [-20, 10, -22, -10, -22, -26]];
const PATH = [];
{
  let [x, y] = [0, -100];
  const to = ([a, b, c, d, e, f], steps = 26) => {
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      PATH.push([u ** 3 * x + 3 * u * u * t * a + 3 * u * t * t * c + t ** 3 * e, u ** 3 * y + 3 * u * u * t * b + 3 * u * t * t * d + t ** 3 * f]);
    }
    [x, y] = [e, f];
  };
  PATH.push([x, y]);
  to([0, -82, 0, -64, 0, -46]);
  SIDE.forEach((s) => to(s));
  to([-16, -30, -6, -34, 0, -46]);
  SIDE.forEach((s) => to(s.map((v, i) => (i % 2 ? v : -v))));
}
const LONG = PATH.reduce((sum, [x, y], i) => sum + (i ? Math.hypot(x - PATH[i - 1][0], y - PATH[i - 1][1]) : 0), 0);

export class Breath {
  constructor(canvas, { above, below }) {
    Object.assign(this, { canvas, above, below, seconds: 0, started: false });
  }

  // It goes between the title and the buttons, wherever those are
  fit() {
    const top = this.above.offsetTop + this.above.offsetHeight + 6;
    const room = this.below.offsetTop - top - 10;
    const k = Math.min(this.canvas.clientWidth / 236, room / 254);
    this.place = { k, y: top + 112 * k + (room - 254 * k) / 2 };
    this.draw();
  }

  // Ten seconds, or fewer if `stop` is called. With the phone locked, no time goes by
  hold(each) {
    return new Promise((resolve) => {
      this.started = true;
      let last = 0;
      let then = performance.now();
      this.stop = () => { this.stop = null; this.started = false; this.draw(); resolve(this.seconds); };
      const go = () => {
        if (!this.stop) return;
        const t = performance.now();
        this.seconds = Math.min(HOLD, this.seconds + Math.min(0.25, (t - then) / 1000));
        then = t;
        this.draw();
        if (Math.floor(this.seconds) > last) each?.(last = Math.floor(this.seconds));
        if (this.seconds >= HOLD) this.stop(); else requestAnimationFrame(go);
      };
      go();
    });
  }

  draw() {
    const { canvas, seconds } = this;
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w) return;
    const dpr = Math.min(3, devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) Object.assign(canvas, { width: Math.round(w * dpr), height: Math.round(h * dpr) });
    const ctx = canvas.getContext('2d');
    const { k, y: middle } = this.place;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * w / 2, dpr * middle);
    ctx.lineCap = ctx.lineJoin = 'round';
    const part = clamp(seconds / HOLD, 0, 1);
    let left = LONG * part;
    let [x, y] = PATH[0];
    const done = new Path2D();
    const all = new Path2D();
    PATH.forEach(([a, b], i) => {
      if (!i) { all.moveTo(a, b); done.moveTo(a, b); return; }
      all.lineTo(a, b);
      if (left <= 0) return;
      const [c, d] = PATH[i - 1];
      const step = Math.hypot(a - c, b - d);
      const t = Math.min(1, left / step);
      [x, y] = [c + (a - c) * t, d + (b - d) * t];
      done.lineTo(x, y);
      left -= step;
    });
    // Full of air, each one by itself
    ctx.fillStyle = `rgba(47, 91, 255, ${0.16 + 0.12 * part})`;
    for (const side of [1, -1]) {
      ctx.beginPath();
      ctx.moveTo(side * -22, -26);
      SIDE.slice(1).forEach((p) => ctx.bezierCurveTo(...p.map((v, i) => (i % 2 ? v : side * v))));
      ctx.fill();
    }
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#2f5bff';
    ctx.stroke(all);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#ffffff';
    if (part) ctx.stroke(done);
    oval(ctx, '#ffe600', x, y, 9.5, 9.5);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 58px "Page", "Segoe UI Black", system-ui, sans-serif';
    ctx.textAlign = 'center';
    if (this.started) ctx.fillText(String(Math.ceil(HOLD - seconds) || 0), 0, 134);
  }
}

// What the mole holds: a stopwatch it cannot read.
export function stopwatch(ctx) {
  ctx.fillStyle = '#c98f55';
  ctx.fillRect(-5, -44, 10, 12);
  oval(ctx, '#e9c46a', 0, 0, 34, 34);
  oval(ctx, '#fffaf0', 0, 0, 27, 27);
  ctx.strokeStyle = '#05060a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(11, -15);
  ctx.stroke();
  oval(ctx, '#05060a', 0, 0, 3.4, 3.4);
}

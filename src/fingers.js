// Your paw, seen from the palm, with its five fingers up. One goes down every time something happens to you.

import { Spring, at, clamp, fill, line, mix, oval } from './ink.js';
import { FUR, PINK, SHADE } from './rabbit.js';

const { PI, acos, atan2, cos, hypot, max, sin } = Math;
const RAD = PI / 180;
const PINK_DARK = '#e695a6';
const SHADOW = '#2b375930'; // what a finger throws on what is under it

// The thumb and then the others: where each starts, where it points, how long its two parts are, how fat it is
const FINGERS = [[-62, -84, -50, 29, 27, 24], [-58, -142, -13, 34, 34, 23.5], [-19, -156, -3, 38, 37, 24.5], [22, -153, 7, 35, 35, 23.5], [59, -134, 18, 27, 28, 21.5]];

const PALM = 'M-46 8C-54 -14 -93 -44 -91 -97C-89 -143 -56 -167 2 -168C59 -167 91 -143 91 -98C91 -48 58 -14 50 8Z';
const PAD = 'M-45 -72C-49 -92 -31 -106 -18 -114C-8 -121 13 -121 23 -114C36 -106 53 -92 49 -72C46 -57 30 -54 20 -60C10 -66 -6 -66 -16 -60C-26 -54 -42 -57 -45 -72Z';
const COTTON = [[-55, 4, 19], [54, 3, 19], [-32, 14, 22], [31, 13, 22], [-1, 17, 23]]; // the long fur of the wrist

// The skin around three circles, [x, y, radius]: two soft sausages that meet at a joint.
// It grows by `fat` and moves by (dx, dy), but not where the finger comes out of the palm.
function skin(bones, fat = 0, dx = 0, dy = 0) {
  const p = new Path2D();
  const round = bones.map(([x, y, r], i) => (i ? [x + dx, y + dy, r + fat] : [x, y, r]));
  for (let i = 0; i < 2; i++) {
    const [[x0, y0, r0], [x1, y1, r1]] = [round[i], round[i + 1]];
    const d = hypot(x1 - x0, y1 - y0);
    if (d <= Math.abs(r1 - r0) + 0.01) {
      const [x, y, r] = r1 > r0 ? round[i + 1] : round[i];
      p.moveTo(x + r, y);
      p.arc(x, y, r, 0, PI * 2);
      continue;
    }
    const a = atan2(y1 - y0, x1 - x0);
    const b = acos((r0 - r1) / d);
    p.moveTo(x0 + r0 * cos(a + b), y0 + r0 * sin(a + b));
    p.arc(x0, y0, r0, a + b, a - b + PI * 2);
    p.arc(x1, y1, r1, a - b, a + b);
    p.closePath();
  }
  return p;
}

// Where a finger is when it is `f` down, and how much its tip is. 0 is up, 1 is on the palm.
// It bends towards you: what comes closer looks shorter, and bigger.
function bend(i, f, tip, sway) {
  const [x, y, point, one, two, fat] = FINGERS[i];
  const more = 1 + max(0, -f) * 0.7; // it stretches before it goes
  const r = fat * (1 + max(0, f - 1) * 1.1); // and it is squashed when it lands
  if (!i) {
    // The thumb does not curl: it swings over the palm
    const lift = sin(PI * clamp(f, 0, 1));
    const short = 1 - lift * 0.38;
    const a = (mix(point, 80, f) + sway) * RAD;
    const b = (mix(point - 10, 101, tip) + sway) * RAD;
    const x0 = x + clamp(f, 0, 1) * 6;
    const y0 = y + clamp(f, 0, 1) * 9;
    const x1 = x0 + sin(a) * one * short * more;
    const y1 = y0 - cos(a) * one * short * more;
    const big = 1 + lift * 0.12;
    return { bones: [[x0, y0, fat], [x1, y1, r * 0.97 * big], [x1 + sin(b) * two * short * more, y1 - cos(b) * two * short * more, r * 1.03 * big]], face: 1 - clamp(tip, 0, 1) * 1.7, way: b, r };
  }
  const a = clamp(f, -0.3, 1) * 84 * RAD;
  const b = a + clamp(tip, -0.3, 1) * 108 * RAD;
  const near = (z) => 1 + max(0, z) * 0.0018;
  const way = (point + sway) * RAD;
  const on = (u) => [x + sin(way) * u, y - cos(way) * u];
  const u1 = cos(a) * one * more;
  const u2 = u1 + cos(b) * two * more;
  const z1 = sin(a) * one;
  const z2 = z1 + sin(b) * two;
  // The pad of the tip turns away with it
  return { bones: [[...on(0), fat * 0.92], [...on(u1), r * 0.97 * near(z1)], [...on(u2), r * 1.06 * near(z2)]], face: cos(b), pad: on(u2 - sin(b) * r * 0.8), way, r };
}

function finger(ctx, { bones, face, pad, way, r, down }) {
  if (down) fill(ctx, SHADOW, skin(bones, 1.5, 1, 3.6));
  fill(ctx, SHADE, skin(bones));
  fill(ctx, FUR, skin(bones, -2.8, -2.6, -1.8));
  if (face < 0.08) return;
  const [x, y] = pad ?? [bones[2][0], bones[2][1]];
  at(ctx, x, y, way / RAD, 1, clamp(face, 0, 1), () => {
    oval(ctx, PINK_DARK, 0.6, 1.2, r * 0.62, r * 0.7);
    oval(ctx, PINK, -0.5, 0, r * 0.57, r * 0.63);
  });
}

// About 230 wide and 300 tall, standing on (0, 0). `folds` goes from 0, up, to 1, down.
// `tips` and `sway` are only for a paw that moves: tips that come late, and fingers that wave.
export function paw(ctx, folds, tips = folds, sway = []) {
  const all = FINGERS.map((_, i) => ({ i, down: folds[i] > 0.2, ...bend(i, folds[i], tips[i], sway[i] ?? 0) }));
  // The thumb sticks out: a little to the right, and the whole paw is in the middle
  at(ctx, 10, 0, 0, 1, 1, () => {
    fill(ctx, SHADE, PALM);
    for (const f of all) if (f.i && !f.down) finger(ctx, f); // these come out of the palm
    at(ctx, -82, -170, 0, 0.945, 0.965, () => { ctx.translate(82, 170); fill(ctx, FUR, PALM); });
    if (!all[0].down) finger(ctx, all[0]);
    fill(ctx, PINK_DARK, PAD);
    at(ctx, -44, -118, 0, 0.95, 0.94, () => { ctx.translate(44, 118); fill(ctx, PINK, PAD); });
    oval(ctx, '#fbd6d9', -16, -101, 12, 6, -0.5);
    // And these lie on it, one over the other: the thumb first, under everybody
    for (const f of all) if (f.down) finger(ctx, f);
    // A wrist of cotton
    for (const [x, y, r] of COTTON) oval(ctx, SHADE, x + 2, y + 4, r);
    for (const [x, y, r] of COTTON) oval(ctx, FUR, x, y, r);
    oval(ctx, FUR, 0, -1, 60, 17);
    line(ctx, SHADE, 3, 'M-45 14C-41 21 -34 24 -27 22M-15 20C-11 27 -2 29 5 25M19 21C25 26 33 25 38 19');
  });
}

export class Paw {
  constructor(canvas, still) {
    this.canvas = canvas;
    this.still = still;
    this.fingers = FINGERS.map(() => ({ down: new Spring(0, 250, 17), tip: new Spring(0, 200, 16), goal: 0, wait: 0, late: 0, landed: true }));
    this.shake = new Spring(0, 190, 8);
    this.press = new Spring(0, 330, 14);
    this.clock = 0;
    let last = performance.now();
    const loop = (now) => {
      if (this.gone) return;
      this.step(Math.min(0.05, (now - last) / 1000));
      last = now;
      this.draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  fold(i) { this.#go(i, 1); }
  unfold(i) { this.#go(i, 0); }

  // First a little the other way, then all the way
  #go(i, goal) {
    const f = this.fingers[i];
    if (!f || f.goal === goal) return;
    f.goal = goal;
    if (this.still) { f.down.set(goal); f.tip.set(goal); return; }
    Object.assign(f, { wait: goal ? 0.1 : 0.07, late: 0, landed: false });
    f.down.target = goal ? -0.16 : 1.09;
    f.tip.target = goal ? -0.12 : 1.09;
  }

  step(dt) {
    this.clock += dt;
    this.fingers.forEach((f, i) => {
      if (f.wait > 0 && (f.wait -= dt) <= 0) { f.down.target = f.goal; f.late = 0.05; }
      if (f.late > 0 && (f.late -= dt) <= 0) f.tip.target = f.goal;
      f.down.step(dt);
      f.tip.step(dt);
      // It lands: the paw gives a little, and so do its neighbours
      if (!f.landed && (f.goal ? f.down.value > 0.97 : f.down.value < 0.05)) {
        f.landed = true;
        this.press.speed += f.goal ? 1.5 : -0.9;
        this.shake.speed += (i < 2 ? -46 : 46) * (f.goal ? 1 : -0.7);
        for (const n of [this.fingers[i - 1], this.fingers[i + 1]]) if (n) { n.down.speed += f.goal ? 2.1 : -1; n.tip.speed += f.goal ? 2.8 : -1.4; }
      }
    });
    this.shake.step(dt);
    this.press.step(dt);
  }

  // Around (0, 0), as big as paw() draws it
  show(ctx) {
    const { clock: c, still, press } = this;
    const free = (f, i, k) => {
      if (still || f.goal) return 0;
      const ripple = max(0, sin(c * 1.75 - i * 0.55) - 0.82) / 0.18; // now and then a wave goes through them
      return k * (0.035 + 0.03 * sin(c * 2.1 + i * 1.3) + ripple * 0.13);
    };
    const s = press.value;
    at(ctx, 0, 0, this.shake.value * 0.12 + (still ? 0 : sin(c * 1.7) * 0.9), 1 + s * 0.35, 1 - s * 0.5, () => paw(
      ctx,
      this.fingers.map((f, i) => f.down.value + free(f, i, 1)),
      this.fingers.map((f, i) => f.tip.value + free(f, i, 1.5)),
      this.fingers.map((f, i) => (still || f.goal ? 0 : sin(c * 1.3 + i * 0.8) * 1.6)),
    ));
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
    at(ctx, w / 2, h * 0.79 - 4 * k, 0, k, k, () => this.show(ctx));
  }

  end() { this.gone = true; }
}

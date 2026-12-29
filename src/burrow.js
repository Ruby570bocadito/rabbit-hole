// The place itself: the meadow, the hole, the shaft and the mole's hall, painted in their order.

import { C, Spring, at, clamp, fill, line, mix, oval } from './ink.js';
import { Hall, lit, nearHall } from './hall.js';
import { hand } from './mole.js';
import { Soil } from './soil.js';
import { HOME, World } from './world.js';

const TALL = 370; // the mole, from its feet to its flower, before it is scaled

// Half of the shaft at each depth: it is wider inside than its mouth.
const SIDES = [[-4, 31], [20, 29], [44, 33], [76, 39], [112, 41], [150, 37], [184, 34], [208, 32]];
// The shaft down to `low`, a bit narrower than its walls.
function well(low, inside) {
  const p = new Path2D();
  const rows = SIDES.filter(([y]) => y < low);
  const half = SIDES.find(([y]) => y >= low)?.[1] ?? 32;
  const right = [...rows, [low, half]].map(([y, w]) => [HOME.x + w - inside, y]);
  const left = right.map(([x, y]) => [2 * HOME.x - x, y]).reverse();
  p.moveTo(left.at(-1)[0], -4);
  for (const side of [right, left]) {
    side.forEach(([x, y], i) => {
      const n = side[i + 1];
      if (!i) p.lineTo(x, y);
      else if (n) p.quadraticCurveTo(x, y, (x + n[0]) / 2, (y + n[1]) / 2);
      else p.lineTo(x, y);
    });
    if (side === right) p.quadraticCurveTo(HOME.x, low + 14, left[0][0], low);
  }
  p.closePath();
  return p;
}
// Daylight going down, step by step.
const WELL = [[well(176, 0), '#35795a'], [well(150, 0), '#4c9670'], [well(106, 3), '#74b684'], [well(66, 5), '#a5d592'], [well(26, 6), '#d9efab']];
const DEEP = well(214, 0);
// Where each bit of earth ends up when the mole comes out, how big it is, and how high it jumps.
const CLODS = [[-74, 5, 2.4, 44], [90, 2, 3, 56], [-66, 10, 1.7, 66], [80, 8, 2.2, 38], [98, 7, 1.7, 72], [-57, 9, 1.5, 30]];

export class Burrow extends World {
  constructor(host, { still, chart }) {
    super(host, { still });
    this.chart = chart; // the letters on the wall
    this.claws = { left: new Spring(0, 300, 17), right: new Spring(0, 300, 17) };
    this.hole = new Spring(0, 240, 20);
    this.warm = new Spring(0, 40, 12); // the hall once the lamps are on
    this.hall = new Hall();
  }

  moving() { return [...super.moving(), this.claws.left, this.claws.right, this.hole, this.warm]; }

  // Plants the grass and buries things, away from the shaft and from the hall.
  bare() { this.soil = new Soil(nearHall); }

  /* ---- Drawing ---- */

  // Back to front.
  paint(ctx, view) {
    this.soil.sky(ctx, view, this.clock);
    this.garden?.draw(ctx, view);
    this.#hands(ctx);
    this.sprout?.(ctx);
    this.soil.ground(ctx, view, this.clock);
    // The two molehills beside you, until the ground gives way
    if (this.hole.value < 0.02 && view.top < 0) for (const [side, r] of [[-1, 10], [1, 13]]) this.soil.hill(ctx, HOME.x + side * 34, r);
    this.soil.grass(ctx, view, this.clock);
    this.hall.prepare(view, this);
    this.#shaft(ctx, view);
    const open = this.hole.value;
    const down = open > 0.01 && view.bottom > 200;
    if (down) {
      // The ground gives way from the end of the shaft outwards
      ctx.save();
      if (open < 0.98) { ctx.beginPath(); ctx.arc(HOME.x, 200, 560 * clamp((open - 0.66) / 0.32, 0, 1) ** 1.6, 0, Math.PI * 2); ctx.clip(); }
      this.hall.back(ctx, this);
      this.#mole(ctx, () => this.between?.(ctx));
      ctx.restore();
    }
    this.drawYou(ctx);
    this.soil.blade(ctx, view);
    this.over?.(ctx);
    if (down) this.hall.front(ctx, view, this.clock);
  }

  // The claws that come up through the grass.
  #hands(ctx) {
    for (const [side, s] of [[-1, this.claws.left], [1, this.claws.right]]) {
      if (s.value < 0.01) continue;
      at(ctx, HOME.x + side * 33, 34 - s.value * 34, side * (-6 + 20 * Math.max(0, s.value - 1)), side * 0.42, 0.42, () => hand(ctx));
    }
  }

  #shaft(ctx, view) {
    const w = this.hole.value;
    if (w < 0.01 || view.top > 214 || view.bottom < -10) return;
    at(ctx, HOME.x, 0, 0, w, Math.min(1, w * 1.5), () => {
      ctx.translate(-HOME.x, 0);
      fill(ctx, this.hall.mouth, DEEP);
      for (const [shape, colour] of WELL) fill(ctx, colour, shape);
      if (view.top < 140) this.#goingBy(ctx);
    });
    if (view.top > 30) return;
    // The far rim, and the turf hanging over the near one
    const { x } = HOME;
    const half = 30 * w;
    fill(ctx, C.grassDark, new Path2D(`M${x - half - 8} -8Q${x} -4.500 ${x + half + 8} -8V-3Q${x} 2 ${x - half - 8} -3Z`));
    fill(ctx, C.grass, new Path2D(`M${x - half - 14} -7Q${x - half} -12 ${x - half + 5} -2Q${x - half + 9} 16 ${x - half + 3} 26Q${x - half - 1} 10 ${x - half - 14} 9ZM${x + half + 14} -7Q${x + half} -12 ${x + half - 6} -1Q${x + half - 8} 12 ${x + half - 3} 20Q${x + half + 1} 9 ${x + half + 14} 9Z`));
  }

  // Somebody has been hanging things on the walls. You see them on your way down, and from the hall you don't.
  #goingBy(ctx) {
    const t = this.clock;
    at(ctx, 0, -5, 0, 1, 1, () => {
      line(ctx, '#6f4627', 2, 'M199 66L207 73');
      fill(ctx, '#8a5a33', 'M196 62H220V65.500H196Z');
      fill(ctx, '#e0b040', 'M200 62V53.500Q200 51 202 51H207Q209 51 209 53.500V62Z');
      fill(ctx, '#fff6df', 'M201.500 51V48.500H207.500V51ZM211 56H218Q218 62 214.500 62T211 56Z');
    });
    at(ctx, 264, 73, 0, 1, 1, () => {
      line(ctx, '#3d7a55', 1.4, 'M0 -10Q3 -17 11 -19');
      oval(ctx, '#a87a24', 0, 0, 10.5);
      oval(ctx, '#fff6df', -0.4, -0.4, 8.6);
      at(ctx, 0, 0, -t * 340, 1, 1, () => line(ctx, C.ink, 1.3, 'M0 0V-6.500'));
      at(ctx, 0, 0, -t * 90, 1, 1, () => line(ctx, C.ink, 1.7, 'M0 0V-4'));
    });
    at(ctx, 209, 91, -7, 1, 1, () => { // its mother
      fill(ctx, '#b98a4a', 'M-11 -9H11V9H-11Z');
      fill(ctx, '#f1e4c3', 'M-8.500 -6.500H8.500V6.500H-8.500Z');
      fill(ctx, '#64496f', 'M-6 6.500C-7 -2 -3 -5 0 -5C3 -5 7 -2 6 6.500Z');
      oval(ctx, '#f9b7c0', 0, 0.6, 2.6, 2);
    });
    at(ctx, 264, 104, 4, 1, 1, () => {
      fill(ctx, '#8a5a33', 'M-10 -8H9V8H-10Z');
      line(ctx, '#fff3d6', 2, 'M0 -4.500V3.500M-3.600 0.600L0 4.200L3.600 0.600');
    });
  }

  // First it is a molehill, like the ones upstairs. Then its owner comes out, and the earth ends up at both sides.
  #heap(ctx, up, tones) {
    const { x, y } = this.den;
    const out = clamp((up - 0.4) / 0.6, 0, 1);
    const grow = clamp(up * 2.4, 0, 1);
    for (const [cx, w, h] of [[0, 1, grow * (1 - out * 0.75)], [54, 0.44 * out, 0.42 * out], [-47, 0.36 * out, 0.3 * out]]) {
      if (h > 0.01) at(ctx, x + cx, y + 2, 0, w, h, () => {
        fill(ctx, tones[0], 'M-62 4C-56 -2 -50 -6 -43 -9C-38 -11 -36 -16 -30 -19C-25 -21 -22 -26 -15 -29C-9 -32 -2 -33 5 -32C12 -31 16 -27 21 -24C27 -21 30 -16 36 -13C43 -10 52 -4 62 4Q34 12 0 12T-62 4Z');
        fill(ctx, tones[1], 'M-62 4C-56 -2 -50 -6 -43 -9C-38 -11 -36 -16 -30 -19C-25 -21 -22 -26 -15 -29C-9 -32 -2 -33 5 -32C-4 -27 -10 -20 -12 -12C-20 -12 -26 -6 -28 1C-40 0 -50 3 -62 4ZM13 -16a4.500 3.200 0 1 0 9 0a4.500 3.200 0 1 0 -9 0M26 -3a3.600 2.600 0 1 0 7 0a3.600 2.600 0 1 0 -7 0M-4 2a3.400 2.400 0 1 0 7 0a3.400 2.400 0 1 0 -7 0');
      });
    }
    // Some of it jumps, and stays where it falls
    CLODS.forEach(([cx, cy, r, high], i) => {
      const t = clamp((up - 0.06 - i * 0.04) / 0.62, 0, 1);
      if (t) at(ctx, x + cx * mix(0.3, 1, t), y + 5 + cy * t - Math.sin(t * Math.PI) * high, t * 200, r, r * mix(1, 0.8, t), () => fill(ctx, tones[i % 2], 'M-1 0.300C-1.100 -0.600 -0.300 -1 0.400 -0.900C1.100 -0.700 1.200 0.300 0.700 0.800C0.100 1.100 -0.900 1 -1 0.300Z'));
    });
  }

  // It comes up through the floor, and `between` goes behind its hands.
  #mole(ctx, between) {
    const { rise, x, y, s } = this.den;
    const up = rise.value;
    if (up < 0.01) return between();
    const sunk = (1 - up) * TALL * s;
    const tones = [lit('#5a4733', this.hall.all), lit('#7d6347', this.hall.all)];
    this.#heap(ctx, up, tones);
    // Until it is out, whatever is under the floor doesn't show
    const above = (draw) => {
      ctx.save();
      if (up < 0.995) { ctx.beginPath(); ctx.rect(x - 200, y - 400, 400, 402); ctx.clip(); }
      ctx.translate(x, y + sunk);
      ctx.scale(s, s);
      draw();
      ctx.restore();
    };
    above(() => this.mole.body(ctx));
    // The rim of the hole, until there is nobody in it
    const rim = clamp((1 - up) * 2, 0, 1) * clamp(up * 2.4, 0, 1);
    if (rim > 0.01) at(ctx, x, y + 5, 0, 1, rim, () => {
      fill(ctx, tones[0], 'M-62 1C-55 -6 -47 -7 -40 -10C-33 -14 -27 -11 -20 -13C-11 -17 -4 -12 4 -14C13 -17 20 -11 28 -12C36 -12 42 -7 48 -7C54 -5 59 -2 62 1Q34 10 0 10T-62 1Z');
      fill(ctx, tones[1], 'M-62 1C-55 -6 -47 -7 -40 -10C-33 -14 -27 -11 -20 -13C-16 -15 -12 -15 -9 -14C-20 -10 -27 -3 -29 8Q-48 6 -62 1ZM10 -4a4.500 3 0 1 0 9 0a4.500 3 0 1 0 -9 0M32 0a3.400 2.400 0 1 0 7 0a3.400 2.400 0 1 0 -7 0');
    });
    between();
    if (up > 0.3) above(() => this.mole.hands(ctx));
  }
}

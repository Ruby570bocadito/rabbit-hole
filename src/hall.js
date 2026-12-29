// The mole's hall: what there is at the end of the fall. It is made like a paper theatre,
// cards with holes in them, one behind another. The further a card is, the more it comes
// along with you when you move, and that is what makes it big.

import { stripe } from './colours.js';
import { C, at, clamp, fill, line, mix, oval, page, path } from './ink.js';
import { BELOW, FLOOR, HALL, SEAT } from './plot.js';
import { THINGS } from './soil.js';

const EYE = { x: 240, y: 436 }; // from here every card is in its place

/* ---- Shapes ---- */

// The cut in the ground, from the right side of the shaft all the way round to the left one.
const CUT = [
  [272, 158], [270, 184], [268, 208], [270, 221], [277, 235], [294, 244], [330, 247], [380, 253], [430, 265], [478, 285], [520, 316], [554, 360], [575, 414], [582, 472], [579, 530], [567, 579], [536, 594], [480, 602], [400, 606], [310, 607],
  [236, 608], [150, 607], [60, 605], [-20, 601], [-72, 592], [-100, 577], [-110, 530], [-109, 470], [-99, 412], [-76, 356], [-38, 312], [14, 281], [70, 262], [126, 251], [168, 246], [188, 242], [200, 232], [204, 218], [204, 206], [202, 184], [200, 158],
];
// The wall at the back. What is between it and the cut is the ceiling, and the walls at the sides.
const BACK = [[236, 287], [322, 289], [392, 298], [450, 314], [496, 341], [526, 379], [543, 426], [549, 476], [548, 530], [540, 610], [-66, 610], [-76, 530], [-77, 474], [-68, 420], [-48, 374], [-14, 336], [34, 309], [92, 294], [160, 288], [236, 287]];
// The same line, further out. `by` may depend on the height.
const grown = (points, by) => points.map(([x, y], i) => {
  const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]];
  const k = (typeof by === 'number' ? by : by(y)) / Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [x + (b[1] - a[1]) * k, y + (a[0] - b[0]) * k];
});

// A soft line through some points.
function run(p, points, more) {
  points.forEach(([x, y], i) => {
    const n = points[i + 1];
    if (!i) p[more ? 'lineTo' : 'moveTo'](x, y);
    else if (n) p.quadraticCurveTo(x, y, (x + n[0]) / 2, (y + n[1]) / 2);
    else p.lineTo(x, y);
  });
}
const shape = (...lines) => { const p = new Path2D(); lines.forEach((l, i) => run(p, l, i)); p.closePath(); return p; };

// Whether something this big, buried here, would touch the hall or the shaft, or be a distraction at its side.
export function nearHall(x, y, r) {
  if (y < 250 && Math.abs(x - HALL.x) < 50 + r) return true;
  let inside = false;
  let gap = Infinity;
  CUT.forEach(([x1, y1], i) => {
    const [x2, y2] = CUT[(i + 1) % CUT.length];
    if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) inside = !inside;
    const t = clamp(((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2 || 1), 0, 1);
    gap = Math.min(gap, Math.hypot(x - x1 - t * (x2 - x1), y - y1 - t * (y2 - y1)));
  });
  return inside || gap < r + (y > 560 ? 260 : y > 230 ? 110 : 42); // under the hall there are words
}

// An opening dug by hand: flat below, round above, and never quite straight.
const arch = (l, r, top, lean = 0, base = 548) => {
  const w = r - l;
  const m = l + w / 2 + lean;
  return `M${l} ${base}C${l - w * 0.05} ${mix(base, top, 0.58)} ${m - w * 0.36} ${top} ${m} ${top}S${r + w * 0.06} ${mix(base, top, 0.52)} ${r} ${base}Z`;
};
// A card with that opening cut out of it.
const card = (l, top, r, hole, base = 552) => `M${l} ${top}V${base}H${r}V${top}Z${hole}`;

const REACH = grown(BACK, (y) => -15 - 33 * clamp((410 - y) / 110, 0, 1)); // up to here comes the light of the lamps
// The first two are only a rim: the next one covers the rest.
const CEILING = shape(grown(CUT, 14).filter(([, y]) => y > 196).reverse());
CEILING.addPath(shape(grown(BACK, -12)));
const VAULT = shape([...BACK].reverse());
VAULT.addPath(shape(grown(REACH, -4)));
const WALL = shape([...REACH].reverse());
for (const hole of [arch(122, 288, 350), arch(42, 98, 450, 3), arch(424, 514, 424, -2)]) WALL.addPath(path(hole));
const CRUST = shape(CUT, grown(CUT, 34).reverse());
const MOUTH = 'M190 186H284V234Q237 259 190 234Z'; // the end of the shaft, with some day in it

const root = ([x, y, dx, long, w]) => `M${x - w} ${y - 4}Q${x - w * 0.5 + dx * 0.1} ${y + long * 0.6} ${x + dx} ${y + long}Q${x + w * 0.8 + dx * 0.4} ${y + long * 0.5} ${x + w} ${y - 4}Z`;
const ROOTS = [[-34, 310, 7, 50, 2.8], [-8, 293, -5, 30, 2], [16, 280, 3, 20, 1.6], [112, 253, 1, 15, 1.5], [180, 244, -3, 11, 1.4], [292, 244, 3, 12, 1.4], [396, 256, 4, 20, 1.7], [410, 260, -5, 38, 2.6], [512, 310, 6, 54, 3], [530, 324, -4, 30, 2]].map(root).join('');
// It has been growing down through the hole, always at the sides of it.
const blades = (list) => list.map(([x, y, dx, long, w]) => `M${x - w} ${y - 5}C${x - w} ${y + long * 0.4} ${x + dx * 0.4 - w} ${y + long * 0.8} ${x + dx} ${y + long}C${x + dx * 0.7 + w} ${y + long * 0.6} ${x + w} ${y + long * 0.4} ${x + w} ${y - 5}Z`).join('');
const GRASS = [
  blades([[196, 236, -1, 13, 1.6], [189, 240, -10, 16, 2], [276, 235, 0.5, 11, 1.5], [284, 240, 11, 14, 2], [180, 243, -7, 8, 1.6]]),
  blades([[193, 238, -6, 21, 2.3], [185, 242, -4, 11, 1.8], [279, 237, 6, 18, 2.2], [290, 243, 4, 9, 1.7]]),
];
// Below the floor, in the ground
const STONES = 'M148 668a7 4.600 0 1 0 14 0a7 4.600 0 1 0 -14 0M168 672a4 2.800 0 1 0 8 0a4 2.800 0 1 0 -8 0M300 671a9 5.600 0 1 0 18 0a9 5.600 0 1 0 -18 0M342 667a4 3 0 1 0 8 0a4 3 0 1 0 -8 0M226 676a5 3.400 0 1 0 10 0a5 3.400 0 1 0 -10 0M84 664a6 4 0 1 0 12 0a6 4 0 1 0 -12 0M414 662a5 3.400 0 1 0 10 0a5 3.400 0 1 0 -10 0';

/* ---- Colours ---- */

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const tones = new Map();
// A colour with this much light on it, from 0 to 1. Without a colour for the dark, it makes its own.
export function lit(on, k, off) {
  const step = Math.round(clamp(k, 0, 1) * 32);
  const name = `${on}${off}${step}`;
  if (!tones.has(name)) {
    const day = rgb(on);
    const night = off ? rgb(off) : rgb('#0b2e29').map((v, i) => mix(day[i], v, 0.66));
    tones.set(name, `rgb(${night.map((v, i) => Math.round(mix(v, day[i], step / 32))).join()})`);
  }
  return tones.get(name);
}

/* ---- Lamps ---- */

// Acorns with a light in them: where each one hangs, how low, its size, and when it goes on.
// `wide` is where it hangs when the window is wide: there the words need more room.
const LAMPS = [
  { x: 134, top: 246, y: 320, s: 1, on: 0, wide: { x: 119 } },
  { x: 350, top: 244, y: 290, s: 0.92, on: 0.1, wide: { x: 424, top: 260, y: 328 } },
  { x: 70, top: 256, y: 406, s: 0.88, on: 0.3 },
  { x: 474, top: 280, y: 346, s: 1, on: 0.4, wide: { x: 504, top: 300, y: 374 } },
];
// And the ones along the gallery, one after another until they are lost.
const FAR = [
  { x: 183, top: 382, y: 401, s: 0.52, on: 0.22, d: 0.17 },
  { x: 177, top: 409, y: 423, s: 0.35, on: 0.4, d: 0.23 },
  { x: 172, top: 434, y: 443, s: 0.23, on: 0.56, d: 0.29 },
];

function acorn(ctx, k) {
  fill(ctx, lit('#ffce57', k, '#5b8d70'), 'M-8 5C-9 15 -4 22 0 26C4 22 9 15 8 5Z');
  fill(ctx, lit('#fff0b0', k, '#7fab8c'), 'M-6.500 6C-7 14 -3.500 19 -1.500 21.500C-3.500 15 -2.500 9 -1 6Z');
  fill(ctx, '#6f4627', 'M-10.500 6C-11.500 -4 -5 -7 0 -7C5 -7 11.500 -4 10.500 6C6 9 -6 9 -10.500 6Z');
  fill(ctx, '#97663a', 'M-10.500 6C-11.500 -4 -5 -7 0 -7C-4 -3 -5 2 -4.500 7.600C-7 7.400 -9 7 -10.500 6Z');
}

function mushroom(ctx, x, y, s, k, turn = 0) {
  at(ctx, x, y, turn, s, s, () => {
    fill(ctx, lit('#f1e4c3', k), 'M-3 0C-4 -8 -3 -14 -2 -18H3C3 -13 4 -7 4 0Z');
    fill(ctx, lit('#a488c8', k), 'M-14 -15C-14 -27 -6 -32 1 -32C9 -32 15 -26 14 -15C8 -12 -8 -12 -14 -15Z');
    fill(ctx, lit('#cdb6e6', k), 'M-14 -15C-14 -27 -6 -32 1 -32C-6 -28 -9 -22 -8 -13.500C-11 -13.700 -13 -14.200 -14 -15Z');
  });
}

/* ---- The hall ---- */

export class Hall {
  // How things are in this picture: which lamps are on, and how far each card has to slide.
  prepare(view, { warm, tilt, wide, size }) {
    this.roomy = wide;
    this.room = clamp(((size.wide / size.w - 1) * BELOW.w) / 150, 0, 1); // how much more than a phone it is
    this.chartX = mix(318, 361, this.room);
    this.hung = LAMPS.map((l) => ({ ...l, x: mix(l.x, l.wide?.x ?? l.x, this.room), top: mix(l.top, l.wide?.top ?? l.top, this.room), y: mix(l.y, l.wide?.y ?? l.y, this.room) }));
    const glow = (on) => { const t = clamp((warm.value - on) / 0.36, 0, 1); return t * t * (3 - 2 * t); };
    this.lamps = LAMPS.map((l) => glow(l.on));
    this.far = FAR.map((l) => glow(l.on));
    this.end = glow(0.62);
    this.jar = glow(0.5);
    this.all = (this.lamps.reduce((a, b) => a + b) + this.jar) / (LAMPS.length + 1);
    this.ceiling = lit('#25624b', this.all, '#133f35');
    this.mouth = lit('#2e6e53', this.all, '#245846');
    const eye = { x: (view.left + view.right) / 2, y: (view.top + view.bottom) / 2 };
    this.inside = clamp((eye.y - 340) / 70, 0, 1) * clamp((view.bottom - view.top - 310) / 100, 0, 1);
    this.move = { x: clamp(eye.x - EYE.x, -90, 90) + tilt.x.value * 42, y: clamp(eye.y - EYE.y, -110, 110) + tilt.y.value * 24 };
  }

  #card(ctx, d, draw) {
    const { x, y } = this.move;
    ctx.translate(x * d, y * d);
    draw();
    ctx.translate(-x * d, -y * d);
  }

  // Everything behind the animals. `world` says how it is: clock, practice, chart, den, you.
  back(ctx, world) {
    const { clock } = world;
    const { all } = this;
    this.#gallery(ctx, clock);
    this.#stairs(ctx);
    this.#passage(ctx);
    this.#card(ctx, 0.04, () => fill(ctx, this.ceiling, CEILING));
    fill(ctx, this.mouth, MOUTH);
    this.#card(ctx, 0.09, () => {
      fill(ctx, lit('#2f6f51', all, '#15453a'), VAULT);
      fill(ctx, lit('#42895d', all, '#184c3f'), WALL);
      line(ctx, lit('#529a69', all, '#1d5546'), 2.4, 'M-40 404q8 -10 18 -9M104 352q9 -5 16 0M306 392q8 -6 15 -2M396 344q9 -6 17 -1M394 470q8 -7 16 -3M6 372q9 -6 17 -2M524 420q6 -5 12 0M92 420q8 -7 17 -4M20 520q7 -6 14 -3');
    });
    this.#floor(ctx);
    this.#furniture(ctx, world);
    this.hung.forEach((l, i) => this.#lamp(ctx, l, this.lamps[i], clock, i));
    this.#drop(ctx, clock);
    fill(ctx, C.soil[1], CRUST);
    fill(ctx, C.soil[1], ROOTS);
    at(ctx, 0, -46, 0, 1, 1, () => fill(ctx, C.vein[1], STONES));
    fill(ctx, lit(this.roomy ? '#2a6440' : '#285f44', all, '#205239'), GRASS[0]);
    fill(ctx, lit(this.roomy ? '#3b7d41' : '#2d6a46', all, '#255a40'), GRASS[1]); // on a phone there are words over it
    this.#rug(ctx);
    this.#beam(ctx, clock);
    this.#petal(ctx, clock);
    this.#snail(ctx, clock);
    this.#shadow(ctx, world);
  }

  // It goes on and on, and bends out of sight.
  #gallery(ctx, clock) {
    const [a, b, c] = this.far;
    const { end, move: { x, y } } = this;
    this.#card(ctx, 0.35, () => {
      ctx.fillStyle = lit('#ffd97c', end, '#3a7455');
      ctx.fillRect(124, 404, 130, 140);
      oval(ctx, lit('#fff1bd', end, '#9dbb72'), 178, 506, 14, 38);
      // There are more people living here. This one is off on a trip
      const t = (clock % 26) - 9;
      const step = Math.sin(t * 5);
      if (t > 0 && t < 8) at(ctx, mix(142, 216, t / 8), 515, step * 4, 1, 1, () => {
        line(ctx, '#a87a4a', 1.2, 'M5 -7L-11 -21');
        fill(ctx, '#a87a4a', 'M-7 -1C-9.500 -13 -5 -18.500 0.500 -18.500C5 -18.500 7.500 -15.500 8.500 -12.500C10 -10.500 13 -9.500 13 -8C13 -6.400 10 -6 8 -5.500C8 -4 8 -2 7 -1ZM-11 -25C-7 -25 -7 -17 -11 -16.500C-16 -17 -16 -25 -11 -25Z');
        oval(ctx, '#a87a4a', -3 + step * 2.4, -0.8 - Math.max(0, step), 2.8, 1.5);
        oval(ctx, '#a87a4a', 4 - step * 2.4, -0.8 - Math.max(0, -step), 2.8, 1.5);
      });
    });
    this.#card(ctx, 0.29, () => fill(ctx, lit('#97c27e', c, '#1f5c49'), card(134, 398, 262, arch(155, 206, 433, -6))));
    this.#card(ctx, 0.23, () => fill(ctx, lit('#559c6c', b, '#1a5042'), card(122, 378, 280, arch(148, 226, 409, -7))));
    this.#card(ctx, 0.17, () => fill(ctx, lit('#377a59', a, '#17473b'), card(110, 350, 298, arch(142, 254, 382, -8))));
    // The path that comes from down there
    const far = [x * 0.32, y * 0.32];
    const near = [x * 0.1, y * 0.1];
    for (const [l, r, p, q, on, off, k] of [[108, 302, 146, 218, '#58a072', '#184b3e', a], [132, 262, 157, 205, '#a9cf86', '#1d5647', c]]) {
      ctx.fillStyle = lit(on, k, off);
      ctx.beginPath();
      ctx.moveTo(l + near[0], 552);
      ctx.quadraticCurveTo(mix(l, p, 0.7) + far[0], 530 + near[1], p + far[0], 514 + far[1]);
      ctx.lineTo(q + far[0], 514 + far[1]);
      ctx.quadraticCurveTo(mix(r, q, 0.6) + far[0], 530 + near[1], r + near[0], 552);
      ctx.fill();
    }
    this.#card(ctx, 0.12, () => fill(ctx, this.ceiling, card(98, 326, 312, arch(132, 279, 361, -1))));
    FAR.forEach((l, i) => this.#card(ctx, l.d, () => this.#lamp(ctx, l, this.far[i], clock, i + 9)));
  }

  // Up, and round the corner.
  #stairs(ctx) {
    const k = this.lamps[2];
    this.#card(ctx, 0.17, () => {
      ctx.fillStyle = lit('#ffd27a', k, '#2a624e');
      ctx.fillRect(40, 456, 60, 60);
      fill(ctx, lit('#4b9069', k, '#194d40'), card(24, 430, 116, arch(52, 78, 470, -1, 506), 560));
    });
    this.#card(ctx, 0.14, () => {
      for (let i = 5; i >= 0; i--) {
        const y = 542 - i * 8.4 + i * i * 0.36;
        const [l, r] = [40 + i * 2.1, 102 - i * 4];
        ctx.fillStyle = lit('#3c7d5c', k, '#174639');
        ctx.fillRect(l, y, r - l, 12);
        ctx.fillStyle = lit(['#6fa873', '#83b678', '#9ac47e', '#b5d085', '#d3da8b', '#eedf8e'][i], k, '#22594a');
        ctx.fillRect(l, y - 2.6, r - l, 3);
      }
    });
    this.#card(ctx, 0.12, () => fill(ctx, this.ceiling, card(24, 430, 116, arch(47, 94, 459, 3, 560), 560)));
  }

  // The one behind the armchair.
  #passage(ctx) {
    const k = this.lamps[3];
    this.#card(ctx, 0.24, () => {
      ctx.fillStyle = lit('#ffd27a', k, '#2a624e');
      ctx.fillRect(456, 450, 80, 112);
    });
    this.#card(ctx, 0.19, () => fill(ctx, lit('#8fbd7b', k, '#1f5c49'), card(420, 430, 540, arch(480, 506, 474, 2))));
    this.#card(ctx, 0.15, () => fill(ctx, lit('#4b9069', k, '#194d40'), card(410, 414, 536, arch(462, 506, 452, 3))));
    this.#card(ctx, 0.12, () => fill(ctx, this.ceiling, card(400, 400, 536, arch(432, 506, 434, -1))));
  }

  #floor(ctx) {
    const [x, y] = [this.move.x * 0.08, this.move.y * 0.08];
    const { all } = this;
    ctx.fillStyle = lit('#4c9563', all, '#17493c');
    ctx.beginPath();
    ctx.moveTo(-117, 582);
    ctx.quadraticCurveTo(-86 + x, 546 + y, 44 + x, 533 + y);
    ctx.quadraticCurveTo(236 + x, 520 + y, 428 + x, 533 + y);
    ctx.quadraticCurveTo(558 + x, 546 + y, 589, 582);
    ctx.quadraticCurveTo(556, 606, 420, 618);
    ctx.lineTo(60, 618);
    ctx.quadraticCurveTo(-84, 606, -117, 582);
    ctx.fill();
    oval(ctx, lit('#5da66a', all, '#1b5344'), 236, 576, 268, 41);
    oval(ctx, lit('#73b874', all, '#22604d'), 236, 569, 164, 26);
  }

  #furniture(ctx, world) {
    const right = this.lamps[3];
    this.#card(ctx, 0.07, () => {
      this.#shelf(ctx, world.clock);
      // It hung it itself
      at(ctx, 420, 398, 187, 1.05, 1.05, () => {
        fill(ctx, lit('#b98a4a', right), 'M-21 -16H21V16H-21Z');
        for (let i = 0; i < 13; i++) fill(ctx, lit(`#${stripe(i * 3).map((v) => v.toString(16).padStart(2, '0')).join('')}`, right), `M${-17 + i * 2.6} -12H17V12H${-17 + i * 2.6}Z`);
      });
      if (world.practice) this.#chart(ctx, world.chart, this.lamps[1]);
    });
    this.#card(ctx, 0.05, () => {
      // Its armchair, and a lamp it has never plugged in: what for
      const [dark, middle, light] = ['#472f54', '#64496f', '#7f6189'].map((c) => lit(c, right));
      const [brass, shade, shade2] = ['#a87a24', '#f1e4c3', '#cdb98c'].map((c) => lit(c, right));
      at(ctx, 450, 492, 0, 1.2, 1.2, () => {
        line(ctx, lit('#0c2723', right), 2, 'M64 48Q54 58 46 50T32 55');
        line(ctx, dark, 4, 'M-30 44V51M18 44V51');
        fill(ctx, middle, 'M-31 44V-2Q-31 -24 -6 -24Q19 -24 19 -2V44Z');
        fill(ctx, light, 'M-31 44V-2Q-31 -24 -6 -24Q-21 -18 -21 0V44Z');
        fill(ctx, light, 'M-27 20Q-6 14 15 20V32H-27Z');
        fill(ctx, middle, 'M-39 18Q-39 9 -31 9Q-22 9 -22 18V46H-39Z');
        fill(ctx, dark, 'M10 18Q10 9 19 9Q27 9 27 18V46H10Z');
        oval(ctx, brass, 65, 47, 10, 3.4);
        line(ctx, brass, 3.2, 'M65 46V-24');
        fill(ctx, shade, 'M54 -22L59 -42H71L76 -22Z');
        fill(ctx, shade2, 'M67 -22L66 -42H71L76 -22Z');
      });
      const left = this.lamps[2];
      mushroom(ctx, -54, 566, 0.8, this.jar, -6);
      mushroom(ctx, -42, 570, 0.5, this.jar, 8);
      mushroom(ctx, 397, 556, 0.5, right, 5);
      mushroom(ctx, 107, 552, 0.62, left, -4);
      mushroom(ctx, 116, 555, 0.38, left, 9);
    });
  }

  #chart(ctx, letters, k) {
    at(ctx, this.chartX, 364, 5, 1, 1, () => {
      fill(ctx, '#0003', 'M-15 -21H20V28H-15Z');
      fill(ctx, lit('#fff6df', k), 'M-17 -24H18V25H-17Z');
      Object.assign(ctx, { fillStyle: C.ink, textAlign: 'center' });
      letters.forEach((text, i) => { ctx.font = `800 ${[15, 10, 7, 5][i]}px "Album", "Segoe UI Black", sans-serif`; ctx.fillText(text, 0.5, [-8, 3, 11.5, 18.5][i]); });
      ctx.textAlign = 'left';
    });
  }

  // What it finds while digging, it keeps. Somebody will come back for it.
  #shelf(ctx, clock) {
    const k = this.jar;
    const c = (hex) => lit(hex, k);
    line(ctx, c('#6f4627'), 3, 'M-52 456L-42 468M8 456L-2 468M-46 498L-36 510M14 498L4 510');
    fill(ctx, c('#8a5a33'), 'M-66 450H22V457H-66ZM-60 492H28V499H-60Z');
    fill(ctx, c('#b98a4a'), 'M-66 450H22V452.500H-66ZM-60 492H28V494.500H-60Z');
    fill(ctx, c('#7f63a3'), 'M-12 444H14V450H-12Z');
    fill(ctx, c('#e0b040'), 'M-10 438H12V444H-10Z');
    fill(ctx, c('#f1e4c3'), 'M-11 433H10V438H-11Z');
    at(ctx, -24, 441, 0, 0.21, 0.21, () => THINGS.ball(ctx, c('#f7f7f2'), c('#2b3040')));
    at(ctx, -41, 480, 4, 0.24, 0.24, () => THINGS.key(ctx, c('#e0b040'), c('#a87a24')));
    // Somebody dropped it in the grass, and it fell down here
    at(ctx, -12, 481, -8, 1, 1, () => {
      fill(ctx, c(C.ink), 'M-6 -11H5Q7 -11 7 -9V9Q7 11 5 11H-6Q-8 11 -8 9V-9Q-8 -11 -6 -11Z');
      fill(ctx, c('#f7c62f'), 'M-6.500 -9H5.500V8H-6.500Z');
    });
    at(ctx, 12, 482, 60, 0.2, 0.2, () => THINGS.bud(ctx, c('#f7f7f2'), c('#b9c3cc')));
    // A jar of glow-worms, for reading the labels
    if (k > 0.01) { for (const [r, a] of [[46, 0.08], [25, 0.14]]) { ctx.globalAlpha = a * k; oval(ctx, '#eaff9a', -48, 438, r * (0.7 + 0.3 * k)); } ctx.globalAlpha = 1; }
    fill(ctx, lit('#cfe7a0', k, '#3f7560'), 'M-57 450V433Q-57 428 -53 427H-43Q-39 428 -39 433V450Z');
    fill(ctx, c('#b98a4a'), 'M-55 422H-41V427.500H-55Z');
    for (let i = 0; i < 3; i++) oval(ctx, lit('#ffffe0', k, '#6f9f7f'), -48 + Math.sin(clock * 0.7 + i * 2.1) * 5.5, 439 + Math.cos(clock * 0.9 + i * 1.7) * 6, 1.7);
  }

  // It swings from the ceiling, and its light swings with it.
  #lamp(ctx, { x, top, y, s }, k, clock, i) {
    const wake = k * (1 - k) * 4; // when it goes on, it gives a start
    const swing = Math.sin(clock * (0.8 + (i % 3) * 0.13) + i * 1.9) * 0.028 + Math.sin(clock * 11 + i) * 0.05 * wake + this.move.x * 0.0002;
    ctx.save();
    ctx.translate(x, top);
    ctx.rotate(swing);
    if (k > 0.01) {
      for (const [r, a] of [[60, 0.07], [29, 0.14]]) { ctx.globalAlpha = a * k; oval(ctx, '#ffe07a', 0, y - top + 13 * s, r * s * (0.7 + 0.3 * k + 0.22 * wake)); }
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = C.soil[1];
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(3 * s, (y - top) / 2, 0, y - top - 5 * s);
    ctx.stroke();
    ctx.translate(0, y - top);
    ctx.scale(s * (1 + 0.1 * wake), s * (1 + 0.1 * wake));
    acorn(ctx, k);
    ctx.restore();
  }

  #rug(ctx) {
    const y = SEAT.y + 3;
    const k = this.lamps[1];
    oval(ctx, lit('#b98a4a', k, '#4b4a35'), SEAT.x, y + 1.6, 58, 12);
    for (const [r, on, off] of [[58, '#e0b040', '#6d6a4b'], [48, '#f1e4c3', '#7d7a62'], [39, '#7f63a3', '#4a4260'], [29, '#e0b040', '#6d6a4b']]) oval(ctx, lit(on, k, off), SEAT.x, y, r, r * 0.205);
  }

  // Daylight, from the hole you came through. It gets stronger on its way down. A gradient is dear, so it is drawn once.
  #beam(ctx, clock) {
    const box = [HALL.x - 76, 228, 152, 354];
    if (!this.day) {
      this.day = page(box[2] * 2, box[3] * 2);
      const c = this.day.getContext('2d');
      c.scale(2, 2);
      c.translate(76, -box[1]);
      const light = c.createLinearGradient(0, 230, 0, FLOOR + 10);
      for (const [stop, a] of [[0, 0], [0.2, 0.05], [0.5, 0.11], [1, 0.25]]) light.addColorStop(stop, `rgb(246 255 214 / ${a})`);
      c.fillStyle = light;
      for (const [top, low] of [[31, 74], [19, 48]]) {
        c.beginPath();
        c.moveTo(-top, 228);
        c.lineTo(top, 228);
        c.ellipse(0, FLOOR + 3, low, low * 0.2, 0, 0, Math.PI);
        c.fill();
      }
    }
    ctx.globalAlpha = mix(1, 0.6, this.all);
    ctx.drawImage(this.day, ...box);
    for (let i = 0; i < 16; i++) {
      const t = (clock * (0.018 + (i % 5) * 0.004) + i * 0.137) % 1;
      ctx.globalAlpha = 0.75 * Math.sin(t * Math.PI) * (0.6 + 0.4 * Math.sin(clock * 1.3 + i * 2));
      oval(ctx, '#fff6dc', HALL.x + Math.sin(i * 2.4 + clock * 0.21) * mix(60, 24, t), mix(552, 250, t), 0.7 + (i % 3) * 0.35);
    }
    ctx.globalAlpha = 1;
  }

  // You are on the floor, or about to be.
  #shadow(ctx, { you }) {
    const up = clamp((FLOOR - you.y) / 200, 0, 1);
    ctx.fillStyle = `rgb(8 38 34 / ${0.3 * (1 - up)})`;
    ctx.beginPath();
    ctx.ellipse(you.x + 2, FLOOR + 1, 27 - up * 12, 4.6 - up * 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // One drop, now and then, and the mushrooms are grateful.
  #drop(ctx, clock) {
    const t = clock % 6.4;
    const [x, top, low] = [113, 268, 569];
    const fall = Math.max(0, t - 1.6);
    const y = top + 260 * fall * fall;
    oval(ctx, lit('#8cc9b4', this.lamps[2], '#2d6a5b'), x, low, 11, 2.4);
    oval(ctx, lit('#c4ecdc', this.lamps[2], '#3f7f6c'), x - 3, low - 0.5, 4.500, 0.9);
    if (y < low) oval(ctx, '#d5f3e8', x, y, Math.min(1.3, t), Math.min(1.3, t) * (1 + Math.min(0.9, fall)));
    const splash = clamp((fall - 1.076) / 0.7, 0, 1);
    if (splash > 0 && splash < 1) {
      ctx.globalAlpha = 1 - splash;
      ctx.strokeStyle = '#e8fff6';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(x, low, 3 + splash * 9, 0.7 + splash * 2, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (const side of [-1, 1]) oval(ctx, '#e8fff6', x + side * splash * 8, low - Math.sin(splash * Math.PI) * 7, 0.8);
      ctx.globalAlpha = 1;
    }
  }

  // It came down the same way as you, and in less of a hurry.
  #petal(ctx, clock) {
    const t = (clock % 14) - 1;
    if (t < 0 || t > 12) return;
    const down = Math.min(1, t / 7);
    const swing = t * 1.8;
    const s = 1.1 * clamp(12 - t, 0, 1);
    const flat = clamp((down - 0.94) / 0.06, 0, 1);
    at(ctx, mix(234, 194, down * down) + Math.sin(swing) * 12 * (1 - flat), mix(214, 567, down), mix(Math.sin(swing + 0.9) * 56, 8, flat), s, s * mix(1, 0.5, flat), () => {
      fill(ctx, '#ffffff', 'M-4.600 0C-4 -2.600 1.500 -3.200 4.800 0C1.500 2.600 -4 2.200 -4.600 0Z');
      fill(ctx, '#dfe8ee', 'M-4.600 0C-1 -0.400 2 -0.300 4.800 0C1.500 2.600 -4 2.200 -4.600 0Z');
    });
  }

  // It minds its own business.
  #snail(ctx, clock) {
    const pull = Math.sin(clock * 1.5);
    const x = 128 + ((clock * 1.3 + pull * 0.5) % 330);
    const k = this.all;
    at(ctx, x, 590, 0, 0.5, 0.5, () => {
      oval(ctx, '#0a2b2733', 0, 0.6, 19, 2.4);
      const long = 1 + pull * 0.07;
      at(ctx, 0, 0, 0, long, 1, () => {
        line(ctx, lit('#f1e4c3', k), 1.700, 'M15 -10L13.500 -18M18 -10L21 -17');
        fill(ctx, lit('#f1e4c3', k), 'M-20 0Q-14 -5 -5 -5H8Q12 -6 12.500 -11Q16 -15 19 -11Q21 0 12 0Z');
      });
      oval(ctx, lit('#c98f55', k), -3, -10, 11, 10);
      oval(ctx, lit('#e3b277', k), -5, -12, 7, 6);
      line(ctx, lit('#8a5a33', k), 1.800, 'M6 -8A9 8.500 0 1 0 -4 -2.500M2 -9A5.500 5 0 1 0 -4 -6');
    });
  }

  // In front of everybody, and only where there is room to spare. When you come closer they are left behind.
  front(ctx, view, clock) {
    if (!this.roomy || !this.inside) return;
    const u = (view.bottom - view.top) / 480;
    const { x, y } = this.move;
    const out = (1 - this.inside) * 150 * u;
    const sway = Math.sin(clock * 0.6) * 1.6;
    const near = lit('#123f35', this.all, '#0a2c27');
    const nearer = lit('#0e332c', this.all, '#082521');
    for (const [side, corner] of [[1, view.left], [-1, view.right]]) {
      at(ctx, corner - x * 0.3 - side * out * 0.5, view.bottom + 10 * u - y * 0.3 + out, sway * side, u * side, u, () => {
        fill(ctx, near, 'M10 0C16 -40 34 -72 70 -92C60 -62 52 -30 48 0ZM-34 0C-34 -60 -26 -96 -2 -128C6 -90 10 -46 10 0Z');
        fill(ctx, nearer, 'M-30 0C-22 -44 -2 -76 34 -104C26 -66 22 -34 20 0ZM30 0C44 -20 68 -36 104 -40C88 -24 78 -12 72 0Z');
      });
    }
  }
}

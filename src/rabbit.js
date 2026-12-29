// You: a white rabbit, round and soft, that wants to know. It sits with its feet out and it is never
// quite still. What has bones moves first; ears, cheeks and tail hear about it late.
// Local units: it sits on (0, 0), the head ends near y = -108 and the ears near -175.

import { C, Spring, at, clamp, daisy, fill, line, loop, mix, oval } from './ink.js';
import { wide } from './mole.js';
import { slip } from './slip.js';

const { PI, abs, cos, hypot, max, min, random, sin, sqrt } = Math;
const RAD = PI / 180;

export const FUR = '#fffdf6';
export const SHADE = '#cfd9e6';
export const PINK = '#f7bcc6';
const HALF = '#ebf0f5'; // fur on the far side from the light
const CREASE = '#a9b8cd';
const PINK_DARK = '#e695a6';
const BLUSH = '#fbd3d5';
const INK = '#1a1d2b';
const IRIS = '#4d5a9c';
const MOUTH = '#5a1f3d';

// Where the phone is when it holds one: the page grows out of it.
export const PHONE = { x: 12, y: -23, w: 25 };
// Where it holds a paper, and how big: under its chin. If it had a phone, the phone goes behind.
export const PAPER = { x: 0, y: -15, turn: -3, k: 0.8 };
// Where the crumbs come from when it eats one
const LIPS = { x: 0, y: -55 };

// Every number that moves: where it starts, how hard it is pulled, how soon it calms down.
const PARTS = {
  // Ears: turn, bend and tip of each
  lt: [-10, 190, 11], lb: [9, 130, 8], ltip: [0, 90, 6], rt: [14, 170, 10], rb: [118, 110, 8], rtip: [0, 80, 5.5],
  // Face
  lids: [0.04, 1300, 58], wide: [0, 380, 22], brow: [0, 420, 24], worry: [0, 300, 24], wink: [0, 300, 26], smile: [0, 320, 27],
  grin: [0.45, 260, 20], open: [0, 420, 25], oh: [0, 420, 30], skew: [0, 200, 17], gx: [0, 1500, 66], gy: [0, 1500, 66],
  // Head and body
  turn: [0, 150, 17], look: [0, 90, 15], tilt: [0, 150, 14], nod: [0, 170, 15], lean: [0, 110, 12], tall: [0, 200, 15], squash: [0, 330, 14],
  up: [0, 210, 19], phone: [1, 130, 14], cheek: [0, 260, 9], puff: [0, 220, 13], tuft: [0, 130, 6], tail: [0, 160, 7],
  // Feet: the turn of each, how far apart, in the air; and the one that scratches
  fl: [0, 280, 14], fr: [0, 280, 14], legs: [0, 170, 17], air: [0, 220, 20], leg: [0, 190, 20], dizzy: [0, 60, 14],
  // Paws: where, how open, and how well they hold what they hold
  lx: [-9, 360, 26], ly: [-18, 200, 19], rx: [9, 360, 26], ry: [-17, 200, 19], pl: [0, 200, 24], pr: [0, 200, 24], finger: [0, 260, 24],
  gl: [0, 300, 33], gr: [0, 300, 33], nib: [0, 260, 28], tuck: [0, 240, 27],
};

// Each mood is a list of numbers, so any mood melts into any other. What a mood does not say is as in `calm`.
const CALM = {
  lt: -10, lb: 9, rt: 14, rb: 118, lids: 0.04, wide: 0, brow: 0, worry: 0, wink: 0, smile: 0, grin: 0.45, open: 0, oh: 0, skew: 0,
  gx: 0, gy: 0, look: 0, tilt: 0, nod: 0, lean: 0, tall: 0, fl: 0, fr: 0, legs: 0, air: 0, leg: 0, dizzy: 0, pl: 0, pr: 0, finger: 0, puff: 0, tail: 0,
  L: [-11, -19], R: [11, -18],
};
const MOODS = {
  calm: {},
  happy: { lt: -15, lb: 8, rt: 17, rb: 26, smile: 0.2, grin: 1, open: 0.85, brow: 0.5, L: [-20, -29], R: [20, -29] },
  curious: { lt: -3, lb: 4, rt: 22, rb: 34, wide: 0.08, brow: 0.7, tilt: 7, lean: 2, nod: -0.1, grin: 0.2, R: [8, -34] },
  alert: { lt: -5, lb: -2, rt: 7, rb: 3, lids: 0, wide: 0.17, brow: 0.9, tall: 0.05, grin: 0.05, L: [-7, -36], R: [7, -35] },
  worried: { lt: -58, lb: -38, rt: 56, rb: 42, wide: 0.05, brow: 0.6, worry: 1, grin: -0.75, nod: 0.12, tall: -0.03, L: [-5, -38], R: [5, -37] },
  doubt: { lt: -5, lb: 4, rt: 50, rb: 74, brow: 0.8, wink: 0.42, tilt: 10, skew: 0.9, grin: -0.1, gx: 0.5, gy: -0.5, R: [15, -44] },
  dizzy: { lt: -36, lb: 62, rt: 30, rb: 84, dizzy: 1, grin: -0.3, open: 0.3, skew: 0.5, L: [-29, -13], R: [29, -13] },
  falling: { lt: -9, lb: 5, rt: 10, rb: -4, lids: 0, wide: 0.2, brow: 1, worry: 0.45, open: 0.9, oh: 0.25, grin: 0.5, air: 1, pl: 1, pr: 1, L: [-49, -80], R: [49, -80] },
  hanging: { lt: -4, lb: 2, rt: 4, rb: -2, lids: 0, wide: 0.22, brow: 1, oh: 0.35, open: 0.25, air: 1, pl: 0.4, pr: 0.4, L: [-34, -44], R: [34, -44] },
  flying: { lt: -34, lb: -44, rt: 32, rb: 46, lids: 0, wide: 0.12, brow: 0.9, grin: 1, open: 0.9, air: 1, pl: 1, pr: 1, gy: -0.5, L: [-44, -80], R: [44, -80] },
  glued: { lids: 0.2, nod: 0.3, tilt: 3, gy: 0.75, gx: 0.2, grin: 0.3 },
  bored: { lt: -36, lb: -56, rt: 32, rb: 98, lids: 0.46, nod: 0.3, gy: 0.5, grin: -0.3 },
  sees: { lt: -16, lb: 9, rt: 19, rb: 92, lids: 0, wide: 0.12, brow: 0.6, nod: -1.05, gy: -0.85, grin: 0.75, open: 0.5, oh: 0.25, tilt: -4, L: [-8, -23], R: [8, -22] },
};
for (const name in MOODS) MOODS[name] = { ...CALM, ...MOODS[name] };

// What goes on and on while a mood lasts. `to` says where things go, `plus` is added on top.
const GOING = {
  happy: (c, to, plus) => { plus.squash += sin(c * 5.2) * 0.012; to.fl = sin(c * 5.2) * 7; to.fr = sin(c * 5.2 + 0.5) * 7; to.tail = sin(c * 15) * 9; },
  worried: (c, to, plus) => {
    to.L = [-5 + sin(c * 4.4) * 1.6, -38 + cos(c * 4.4) * 1.4];
    to.R = [5 + sin(c * 4.4) * 1.6, -37 - cos(c * 4.4) * 1.4];
    plus.x += sin(c * 47) * 0.22;
    to.gx = sin(c * 0.9) > 0.3 ? 0.5 : -0.3;
  },
  dizzy: (c, to, plus) => { plus.tilt += sin(c * 3) * 9; plus.lean += cos(c * 3) * 4; plus.nod += cos(c * 3) * 0.25; },
  falling: (c, to, plus) => {
    to.L = [-49 + cos(c * 12) * 6, -80 + sin(c * 12) * 9];
    to.R = [49 + cos(c * 12 + 2) * 6, -80 + sin(c * 12 + 2) * 9];
    plus.lt += sin(c * 21) * 5; plus.rt += sin(c * 21 + 1.3) * 5; plus.ltip += sin(c * 21 - 1.4) * 13; plus.rtip += sin(c * 21) * 13;
    plus.tilt += sin(c * 5) * 4;
  },
};

// A number along an act: [when in ms, value] pairs, and soft in between.
function key(t, ...keys) {
  let i = 1;
  while (i < keys.length - 1 && t > keys[i][0]) i++;
  const [[a, v], [b, w]] = [keys[i - 1], keys[i]];
  const u = clamp((t - a) / (b - a), 0, 1);
  return v + (w - v) * u * u * (3 - 2 * u);
}
const between = (t, a, b) => t >= a && t < b;
// Up in the air and down again: 0 on the ground, 1 at the top
const flight = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return 4 * u * (1 - u); };

// What it does once. [how long it lasts in ms, when it is best seen, what it does at `t`]
// `main` is the paw the act needs: if it holds something, the other one keeps it.
const ACTS = {
  hop: [1000, 390, (t, to, plus) => {
    to.main = '';
    plus.y = -30 * flight(t, 190, 590);
    plus.squash = key(t, [0, 0], [160, -0.2], [240, 0.17], [390, 0.02], [560, 0.1], [650, -0.21], [790, 0.07], [900, -0.015], [1000, 0]);
    if (t < 190) Object.assign(to, { lt: -38, rt: 42, lids: t > 50 ? 1 : 0, nod: 0.25, L: [-14, -13], R: [14, -12] });
    else if (t < 600) Object.assign(to, { air: 1, wide: 0.1, brow: 0.6, grin: 1, open: 0.55, nod: -0.25, L: [-31, -44], R: [31, -43] });
    else Object.assign(to, { grin: 0.9, smile: t < 850 ? 0.5 : 0.2 });
  }],
  gasp: [1700, 640, (t, to, plus) => {
    plus.y = -15 * flight(t, 130, 420);
    plus.squash = key(t, [0, 0], [120, -0.13], [220, 0.16], [400, 0.05], [480, -0.08], [600, 0.02], [1250, 0.02], [1420, -0.05], [1650, 0]);
    plus.x = between(t, 480, 1250) ? sin(t * 0.085) * 0.7 * (1 - (t - 480) / 770) : 0;
    if (t < 120) Object.assign(to, { lids: 1, lt: -30, rt: 34, L: [-13, -14], R: [13, -13] });
    else if (t < 1300) Object.assign(to, {
      lt: -4, lb: -3, rt: 6, rb: 3, lids: 0, wide: 0.27, brow: 1, worry: 0.35, open: 0.85, oh: 1, nod: -0.2, tall: 0.03,
      face: [[-33, -53], [33, -53]], front: true, puff: -0.45, fl: -9, fr: 9, air: t < 420 ? 0.7 : 0,
    });
    else Object.assign(to, { open: 0.16, oh: 0.9, lids: t < 1520 ? 1 : 0, brow: 0.3, tall: -0.03, L: [-10, -26], R: [10, -25] }); // and it breathes out
  }],
  laugh: [2300, 980, (t, to, plus) => {
    const going = key(t, [240, 0], [420, 1], [1500, 1], [1850, 0]);
    const ha = sin((t - 260) * 0.047);
    plus.squash = key(t, [0, 0], [220, 0.08], [330, -0.05], [1700, -0.02], [1950, 0]) + ha * 0.05 * going;
    plus.belly = max(0, -ha) * 0.07 * going;
    plus.y = -max(0, ha) * 3.2 * going;
    plus.tilt = sin((t - 260) * 0.0072) * 9 * going;
    if (t < 230) Object.assign(to, { puff: 0.7, lids: 1, smile: 1, grin: 0.9, nod: 0.2, tall: 0.04, lt: -4, rt: 8, rb: 60, L: [-12, -27], R: [12, -26] });
    else if (t < 1750) Object.assign(to, {
      smile: 1, lids: 1, open: 0.85 + ha * 0.2, grin: 1, nod: -0.55, lt: -24, lb: 22, rt: 30, rb: 62, brow: 0.5,
      L: [-10, -25 + ha * 1.5], R: [11, -23 + ha * 1.5], fl: ha * 13, fr: -ha * 13,
    });
    else Object.assign(to, { smile: 0.7, grin: 1, open: 0.35, lids: 0.1, nod: -0.1, tall: 0.02 });
    // It wipes a tear
    if (between(t, 1700, 2130)) Object.assign(to, { face: [[-21 + sin(t * 0.03) * 2, -70], null], front: true });
  }],
  doubt: [2500, 1000, (t, to, plus, phone) => {
    to.main = phone ? 'L' : 'R';
    if (t < 170) return void Object.assign(to, { tilt: -6, nod: 0.2, lids: t > 60 ? 1 : 0 });
    if (t < 2150) {
      const tap = max(0, sin((t - 700) * 0.0125)) * (t > 700 && t < 1750 ? 1 : 0);
      Object.assign(to, {
        lt: -3, lb: 3, rt: 54, rb: 80, tilt: 14, nod: -0.12, brow: 1, wink: 0.5, skew: 1, grin: -0.15, lean: 2,
        gx: t < 1050 ? -0.75 : 0.75, gy: -0.75, face: phone ? [[-13, -45 + tap * 2.6], null] : [null, [16, -45 + tap * 2.6]], front: true, L: [3, -23],
      });
      if (between(t, 1050, 1230)) to.lids = 0.85;
    }
    plus.lt = key(t, [1250, 0], [1310, -16], [1430, 0], [1490, -11], [1620, 0]);
  }],
  nod: [1050, 340, (t, to, plus) => {
    plus.nod = key(t, [0, 0], [130, -0.6], [330, 1.15], [500, -0.3], [690, 0.85], [870, -0.12], [1050, 0]);
    plus.squash = key(t, [0, 0], [130, 0.03], [330, -0.05], [500, 0.02], [690, -0.035], [870, 0.01], [1050, 0]);
    const low = between(t, 190, 420) || between(t, 590, 780);
    Object.assign(to, { grin: 1, lids: low ? 1 : 0, smile: low ? 1 : 0.25, brow: 0.7 });
  }],
  shake: [1300, 420, (t, to, plus) => {
    plus.turn = key(t, [0, 0], [130, 0.25], [330, -0.95], [540, 0.9], [740, -0.7], [930, 0.42], [1110, -0.12], [1300, 0]);
    plus.tilt = key(t, [0, 0], [130, -2], [330, 5], [540, -5], [740, 4], [930, -2], [1300, 0]);
    if (t < 1050) Object.assign(to, { lids: t > 60 && t < 960 ? 1 : 0, grin: -0.35, brow: 0.5, nod: 0.1 });
  }],
  scratch: [2000, 900, (t, to, plus) => {
    const fast = key(t, [330, 0], [430, 1], [1330, 1], [1450, 0]);
    const s = sin(t * 0.075);
    to.main = '';
    if (t < 150) Object.assign(to, { tilt: 6, lean: 3, gx: -0.7 });
    else if (t < 1400) Object.assign(to, { leg: 1, tilt: -27, lean: -5, nod: 0.1, lt: -14, lb: 24, lids: 1, smile: 0.9, grin: 1, open: 0.35, R: [20, -9], L: [-1, -20], gx: -0.4 });
    else Object.assign(to, { smile: 0.4, grin: 0.9 });
    plus.scratch = s * fast;
    plus.lt = s * 9 * fast;
    plus.tilt = s * 1.6 * fast + key(t, [1480, 0], [1560, 7], [1650, -7], [1740, 5], [1830, -3], [1920, 0]);
    plus.squash = abs(s) * 0.012 * fast;
  }],
  wave: [1900, 760, (t, to, plus) => {
    if (t < 160) return void Object.assign(to, { L: [-13, -12], lean: 3, tilt: -4, lids: t > 60 ? 1 : 0 });
    if (t < 1560) {
      const w = sin((t - 160) * 0.0155);
      Object.assign(to, { L: [-56 + w * 7, -74 - abs(w) * 2], pl: 1, tilt: -7 + w * 2, lean: -2, grin: 1, open: 0.5, smile: 0.3, brow: 0.5, rb: 70 });
      plus.wave = w * 24 * key(t, [250, 0], [420, 1], [1400, 1], [1560, 0]);
    }
  }],
  point: [1900, 760, (t, to, plus) => {
    plus.turn = key(t, [0, 0], [180, -0.2], [420, 0.75], [1500, 0.75], [1800, 0]);
    if (t < 190) return void Object.assign(to, { R: [3, -36], lean: -4, tilt: -3, lids: t > 80 ? 1 : 0, finger: 0.6 });
    if (t < 1520) {
      const jab = key(t, [440, 0], [540, -9], [650, 3], [760, 0], [880, -8], [990, 3], [1100, 0]);
      Object.assign(to, { R: [55 + jab, -51 - jab * 0.2], finger: 1, lean: 5, brow: 1, wide: 0.1, open: 0.45, grin: 0.8, tilt: 3, gx: 0.8, lt: -12, rt: 26, rb: 40 });
    }
  }],
  yay: [1700, 430, (t, to, plus) => {
    plus.y = -32 * flight(t, 200, 610) - 13 * flight(t, 760, 1010);
    plus.squash = key(t, [0, 0], [170, -0.21], [250, 0.18], [420, 0.03], [590, 0.1], [670, -0.19], [780, 0.1], [890, 0.02], [1000, 0.05], [1070, -0.13], [1200, 0.04], [1330, 0]);
    if (t < 200) Object.assign(to, { lids: 1, smile: 1, nod: 0.35, lt: -36, rt: 40, L: [-17, -9], R: [17, -8] });
    else if (t < 1300) {
      const w = sin(t * 0.024) * 3;
      Object.assign(to, { L: [-49 + w, -87], R: [49 + w, -88], pl: 1, pr: 1, smile: 1, lids: between(t, 330, 1250) ? 0.9 : 0, open: 1, grin: 1, nod: -0.4, brow: 0.8, lt: -13, lb: 6, rt: 15, rb: 14, air: between(t, 200, 600) || between(t, 760, 1000) ? 1 : 0 });
    } else Object.assign(to, { smile: 0.5, grin: 1, open: 0.3 });
  }],
  shiver: [1600, 700, (t, to, plus) => {
    const cold = key(t, [130, 0], [260, 1], [1020, 1], [1150, 0]);
    if (t < 150) Object.assign(to, { tall: 0.05, wide: 0.1 });
    else if (t < 1150) Object.assign(to, { lt: -74, lb: -26, rt: 68, rb: 44, lids: 1, smile: 0.6, worry: 1, brow: 0.4, tall: -0.06, nod: 0.3, open: 0.22 + sin(t * 0.09) * 0.14, grin: -0.7, L: [10, -37], R: [-9, -33] });
    plus.x = sin(t * 0.083) * 1.5 * cold;
    plus.turn = key(t, [1150, 0], [1230, 0.35], [1330, -0.35], [1430, 0.2], [1600, 0]);
    plus.tilt = key(t, [1150, 0], [1230, -8], [1330, 8], [1430, -4], [1600, 0]);
  }],
  // Both cheeks full, and a strip that didn't fit. Somebody has asked something, and nobody moves
  stuffed: [4000, 700, (t, to, plus) => {
    const chewing = t < 420;
    plus.strand = 1;
    Object.assign(to, { puff: 1.55, lids: 0, wide: chewing ? 0.1 : 0.24, brow: chewing ? 0.6 : 1.1, grin: 0.1, open: 0, skew: chewing ? sin(t * 0.021) : 0, gx: chewing ? 0 : 0.95, gy: -0.15, look: chewing ? 0 : 0.2, lt: chewing ? -14 : -3, lb: 4, rt: chewing ? 18 : 6, rb: chewing ? 40 : 2, L: [-15, -27], R: [15, -27] });
  }],
  // In goes the strip, and down goes everything
  slurp: [1620, 460, (t, to, plus) => {
    if (t > 210) { ACTS.gulp[2](t - 120, to, plus); return; }
    plus.strand = key(t, [0, 1], [190, 0]);
    Object.assign(to, { puff: 1.6, oh: 1, open: 0.12, lids: 0.05, wide: 0.2, brow: 1, gx: 0.5, nod: -0.25, L: [-13, -28], R: [13, -28] });
  }],
  // The paper goes down. It comes on its own when there is no paper left.
  gulp: [1500, 330, (t, to, plus) => {
    plus.lump = key(t, [230, 0], [680, 1]);
    plus.belly = key(t, [560, 0], [700, 0.13], [880, 0.05], [1060, 0.1], [1500, 0]);
    plus.squash = key(t, [0, 0], [200, 0.06], [340, -0.1], [560, 0.05], [700, 0], [860, -0.08], [940, 0.1], [1080, -0.05], [1250, 0]);
    plus.y = -9 * flight(t, 880, 1060);
    if (t < 230) Object.assign(to, { puff: 1.15, lids: 0.1, wide: 0.14, nod: -0.2, brow: 0.8 });
    else if (t < 560) Object.assign(to, { puff: 0, lids: 1, worry: 0.6, nod: 0.5, lt: -48, rt: 52, grin: -0.2 });
    else if (t < 860) Object.assign(to, { lids: 0, wide: 0.2, brow: 1, lt: -4, rt: 8, rb: 6, grin: 0.1 });
    else if (t < 1080) Object.assign(to, { open: 0.5, oh: 0.8, wide: 0.24, brow: 1, lt: -4, rt: 8, rb: 6 }); // hic
    else Object.assign(to, { grin: 1, smile: 0.7, open: 0.3, gx: 0, L: [-13, -20], R: [6, -24 + sin(t * 0.03) * 2.5] }); // and a pat on a full belly
  }],
};

// Small things nobody tells it to do. Each mood has its habits.
const HABITS = {
  calm: 'nose ear look foot look tail look sigh ear', happy: 'foot ear nose tail look', curious: 'nose look ear look nose', alert: 'ear look nose ear',
  worried: 'look nose look', doubt: 'ear look foot', glued: 'swipe nose swipe ear foot smile', bored: 'sigh ear nose', sees: 'nose look ear nose foot',
};

// A soft strip around a spine of [x, y, angle, how far along] points, `half` wide on each side and pushed sideways.
function strip(spine, from, to, half, push = 0) {
  const a = [];
  const b = [];
  for (const [x, y, r, s] of spine) {
    if (s < from || s > to) continue;
    const h = half(s);
    a.push([x + cos(r) * (push - h), y + sin(r) * (push - h)]);
    b.push([x + cos(r) * (push + h), y + sin(r) * (push + h)]);
  }
  return loop([...a, ...b.reverse()]);
}

const EAR = 76;
const earHalf = (s) => 11.4 * (0.5 + 0.52 * sin(PI * min(1, s * 0.84 + 0.06))) * (s > 0.85 ? sqrt(max(0, 1 - ((s - 0.85) / 0.15) ** 2)) : 1);

// The paper that you wrote, folded
const note = (ctx) => {
  fill(ctx, '#0000002e', 'M-12 -20L14 -21L16 21H-10Z');
  fill(ctx, '#fffaf0', 'M-14 -22L12 -23L13 20H-12Z');
  fill(ctx, C.sky, 'M-14 -22L12 -23L12.300 -14.500L-13.500 -13.500Z');
  line(ctx, '#2b57c9', 1.900, 'M-9 -7L8 -7.600M-9 0L6 -.5M-8.500 7L8 6.500');
};

const TORSO = 'M0 -60C13 -60 21 -52 25 -41C30 -30 33 -20 31 -9C29 0 18 2 0 2C-18 2 -29 0 -31 -9C-33 -20 -30 -30 -25 -41C-21 -52 -13 -60 0 -60Z';
const FLUFF = 'M-12.500 -54C-13.500 -46.500 -11.500 -41 -7.600 -38C-6.400 -37.200 -5.400 -37.600 -4.900 -38.800C-4.200 -34.800 -2.400 -32 -.7 -30.600C.2 -29.900 1.200 -29.900 2 -30.700C3.800 -32.500 5 -35 5.500 -38.800C6 -37.700 7 -37.300 8 -38C11.500 -41 13.500 -46.500 12.500 -54Z';
const TUFT = 'M-7 -104C-8.500 -109 -8 -113.500 -4.500 -116.500C-3.600 -117.200 -2.700 -116.500 -2.900 -115.400C-3.200 -113.500 -2.500 -112 -1 -111C-1 -115.500 .5 -119 4 -121.500C5 -122.200 5.900 -121.400 5.500 -120.300C4.500 -117.500 4.700 -115 5.500 -112.500C6.700 -113.600 8 -114.200 9.400 -114.300C10.500 -114.300 10.800 -113.400 10.200 -112.600C8.600 -110 7.500 -107 7 -104Z';

export class Rabbit {
  constructor() {
    this.n = {};
    for (const [name, how] of Object.entries(PARTS)) this.n[name] = new Spring(...how);
    this.all = Object.entries(this.n);
    this.want = {}; // the last target given to each, so that others may give theirs
    this.mood = 'calm';
    this.gaze = { x: 0, y: 0 };
    this.clock = random() * 3;
    this.aspect = 2.1;
    this.yawning = 0;
    this.frozen = false; // true: nothing at all moves
    this.quiet = false; // true: nothing of its own, not even blinks
    this.ready = false; // true: its paws wait for a phone that is still the page
    this.paper = null;
    this.own = null; // the paper that you wrote, behind its ear
    this.daisy = null; // and at the other one, what somebody gave you
    this.bite = 0; // how much of the paper is really gone: `eaten` jumps, teeth do not
    this.bits = [];
    this.plus = {};
    this.rest = {}; // what was left of an act cut short
    this.low = 0;
    this.behind = 0; // the phone: 0 in its paws, 1 behind the paper
    this.way = { L: { x: 0, y: 0 }, R: { x: 0, y: 0 } }; // what each paw still has to travel
    this.angle = {};
    this.aims = {};
    this.shut = 0;
    this.sniff = 0;
    this.blinkAt = this.clock + 1 + random() * 2;
    this.nextAt = this.clock + 0.8 + random();
    this.glance = { x: 0, y: 0, turn: 0, tilt: 0, until: 0 };
    this.tap = { until: 0, name: 'fr' };
    this.facing = 0;
    this.#aim();
  }

  feel(mood) { this.mood = mood in MOODS ? mood : 'calm'; }

  // It looks up from whatever it has, or goes back to it.
  lookUp(on) {
    this.n.up.target = on ? 1 : 0;
    this.n.phone.target = on ? 0 : 1;
    this.feel(on ? 'sees' : 'glued');
  }

  kick(how) { for (const [k, v] of Object.entries(how)) if (this.n[k]) this.n[k].speed += v; }

  // Does something once, and says how many milliseconds it takes.
  act(name) {
    if (!ACTS[name]) return 0;
    if (this.doing) for (const k in this.plus) this.rest[k] = (this.rest[k] ?? 0) + this.plus[k];
    const [ms] = ACTS[name];
    this.doing = { name, t: 0, ms, end: performance.now() + ms };
    return ms;
  }

  // Everything jumps to where it was going. An act shows its best moment, and nothing moves.
  settle() {
    if (this.doing && !this.frozen) {
      if (performance.now() > this.doing.end) this.doing = null;
      else this.doing.t = ACTS[this.doing.name][1];
    }
    Object.assign(this, { rest: {}, bits: [], shut: 0, sniff: 0, last: null, still: true, facing: this.n.turn.target, angle: {}, way: { L: { x: 0, y: 0 }, R: { x: 0, y: 0 } }, kept: Boolean(this.paper) });
    this.glance.until = this.tap.until = 0;
    this.bite = this.paper?.eating ? this.paper.eaten : 0;
    this.#aim();
    for (const [, s] of this.all) s.set(s.target);
    this.#aim(); // once more: some paws rest on a head that has just moved
    for (const [, s] of this.all) s.set(s.target);
    if (this.paper) { this.paper.pop.set(1); this.paper.turn.set(0); }
    this.own?.set(this.own.target);
    this.daisy?.set(this.daisy.target);
  }

  step(dt) {
    if (this.frozen || !(dt > 0)) return; // two frames may come at the same instant
    this.clock += dt;
    this.still = false;
    if (this.doing) { this.doing.t += dt * 1000; if (this.doing.t >= this.doing.ms) this.doing = null; }
    for (const k in this.rest) { this.rest[k] *= Math.exp(-dt * 13); if (abs(this.rest[k]) < 0.001) delete this.rest[k]; }
    if (!this.quiet) this.#live(dt);
    const facing = this.n.turn.target;
    if (abs(facing - this.facing) > 0.35) { this.shut = 0.18; this.kick({ nod: 6 }); } // a head that turns blinks, and dips on its way
    this.facing = facing;
    this.#chew(dt);
    this.#aim();
    for (const [, s] of this.all) s.step(dt);
    if (this.paper) { this.paper.pop.step(dt); this.paper.turn.step(dt); }
    this.own?.step(dt);
    this.daisy?.step(dt);
    this.#travel(dt);
    this.#drag(dt);
  }

  // What it holds changes from one instant to the next, but paws travel, and they turn a little late.
  #travel(dt) {
    const kept = Boolean(this.paper);
    if (kept !== this.kept && this.seen) {
      const { paw } = this.#hold(this.#now(), this.holding);
      for (const s of ['L', 'R']) this.way[s] = { x: this.seen[s].x - paw[s].x, y: this.seen[s].y - paw[s].y };
    }
    this.kept = kept;
    const left = Math.exp(-dt * 13);
    for (const s of ['L', 'R']) {
      this.way[s].x *= left;
      this.way[s].y *= left;
      const aim = this.aims[s];
      if (aim === undefined) continue;
      const from = this.angle[s] ?? aim;
      this.angle[s] = from + (((aim - from + 540) % 360 + 360) % 360 - 180) * (1 - Math.exp(-dt * 24));
    }
  }

  // The paper that you wrote. It doesn't eat this one: it goes behind the ear, where a carpenter has the pencil.
  keep(on = true) {
    this.own ??= new Spring(0, 260, 11);
    if (!on) return void this.own.set(0);
    this.own.target = 1;
    this.kick({ lt: 260, rt: -120, tilt: -50 });
  }

  // A flower at its ear, that gives a little
  wear() {
    this.daisy = Object.assign(new Spring(0.3, 300, 12), { target: 1 });
    this.kick({ rt: 420, tilt: 60, squash: -2 });
  }

  // For a moment its eyes go along the lines
  reading(ms) { this.reads = this.clock + ms / 1000; }

  // Somebody gives it a slip of paper, and it holds it up for you to read.
  take(text) {
    this.paper = { text, eaten: 0, eating: false, pop: Object.assign(new Spring(0.2, 260, 15), { target: 1 }), turn: new Spring(0, 90, 6) };
    this.paper.turn.speed = 130;
    this.bite = 0;
    this.reading(1700);
    this.kick({ squash: 1.6, lt: -200, rt: 160 });
  }

  /* ---- On its own ---- */

  // Blinks, a nose that wiggles, an ear, a look around: one small thing every one to three seconds.
  #live(dt) {
    const c = this.clock;
    this.shut = max(0, this.shut - dt);
    this.sniff = max(0, this.sniff - dt * 1.4);
    if (c > this.blinkAt) { this.shut = 0.18; this.blinkAt = c + (random() < 0.18 ? 0.32 : 1.9 + random() * 3); }
    if (c < this.nextAt || this.doing) return;
    const habits = HABITS[this.like]?.split(' ');
    this.nextAt = c + 0.9 + random() * 1.6;
    if (!habits) return;
    const what = habits[Math.floor(random() * habits.length)];
    const side = random() < 0.5 ? -1 : 1;
    if (what === 'nose') this.sniff = 1;
    if (what === 'ear') this.kick(side < 0 ? { lt: -330, ltip: 260 } : { rt: 360, rb: -240 });
    if (what === 'tail') this.kick({ tail: 420 });
    if (what === 'sigh') this.kick({ tall: 0.62, lt: 60, rt: -50 });
    if (what === 'smile') this.kick({ grin: 9, brow: 6 });
    if (what === 'swipe') this.kick({ ly: -190, tilt: 14 });
    if (what === 'foot') this.tap = { until: c + 0.72, name: side < 0 ? 'fl' : 'fr' };
    if (what === 'look') {
      this.glance = { x: side * (0.6 + random() * 0.4), y: random() * 0.7 - 0.5, turn: side * (0.2 + random() * 0.26), tilt: side * (random() * 9 - 3), until: c + 0.8 + random() * 0.8 };
      this.kick(side < 0 ? { lt: -130 } : { rt: 130 }); // an ear goes first
      this.sniff = random() < 0.5 ? 1 : 0;
    }
  }

  // Teeth follow `eaten` at their own pace, crumbs fly, and what goes in the cheeks has to go down.
  #chew(dt) {
    const { paper } = this;
    if (paper?.eating) {
      this.had = true;
      const more = min(paper.eaten - this.bite, dt * 1.06); // a row, some 240 ms: it has to be seen
      this.biting = more > 0.0001;
      if (this.biting) {
        this.bite += more;
        if (random() < dt * 38) this.#crumb(1);
      }
    } else {
      this.biting = false;
      if (this.had && !paper) { this.had = false; if (!this.doing) this.act('gulp'); } // unless somebody has asked for something else
      if (!paper) this.bite = 0;
    }
    if (this.doing?.name === 'gulp' && between(this.doing.t, 885, 885 + dt * 1001)) for (let i = 0; i < 4; i++) this.#crumb(1.6);
    for (const b of this.bits) { b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.turn += b.spin * dt; b.life -= dt; }
    this.bits = this.bits.filter((b) => b.life > 0 && b.y < 6);
  }

  #crumb(push) {
    if (this.bits.length > 26) return;
    this.bits.push({ x: LIPS.x, y: LIPS.y + 2, vx: (random() - 0.5) * 210 * push, vy: -(14 + random() * 52) * push, turn: random() * 360, spin: (random() - 0.5) * 900, r: 1.6 + random() * 1.8, colour: random() < 0.25 ? '#ff5a3d' : '#fffaf0', life: 0.9 });
  }

  /* ---- Where everything is going ---- */

  #aim() {
    const c = this.clock;
    const { paper, holding, doing, still } = this;
    // With a phone in its paws and nothing else to look at, it looks at the phone. Without one there is nothing to be glued to
    const glued = holding && !paper && this.n.up.target < 0.5 && abs(this.n.turn.target) < 0.3;
    this.like = this.mood === 'calm' || this.mood === 'glued' ? (glued ? 'glued' : 'calm') : this.mood;
    const mood = MOODS[this.like];
    const to = {};
    const plus = { x: 0, y: 0, squash: 0, turn: 0, tilt: 0, lean: 0, nod: 0, lt: 0, rt: 0, ltip: 0, rtip: 0 };
    let { x: gx, y: gy } = this.gaze;
    if (!still) GOING[this.mood]?.(c, to, plus);
    if (!doing && c < this.glance.until) { gx += this.glance.x; gy += this.glance.y; to.look = this.glance.turn; to.tilt = mood.tilt + this.glance.tilt; }
    if (!doing && c < this.tap.until) to[this.tap.name] = max(0, sin((this.tap.until - c) * 26)) * (this.tap.name === 'fl' ? -17 : 17);
    const eating = Boolean(paper?.eating);
    // It reads, line by line, over the edge
    if (!eating && c < this.reads && !still) Object.assign(to, { nod: 0.2, gy: 0.95, gx: sin((this.reads - c) * 7.4) * 0.8, brow: 0.6, lids: 0.05 });
    if (paper) {
      to.legs = 1;
      to.tall = 0.03;
      if (eating) {
        if (!this.bite && !this.biting) Object.assign(to, { open: 1.2, oh: 0.12, grin: 0.8, nod: -0.55, wide: 0.2, lids: 0, brow: 1, gy: 0.9, lt: -24, lb: -8, rt: 26, rb: 22, tall: 0.06 }); // how big a bite? That big
        else {
          const shake = this.biting ? sin(c * 44) : 0;
          Object.assign(to, { puff: this.bite * 1.4, lids: 0, wide: 0.1, brow: 0.7, nod: 0.12, grin: 0.3, gx: this.#teeth()[0] / 70, gy: 0.55, worry: 0, oh: 0, tall: 0.02, open: this.biting ? 0.28 + 0.24 * sin(c * 88) : 0 });
          plus.tilt += shake * 1.5; plus.lt += shake * 4; plus.rt -= shake * 4;
        }
      }
    }
    if (doing) ACTS[doing.name][2](doing.t, to, plus, holding && !paper);
    if (still) plus.x = plus.y = plus.squash = 0;
    this.plus = plus;
    this.front = Boolean(to.front);

    // Paws. The one that an act needs goes, if the other can hold what there is
    const [fl, fr] = to.face ?? [];
    const main = to.main ?? (to.L || fl ? 'L' : to.R || fr ? 'R' : '');
    const may = doing && !eating;
    const L = fl ? this.#onHead(...fl) : to.L ?? mood.L;
    const R = fr ? this.#onHead(...fr) : to.R ?? mood.R;
    const free = (side) => !(paper || holding)
      || (may && main === side && (side === 'L' ? L : R)[1] < -40) // it only lets go to reach up: lower, it would cross what it holds
      || (side === 'L' && !paper && this.mood === 'falling'); // one paw keeps the phone, the other one swims
    Object.assign(to, { lx: L[0], ly: L[1], rx: R[0], ry: R[1], gl: free('L') ? 0 : 1, gr: free('R') ? 0 : 1, nib: eating ? (this.bite || this.biting ? 1 : 0.3) : 0, tuck: paper && !eating ? 1 : 0 });
    to.gx = clamp(gx + (to.gx ?? mood.gx), -1, 1);
    to.gy = clamp(gy + (to.gy ?? mood.gy), -1, 1);
    for (const name in CALM) if (name !== 'L' && name !== 'R') this.#target(name, to[name] ?? mood[name]);
    for (const name of ['lx', 'ly', 'rx', 'ry', 'gl', 'gr', 'nib', 'tuck']) this.#target(name, to[name]);
  }

  // Only when it changes: a target that somebody else sets from outside stays until then.
  #target(name, value) { if (this.want[name] !== value) this.n[name].target = this.want[name] = value; }

  // What a push does to what hangs: ears, cheeks, the tuft and the tail go the other way, and come late.
  #drag(dt) {
    const { n, plus } = this;
    const lean = (n.lean.value + plus.lean) * RAD;
    const tilt = (n.tilt.value + plus.tilt) * RAD;
    const now = {
      x: plus.x + lean * 100 + tilt * 50,
      y: plus.y - 100 * (n.squash.value + n.tall.value + plus.squash) + (n.nod.value + plus.nod) * 6,
      turn: n.turn.value + plus.turn + n.look.value,
    };
    const { last } = this;
    if (last) {
      const vx = (now.x - last.x) / dt;
      const vy = (now.y - last.y) / dt;
      const vt = (now.turn - last.turn) / dt;
      if (last.vx !== undefined) {
        const ax = clamp(vx - last.vx, -160, 160) + clamp(vt - last.vt, -4, 4) * 26;
        const ay = clamp(vy - last.vy, -200, 200);
        this.kick({
          lt: -ax * 0.9 + ay * 0.55, lb: -ax * 0.7 + ay * 0.45, ltip: -ax * 1.3 + ay * 0.7,
          rt: -ax * 0.9 - ay * 0.55, rb: -ax * 0.7 - ay * 0.6, rtip: -ax * 1.3 - ay * 0.9,
          cheek: -ay * 0.22, tuft: -ax * 1.5, tail: -ax * 0.8 + ay * 0.5,
        });
      }
      Object.assign(now, { vx, vy, vt });
    }
    this.last = now;
  }

  /* ---- Drawing. Nothing here moves by itself: the same numbers give the same rabbit ---- */

  // `phone` is false while the screen itself is still the page. `turn` 0..1 squeezes the phone while it flips.
  draw(ctx, { phone = true, turn = 1 } = {}) {
    const holding = phone || this.ready || turn < 0.99; // while it turns, half of the time it is the page
    // A phone that shows up was in its paws all the time
    if (holding && !this.holding) { this.n.gr.set(1); this.n.gl.set(1); }
    this.holding = holding;
    const v = this.#now();
    this.behind = turn < 0.99 ? 0 : clamp(v.tuck, 0, 1);
    const s = v.squash + sin(this.clock * 1.9) * 0.012; // and it breathes
    at(ctx, v.x, v.y, 0, 1 - s * 0.7, 1 + s, () => {
      const body = (draw) => at(ctx, 0, 0, v.lean, 1, 1 + v.tall, draw);
      const head = (draw) => at(ctx, v.turn * 2, -50 + v.nod * 3.6, v.tilt, 1, 1, () => { ctx.translate(0, 50); draw(); });
      this.#tail(ctx, v);
      body(() => this.#torso(ctx, v));
      this.#legs(ctx, v);
      body(() => {
        const hold = this.#hold(v, holding);
        for (const s of ['L', 'R']) { hold.paw[s].x += this.way[s].x; hold.paw[s].y += this.way[s].y; }
        this.seen = hold.paw;
        if (!this.front) this.#arms(ctx, v, hold);
        head(() => this.#head(ctx, v));
        if (this.front) this.#arms(ctx, v, hold);
        if (phone && turn >= 0.99 && this.behind < 0.92) this.phone(ctx, turn);
        if (this.paper) this.#paper(ctx, hold);
        if (v.nib > 0.5 && this.bite < 1) head(() => this.#muzzle(ctx, v)); // the paper goes behind the teeth
        if (phone && turn < 0.99) this.phone(ctx, turn);
        if (v.strand > 0.04) head(() => this.#strand(ctx, v));
        this.#hands(ctx, v, hold);
        if (v.leg > 0.02) this.#hind(ctx, v);
      });
      for (const b of this.bits) at(ctx, b.x, b.y, b.turn, b.r, b.r, () => fill(ctx, b.colour, 'M-1 -.6L.8 -1L1 .6L-.5 1Z'));
    });
  }

  // All the numbers of this instant: springs, the act on top, a yawn on top of that.
  #now() {
    const v = {};
    for (const [k, s] of this.all) v[k] = s.value;
    for (const extra of [this.plus, this.rest]) for (const k in extra) v[k] = (v[k] ?? 0) + extra[k];
    v.turn = clamp(v.turn + v.look, -1.12, 1.12);
    // Never quite still: its weight goes from one side to the other, and the ears hear about it
    const c = this.clock;
    v.lean += sin(c * 0.55) * 1.2;
    v.tilt += sin(c * 0.55 - 0.8) * 1.7;
    v.lt += sin(c * 1.9 - 0.9) * 1.3 + sin(c * 0.55 - 1.6) * 1.5;
    v.rt += sin(c * 0.55 - 1.7) * 1.5 - sin(c * 1.9 - 1.1) * 1.3;
    // Ears may lean together, but they never cross
    const apart = (a, b, least) => { const gap = b - a; return gap < least ? ((least - gap) * 0.85) / 2 : 0; };
    let push = apart(v.lt, v.rt, 14);
    v.lt -= push;
    v.rt += push;
    push = apart(v.lt + v.lb, v.rt + v.rb, 8);
    v.lb -= push;
    v.rb += push;
    if (this.shut > 0) v.lids = max(v.lids, key((0.18 - this.shut) * 1000, [0, 0], [55, 1], [90, 1], [180, 0]));
    if (!this.frozen) this.yawn = this.yawning ? wide(this.yawning) : 0;
    const o = this.yawn;
    if (o) {
      v.open = max(v.open, o * 1.35);
      v.oh = max(v.oh, min(1, o * 1.4) * 0.6);
      v.lids = max(v.lids, min(1, o * 1.5));
      v.worry = max(v.worry, o * 0.8);
      v.nod -= o * 0.9;
      v.lt -= o * 34;
      v.rt += o * 30;
      v.rb = mix(v.rb, 40, clamp(o, 0, 1));
      v.squash += o * 0.05;
    }
    this.low = max(0, v.open) * 5 + (o ?? 0) * 3; // the phone, out of the way of an open mouth
    return v;
  }

  #tail(ctx, v) {
    at(ctx, 27, -14, 6 + v.tail, 1, 1, () => {
      for (const [x, y, r] of [[10, 5, 7], [17, 1, 7], [17, -7, 7], [9, -10, 7.4], [8, -2, 9]]) oval(ctx, SHADE, x, y, r);
      for (const [x, y, r] of [[9, 3.500, 6], [15.500, -.5, 5.700], [15, -7.600, 5.600], [8, -10.500, 6], [9, -3, 7]]) oval(ctx, HALF, x, y, r);
    });
  }

  #torso(ctx, v) {
    at(ctx, 0, 0, 0, 1 + (v.belly ?? 0), 1, () => {
      fill(ctx, SHADE, TORSO);
      at(ctx, -30, -40, 0, 0.87, 0.97, () => { ctx.translate(30, 40); fill(ctx, FUR, TORSO); });
    });
    // What it has just swallowed, on its way down
    if (v.lump > 0.02 && v.lump < 0.98) {
      const y = mix(-47, -12, v.lump);
      oval(ctx, '#b9c6d8', 0.8, y + 1.4, 15.6, 12.6);
      oval(ctx, '#ffffff', 0, y, 13.8, 10.6);
    }
    // The head's shadow, and the fluff of the chest over it
    oval(ctx, SHADE, 1.5 + v.turn * 2.5, -50 + v.nod * 1.5, 22, 9);
    at(ctx, v.turn * 3 + 0.8, 1.6 + v.cheek * 0.2, 0, 1, 1, () => fill(ctx, '#dbe3ed', FLUFF));
    at(ctx, v.turn * 3, v.cheek * 0.2, 0, 1, 1, () => fill(ctx, '#ffffff', FLUFF));
  }

  #legs(ctx, v) {
    const air = clamp(v.air, 0, 1);
    for (const s of [-1, 1]) {
      const side = s < 0 ? FUR : HALF;
      const kick = sin(this.clock * 15 + (s > 0 ? 2.6 : 0)) * air;
      const x = s * (26 + v.legs * 20 - air * 5);
      oval(ctx, SHADE, s * (26 + v.legs * 7), -14.5, 15.5, 15);
      oval(ctx, side, s * (26 + v.legs * 7) - 1.4, -15.4, 14, 13.7);
      if (s < 0 && v.leg > 0.5) continue; // this foot is busy with an ear
      at(ctx, x, -13 + air * 5 + kick * 6, s * (13 + v.legs * 17 - air * 6) + (s < 0 ? v.fl : v.fr) + kick * 9, 1, 1 + kick * 0.08, () => this.#sole(ctx, side));
    }
  }

  // The underside of a foot, that looks at you
  #sole(ctx, colour) {
    oval(ctx, SHADE, 0.6, 0.4, 11.8, 16.8);
    oval(ctx, colour, -0.5, -0.5, 10.6, 15.7);
    fill(ctx, PINK, 'M-6 5.500C-6.500 1 -3 -1.500 0 -1.500C3 -1.500 6.500 1 6 5.500C5.500 10 3 11.500 0 11.500C-3 11.500 -5.500 10 -6 5.500Z');
    oval(ctx, PINK, -5.6, -5.4, 2.5, 3.1, -0.3);
    oval(ctx, PINK, 0, -8.4, 2.7, 3.4);
    oval(ctx, PINK, 5.6, -5.4, 2.5, 3.1, 0.3);
  }

  // The back leg that scratches: long, and very fast
  #hind(ctx, v) {
    const k = clamp(v.leg, 0, 1);
    const w = v.scratch ?? 0;
    const foot = [mix(-26, -52 + w * 5, k), mix(-13, -74 + w * 7, k)];
    const knee = [mix(-34, -54, k), mix(-14, -28 + w * 2, k)];
    const d = new Path2D(`M-21 -15Q${knee[0]} ${knee[1]} ${foot[0]} ${foot[1] + 6}`);
    at(ctx, 1.2, 1.6, 0, 1, 1, () => line(ctx, SHADE, 14, d));
    line(ctx, FUR, 14, d);
    at(ctx, foot[0], foot[1], mix(-13, 24 + w * 12, k), 1, 1, () => {
      oval(ctx, SHADE, 0.8, 0.8, 8, 15);
      oval(ctx, FUR, 0, 0, 7.4, 14.4);
      line(ctx, CREASE, 1.1, 'M-2.400 -13V-9M2.400 -13V-9');
    });
  }

  // A point of the head, seen from the body
  #onHead(x, y) {
    const { n, plus } = this;
    const a = (n.tilt.value + plus.tilt) * RAD;
    return [(n.turn.value + plus.turn) * 2 + x * cos(a) - (y + 50) * sin(a), -50 + (n.nod.value + plus.nod) * 3.6 + x * sin(a) + (y + 50) * cos(a)];
  }

  /* ---- Head ---- */

  #head(ctx, v) {
    const near = v.turn < 0 ? 1 : -1; // the ear that is closer goes on top
    this.#stars(ctx, v, false);
    if (this.own?.value > 0.02) at(ctx, -29 - v.turn * 4, -112, -30 + (v.lt + 10) * 0.5, this.own.value, this.own.value, () => note(ctx));
    this.#ear(ctx, v, -near);
    this.#ear(ctx, v, near);
    if (this.daisy) at(ctx, 25 - v.turn * 4, -108, 14 + (v.rt - 10) * 0.35, this.daisy.value, this.daisy.value, () => daisy(ctx, 0, 0, 15, 10));
    const p = this.#skull(v);
    // Tufts of the cheeks, behind
    for (const s of [-1, 1]) {
      const far = max(0, s * v.turn);
      at(ctx, s * (35 + v.puff * 8 - far * 6) - v.turn, -61 + v.cheek * 1.3, s * (16 + v.cheek * 1.6), s * (0.88 - far * 0.3), 0.92, () => fill(ctx, s < 0 ? FUR : SHADE, 'M-6 -9C1 -10 8 -7.500 11 -3C11.900 -1.600 11 -.4 9.500 -.7C8 -1 6.800 -.9 5.600 -.5C7.900 1.600 9 4.200 8.800 6.800C8.700 8.300 7.200 8.700 6 7.600C3 5 -1 4.500 -6 5.500Z'));
    }
    fill(ctx, SHADE, p);
    at(ctx, -38, -104, 0, 0.93, 0.945, () => { ctx.translate(38, 104); fill(ctx, FUR, p); });
    at(ctx, v.turn * 6, -106, v.tuft, 1, 1, () => { ctx.translate(0, 106); fill(ctx, SHADE, TUFT); ctx.translate(-0.9, 0.3); ctx.scale(0.94, 1); fill(ctx, FUR, TUFT); });
    // Things slide over the head as over a ball: where, and how narrow they look there
    const yaw = v.turn * 0.44;
    const on = (a, r) => [r * sin(a + yaw), clamp(cos(a + yaw) / cos(a), 0, 1.12)];
    for (const a of [-0.92, 0.92]) { const [x, k] = on(a, 37); if (k > 0.6) oval(ctx, BLUSH, x * (1 + v.puff * 0.12), -61.5 + v.nod * 4 + v.cheek * 0.8, (6.6 + v.puff * 1.6) * k, 4.2 + v.puff * 1.2); }
    this.#eyes(ctx, v);
    this.#muzzle(ctx, v);
    this.#stars(ctx, v, true);
  }

  #eyes(ctx, v) {
    const yaw = v.turn * 0.44;
    for (const s of [-1, 1]) this.#eye(ctx, 37.5 * sin(s * 0.5 + yaw) + v.gx * 2, -75 + v.nod * 5 + v.gy * 1.8, clamp(cos(s * 0.5 + yaw) / cos(0.5), 0, 1.12), s, v);
  }

  // Its eyes and nothing else, for when there is no light
  eyes(ctx) {
    const v = this.#now();
    const s = v.squash + sin(this.clock * 1.9) * 0.012;
    at(ctx, v.x, v.y, 0, 1 - s * 0.7, 1 + s, () => at(ctx, 0, 0, v.lean, 1, 1 + v.tall, () => at(ctx, v.turn * 2, -50 + v.nod * 3.6, v.tilt, 1, 1, () => { ctx.translate(0, 50); this.#eyes(ctx, v); })));
  }

  // The outline: a round top, and cheeks that puff, sag and hide when it turns.
  #skull(v) {
    const { turn: t, puff } = v;
    const r = 1 - max(0, t) * 0.05;
    const l = 1 - max(0, -t) * 0.05;
    const x = 1.2 * t;
    const jaw = -49 + max(0, v.open) * mix(4.5, 7, v.oh);
    const cr = (40.5 + puff * 10) * r;
    const cl = (40.5 + puff * 10) * l;
    const c = v.cheek + puff * 1.5;
    const f = max(0, puff); // full cheeks are round
    const p = new Path2D();
    p.moveTo(x, -108);
    p.bezierCurveTo(x + 17, -108.5, x + 31 * r, -102, x + 35 * r, -88);
    p.bezierCurveTo(x + 36 * r + f * 5, -84.5 + f * 2, x + cr, -80 + c - f * 1.5, x + cr, -67 + c);
    p.bezierCurveTo(x + cr, -54 + c + f * 4.5, x + 25 + f * 10 + max(0, t) * 5, jaw + f * 1.6, 8 * t, jaw);
    p.bezierCurveTo(x - 25 - f * 10 + min(0, t) * 5, jaw + f * 1.6, x - cl, -54 + c + f * 4.5, x - cl, -67 + c);
    p.bezierCurveTo(x - cl, -80 + c - f * 1.5, x - 36 * l - f * 5, -84.5 + f * 2, x - 35 * l, -88);
    p.bezierCurveTo(x - 31 * l, -102, x - 17, -108.5, x, -108);
    p.closePath();
    return p;
  }

  #ear(ctx, v, s) {
    const [turn, bend, tip] = s < 0 ? [v.lt, v.lb, v.ltip] : [v.rt, v.rb, v.rtip];
    const fold = clamp((abs(bend) - 50) / 45, 0, 1);
    const reach = mix(0.66, 0.2, clamp(abs(bend) / 105, 0, 1)); // a long curve, or a sharp fold
    const N = 22;
    let x = s * 13.5 - v.turn * 3.6;
    let y = -99 + abs(v.nod) * 1.5 + max(0, -v.nod) * 2;
    const spine = [[x, y, turn * RAD, 0]];
    for (let i = 1; i <= N; i++) {
      const end = 1 - (1 - i / N) ** 1.5; // finer near the tip, so that it ends round
      const piece = (end - spine[i - 1][3]) * EAR;
      const t = end - piece / EAR / 2;
      const u = clamp((t - 0.52 + reach / 2) / reach, 0, 1);
      const a = (turn + bend * u * u * (3 - 2 * u) + tip * t * t) * RAD;
      x += sin(a) * piece;
      y -= cos(a) * piece;
      spine.push([x, y, a, end]);
    }
    const [dark, light] = s < 0 ? [SHADE, FUR] : ['#c3cfdf', HALF];
    fill(ctx, dark, strip(spine, 0, 1, earHalf));
    fill(ctx, light, strip(spine, 0, 1, (t) => earHalf(t) * 0.88, -1.1));
    // The pink stops at the fold: past it one sees the back of the ear
    const end = mix(0.93, 0.6, fold);
    const pink = (w) => (t) => w * sin(PI * clamp((t - 0.02) / (end - 0.02), 0, 1)) ** 0.45;
    fill(ctx, s < 0 ? PINK_DARK : '#d98799', strip(spine, 0.05, end, pink(6.1), v.turn * 2.2 - 0.3));
    fill(ctx, s < 0 ? PINK : '#efa9b6', strip(spine, 0.05, end, pink(5), v.turn * 2.2 + 0.7));
    if (fold > 0.02) {
      const back = (w) => (t) => earHalf(t) * w * (t < 0.62 ? sqrt(clamp((t - 0.46) / 0.16, 0, 1)) : 1);
      fill(ctx, dark, strip(spine, 0.46, 1, back(1)));
      fill(ctx, s < 0 ? FUR : '#dfe6ef', strip(spine, 0.46, 1, back(0.84), -1));
    }
  }

  #eye(ctx, x, y, k, s, v) {
    const rx = 8.9 * k * (1 + v.wide * 0.55);
    const ry = 11 * (1 + v.wide);
    const wink = max(0, s * v.wink);
    const lid = clamp(v.lids + wink * 0.72, 0, 1);
    const up = clamp(v.smile + wink * 0.3, 0, 1);
    // Two lids that can meet: low for a blink, high for a laugh
    const top = [];
    const low = [];
    for (let i = 0; i <= 10; i++) {
      const a = (PI * i) / 10;
      const e = sin(a);
      const shut = 0.24 + 0.3 * e;
      const b = mix(mix(e, shut, lid), -0.04 - 0.5 * e, up);
      top.push([x - cos(a) * rx, y + min(mix(-e, shut, lid), b) * ry]);
      low.push([x - cos(a) * rx, y + b * ry]);
    }
    const p = loop([...top, ...low.reverse()]);
    const open = 1 - max(lid, up * lid, up * 0.55);
    fill(ctx, INK, p);
    line(ctx, INK, mix(1, 2.7, clamp(max(lid, up) * 1.4 - 0.4, 0, 1)), p);
    if (open > 0.14) {
      ctx.save();
      ctx.clip(p);
      const bx = x + v.gx * rx * 0.36;
      const by = y + v.gy * ry * 0.3;
      // Looking away leaves a little white behind
      if (hypot(v.gx, v.gy) > 0.12) { oval(ctx, '#ffffff', x, y, rx - 1.1, ry - 1.1); oval(ctx, INK, bx, by, rx - 0.2, ry - 0.2); }
      const screen = this.holding && !this.paper && !this.doing && v.up < 0.5 && v.gy > 0.3;
      oval(ctx, screen ? '#6c9fd8' : IRIS, bx + 0.4 * k, by + ry * 0.36, rx * 0.72, ry * 0.52); // the light of a screen comes from below
      oval(ctx, INK, bx, by - ry * 0.06, rx * 0.7, ry * 0.62);
      if (v.dizzy > 0.5) this.#swirl(ctx, x, y, rx, s);
      else {
        const big = 1 + v.wide * 1.4;
        oval(ctx, '#ffffff', bx - 2.9 * k, by - ry * 0.38, 3.3 * k * big, 3.7 * big, 0.3);
        oval(ctx, '#d9f3fd', bx + 3.3 * k, by + ry * 0.42, 1.7 * k * big, 1.8 * big);
      }
      ctx.restore();
    }
    const brow = max(v.brow, v.worry * 0.8);
    if (brow > 0.05) {
      const h = y - ry - 4.5 - v.brow * 3 + (s > 0 ? v.wink * 11 : -v.wink * 3);
      const inner = v.worry * 4 - (s > 0 ? v.wink * 5 : 0);
      const seen = min(1, brow * 2.2);
      const at = x - s * max(0, s * v.turn) * 3.4; // the far one stays on the face
      ctx.globalAlpha *= seen;
      line(ctx, '#6d7b98', 2.3, new Path2D(`M${at - s * 5 * k} ${h - inner}Q${at + s * k} ${h - 2.6 - inner * 0.3} ${at + s * 6 * k} ${h + 1.6 + v.worry * 1.6}`));
      ctx.globalAlpha /= seen;
    }
  }

  #swirl(ctx, x, y, r, s) {
    const p = new Path2D();
    for (let i = 0; i <= 26; i++) {
      const a = (i / 26) * 13 + s * this.clock * 7;
      p.lineTo(x + cos(a) * r * 0.82 * (i / 26), y + sin(a) * r * 0.95 * (i / 26));
    }
    line(ctx, '#ffffff', 1.7, p);
  }

  #stars(ctx, v, front) {
    if (v.dizzy < 0.3) return;
    for (let i = 0; i < 3; i++) {
      const a = this.clock * 3.4 + i * 2.094;
      if (sin(a) > 0 !== front) continue;
      const r = 4.6 * v.dizzy * (1 + sin(a) * 0.2);
      at(ctx, cos(a) * 37, -108 + sin(a) * 7, this.clock * 90 + i * 40, r, r, () => fill(ctx, '#f7c62f', 'M0 -1L.3 -.4L.95 -.31L.48 .15L.59 .81L0 .5L-.59 .81L-.48 .15L-.95 -.31L-.3 -.4Z'));
    }
  }

  // Nose, lips and the two teeth, on a snout that sticks out
  #muzzle(ctx, v) {
    const yaw = v.turn * 0.44;
    const x = 39 * sin(yaw) + v.gx * 0.5;
    const y = -60.5 + v.nod * 7 + v.cheek * 0.35;
    const wiggle = this.sniff > 0 ? sin(this.clock * 40) * min(1, this.sniff * 2) : 0;
    at(ctx, x, y, v.skew * 5, cos(yaw), 1, () => {
      const w = mix(8.2, 5, v.oh) + max(0, v.grin) * 1.4 * (1 - v.oh);
      const c = 2.6 - v.grin * 3.3 * (1 - v.oh * 0.7);
      const d = max(0, v.open) * mix(10.5, 12, v.oh);
      const sx = v.skew * 2.4;
      const lip = mix(5.4 + min(0, v.grin) * 6, -1.2, v.oh * min(1, d));
      const mid = mix(2.4, 0.2, v.oh * min(1, d));
      // Whisker pads
      oval(ctx, '#dde5ee', -6.6, 2.7, 8.4, 6.7);
      oval(ctx, '#d3dce8', 6.6, 2.7, 8.4, 6.7);
      oval(ctx, '#ffffff', -6.8, 1.5, 8.3, 6.4);
      oval(ctx, '#ffffff', 6, 1.5, 8.2, 6.4);
      if (d > 0.4) {
        fill(ctx, MOUTH, new Path2D(`M${sx - w} ${c}Q${sx - w * 0.55} ${lip} ${sx} ${mid}Q${sx + w * 0.55} ${lip} ${sx + w} ${c}C${sx + w * 1.04} ${c + d * 0.9} ${sx + w * 0.6} ${c + d * 1.3} ${sx} ${c + d * 1.3}C${sx - w * 0.6} ${c + d * 1.3} ${sx - w * 1.04} ${c + d * 0.9} ${sx - w} ${c}Z`));
        if (d > 3) oval(ctx, PINK_DARK, sx, c + d * 0.98, w * 0.5, d * 0.24);
      }
      // Two teeth, and the lips over them
      if (d < 3) oval(ctx, '#cfd9e6', sx, mid + 2.8, 5.8, 5); // the lower lip
      const tooth = mix(5.2, clamp((c + d * 1.3 - mid) * 0.58, 2.6, 6.4), clamp((d - 1) / 3, 0, 1));
      at(ctx, sx, mid - 0.6, 0, 1, 1, () => {
        const both = new Path2D(`M-3.700 0H0V${tooth}Q-1.900 ${tooth + 1.7} -3.700 ${tooth}ZM.2 0H3.900V${tooth}Q2 ${tooth + 1.7} .2 ${tooth}Z`);
        if (d < 3) line(ctx, '#b3c1d5', 0.9, both);
        fill(ctx, '#ffffff', both);
        line(ctx, '#c3cfdf', 0.7, new Path2D(`M.1 .8V${tooth}`));
      });
      line(ctx, INK, 1.8, new Path2D(`M${sx * 0.3} -3L${sx} ${mid}M${sx - w} ${c}Q${sx - w * 0.55} ${lip} ${sx} ${mid}Q${sx + w * 0.55} ${lip} ${sx + w} ${c}`));
      at(ctx, v.turn * 1.6, -5.4 + wiggle * 0.7, wiggle * 5, 1 + wiggle * 0.07, 1 - wiggle * 0.1, () => {
        fill(ctx, PINK_DARK, 'M-5.600 -1.600C-5.600 -4 -2.500 -4 0 -4C2.500 -4 5.600 -4 5.600 -1.600C5.600 1 2.200 3.400 0 3.400C-2.200 3.400 -5.600 1 -5.600 -1.600Z');
        fill(ctx, PINK, 'M-5 -1.800C-5 -3.500 -2.500 -3.500 -.5 -3.500C2 -3.500 4 -3.500 4 -1.900C4 .2 1 2 -.8 2C-2.500 2 -5 .2 -5 -1.800Z');
        oval(ctx, '#ffe6e9', -2.2, -2.2, 1.5, 0.8);
      });
    });
  }

  // What didn't fit in its mouth
  #strand(ctx, v) {
    at(ctx, 39 * sin(v.turn * 0.44) + v.gx * 0.5 + 2, -56 + v.nod * 7, sin(this.clock * 4.6) * 6 - v.tilt - 4, 1, v.strand, () => {
      fill(ctx, '#00000026', 'M-5.500 0H8.500L8 21L5 25L2 21.500L-1 25L-4.500 21Z');
      fill(ctx, '#fffaf0', 'M-7 -1.500H7L6.500 19L3.500 23L.5 19.500L-2.500 23L-6 19Z');
      Object.assign(ctx, { fillStyle: INK, textAlign: 'center', font: '800 14px "Album", Georgia, serif' });
      ctx.fillText('A', 0, 14);
      ctx.textAlign = 'left';
    });
  }

  /* ---- Paws, and what they hold ---- */

  // Where the paper and the paws are. A paw that holds something sticks to it.
  #hold(v, holding) {
    const { paper } = this;
    const e = paper ? clamp(v.nib, 0, 1) : 0; // it eats
    const paw = {
      L: { x: v.lx, y: v.ly, turn: null, edge: 0 },
      R: { x: v.rx, y: v.ry, turn: null, edge: 0 },
    };
    const grab = (hand, k, x, y, turn) => {
      const g = clamp(k, 0, 1);
      Object.assign(hand, { x: mix(hand.x, x, g), y: mix(hand.y, y, g), edge: max(hand.edge, g), turn: hand.turn === null ? turn : mix(hand.turn, turn, g) });
    };
    const hold = { paw };
    if (paper) {
      const [bx, by] = this.#teeth();
      const k = PAPER.k * paper.pop.value;
      const x = mix(PAPER.x, LIPS.x + v.turn * 20 - bx * k, e);
      const y = mix(PAPER.y + (1 - paper.pop.value) * 14, LIPS.y + v.nod * 7 - by * k, e);
      const turn = mix(PAPER.turn, 0, e) + paper.turn.value;
      Object.assign(hold, { x, y, turn, k });
      const on = (px, py) => { const a = turn * RAD; return [x + (px * cos(a) - py * sin(a)) * k, y + (px * sin(a) + py * cos(a)) * k]; };
      grab(paw.L, v.gl, ...on(mix(-43, holding ? bx - 4 : bx * 0.55 - 19, e), mix(-34, 33, e)), turn + e * 180);
      grab(paw.R, v.gr, ...on(mix(43, bx * 0.55 + 19, e), mix(-34, 33, e)), turn - e * 180);
    }
    if (holding) {
      // Both paws on the phone. To eat, it takes one hand and some room
      const y = PHONE.y + this.#drop() + 1;
      if (!paper) grab(paw.L, v.gl, PHONE.x - 12.5, y + (v.ly + 18) * 0.5, -90);
      grab(paw.R, paper ? e : v.gr, PHONE.x + 12.5 + e * 21, y + 2 + e * 6, 90);
    }
    return hold;
  }

  // Where the teeth are on the paper: along a row, and back along the next one, like corn.
  #teeth() {
    const b = min(3.999, this.bite * 4);
    const row = Math.floor(b);
    const u = b - row;
    return [(row % 2 ? -1 : 1) * mix(-54, 54, u), -40 + (row + 0.5 + (row < 3 ? key(u, [0.86, 0], [1, 1]) : 0)) * 20.5];
  }

  #arms(ctx, v, { paw }) {
    for (const s of [1, -1]) {
      const hand = s < 0 ? paw.L : paw.R;
      const sx = s * 18 + v.turn * 1.5;
      const sy = -46;
      const dx = hand.x - sx;
      const dy = hand.y - sy;
      const d = hypot(dx, dy) || 1;
      // The elbow goes out and down
      const out = clamp(((-dy * s + dx * 0.6) / d) * 3, -1, 1) * sqrt(max(0, 15.5 ** 2 - (d / 2) ** 2)) * 1.7;
      const ex = (sx + hand.x) / 2 - (dy / d) * out;
      const ey = (sy + hand.y) / 2 + (dx / d) * out;
      const p = new Path2D(`M${sx} ${sy}Q${ex} ${ey} ${hand.x} ${hand.y}`);
      at(ctx, 1.3, 1.7, 0, 1, 1, () => line(ctx, SHADE, 10.8, p));
      line(ctx, s < 0 ? FUR : HALF, 10.6, p);
      const way = Math.atan2(hand.y - ey, hand.x - ex) / RAD - 90;
      hand.way = (way < -180 ? way + 360 : way) * mix(0.28, 1, clamp((-40 - hand.y) / 10, 0, 1));
    }
  }

  #hands(ctx, v, { paw }) {
    for (const s of [1, -1]) {
      const hand = s < 0 ? paw.L : paw.R;
      const open = clamp(s < 0 ? v.pl : v.pr, 0, 1) * (1 - hand.edge);
      const colour = s < 0 ? FUR : HALF;
      const name = s < 0 ? 'L' : 'R';
      this.aims[name] = hand.turn === null ? hand.way : mix(hand.way, hand.turn, hand.edge);
      at(ctx, hand.x, hand.y, (this.angle[name] ?? this.aims[name]) + (s < 0 ? v.wave ?? 0 : 0), 1 + open * 0.24, 1 + open * 0.24, () => {
        const point = s > 0 ? clamp(v.finger, 0, 1) : 0; // one finger out, and the others in
        const toes = [[-4.7, 4.2 - point * 2.4], [4.7, 4.2 - point * 2.4], [0, 5.6]];
        if (point > 0.05) {
          line(ctx, SHADE, 7.4, new Path2D(`M.8 2V${5 + 9 * point}`));
          line(ctx, colour, 6.6, new Path2D(`M0 2V${4 + 9 * point}`));
        }
        const [rim, e] = this.front && !hand.edge ? ['#b3c1d5', 0.5] : [SHADE, 0]; // over the face it needs an edge
        oval(ctx, rim, 0.9 - e, 1.1 - e, 7.9 + e, 7.2 + e);
        for (const [x, y] of toes) oval(ctx, rim, x + 0.8 - e, y + 1 - e, 3.4 + e, 4 + e);
        for (const [x, y] of toes) oval(ctx, colour, x, y, 3.2, 3.8);
        oval(ctx, colour, 0, 0, 7.5, 6.9);
        if (open > 0.05) {
          oval(ctx, PINK, 0, -0.4, 3.8 * open, 3.2 * open);
          for (const [x, y] of [[-4.6, 4.6], [4.6, 4.6], [0, 6.2]]) oval(ctx, PINK, x, y, 1.7 * open, 2 * open);
        } else if (point < 0.5) line(ctx, CREASE, 1.2, 'M-2.400 5.200V8M2.400 5.200V8');
      });
    }
  }

  #paper(ctx, { x, y, turn, k }) {
    const { text, eating } = this.paper;
    const gone = this.bite;
    if (gone >= 0.999) return;
    const nibble = eating && this.biting ? sin(this.clock * 88) : 0;
    at(ctx, x, y + nibble * 0.7, turn + nibble * 1.6, k, k, () => {
      if (gone < 0.001) return slip(ctx, text);
      // Marks of teeth: whole rows gone, and the row it is on, up to its mouth
      const row = Math.floor(min(3.999, gone * 4));
      const [bx] = this.#teeth();
      const high = -40 + row * 20.5;
      const deep = row < 3 ? high + 20.5 : 70; // the last row takes everything
      const [left, right] = row % 2 ? [high, deep] : [deep, high];
      const edge = new Path2D();
      const marks = new Path2D();
      const teeth = (from, to, level) => {
        for (const p of level < 36 ? [edge, marks] : [edge]) { // under 36 there is no paper
          p.lineTo(from, level);
          for (let cx = Math.ceil((from - 8) / 16) * 16 + 8; cx + 8 <= to; cx += 16) p.arc(cx, level, 8.2, PI, 0, true);
          p.lineTo(to, level);
        }
      };
      teeth(-59, bx, left);
      if (row) teeth(bx, 59, right);
      else { edge.lineTo(bx, -35); marks.lineTo(bx, -35); } // nobody has been past here yet
      if (row === 3) marks.lineTo(bx, 35);
      const rest = new Path2D(edge);
      if (!row) rest.lineTo(bx, -70);
      rest.lineTo(80, row ? right : -70);
      rest.lineTo(80, 70);
      rest.lineTo(-80, 70);
      rest.lineTo(-80, left);
      ctx.save();
      ctx.clip(rest);
      slip(ctx, text);
      line(ctx, CREASE, 3.4, marks);
      ctx.restore();
    });
  }

  #drop() { return (1 - this.n.phone.value) * 4 + this.low + this.behind * 9; }

  // The back of the phone. `turn` 0..1 squeezes it while it flips.
  phone(ctx, turn = 1) {
    const aside = this.paper ? clamp(this.n.nib.value, 0, 1) : 0;
    const { w } = PHONE;
    const h = w * this.aspect;
    const box = (colour, x, y, bw, bh, r) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.roundRect(x, y, bw, bh, r); ctx.fill(); };
    at(ctx, PHONE.x + aside * 21, PHONE.y + this.#drop() + aside * 6, aside * 12, max(0.02, turn), 1, () => {
      box('#12141f', -w / 2 - 0.9, -h / 2 - 0.9, w + 1.8, h + 1.8, 4.6);
      box('#2f3654', -w / 2, -h / 2, w, h, 3.9);
      box('#414a70', -w / 2, -h / 2, 3.4, h, [3.9, 0, 0, 3.9]);
      box('#1c2136', -w / 2 + 2.6, -h / 2 + 2.6, 8.4, 8.4, 2.4);
      oval(ctx, '#5a6694', -w / 2 + 5.3, -h / 2 + 5.3, 1.7);
      oval(ctx, '#5a6694', -w / 2 + 8.3, -h / 2 + 8.3, 1.7);
      // A sticker, half peeled by a thumb that has nothing to do
      at(ctx, 3.5, h / 2 - 10, -12, 1, 1, () => {
        oval(ctx, '#f7c62f', 0, 0, 5.4);
        line(ctx, INK, 1.1, 'M-2.400 -1.200v.1M2.200 -1.200v.1M-2.600 1.200Q0 3.200 2.600 1.200');
      });
    });
  }
}

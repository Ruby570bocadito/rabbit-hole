// Alex: a hedgehog, the friend who writes to you. How Alex is can be read in the spines: half up with a worry, all of them
// up with a fright, and lying down, round and soft, when things go well. Each one hears the news a bit after the last.
// The units are the rabbit's, for the same scale: Alex sits on (0, 0), looks to the left, and is about 112 tall.

import { Spring, at, clamp, fill, line, loop, mix, oval, seededRandom } from './ink.js';
import { slip } from './slip.js';

const { PI, abs, cos, exp, max, min, random, sin } = Math;
const put = Object.assign;
const ovals = (ctx, ...all) => { for (const one of all) oval(ctx, ...one); };

const [CREAM, HALF, SHADE, LIGHT] = ['#ffe6c4', '#f9d7ae', '#e2b385', '#fff5e2']; // fur: near, on the far side, in the shade, and on the belly
const [PADS, INK, UNDER] = ['#f0a48e', '#1a1d2b', '#54331d']; // the last one, between the spines
const TONES = [['#452917', '#6f4627', '#9a683d'], ['#3a2213', '#5f3b21', '#7f5431']]; // a spine: its shade, itself and its light. And on the far side
const TORSO = 'M-3 -56C12 -56 23 -48 28 -34C33 -21 33 -8 27 -2C21 3 -27 3 -33 -2C-39 -8 -39 -21 -34 -34C-29 -48 -18 -56 -3 -56Z';
const BACK = 'M6 -60C34 -60 52 -42 51 -21C50 -8 43 2 32 2H-30C-40 2 -42 -8 -40 -20C-38 -42 -20 -60 6 -60Z';
const SPINE = [[-0.86, 0.5, -0.15, 0.95], [0, 1.06, 0.15, 0.95], [0.86, 0.5, 0.8, 0], [0, -0.32, -0.8, 0]]; // its curves, for one that is 1 wide and 1 long
const LEAF = [['#3a2213', 'M1 1.2C-7 -2.8 -9 -14.8 2 -24.8C11 -14.8 9 -2.8 1 1.2Z'], ['#7eae34', 'M0 0C-8 -4 -10 -16 1 -26C10 -16 8 -4 0 0Z'], ['#a8cf45', 'M0 0C-8 -4 -10 -16 1 -26Q-1 -13 0 0Z']];
export const PAPER = { x: -4, y: -9, turn: 3, k: 0.76 }; // where the paper is, and how big

// The coat, from the back to the front: four rows on the back and three on the head. Each one: how far from the skin (0) to
// the outline (1), from which angle to which one (0 is up), how many spines, how long and how wide
const ROWS = [[0.92, -102, -50, 4, 22, 8.6], [0.92, 32, 105, 6, 25, 9], [0.56, 46, 98, 4, 23, 8.6], [0.2, 60, 90, 3, 20, 8],
  [0.92, -122, 126, 15, 26, 9.2], [0.56, -100, 114, 11, 24, 8.8], [0.16, -78, 100, 9, 21, 8.2]];

// Every number that moves, by how hard it is pulled and how soon it calms down
const PARTS = [[1300, 58, 'lids'], [900, 52, 'gx gy'], [420, 26, 'wide brow open oh smile'], [320, 26, 'lx rx gl gr'], [200, 18, 'ly ry pl pr air low worry grin x y wave'],
  [330, 14, 'squash'], [260, 16, 'pop tall feet'], [250, 11, 'cheek ears'], [150, 14, 'turn tilt nod lean'], [90, 5, 'leaf swing'], [160, 9, 'late']];
const MOODS = {
  worried: { raise: 0.5, wide: 0.05, brow: 0.5, worry: 1, grin: -0.8, nod: 0.12, tall: -0.05, ears: 1, lx: -12, ly: -27, rx: 4, ry: -26 },
  glad: { raise: 0, brow: 0.6, smile: 0.25, grin: 1, open: 0.85, nod: -0.12, tilt: -3, lean: -1, cheek: 1, lx: -18, ly: -19, rx: 9, ry: -18 },
};

// A number along an act: [when in ms, value] pairs, and soft in between. And up in the air and down again
const key = (t, ...keys) => keys.reduce((v, [b, w], i) => { const [a, from] = keys[i - 1] ?? [b - 1, w]; const u = clamp((t - a) / (b - a), 0, 1); return u ? mix(from, w, u * u * (3 - 2 * u)) : v; }, keys[0][1]);
const flight = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return 4 * u * (1 - u); };

// What Alex does once: how many ms it takes, and where things go at `t`. `plus` goes on top
const ACTS = {
  relief: [1500, (t, plus) => { // good news: a deep breath, all of it goes down, and only then the eyes open
    plus.squash = key(t, [0, 0], [230, 0.08], [480, -0.1], [720, 0.035], [880, -0.04], [1030, 0.03], [1200, -0.01], [1400, 0]);
    if (t < 250) return { raise: 0.75, tall: 0.05, wide: 0.14, brow: 1, worry: 0.8, grin: -0.2, open: 0.3, oh: 0.8, nod: -0.3, ears: 0.3 };
    return t < 800 && { lids: 1, smile: 0, open: t < 520 ? 0.3 : 0, oh: t < 520 ? 0.8 : 0, nod: 0.4, tilt: 3 };
  }],
  wave: [1900, (t, plus, { grin, pop }) => { // one paw lets go, and the paper hangs from the other
    const w = sin((t - 170) * 0.0165);
    if (t < 170) return { gl: 0, swing: -9 * pop, lx: -36, ly: -20, lean: 3, tilt: 5, lids: t > 50 ? 1 : 0, nod: 0.3 };
    put(plus, { raise: w * 0.12, wave: w * 28 * key(t, [250, 0], [420, 1], [1400, 1], [1560, 0]) });
    return t < 1560 && { gl: 0, swing: -9 * pop, lx: -62 + w * 8, ly: -70 - abs(w) * 2, pl: 1, tilt: 6 + w * 2, lean: -3, nod: -0.15, grin: max(0.6, grin), open: 0.7, smile: 0.3, brow: 0.9, ears: 0.1 };
  }],
  laugh: [2400, (t, plus) => {
    const [ha, roll, on] = [sin((t - 230) * 0.036), sin((t - 230) * 0.0072), key(t, [230, 0], [400, 1], [1550, 1], [1900, 0])];
    put(plus, { y: -max(0, ha) * 5 * on, tilt: roll * 9 * on, lean: roll * 4 * on, raise: (0.2 + ha * 0.7) * on, squash: ha * 0.06 * on + key(t, [0, 0], [210, 0.09], [330, -0.05], [1700, -0.02], [1950, 0]) });
    if (t < 220) return { lids: 1, smile: 1, grin: 0.9, open: 0, nod: 0.25, tall: 0.05, lx: -16, ly: -26, rx: 8, ry: -25 };
    if (t > 1800) return { smile: 0.45, grin: 1, open: 0.4, nod: -0.1, tall: 0.02 };
    return { smile: 1, lids: 1, open: 1.05 + ha * 0.25, grin: 1, nod: -0.7, ears: 0.4, worry: 0, cheek: 1.6, lx: -14, ly: -21 + ha * 2.5, rx: 6, ry: -20 + ha * 2.5, feet: ha * 17 };
  }],
  hop: [1100, (t, plus) => {
    put(plus, { y: -27 * flight(t, 200, 600) - 6 * flight(t, 690, 870), squash: key(t, [0, 0], [170, -0.2], [250, 0.17], [400, 0.02], [570, 0.1], [660, -0.2], [780, 0.06], [870, -0.07], [990, 0.02], [1100, 0]) });
    if (t < 200) return { raise: -0.1, lids: t > 60 ? 1 : 0, nod: 0.3, ears: 0.8, lx: -23, ly: -9, rx: 15, ry: -8 };
    if (t > 620) return { grin: 1, worry: 0, smile: t < 900 ? 0.7 : 0.3, open: 0.6 };
    return { air: 1, raise: 0.5, wide: 0.08, brow: 1, worry: 0, grin: 1, open: 1, nod: -0.3, ears: -0.3, low: -1, pl: 1, pr: 1, lx: -56, ly: -62, rx: 50, ry: -62 };
  }],
  startle: [1800, (t, plus) => {
    const shake = t > 440 && t < 1200 ? 1 - (t - 440) / 760 : 0;
    put(plus, { y: -16 * flight(t, 90, 400), x: sin(t * 0.085) * 0.9 * shake, squash: key(t, [0, 0], [80, -0.12], [170, 0.18], [380, 0.04], [460, -0.1], [590, 0.02], [1150, 0.02], [1350, -0.07], [1700, 0]) });
    if (t < 80) return { lids: 1, raise: 0.2, nod: 0.2, pace: 0.3 }; // a fright doesn't wait
    if (t > 1200) return { open: 0.2, oh: 0.9, smile: 0, lids: t < 1450 ? 1 : 0, nod: 0.2, tall: -0.05, worry: 0.7 }; // and out goes the air
    return { raise: 1.1 + sin(t * 0.09) * 0.08 * shake, pace: 0.3, wide: 0.26, brow: 1, worry: 0.7, smile: 0, open: 0.55, oh: 1, grin: 0, nod: -0.25, tall: 0.05, ears: -0.4, low: 1, lx: -22, ly: -30, rx: 10, ry: -30, feet: -9, air: t < 400 ? 0.7 : 0 };
  }],
};

// A paw and its three toes. `open` shows the pads. A foot is the same one, but upside down
function paw(ctx, colour, open, up = 1) {
  const toes = [[-4.7, 4.2], [4.7, 4.2], [0, 5.6]];
  for (const [c, d] of [[SHADE, 1], [colour, 0]]) ovals(ctx, [c, d * 0.8, d * up, 7.6, 7], ...toes.map(([x, y]) => [c, x + d * 0.8, y + d * up, 3.3, 3.9]));
  if (open > 0.05) ovals(ctx, [PADS, 0, -0.4, 3.7 * open], ...toes.map(([x, y]) => [PADS, x, y + 0.5, 1.8 * open]));
  else line(ctx, '#c08a5e', 1.2, 'M-2.4 5.2V8M2.4 5.2V8');
}

export class Alex { // `mood` is 'worried' or 'glad', and it may change at any time
  constructor() {
    put(this, { mood: 'worried', was: 'worried', holds: 0, goal: { x: -130, y: -78 }, glance: { until: -1 }, n: {}, plus: {}, rest: {}, trail: [] });
    put(this, { clock: 0, breath: random() * 6, shut: 0, sniff: 0, shiver: 0, blinkAt: 1 + random() * 2, nextAt: 1 });
    const some = seededRandom(5);
    this.coat = ROWS.map(([out, from, to, many, long, wide], row) => Array.from({ length: many }, (_, i) => {
      const a = mix(from, to, i / (many - 1));
      const late = row < 4 ? 0.2 + abs(a) * 0.002 : abs(a + 44) * 0.002; // the news starts at the forehead and ends at the tail
      return { a: (a * PI) / 180, out, late, wide, side: a < -44 ? -1 : 1, long: long * (0.92 + some() * 0.16), mess: some() - 0.5, group: (i % 2 ? 0 : 2) + (a > 34 ? 1 : 0), up: new Spring(0.5, 290, 15) };
    }));
    for (const [force, brake, names] of PARTS) for (const name of names.split(' ')) this.n[name] = new Spring(0, force, brake);
    this.settle();
  }

  look(x, y) { this.goal = { x, y }; }
  hold(text) { this.holds = text ? 1 : 0; if (text) { this.paper = text; this.kick({ squash: 1.4, swing: -130, leaf: 120 }); } }
  kick(how) { for (const k in how) this.n[k].speed += how[k]; }

  // Does something once, and says how many milliseconds it takes
  act(name) {
    for (const k in this.plus) this.rest[k] = (this.rest[k] ?? 0) + this.plus[k]; // what was left of the one before
    put(this, { plus: {}, doing: { name, t: 0 } });
    return ACTS[name][0];
  }

  // For people who asked for less motion: everything is already where it was going
  settle() {
    put(this, { doing: null, rest: {}, shut: 0, was: this.mood, paper: this.holds ? this.paper : null });
    this.#aim();
    for (const k in this.n) this.n[k].set(this.n[k].target);
    for (const s of this.coat.flat()) s.up.set(this.raise * (1 + s.mess * 0.5));
  }

  update(dt) {
    if (!(dt > 0)) return; // two frames may come at the same instant
    const { n, rest, doing, clock: c } = put(this, { clock: this.clock + dt, breath: this.breath + dt * mix(1.9, 3.2, this.n.worry.value) });
    if (doing && (doing.t += dt * 1000) >= ACTS[doing.name][0]) this.doing = null;
    this.#live(dt);
    this.#aim();
    for (const k in rest) rest[k] *= exp(-dt * 13);
    for (const k in n) n[k].step(dt);
    if (!this.holds && n.pop.value < 0.08) this.paper = null;
    // The news goes along the coat, spine after spine: each one hears what was said `late` seconds ago
    const news = this.raise + (n.late.target - n.late.value) * 0.012 + sin(this.breath) * 0.03 + sin(this.shiver * PI) * sin(c * 30) * 0.5;
    this.trail = [[c, news], ...this.trail.slice(0, 99)];
    for (const s of this.coat.flat()) { s.up.target = (1 + s.mess * 0.5) * (this.trail.find(([when]) => when <= c - s.late * this.pace) ?? this.trail.at(-1))[1]; s.up.step(dt); }
  }

  // Alone, Alex blinks, sniffs, moves an ear, shivers, and has a look at the paper, at you or at the sky
  #live(dt) {
    const { clock: c, mood, was, doing, shut, sniff, shiver } = this;
    put(this, { was: mood, shut: max(0, shut - dt), sniff: max(0, sniff - dt * 1.4), shiver: max(0, shiver - dt * 2.4) });
    if (mood !== was && !doing) { if (mood === 'glad') this.act('relief'); else put(this, { shut: 0.1, shiver: 1 }); }
    if (c > this.blinkAt && !doing) put(this, { shut: 0.1, blinkAt: c + (random() < 0.18 ? 0.32 : 1.9 + random() * 3) });
    if (c < this.nextAt || doing) return;
    const what = random();
    put(this, { nextAt: c + 0.9 + random() * 1.7 }, what < 0.6 ? { sniff: 1 } : what < 0.72 && { shiver: 1 });
    if (what > 0.72) this.glance = { ...(this.paper ? { x: -8, y: -14 } : what < 0.87 ? { x: 10, y: -60 } : { x: -90, y: -140 }), until: c + 0.8 + random() * 0.7 };
    if (random() < 0.3) this.kick({ ears: 9, leaf: 60 });
  }

  // Where everything is going
  #aim() {
    const { doing, n, holds } = this;
    const { x, y } = doing || this.clock > this.glance.until ? this.goal : this.glance;
    const [dx, dy, plus] = [x + 10, y + 66, { y: 0, squash: 0, raise: 0 }];
    const to = { ...MOODS[this.mood], turn: dx / (abs(dx) + 75), gx: (dx / (abs(dx) + 60)) * 0.9, gy: dy / (abs(dy) + 45), pop: holds, gl: holds, gr: holds, pace: 1 };
    to.nod += to.gy * 0.35;
    if (doing) put(to, ACTS[doing.name][1](doing.t, plus, to));
    if (this.shut > 0) to.lids = 1;
    to.late = plus.y - 90 * plus.squash; // what hangs goes after the rest
    for (const k in n) n[k].target = to[k] ?? 0;
    put(this, { plus, raise: to.raise + plus.raise, pace: to.pace });
  }

  // Nothing here moves by itself: the same numbers give the same Alex
  draw(ctx) {
    const [{ n, plus, rest, clock }, v] = [this, {}];
    for (const k in n) v[k] = n[k].value + (plus[k] ?? 0) + (rest[k] ?? 0);
    const [s, lag] = [v.squash + sin(this.breath) * 0.012, v.late - n.late.target];
    put(v, { ears: v.ears + lag * 0.02, leaf: v.leaf - lag * 1.2, cheek: v.cheek + lag * 0.06 });
    ctx.save();
    ctx.transform(1 - s * 0.7, 0, (v.lean + sin(clock * 0.55) * 1.1) * -0.0175, (1 + s) * (1 + v.tall), v.x, v.y); // it leans, and the feet stay
    fill(ctx, UNDER, BACK);
    for (const row of [0, 1, 2, 3]) this.#spines(ctx, row, [-3, -26, 30, 26], [7, -28, 44, 31]);
    fill(ctx, SHADE, TORSO);
    at(ctx, -3, -1.2, 0, 0.91, 0.97, () => fill(ctx, CREAM, TORSO));
    ovals(ctx, [LIGHT, -7 + v.turn * 2, -19, 19, 16], [SHADE, -3 + v.turn * 4, -43 + v.nod * 1.5, 25, 8.5]); // the belly, and the shade of the chin
    for (const [side, colour] of [[1, HALF], [-1, CREAM]]) { // haunches, and the underside of two feet, short and fat, that look at you
      const [x, kick] = [-3 + side * 25, sin(clock * 15 + side) * v.air];
      ovals(ctx, [SHADE, x, -12.5, 14.5, 13.5], [colour, x - 1.3, -13.4, 13.2, 12.3]);
      at(ctx, x + side * (1 - v.air * 4), -9 + v.air * 4 + kick * 5, side * (15 - v.air * 6 - v.feet) + kick * 9, 1.36, -1.55, () => paw(ctx, colour, 1.1, -1));
    }
    this.#arms(ctx, v, 0);
    at(ctx, -3 + v.turn * 3, -44 + v.nod * 3.4, v.tilt + sin(clock * 0.55 - 0.8) * 1.5, 1, 1, () => { ctx.translate(3, 44); this.#head(ctx, v, v.turn * 0.56); });
    for (const layer of [1, 2]) this.#arms(ctx, v, layer);
    ctx.restore();
  }

  // A row of spines on something round. `skin` and `edge` are two ovals: x, y, how wide and how tall
  #spines(ctx, row, skin, edge) {
    for (const group of [0, 1, 2, 3]) { // one yes and one no, so that each shows its edge over the next
      const [few, all, lights] = [this.coat[row].filter((s) => s.group === group), new Path2D(), new Path2D()];
      if (!few.length) continue;
      for (const s of few) {
        const [i, o, up] = [sin(s.a), -cos(s.a), clamp(s.up.value, -0.2, 1.3)];
        const [turn, long] = [clamp(s.a + s.side * 1.31 * (1 - up), -2.95, 2.95), s.long * (0.92 + 0.3 * up * up)];
        const [x, y] = [mix(skin[0] + skin[2] * i, edge[0] + edge[2] * i, s.out), mix(skin[1] + skin[3] * o, edge[1] + edge[3] * o, s.out)];
        const [ax, ay, bx, by] = [cos(turn) * s.wide, sin(turn) * s.wide, sin(turn) * long, -cos(turn) * long]; // across it, and along it
        all.moveTo(x - ax * 0.8, y - ay * 0.8);
        for (const [j, k, l, m] of SPINE) all.quadraticCurveTo(x + ax * j + bx * k, y + ay * j + by * k, x + ax * l + bx * m, y + ay * l + by * m);
        const lit = clamp(-cos(turn) - 1.25 * sin(turn), -1, 1) * 0.32; // the side where the light comes from
        lights.moveTo(x + ax * lit + bx * 0.4, y + ay * lit + by * 0.4);
        lights.lineTo(x + ax * lit * 0.4 + bx * 0.84, y + ay * lit * 0.4 + by * 0.84);
        put(s, { turn, x: x + bx * 0.55, y: y + by * 0.55 });
      }
      const [dark, colour, light] = TONES[group % 2];
      at(ctx, 1.2, 1.6, 0, 1, 1, () => fill(ctx, dark, all));
      fill(ctx, colour, all);
      line(ctx, light, 3.4, lights);
    }
  }

  // First the arms, behind the head. After it, the ones that are up. And then the paper, and a paw on each of its corners
  #arms(ctx, v, layer) {
    const [turn, size, y] = [PAPER.turn + v.swing, PAPER.k * v.pop, PAPER.y - v.swing * 0.6 + v.low * 5 - (1 - v.pop) * 14];
    const [c, s] = [cos((turn * PI) / 180) * size, sin((turn * PI) / 180) * size];
    if (layer === 2 && this.paper) at(ctx, PAPER.x, y, turn, size, size, () => slip(ctx, this.paper));
    for (const [side, colour, hx, hy, grip, palm] of [[1, HALF, v.rx, v.ry, v.gr, v.pr], [-1, CREAM, v.lx, v.ly, v.gl, v.pl]]) {
      const [px, py] = [mix(hx, PAPER.x + side * 45 * c + 33 * s, grip), mix(hy, y + side * 45 * s - 33 * c, grip)];
      const [up, open] = [clamp((-38 - py) / 22, 0, 1), clamp(palm * (1 - grip), 0, 1)];
      const [ax, ay] = [side * (21 + up * 9) - 3, up * 6 - 38];
      const arm = new Path2D(`M${ax} ${ay}Q${(ax + px) / 2 + side * 9} ${(ay + py) / 2 + 7} ${px} ${py}`); // the elbow goes out and down
      if (layer === (py < -46 ? 1 : 0)) { at(ctx, 1.3, 1.7, 0, 1, 1, () => line(ctx, SHADE, 11, arm)); line(ctx, colour, 10.8, arm); oval(ctx, colour, ax + 1.6 * up, ay + 2 * up, 5.4 + up * 0.4); }
      if (layer === 2) at(ctx, px, py, mix(side * (8 - up * 145), turn, grip) + (side < 0 ? v.wave : 0), 1 + open * 0.2, 1 + open * 0.2, () => paw(ctx, colour, open));
    }
  }

  #head(ctx, v, yaw) {
    // Things slide over the face as over a ball: where, and how narrow they look there
    const on = (a, r) => [r * sin(clamp(a + yaw, -PI / 2, PI / 2)), clamp(cos(a + yaw) / cos(a), 0, 1.1)];
    oval(ctx, UNDER, 4, -66, 41, 27);
    for (const row of [4, 5, 6]) {
      this.#spines(ctx, row, [30 * sin(yaw), -66, 34, 23], [3, -63, 41, 32]);
      const { turn, x, y } = this.coat[4][8]; // a leaf, caught between two spines. It has been there all day, and Alex doesn't know
      if (row === 4) at(ctx, x, y, turn * 31.5 + 14 + v.leaf + sin(this.clock * 1.3) * 3, 1.3, 1.3, () => { for (const [colour, d] of LEAF) fill(ctx, colour, d); line(ctx, '#5f9a2c', 1.3, 'M1 -21Q-1 -11 0 2'); });
    }
    for (const s of [1, -1]) {
      const [x, k] = on(s * 1.04, 40.5);
      at(ctx, x, -82 + v.ears * 2, s * (34 + v.ears * 30), 0.72 + 0.28 * k, 1 - v.ears * 0.1, () => ovals(ctx, ['#a86d42', 0.6, -4.2, 7.6, 8.2], [s < 0 ? '#e6b07c' : '#d99f6b', -0.3, -4.7, 6.8, 7.4], ['#e58f7b', -s * 0.5, -3.6, 3.8, 4.8]));
    }
    // The face: a heart, with its peak between the eyes, and thin at the chin
    const [jaw, cheek] = [-38 + max(0, v.open) * mix(4, 6, v.oh), v.cheek * 1.6];
    const half = [[0.44, -96], [0.98, -90], [1.3, -72], [1.26, -55 - cheek], [0.72, mix(-42, jaw, 0.4)]];
    const face = loop([[0, -76], ...half, [0, jaw], ...half.map(([a, y]) => [-a, y]).reverse()].map(([a, y]) => [on(a, 40 + (y > -75 ? cheek : 0))[0], y]));
    fill(ctx, SHADE, face);
    at(ctx, -2, -4.6, 0, 0.95, 0.95, () => fill(ctx, CREAM, face));
    for (const s of [-1, 1]) {
      const [[x, k], [cx, ck]] = [on(s * 0.5, 36.5), on(s * 0.98, 37)];
      if (ck > 0.5) oval(ctx, '#ffc0a2', cx, -52.5 + v.nod * 4 - cheek, 7 * ck, 4.4 + cheek * 0.4);
      this.#eye(ctx, x + v.gx * 1.6, -69.5 + v.nod * 5 + v.gy * 1.6 - v.wide * 7, k, s, v);
    }
    this.#muzzle(ctx, v, sin(yaw));
  }

  // Two lids that can meet, as the rabbit has: low for a blink, high for a laugh
  #eye(ctx, x, y, k, s, v) {
    const [rx, ry, lid, up] = [8.4 * k * (1 + v.wide * 0.55), 10.4 * (1 + v.wide), clamp(v.lids, 0, 1), clamp(v.smile, 0, 1)];
    const lids = Array.from({ length: 11 }, (_, i) => {
      const [side, e] = [-cos((PI * i) / 10), sin((PI * i) / 10)];
      const low = mix(mix(e, 0.24 + 0.3 * e, lid), -0.04 - 0.5 * e, up);
      return [min(mix(max(0, v.worry * side * s) * 0.3 * e - e, 0.24 + 0.3 * e, lid), low), low].map((h) => [x + side * rx, y + h * ry]); // the outer corner of a worry hangs
    });
    const [p, bx, by, big] = [loop([...lids.map(([top]) => top), ...lids.map(([, low]) => low).reverse()]), x + v.gx * rx * 0.36, y + v.gy * ry * 0.3, 1 + v.wide * 1.4];
    fill(ctx, INK, p);
    line(ctx, INK, mix(1, 2.7, clamp(max(lid, up) * 1.4 - 0.4, 0, 1)), p);
    if (max(lid, up * 0.55) < 0.86) at(ctx, 0, 0, 0, 1, 1, () => {
      ctx.clip(p);
      ovals(ctx, ['#ffffff', x, y, rx - 1.1, ry - 1.1], [INK, bx, by, rx - 0.2, ry - 0.2], ['#8a5230', bx + 0.4 * k, by + ry * 0.36, rx * 0.72, ry * 0.52], [INK, bx, by - ry * 0.06, rx * 0.7, ry * 0.62]);
      ovals(ctx, ['#ffffff', bx - 2.7 * k, by - ry * 0.38, 3.1 * k * big, 3.5 * big, 0.3], ['#ffe9c9', bx + 3.1 * k, by + ry * 0.42, 1.6 * k * big, 1.7 * big]);
    });
    const [h, inner] = [y - ry - 3 - v.brow * 3, v.worry * 4];
    line(ctx, '#6f4627', 2.7, new Path2D(`M${x - s * 5 * k} ${h - inner}Q${x + s * k} ${h - 2.6 - inner * 0.3} ${x + s * 6 * k} ${h + 1.6 + v.worry * 1.6}`));
  }

  // The snout goes from the face to the nose, `far` to one side
  #muzzle(ctx, v, side) {
    const [far, wiggle, d, round] = [19 * side, sin(this.clock * 40) * min(1, this.sniff * 2), max(0, v.open) * mix(9.5, 11, v.oh), v.oh * min(1, max(0, v.open) * 9)];
    const [w, c, lip, mid] = [mix(7 + max(0, v.grin) * 1.8, 4.4, v.oh), 3.6 - v.grin * 3 * (1 - v.oh * 0.7), mix(6 + min(0, v.grin) * 5.4, -0.4, round), mix(3.2, 1, round)]; // the mouth: how wide, its corners and its lips
    const lips = `M${-w} ${c}Q${-w * 0.55} ${lip} 0 ${mid}Q${w * 0.55} ${lip} ${w} ${c}`;
    at(ctx, 41 * side + v.gx * 0.6, -48 + v.nod * 7 - v.cheek * 0.4, 0, 1, 1, () => {
      for (const [colour, z] of [['#f3cb9d', 1.3], [LIGHT, 0]]) { oval(ctx, colour, z, 1.6 + z, 13, 8.6); line(ctx, colour, 14.5, new Path2D(`M${far * 0.2 + z} ${-0.6 + z}L${far * 0.92 + z} ${-4.4 + z}`)); }
      ctx.translate(far * 0.45, 0);
      if (d > 0.4) { fill(ctx, '#5a1f3d', new Path2D(`${lips}Q${w} ${c + d * 1.35} 0 ${c + d * 1.35}Q${-w} ${c + d * 1.35} ${-w} ${c}Z`)); oval(ctx, '#e695a6', 0, c + d, w * 0.5, d * 0.24); }
      line(ctx, INK, 1.8, new Path2D(`M${far * 0.42} -4L0 ${mid}${lips}`));
      at(ctx, far * 0.6, -7.2 + wiggle * 0.8, wiggle * 5, 1 + wiggle * 0.07, 1 - wiggle * 0.1, () => ovals(ctx, [INK, 0, 0, 6.6, 5], ['#ffffffb8', -2.3, -1.9, 2.1, 1.1, -0.3]));
    });
  }
}

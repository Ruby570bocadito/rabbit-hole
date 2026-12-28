// The way out. A hole is only deep while it is empty: every video you say no to
// gets buried under your feet, and you step on it. There is an old fable that
// goes like this, with a donkey and a well.

import { cave, shape4 } from './cave.js';
import { C, Spring, at, clamp, easeOut, fill, leaf, loop, mix, oval } from './ink.js';
import { misleads } from './posts.js';
import { Soil } from './soil.js';
import { HOME, World, breathe } from './world.js';

const HALF = 104; // half the width of the hole, more or less: it was dug by hand
const EARTH = ['#3f8a6a', '#347659']; // just thrown: lighter than the old one

// Deep as tomorrow's feed is bad: one unit of ten is a hundred down.
// At the level of plain chance there is no hole any more.
export const depthOf = (now, before, chance) => (now <= chance ? 0 : (100 * before * (now - chance)) / Math.max(1, before - chance));

export class Well extends World {
  // `steps` are the posts of the climb; `from` and `to`, how deep you start and end.
  constructor(host, { steps, from, to }, copy, options) {
    super(host, copy, options);
    Object.assign(this, { steps, from, to: Math.min(to, from - 13 * steps.length) });
    Object.assign(this.you, { y: from, where: 'well' });
    this.out = to === 0;
    this.turf = new Spring(0, 160, 14); // grass over the hole, once it is full
    this.showPhone = true;
  }

  async build() {
    await this.develop(this.steps.map((s) => s.post));
    // The gesture that the feed hears best brings the most earth
    const earth = (s) => (s.weight > 1 ? 1.5 : misleads(s.post) ? 0.4 : 1);
    const unit = (this.from - this.to) / this.steps.reduce((sum, s) => sum + earth(s), 0);
    let y = this.from;
    this.points = this.steps.map((step, i) => {
      const thick = earth(step) * unit;
      const r = clamp(thick * 0.46, 13, 50);
      const p = { ...step, i, lies: misleads(step.post), shape: shape4(i, step.post), base: y, top: y - thick, r, x: HOME.x + (i % 2 ? 1 : -1) * (74 - r), y: y - thick * 0.5, turn: (i % 2 ? 1 : -1) * (6 + (i * 5) % 9), fall: 0, open: new Spring(0, 260, 15) };
      y -= thick;
      return p;
    });
    this.walls = [9, 0].map((edge) => this.#walls(edge));
    await breathe();
    this.soil = new Soil({ bottom: this.from + 160, mown: [HOME.x + 12, HOME.x + 150], busy: (x, by, r) => Math.abs(x - HOME.x) < HALF + r + 22 && by < this.from + 90 });
  }

  get calm() { return !this.filling; }

  moving() { return [...super.moving(), this.turf, ...this.points.map((p) => p.open)]; }

  // One by one, everything you passed on the way up falls in.
  async fill(perStep = 460) {
    const { you, rabbit } = this;
    this.filling = true;
    for (const p of this.points) {
      const from = you.y;
      const last = this.out && p === this.points.at(-1);
      let landed = false;
      await this.tween(last ? perStep * 1.5 : perStep, (t) => {
        p.fall = clamp(t / 0.45, 0, 1);
        if (!landed && p.fall === 1) {
          landed = true;
          p.open.target = 1;
          this.shake = this.still ? 0 : 0.35;
          this.burst(HOME.x, p.base, 12, { colours: [...EARTH, C.soil[0]], push: 120, up: 80, size: 4 });
          navigator.vibrate?.(p.lies ? 18 : 8);
          this.onFill?.(p);
        }
        // Up before it lands, and down on top of it
        const jump = clamp((t - 0.18) / 0.78, 0, 1);
        you.y = mix(from, p.top, easeOut(jump)) - Math.sin(Math.PI * jump) * (last ? 74 : 34);
        rabbit.drag.y = Math.cos(Math.PI * jump);
        this.look({ x: HOME.x, y: you.y - 34, w: 300, ay: 0.5 }, 34);
      });
      you.y = p.top;
      if (!this.still) rabbit.kick({ squash: -3.4, lt: -120, rt: 120 });
    }
    rabbit.drag.y = 0;
    this.filling = false;
    if (this.out) { you.where = 'grass'; you.y = 2; this.turf.target = 1; }
  }

  // Whoever is still down there is not alone. Returns where to look.
  behind() {
    const { den, you, mole } = this;
    Object.assign(den, { inside: true, x: HOME.x, y: you.y + 20, s: 0.5, floor: null, room: null });
    den.rise.set(0);
    den.rise.target = 1;
    mole.n.eyes.target = 1;
    this.gazeAt(0, 0.9);
    return { x: HOME.x, y: you.y - 46, w: 236 };
  }

  // From the sky to the place where you started.
  whole({ free = 0.4, force = 9 } = {}) {
    const f = this.frame4([{ x: HOME.x, y: this.from - 60, r: 90 }, { x: HOME.x, y: 0, r: 1 }], { free, top: this.out ? 150 : 90, pad: 10, widest: 430 });
    this.look({ ...f, x: HOME.x }, force);
  }

  /* ---- Drawing ---- */

  paint(ctx, view) {
    const { soil, clock } = this;
    soil.sky(ctx, view, clock);
    if (this.den.back) this.drawMole(ctx);
    const far = view.z * this.dpr < 1.25 ? soil.tiles(ctx, view) : 0;
    if (far) soil.eyes(ctx, view, clock, this.you);
    else { soil.ground(ctx, view, clock, this.you); soil.grass(ctx, view, clock); }
    this.#hole(ctx, view);
    if (!this.den.back && !this.den.inside) this.drawMole(ctx);
    for (const p of this.points) if (p.fall > 0 && p.fall < 1) this.#disc(ctx, p, mix(Math.min(view.top, p.y - 300) - 60, p.y, p.fall ** 2), p.fall * 200);
    this.drawYou(ctx);
    if (!far) soil.blade(ctx, view);
  }

  #hole(ctx, view) {
    const { from, walls: [edge, inside] } = this;
    ctx.save();
    ctx.beginPath();
    ctx.rect(HOME.x - 200, -5, 400, from + 200); // it starts where the grass does
    ctx.clip();
    fill(ctx, C.glow, edge);
    fill(ctx, C.sky, inside);
    ctx.clip(inside);
    if (this.den.inside) this.drawMole(ctx);
    fill(ctx, C.soil[1], new Path2D(`M${HOME.x - 130} ${from + 60}V${from + 3}Q${HOME.x - 50} ${from - 5} ${HOME.x} ${from + 2}T${HOME.x + 130} ${from + 1}V${from + 60}Z`));
    // From the top down, so that each layer shows its own uneven edge
    for (const p of this.points.toReversed()) if (p.open.value > 0.01 && p.top < view.bottom + 20 && p.base > view.top - 20) this.#layer(ctx, p);
    ctx.restore();
    for (const p of this.points) if (p.fall === 1) this.#disc(ctx, p, p.y, p.turn);
    if (view.top > 20) return;
    // The rim, and the turf that closes over everything
    const { x } = HOME;
    fill(ctx, C.grass, new Path2D(`M${x - HALF - 24} -8Q${x - HALF - 4} -13 ${x - HALF + 5} -3Q${x - HALF + 10} 17 ${x - HALF + 2} 30Q${x - HALF - 4} 12 ${x - HALF - 24} 9ZM${x + HALF + 24} -8Q${x + HALF + 4} -13 ${x + HALF - 6} -2Q${x + HALF - 9} 13 ${x + HALF - 2} 25Q${x + HALF + 4} 10 ${x + HALF + 24} 9Z`));
    const t = this.turf.value;
    if (t < 0.02) return;
    at(ctx, x, 0, 0, 1, t, () => {
      fill(ctx, C.grass, `M-${HALF + 6} -6H${HALF + 6}V8Q82 15 66 8T30 9T-8 8T-46 9T-80 7T-${HALF + 6} 9Z`);
      for (let i = -9; i <= 9; i++) leaf(ctx, i % 3 ? C.grass : C.grassDark, [i * 11, 0], [i * 11 + (i % 2) * 4, -9], [i * 11 + ((i * 7) % 5) * 1.6, -14 - ((i * 5) % 7)], (s) => 3.2 * (1 - s) + 0.3);
    });
  }

  // The outline of the hole: down one side, a round bottom, and up the other.
  #walls(edge) {
    const bottom = this.from + 42 + edge;
    const side = (way) => {
      const points = [];
      for (let y = 46, i = way; y < this.from - 30; y += 62, i += 3) points.push([HOME.x + way * (HALF + edge + Math.sin(i * 2.3) * 5 + Math.sin(i * 0.9 + way) * 4), y]);
      return points;
    };
    const low = [[-1, 56], [-0.9, 18], [-0.5, 1], [0.1, 3], [0.55, 0], [0.9, 17], [1, 60]].map(([k, up]) => [HOME.x + k * (HALF + edge), bottom - up]);
    return loop([[HOME.x - HALF - edge, -30], [HOME.x - HALF - edge, -6], ...side(-1), ...low, ...side(1).reverse(), [HOME.x + HALF + edge, -6], [HOME.x + HALF + edge, -30]]);
  }

  // Earth, with whatever fell in it.
  #layer(ctx, p) {
    const top = mix(p.base, p.top, p.open.value);
    const { x } = HOME;
    const lean = p.i % 2 ? 1 : -1;
    const foot = p.base + (p.i ? 14 : 60); // the first one goes down to the very bottom
    fill(ctx, EARTH[p.i % 2], new Path2D(`M${x - 130} ${foot}V${top + 4 * lean}Q${x - 62} ${top - 7} ${x - 8} ${top + 1}T${x + 130} ${top - 3 * lean}V${foot}Z`));
    const pebble = EARTH[(p.i + 1) % 2];
    for (const [dx, dy, r] of [[-84, 0.62, 5], [-lean * 50, 0.34, 6.5], [70, 0.7, 4], [-lean * 78, 0.24, 3.4], [-lean * 20, 0.76, 4.6]]) oval(ctx, pebble, x + dx, mix(p.top, p.base, dy), r * 1.3, r);
  }

  #disc(ctx, p, y, turn) {
    at(ctx, p.x, y, turn, p.r / 100, p.r / 100, () => cave(ctx, p, this.pictures[p.post.id], !p.lies));
  }
}

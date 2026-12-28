// The way down: the tunnel the mole dug with your stops, chamber by chamber.

import { CAVES, cave, hollow, shape4 } from './cave.js';
import { C, Spring, at, clamp, dry, ease, fill, line, mix, oval, sheet } from './ink.js';
import { digger, hand } from './mole.js';
import { DEN, RECENT, Trail, WIDTH, levelY, plot, tightness } from './plot.js';
import { Soil } from './soil.js';
import { picture } from './videos.js';
import { FONT, HOME, World, breathe } from './world.js';

const SECOND = { x: 1392, y: 118, r: 46 }; // where the other burrow starts
const FACES = ['glued', 'curious', 'bored', 'glued'];
const LAMPLIT = '#3a7f62'; // a floor with the lamps on

export class Burrow extends World {
  constructor(host, path, copy, options) {
    super(host, copy, options);
    this.path = path;
    this.claws = { left: new Spring(0, 300, 17), right: new Spring(0, 300, 17) };
    this.hole = new Spring(0, 240, 20);
    this.hole2 = new Spring(0, 200, 16);
    this.warm = new Spring(0, 40, 12); // the den once the lamps are on
    this.deepOpen = new Spring(0, 120, 12); // the second den, at the very bottom
    this.front = -1; // how far the mole has dug, in chambers
    this.walk = -1; // where you are, in chambers
    this.goal = -1;
  }

  // The slow part, in small bites. `pivot` is the stop that will be told slowly.
  async build(pivot) {
    await this.develop(this.path.map((s) => s.post));
    Object.assign(this, await plot(this.path, { breathe })); // points and scale
    await breathe();
    this.end = this.points.length - 1;
    this.tight = tightness(this.points.length);
    this.bottom = Math.max(...this.points.map((p) => p.y + p.r));
    // The mole was not finished: the tunnel goes on, down to where it is still working.
    // Among the ways down, the one that crosses fewest chambers.
    let least = Infinity;
    for (let k = 0; k <= 20; k++) {
      const x = clamp(this.points.at(-1).x + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 62, 190, 810);
      const deep = { x, y: this.bottom + 176, r: 112 };
      const trail = new Trail([...this.points, deep]);
      let cost = k * 2;
      for (let u = 0.12; u < 1; u += 0.08) { const q = trail.at(this.end + u); for (const p of this.points.slice(0, -1)) cost += Math.max(0, p.r * 1.1 + 34 - Math.hypot(p.x - q.x, p.y - q.y)); }
      if (cost < least) { least = cost; this.deep = deep; this.trail = trail; }
    }
    for (const p of this.points) this.#dress(p);
    const near = this.points.flatMap((p, i) => [p, ...[0.25, 0.5, 0.75].map((t) => ({ ...this.trail.at(i - 1 + t), r: 34 }))]);
    for (let u = 0.1; u < 1; u += 0.1) near.push({ ...this.trail.at(this.end + u), r: 40 });
    near.push({ ...DEN, r: 104 }, { ...this.deep, r: 134 }, ...[40, 90, 140, 190].map((y) => ({ x: DEN.x, y, r: 44 })));
    this.signs = this.#signs(near);
    for (const { x, y, wide } of this.signs) for (let k = 0; k <= wide; k += 30) near.push({ x: x + k, y: y - 10, r: 16 });
    await breathe();
    this.soil = new Soil({ bottom: this.bottom, scale: this.scale, levels: this.signs.map((s) => s.level), busy: (x, y, r) => near.some((q) => (q.x - x) ** 2 + (q.y - y) ** 2 < (q.r + r + 16) ** 2) || (x > 1220 && x < 2240 && y < 760) });
    this.reel = { at: pivot, frames: [] };
    for (const beat of [1, 2, 3]) { this.reel.frames.push(await picture(this.points[pivot].post, 560, beat)); await breathe(); }
  }

  // While the mole talks there is time to paint the big picture, already dug.
  // Nobody sees it until the digging is over; then the whole burrow is a few tiles.
  async paintAhead() {
    this.soil.carve = (ctx, view) => this.#carve(ctx, view);
    const wide = Math.max(0, (this.size.wide / this.size.w - 1) / 2) * 1000;
    for (const [x0, x1, y1] of [[-wide, 1000 + wide, this.bottom + 700], [1200, 2300, 1100]]) {
      for (let y = -200; y < y1; y += 400) for (let x = x0; x < x1 + 399; x += 400) { if (!this.alive) return; this.soil.paint(x, y); await new Promise((r) => { setTimeout(r, 380); }); }
    }
  }

  // The second burrow joins the picture when it is finished.
  #bake(dt) {
    this.nap = (this.nap ?? 0) - dt;
    if (this.nap > 0 || !this.twoDone) return;
    for (const [key, tile] of this.soil.painted ?? []) {
      if (tile.rich > 1) continue;
      const [x, y] = key.split(',').map((n) => n * 400);
      const inside = (p) => p.x > x - 130 && p.x < x + 530 && p.y > y - 130 && p.y < y + 530;
      if (!inside(SECOND) && !this.other.some(inside)) { tile.rich = 2; continue; }
      this.soil.paint(x + 1, y + 1, 2);
      this.nap = 0.12;
      return;
    }
  }

  #carve(ctx, view) {
    this.baking = true;
    this.#shaft(ctx, view, true);
    this.#tunnels(ctx, view, C.tunnelDark, 66);
    this.#shaft(ctx, view, false);
    this.#tunnels(ctx, view, C.tunnel, 50);
    this.#den(ctx, view);
    this.#caves(ctx, view, this.points);
    if (this.twoDone) this.#others(ctx, view);
    this.baking = false;
  }

  #dress(p) {
    p.open = new Spring(0, 240, 12);
    p.lit = new Spring(1, 120, 20);
    p.shape = shape4(p.i, p.post);
    p.face = p.lies ? 'alert' : FACES[(p.post.id.length + p.i) % 4];
  }

  /* ---- Time ---- */

  get calm() { return this.walk === this.goal && !this.playing; }

  moving() {
    const list = [...super.moving(), this.claws.left, this.claws.right, this.hole, this.hole2, this.warm, this.deepOpen];
    for (const p of this.points) if (p.open && (p.open.value !== p.open.target || p.lit.value !== p.lit.target)) list.push(p.open, p.lit);
    for (const p of this.other ?? []) if (p.open.value !== p.open.target) list.push(p.open);
    return list;
  }

  live(dt) {
    this.#walkOn(dt);
    if (this.soil) this.#bake(dt);
  }

  // You follow the tunnel in little hops, always a step behind the mole.
  #walkOn(dt) {
    if (this.you.where !== 'tunnel' || !this.trail) return;
    const gap = this.goal - this.walk;
    const pace = clamp(Math.abs(gap) * 7, 0.5, 13);
    const before = this.walk;
    if (this.still || Math.abs(gap) < pace * dt) this.walk = this.goal;
    else this.walk += Math.sign(gap) * pace * dt;
    const p = this.trail.at(this.walk);
    const moving = Math.abs(this.walk - before) / Math.max(dt, 1e-3);
    const hop = this.still ? 0 : Math.abs(Math.sin(this.walk * Math.PI * 3)) * Math.min(9, moving * 5);
    this.rabbit.drag.x = mix(this.rabbit.drag.x, clamp((p.x - this.you.x) / Math.max(dt, 1e-3) / 260, -1, 1), 0.2);
    this.rabbit.n.tilt.target = this.rabbit.drag.x * 12;
    this.you.x = p.x;
    this.you.y = p.y + 17 - hop;
    const here = Math.round(this.walk + 0.16);
    const room = this.points[here];
    const inside = room && Math.abs(this.walk - here) < 0.6;
    if (inside && this.here !== here) { this.here = here; this.rabbit.feel(room.face); room.open.speed += 1.6; if (room.lies) this.rabbit.kick({ squash: 1.6 }); this.onEnter?.(room); }
    if (!inside && this.here !== null) { this.here = null; this.rabbit.feel('glued'); }
  }

  /* ---- What happens in it ---- */

  // Digs up to chamber `to`; the camera trails behind.
  async dig(to, perStop = 300) {
    const from = this.front;
    const until = to + 0.5;
    let thrown = 0;
    await this.tween(Math.max(300, (until - from) * perStop), (t) => {
      this.front = mix(from, until, t);
      this.goal = Math.max(this.goal, Math.min(this.front - 0.75, this.peek(to)));
      const d = this.trail.at(this.front);
      this.#openUpTo(this.front);
      if (this.front - thrown > 0.09) { thrown = this.front; this.burst(d.x, d.y, 2, { push: 80, up: 90, size: 4 }); }
      // The camera looks at where they will be, so it never falls behind
      const c = this.trail.at(Math.min(to - 0.1, this.front - 0.45 + 330 / perStop));
      this.look({ x: mix(c.x, WIDTH / 2, 0.12), y: c.y + 14, w: 370, ay: 0.43 }, 30);
    });
    this.goal = this.peek(to);
  }

  // Everything dug at once, for whoever comes straight here.
  dugAlready() {
    for (const p of this.points) p.open.set(1);
    for (const s of [this.hole, this.warm]) s.set(1);
    this.front = this.end + 0.5;
    this.walk = this.goal = this.peek(this.end);
    this.you.where = 'tunnel';
    this.showPhone = true;
  }

  // Where the rabbit stops in chamber `i`: at the edge, looking in.
  peek(i) {
    const { b, c } = this.trail.pieces[i];
    return i - Math.min(0.55, (this.points[i].r * 0.78) / Math.hypot(c.x - b.x, c.y - b.y));
  }

  #openUpTo(u) {
    for (const p of this.points) {
      if (p.open.target || u < p.i - 0.3) continue;
      p.open.target = 1;
      this.burst(p.x, p.y, 5, { push: 120, size: 5 });
      if (p.lies) { this.shake = Math.max(this.shake, 0.25); navigator.vibrate?.(12); }
      this.onDig?.(p);
    }
  }

  // Close to one chamber. Its video goes on playing in there.
  focus(i) {
    const p = this.points[i];
    this.key = p;
    this.playing = !this.still;
    this.reel.since = this.clock;
    this.look({ x: p.x, y: p.y + 6, w: Math.max(170, p.r * 2.9), ay: 0.38 }, 22);
    return this.arrived(0.03);
  }

  // The whole burrow, from the grass to the deepest chamber.
  whole({ free = 0.3, force = 7 } = {}) {
    const f = this.frame4([...this.points, { x: WIDTH / 2, y: 0, r: 1 }], { free, top: 150, pad: 8, widest: 1000 });
    this.look({ ...f, x: WIDTH / 2 }, force);
  }

  lastOnes(n) { return this.points.slice(-n); }

  light4(test) { for (const p of this.points) p.lit.target = !test || test(p) ? 1 : 0; }

  // The den at the very bottom, where the mole is still working. Both of them fit.
  downstairs() {
    const { deep, dawn, den } = this;
    this.parked = true;
    this.front = this.end + 0.995;
    this.goal = this.end + 0.999;
    this.deepOpen.target = 1;
    Object.assign(den, { back: false, x: deep.x + 6, y: deep.y + 50, s: 0.62, floor: { y: deep.y + 56, get colour() { return dawn.value > 0.5 ? '#7fcfec' : LAMPLIT; } }, room: { ...deep, k: 5 } });
    den.rise.target = 1;
    for (const k of ['lean', 'noseX', 'noseY', 'left', 'right', 'mouth']) this.mole.n[k].target = 0;
    return { x: deep.x, y: deep.y - 12, w: 216 };
  }

  // A second burrow: the same person with a mole that can see.
  async compare(path) {
    await this.develop(path.map((s) => s.post));
    const { points } = await plot(path, { start: SECOND, bounds: { left: 1240, right: 2220 }, tries: 18, scales: [this.scale], breathe });
    points.forEach((p) => this.#dress(p));
    const last = points.at(-1);
    this.trail2 = new Trail([...points, { x: last.x, y: last.y + last.r + 40, r: 4 }], SECOND);
    this.other = points;
    this.front2 = -1;
  }

  async digOther(ms) {
    this.hole2.target = 1;
    const last = this.other.length - 1;
    await this.tween(ms, (t) => {
      this.front2 = mix(-1, last + 0.02, ease(t));
      for (const p of this.other) if (!p.open.target && this.front2 >= p.i - 0.2) { p.open.target = 1; this.onDig?.(p, true); }
    });
    this.twoDone = true;
  }

  visit(i) { this.goal = this.peek(i); }

  // The whole burrow in a box of another canvas, without what the videos were about.
  portrait(ctx, { width, top, high }) {
    const { soil, pictures, rabbit } = this;
    const z = Math.min(width / 1060, high / (this.bottom + 150));
    const view = { z, left: WIDTH / 2 - width / 2 / z, right: WIDTH / 2 + width / 2 / z, top: -top / z, bottom: high / z };
    ctx.save();
    ctx.setTransform(z, 0, 0, z, -view.left * z, top);
    soil.sky(ctx, view, 0, { sun: [view.right - 200, view.top + 270], clear: true }); // the title goes at the other side
    soil.ground(ctx, view, 0, null);
    soil.grass(ctx, view, 0);
    const { twoDone } = this;
    Object.assign(this, { pictures: {}, twoDone: false });
    const tip = this.trail.partial(this.end + 0.5);
    line(ctx, C.tunnelDark, 66 * this.tight, tip);
    line(ctx, C.tunnel, 50 * this.tight, tip);
    this.#carve(ctx, view);
    Object.assign(this, { pictures, twoDone });
    const d = this.trail.at(this.end + 0.5);
    at(ctx, d.x, d.y, d.turn, 0.62, 0.62, () => digger(ctx, 0, 0.15));
    const here = this.trail.at(this.peek(this.end));
    const s = 0.4 * clamp(1.1 / z, 1, 1.9);
    at(ctx, here.x, here.y + 24, 0, s, s, () => rabbit.draw(ctx, { phone: true, turn: 1 }));
    soil.blade(ctx, view);
    ctx.restore();
  }

  // The nearest bit of tunnel to a finger. It prefers what is close along the way.
  nearest(px, py) {
    const { x, y } = this.toWorld(px, py);
    let best = { score: Infinity, u: this.walk };
    for (let u = -0.4; u <= this.peek(this.end) + 0.01; u += 0.09) {
      const p = this.trail.at(u);
      const score = Math.hypot(p.x - x, p.y - 8 - y) + Math.abs(u - this.walk) * 3;
      if (score < best.score) best = { score, u };
    }
    return best.u;
  }

  /* ---- Drawing ---- */

  paint(ctx, view) {
    this.soil.sky(ctx, view, this.clock);
    this.#hands(ctx);
    if (this.den.back) this.drawMole(ctx);
    const awake = this.you.where === 'tunnel' ? this.you : null;
    const far = view.z * this.dpr < 1.25 && this.front > this.end + 0.4 ? this.soil.tiles(ctx, view) : 0;
    this.baked = far > 0; // the burrow is already in the picture: only what moves is left
    if (far) this.soil.eyes(ctx, view, this.clock, awake);
    else {
      this.soil.ground(ctx, view, this.clock, awake);
      // The two that were right behind you on the cover
      if (this.hole.value < 0.02 && view.top < 0) for (const [side, r] of [[-1, 10], [1, 13]]) this.soil.hill(ctx, HOME.x + side * 34, r);
      this.soil.grass(ctx, view, this.clock);
    }
    if (this.trail) this.#levels(ctx, view);
    if (!this.baked) this.#shaft(ctx, view, true);
    if (this.trail) this.#tunnels(ctx, view, C.tunnelDark, 66);
    if (!this.baked) this.#shaft(ctx, view, false);
    if (this.trail) this.#tunnels(ctx, view, C.tunnel, 50);
    if (!this.baked) this.#den(ctx, view);
    if (this.other && far < 2) this.#others(ctx, view);
    if (this.deepOpen.value > 0.02) at(ctx, this.deep.x, this.deep.y, 0, (this.deep.r / 100) * this.deepOpen.value, (this.deep.r / 100) * this.deepOpen.value, () => {
      const seen = this.dawn.value > 0.5;
      fill(ctx, seen ? C.glow : C.tunnelDark, CAVES[5].halo);
      fill(ctx, seen ? C.sky : C.tunnel, CAVES[5].room);
      fill(ctx, seen ? '#7fcfec' : LAMPLIT, CAVES[5].floor);
    });
    if (!this.den.back) this.drawMole(ctx);
    if (this.you.where !== 'tunnel') this.drawYou(ctx);
    if (!far) this.soil.blade(ctx, view);
    this.#caves(ctx, view, this.points);
    this.#words(ctx, view);
    if (this.front > -0.98 && this.front < this.end + 0.99 && !this.parked) {
      const d = this.trail.at(this.front);
      at(ctx, d.x, d.y, d.turn, 0.62, 0.62, () => digger(ctx, this.clock, this.resting ? 0.15 : 1));
    }
    if (this.you.where === 'tunnel') this.drawYou(ctx);
  }

  #hands(ctx) {
    for (const [side, s] of [[-1, this.claws.left], [1, this.claws.right]]) {
      if (s.value < 0.01) continue;
      at(ctx, HOME.x + side * 33, 34 - s.value * 34, side * (-6 + 20 * Math.max(0, s.value - 1)), side * 0.42, 0.42, () => hand(ctx));
    }
  }

  // Dark edges first and light after, so that every tunnel opens into the next room.
  #shaft(ctx, view, edge) {
    const w = this.baking ? 1 : this.hole.value;
    if (w < 0.01 || view.top > DEN.y + DEN.r * 1.3) return;
    const warm = this.baking || this.warm.value > 0.5;
    const { x } = HOME;
    const half = (edge ? 38 : 30) * w;
    if (edge && !warm) return;
    ctx.fillStyle = edge || !warm ? C.tunnelDark : C.tunnel;
    ctx.beginPath();
    ctx.moveTo(x - half - 5, -4);
    ctx.bezierCurveTo(x - half + 4, 60, x - half - 6, 150, x - half - 4, DEN.y - 60);
    ctx.lineTo(x + half + 4, DEN.y - 60);
    ctx.bezierCurveTo(x + half + 5, 150, x + half - 5, 70, x + half + 4, -4);
    ctx.closePath();
    ctx.fill();
    at(ctx, DEN.x, DEN.y, 0, DEN.r / 100, DEN.r / 100, () => {
      fill(ctx, edge || !warm ? C.tunnelDark : C.tunnel, edge ? CAVES[3].halo : CAVES[3].room);
    });
    if (edge || view.top > 10) return;
    // The far rim, and the turf hanging over the near one
    fill(ctx, C.grassDark, new Path2D(`M${x - half - 8} -8Q${x} -4.500 ${x + half + 8} -8V-3Q${x} 2 ${x - half - 8} -3Z`));
    fill(ctx, C.grass, new Path2D(`M${x - half - 14} -7Q${x - half} -12 ${x - half + 5} -2Q${x - half + 9} 16 ${x - half + 3} 26Q${x - half - 1} 10 ${x - half - 14} 9ZM${x + half + 14} -7Q${x + half} -12 ${x + half - 6} -1Q${x + half - 8} 12 ${x + half - 3} 20Q${x + half + 1} 9 ${x + half + 14} 9Z`));
  }

  #den(ctx, view) {
    if (view.top > DEN.y + DEN.r * 1.3 || (!this.baking && this.hole.value < 0.01)) return;
    const warm = this.baking || this.warm.value > 0.5;
    at(ctx, DEN.x, DEN.y, 0, DEN.r / 100, DEN.r / 100, () => {
      fill(ctx, warm ? LAMPLIT : '#143a33', CAVES[3].floor);
      this.#livingRoom(ctx, warm);
    });
  }

  // Where the mole lives. It hung the picture itself.
  #livingRoom(ctx, warm) {
    line(ctx, warm ? '#2f6f56' : '#1b4a40', 3, 'M-46 -84Q-52 -66 -44 -54M-30 -92Q-26 -78 -33 -70M52 -80Q46 -66 54 -52');
    at(ctx, -58, -22, 187, 1, 1, () => {
      fill(ctx, '#b98a4a', 'M-21 -16H21V16H-21Z');
      fill(ctx, '#a4e2f7', 'M-17 -12H17V12H-17Z');
      fill(ctx, '#ffd84f', 'M-9 -9a4 4 0 1 1 0 .1Z');
      fill(ctx, '#7eae34', 'M-17 12V4Q-6 -4 4 4T17 2V12Z');
    });
    // Its armchair, and a lamp it has never plugged in: what for
    line(ctx, '#3a2646', 4, 'M-30 44V51M18 44V51');
    fill(ctx, '#64496f', 'M-31 44V-2Q-31 -24 -6 -24Q19 -24 19 -2V44Z');
    fill(ctx, '#7f6189', 'M-31 44V-2Q-31 -24 -6 -24Q-21 -18 -21 0V44Z');
    fill(ctx, '#7f6189', 'M-27 20Q-6 14 15 20V32H-27Z');
    fill(ctx, '#64496f', 'M-39 18Q-39 9 -31 9Q-22 9 -22 18V46H-39Z');
    fill(ctx, '#472f54', 'M10 18Q10 9 19 9Q27 9 27 18V46H10Z');
    line(ctx, '#0c2723', 2, 'M54 47Q44 56 38 48T27 53');
    oval(ctx, '#a87a24', 58, 47, 11, 3.6);
    line(ctx, '#a87a24', 3.4, 'M58 46V-22');
    fill(ctx, '#f1e4c3', 'M46 -20L51 -42H65L71 -20Z');
    fill(ctx, '#cdb98c', 'M61 -20L60 -42H65L71 -20Z');
  }

  // The scale has two lines: half of it misleads, and where you ended. Their words
  // go where they cover least. With no room at all, that line is not there.
  #signs(near) {
    const { points, scale, copy } = this;
    const last = points.at(-1);
    const half = points.some((p) => p.share >= 0.5);
    const lines = half ? [[0.5, copy.depth.half]] : [];
    // The second one goes through the last chamber, unless there was no room to put it where it should be
    const end = (last.y - levelY(0, scale)) / scale;
    if (Math.abs(end - last.share) < 0.13 && (!half || (end - 0.5) * (last.share - 0.5) > 0.004)) lines.push([end, copy.depth.end(Math.round(last.share * RECENT), Math.min(RECENT, points.length))]);
    const size = Math.max(34, Math.round((13.5 * WIDTH) / this.size.w)); // never smaller than 13 on the screen
    this.ctx.font = `800 ${size}px ${FONT}`;
    const all = [...near, { ...this.trail.at(this.peek(this.end)), r: 58 }];
    const ending = this.lastOnes(RECENT);
    const middle = ending.reduce((sum, p) => sum + p.x, 0) / ending.length; // where people look at the end
    // On a phone they have to fit where people look at the end. On a wide window the camera makes room for them
    const sight = this.frame4(ending, { free: 0.5, pad: 16, widest: 760 });
    const reach = this.split ? Infinity : (this.size.wide / 2) * (sight.w / this.size.w) - 24;
    return lines.map(([share, text]) => {
      const level = levelY(share, scale);
      const wide = this.ctx.measureText(text).width;
      const covered = (x, y) => all.reduce((sum, q) => sum + Math.max(0, q.r + 14 - Math.hypot(Math.max(x - q.x, 0, q.x - x - wide), Math.max(y - size * 0.8 - q.y, 0, q.y - y))), 0);
      const room = this.split ? WIDTH + 110 : WIDTH - 26 - wide; // a wide window has some beside the burrow
      let best = { cost: Infinity };
      // Right over the line or right under it. If there are chambers all along, a bit further
      for (let far = 0; far <= (this.split ? 30 : 90); far += 15) {
        for (const y of [level - 14 - far, level + 14 + size * 0.74 + far]) {
          for (let x = 26; x < room; x += 12) {
            const hides = covered(x, y);
            const cut = Math.abs(x + wide / 2 - sight.x) + wide / 2 > reach;
            const cost = hides + Math.abs(x + wide / 2 - middle) * 0.02 + far * 0.25 + (cut ? 60 : 0);
            if (cost < best.cost) best = { x, y, cost, hides };
          }
        }
      }
      return { ...best, level, wide, text, size };
    }).filter(({ hides }) => hides < 16);
  }

  // The two ends of each, for the camera.
  get words() {
    return this.split ? this.signs.flatMap(({ x, y, wide, size }) => [x, x + wide].map((at) => ({ x: at, y: y - size / 3, r: size / 2 }))) : [];
  }

  #levels(ctx, view) {
    ctx.globalAlpha = this.baked ? 0 : this.scaled(view);
    if (!ctx.globalAlpha) { ctx.globalAlpha = 1; return; }
    ctx.setLineDash([2, 17]);
    for (const { x, level, wide } of this.signs) line(ctx, '#5fae8e', 4, `M${Math.max(-1501, Math.floor(view.left / 19) * 19)} ${level}H${Math.min(Math.max(1090, x + wide), view.right + 20)}`);
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  // How much of the scale shows: from far away while it digs, and later from a bit closer.
  scaled(view) {
    if (!this.trail || (this.front < 0 && !this.key)) return 0;
    if (this.front <= this.end + 0.4) return view.z <= 0.8 ? 1 : 0;
    return clamp((1.42 - (view.z * 800) / this.size.h) / 0.08, 0, 1);
  }

  // Their words, on top of everything that does not move.
  #words(ctx, view) {
    const shown = this.scaled(view);
    if (!shown) return;
    ctx.textAlign = 'left';
    const from = view.left + (this.camera.side.value * 2) / view.z;
    for (const { x, y, text, size, wide } of this.signs) {
      const small = Math.min(1, 0.88 / view.z); // from close by, no bigger than it needs
      // Whole or not at all. And from too far, the line alone
      const seen = clamp(Math.min(x - from, view.right - x - wide * small) / 20, 0, 1);
      if (!seen || y < view.top - 40 || y > view.bottom + 40 || size * view.z < 11) continue;
      ctx.globalAlpha = seen * shown;
      ctx.font = `800 ${size * small}px ${FONT}`;
      Object.assign(ctx, { strokeStyle: C.soil[this.soil.layerAt(y)], lineWidth: size * small * 0.3, lineJoin: 'round', fillStyle: '#9ad3bb' });
      ctx.strokeText(text, x, y);
      ctx.fillText(text, x, y);
    }
    ctx.globalAlpha = 1;
  }

  // Room for a word next to a chamber: above, or wherever it covers least.
  beside(p, wide, high) {
    const spots = [[0, -p.r * 1.24], [0, p.r * 1.12 + high], [p.r * 1.25 + wide / 2, high * 0.3], [-p.r * 1.25 - wide / 2, high * 0.3], [p.r + wide * 0.4, -p.r * 0.95], [-p.r - wide * 0.4, -p.r * 0.95]];
    const bad = ([dx, dy]) => {
      const [x, y] = [p.x + dx, p.y + dy - high * 0.35];
      let cost = Math.max(0, wide / 2 + 14 - x, x + wide / 2 + 14 - WIDTH) * 3;
      const dug = [0.15, 0.3, 0.5].map((u) => ({ ...this.trail.at(this.end + u), r: u === 0.5 ? 62 : 36 }));
      for (const q of [...this.points, ...dug]) if (q !== p) cost += Math.max(0, q.r * 1.1 + high * 0.5 - Math.hypot(Math.max(0, Math.abs(q.x - x) - wide * 0.4), q.y - y));
      return cost;
    };
    const costs = spots.map(bad);
    const best = spots[costs.indexOf(Math.min(...costs))];
    return { x: p.x + best[0], y: p.y + best[1], align: 'center' };
  }

  #tunnels(ctx, view, colour, wide) {
    if (this.front <= -1 && !this.baking) return;
    const width = wide * this.tight;
    if (this.baking) {
      for (const { b, c, path } of this.trail.pieces.slice(0, this.end + 1)) if (Math.max(b.y, c.y) > view.top - 90 && Math.min(b.y, c.y) < view.bottom + 90) line(ctx, colour, width, path);
      return;
    }
    const whole = Math.min(this.trail.pieces.length, Math.floor(this.front + 1));
    if (this.baked) {
      // All that is left to draw is the piece where the mole is still working
      if (whole > this.end + 1) line(ctx, colour, width, this.trail.pieces[this.end + 1].path);
      const tip = this.trail.partial(this.front);
      if (tip) line(ctx, colour, width, tip);
      return;
    }
    if (this.dug?.whole !== whole) {
      const path = new Path2D();
      for (const p of this.trail.pieces.slice(0, whole)) path.addPath(p.path);
      this.dug = { whole, path };
    }
    if (view.z < 0.8) line(ctx, colour, width, this.dug.path);
    else {
      for (let i = 0; i < whole; i++) {
        const { b, c, path } = this.trail.pieces[i];
        if (Math.max(b.y, c.y) < view.top - 60 || Math.min(b.y, c.y) > view.bottom + 60) continue;
        line(ctx, colour, width, path);
      }
    }
    const partial = this.trail.partial(this.front);
    if (partial) line(ctx, colour, width, partial);
  }

  #others(ctx, view) {
    const { trail2, front2 } = this;
    const w = this.baking ? 1 : this.hole2.value;
    for (const [colour, width] of [[C.glow, 64 * this.tight], [C.sky, 48 * this.tight]]) {
      ctx.fillStyle = colour;
      ctx.fillRect(SECOND.x - (width * w) / 2, -8, width * w, SECOND.y + SECOND.r * 0.42 + 8); // down to where the tunnel starts
      const whole = Math.max(0, Math.min(trail2.pieces.length - 1, Math.floor(front2 + 1)));
      for (let i = 0; i < whole; i++) line(ctx, colour, width, trail2.pieces[i].path);
      const partial = front2 > -1 && front2 < this.other.length - 1 && trail2.partial(front2);
      if (partial) line(ctx, colour, width, partial);
    }
    this.#caves(ctx, view, this.other, true);
  }

  #caves(ctx, view, points, seen = false) {
    const stamps = !this.baking && view.z * this.dpr < 1.25;
    for (const p of points) {
      const k = this.baking ? 1 : p.open?.value ?? 0;
      if (k < 0.02) continue;
      if (this.baked && !this.baking && !seen && p !== this.points.at(-1) && p.lit.value > 0.98 && Math.abs(k - 1) < 0.004) continue;
      const r = p.r * 1.3;
      if (p.x + r < view.left || p.x - r > view.right || p.y + r < view.top || p.y - r > view.bottom) continue;
      const s = (p.r / 100) * k;
      const dim = this.baking || p === this.picked ? 0 : (1 - p.lit.value) * 0.8; // you can still tell what it was
      at(ctx, p.x, p.y, 0, s, s, () => {
        if (stamps && k > 0.98) {
          p.stamp ??= this.#stamp(p, seen);
          ctx.drawImage(p.stamp, -130, -130, 260, 260);
        } else cave(ctx, p, this.#showing(p), seen);
        if (dim > 0.02) { ctx.globalAlpha = dim; hollow(ctx, p); ctx.globalAlpha = 1; }
      });
    }
  }

  // In the stop that is being told, the video plays its three beats.
  #showing(p) {
    if (!this.playing || p.i !== this.reel.at || p !== this.key) return this.pictures[p.post.id];
    return this.reel.frames[Math.floor((this.clock - this.reel.since) / 0.85) % 3];
  }

  #stamp(p, seen) {
    const side = Math.ceil(Math.min(260, p.r * 2.6 * 1.25));
    const c = sheet(side);
    const x = c.getContext('2d');
    x.setTransform(side / 260, 0, 0, side / 260, side / 2, side / 2);
    cave(x, p, this.pictures[p.post.id], seen);
    return dry(c);
  }
}

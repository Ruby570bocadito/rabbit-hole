// The world behind the screen: one canvas, one camera and one clock, with a
// rabbit and a mole in it. burrow.js draws the place itself.

import { C, Spring, at, clamp, fill, line, page } from './ink.js';
import { Mole } from './mole.js';
import { PHONE, Rabbit } from './rabbit.js';

export const RABBIT = 0.5; // the rabbit's size in the world
export const HOME = { x: 236, y: 0 }; // where you were sitting
const FONT = '"Album", "Segoe UI Black", system-ui, sans-serif';

// Where a world is drawn: behind the page, all over the window.
export function newPlace(stage) {
  const place = Object.assign(document.createElement('section'), { className: 'world' });
  stage.prepend(place);
  return place;
}

export class World {
  // `still` is for people who asked for less motion.
  constructor(host, { still = false } = {}) {
    Object.assign(this, { host, still, speed: 1, clock: 0, alive: true, labels: [], crumbs: [], tasks: new Set() });
    this.hidden = 0; // how much of the bottom of the screen the panel covers
    this.shake = 0;
    this.showPhone = false; // at first the page itself is the phone
    this.flip = 1;
    this.canvas = Object.assign(document.createElement('canvas'), { className: 'ground' });
    this.ctx = this.canvas.getContext('2d', { alpha: false });
    host.prepend(this.canvas);
    host.world = this; // for tests and cameras
    this.leaving = new AbortController();
    const on = (type, fn, capture = false) => addEventListener(type, fn, { signal: this.leaving.signal, capture });
    on('resize', () => this.#measure());
    on('pointerdown', (e) => this.#touch(e), true);
    on('pointermove', (e) => { if (e.pointerType !== 'touch') this.#lean(e.clientX / innerWidth, e.clientY / innerHeight); });

    this.rabbit = new Rabbit();
    this.mole = new Mole();
    this.#measure();
    const calm = (v) => new Spring(v, 40, 12.6);
    this.camera = { x: calm(HOME.x), y: calm(0), w: calm(Math.log(300)), ay: calm(0.5), side: calm(0) };
    this.tilt = { x: new Spring(0, 34, 11), y: new Spring(0, 34, 11) }; // where you lean to look, from -1 to 1
    this.you = { x: HOME.x, y: HOME.y + 2, vy: 0, where: 'grass', spin: 0 };
    this.den = { rise: new Spring(0, 60, 11), x: 0, y: 0, s: 0.5 }; // where the mole is, and how much of it shows
    this.dark = new Spring(0, 30, 11);
    this.light = new Spring(30, 60, 10); // how far a phone reaches in the dark
    this.last = performance.now();
    this.frame = requestAnimationFrame((now) => this.#loop(now));
  }

  // Every spring the loop has to move. A place adds its own, and draws itself in paint().
  moving() { return [...Object.values(this.camera), ...(this.frozen ? [] : Object.values(this.tilt)), this.den.rise, this.dark, this.light]; }

  // The mouse says where you lean. Until there is one, you sway a little by yourself.
  #lean(x, y) {
    if (this.still || this.frozen) return;
    this.mouse ||= x !== undefined;
    this.tilt.x.target = this.mouse ? clamp(x * 2 - 1, -1, 1) : Math.sin(this.clock * 0.23) * 0.6;
    this.tilt.y.target = this.mouse ? clamp(y * 2 - 1, -1, 1) : Math.sin(this.clock * 0.17 + 1) * 0.5;
  }

  #measure() {
    const box = this.host.getBoundingClientRect();
    const wide = innerWidth;
    const high = innerHeight;
    this.size = { w: box.width, h: box.height, left: box.left, top: box.top, wide, high };
    this.rabbit.aspect = box.height / box.width;
    this.dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(4.2e6 / (wide * high)));
    Object.assign(this.canvas.style, { left: `${-box.left}px`, top: `${-box.top}px`, width: `${wide}px`, height: `${high}px` });
    this.canvas.width = Math.round(wide * this.dpr);
    this.canvas.height = Math.round(high * this.dpr);
    this.drawn = false;
    this.garden?.grow();
    if (this.framing) this.look(this.framing, 90);
  }

  /* ---- Camera and time ---- */

  // `w` is how much ground fits across the screen; `ay` where the middle goes, 0 top, 1 bottom.
  // `beside` is how it looks when the words go at one side, on a wide window, and there is room to come closer.
  // A view that has to measure something comes as a function. If the window changes, it is asked again
  look(framing, force = 40) {
    this.framing = framing;
    const { beside, ...view } = typeof framing === 'function' ? framing() : framing;
    const { x, y, w, ay } = beside && this.beside ? { ...view, ...beside } : view;
    const to = { x, y, ay, w: w && Math.log(w) };
    for (const [k, v] of Object.entries(to)) {
      if (v === undefined) continue;
      const s = this.camera[k];
      Object.assign(s, { target: v, force, brake: 2 * Math.sqrt(force) });
      if (this.still) s.set(v);
    }
  }

  cut(view) {
    this.look(view);
    for (const k of ['x', 'y', 'w', 'ay']) this.camera[k].set(this.camera[k].target);
  }

  // On a wide window the text opens at one side, and the picture moves over.
  get split() { return this.size.wide >= 900 && this.size.wide > this.size.high; }
  get wide() { return this.size.wide > this.size.high; }
  get beside() { return this.size.wide >= 900 && this.size.wide >= this.size.high * 1.5; }

  aside(px) {
    const { side } = this.camera;
    side.target = px / 2;
    if (this.still) side.set(side.target);
  }

  // What the camera is looking at right now.
  get looking() {
    const { x, y, w, ay } = this.camera;
    return { x: x.value, y: y.value, w: Math.exp(w.value), ay: ay.value };
  }

  // Resolves inside the loop, so nothing is ever out of step with the picture.
  until(done, limit = 9000) {
    return new Promise((resolve) => { this.tasks.add({ left: limit, done, resolve }); });
  }

  tween(ms, draw) {
    if (this.still) { draw(1); return this.until(() => true); }
    let t = 0;
    return this.until((dt) => { t = Math.min(1, t + dt / ms); draw(t); return t >= 1; }, Infinity);
  }

  #loop(now) {
    if (!this.alive) return;
    this.frame = requestAnimationFrame((t) => this.#loop(t)); // first of all: one bad frame may not stop the world
    // On a slow computer there are fewer pictures, but the story isn't any slower
    let left = Math.min(0.25, (now - this.last) / 1000) * this.speed;
    this.last = now;
    if (this.frozen && this.drawn) return; // nothing at all moves on the whole page
    do { this.#step(Math.min(0.05, left)); left -= 0.05; } while (left > 0.001);
    // With the camera still, only ears and eyes move: half the frames are enough
    const { x, y, w, ay, side } = this.camera;
    const span = Math.exp(w.value);
    const quiet = Math.abs(side.target - side.value) < 0.2 && !this.shake && !this.crumbs.length && !this.onFrame && Math.abs(x.target - x.value) + Math.abs(y.target - y.value) < span * 0.001 && Math.abs(w.target - w.value) < 0.001 && Math.abs(ay.target - ay.value) < 0.001;
    this.quiet = quiet;
    this.skip = quiet && Math.abs(this.tilt.x.speed) + Math.abs(this.tilt.y.speed) < 0.3 && !this.skip;
    if (!this.skip) this.#draw();
    this.onFrame?.(this);
  }

  #step(dt) {
    if (!this.still) this.clock += dt;
    if (!this.mouse) this.#lean();
    for (const task of [...this.tasks]) {
      task.left -= dt * 1000;
      let over = true; // an animation that breaks is over, and the story goes on
      try { over = task.done(dt * 1000); } catch (e) { console.error(e); }
      if (over || task.left <= 0) { this.tasks.delete(task); task.resolve(); }
    }
    for (const s of this.moving()) {
      if (this.still) s.set(s.target);
      else { s.step(dt); if (Math.abs(s.target - s.value) < 1e-4 && Math.abs(s.speed) < 1e-4) s.set(s.target); }
    }
    if (this.still) { this.rabbit.settle(); this.mole.settle(); } else { this.rabbit.step(dt); this.mole.step(dt); }
    this.shake = Math.max(0, this.shake - dt * 2.4);
    for (const c of this.crumbs) { c.vy += 620 * dt * c.g; c.x += c.vx * dt; c.y += c.vy * dt; c.turn += c.spin * dt; c.life -= dt; if (c.y > c.floor) { c.y = c.floor; c.vy *= -0.3; c.vx *= 0.5; c.spin *= 0.4; } }
    if (this.crumbs.length) this.crumbs = this.crumbs.filter((c) => c.life > 0);
  }

  burst(x, y, n, { colours = [C.soil[0], C.soil[1], C.tunnel], push = 110, up = 120, size = 5, g = 1, floor = Infinity } = {}) {
    if (this.still) return;
    for (let i = 0; i < n && this.crumbs.length < 130; i++) {
      this.crumbs.push({ x: x + (Math.random() - 0.5) * 20, y: y + (Math.random() - 0.5) * 12, vx: (Math.random() - 0.5) * push * 2, vy: -Math.random() * up, r: size * (0.4 + Math.random()), turn: Math.random() * 6, spin: (Math.random() - 0.5) * 12, colour: colours[i % colours.length], life: 0.7 + Math.random() * 0.7, g, floor });
    }
  }

  /* ---- Touch ---- */

  #here(e) { return [e.clientX - this.size.left, e.clientY - this.size.top]; }

  // Two animals that notice when you touch them. `poked` tells the others that this touch was theirs.
  #touch(e) {
    this.poked = !e.target.closest?.('.panel, .dots, .keep, .says button, .paper, .corner, .tongues') && this.poke(...this.#here(e));
  }

  // The mole sneezes. The rabbit moves an ear and goes on with its things.
  poke(px, py) {
    if (!this.view || (this.dark.value > 0.9 && this.light.value < 60)) return false;
    const { x, y } = this.toWorld(px, py);
    const { den, you, mole, rabbit } = this;
    const reach = 26 / this.view.z; // a finger
    if (this.others?.(x, y, reach)) return true;
    if (den.rise.value > 0.6 && Math.hypot(x - den.x - mole.n.noseX.value * 12 * den.s, y - den.y + 102 * den.s) < 40 * den.s + reach) {
      mole.kick({ noseY: -26, mouth: 16, daisy: 420, lean: 70 });
      this.burst(den.x, den.y - 92 * den.s, 5, { colours: [C.cream], size: 1.6, push: 60, up: 50 });
      navigator.vibrate?.([12, 40, 30]);
      return true;
    }
    if (Math.abs(x - you.x) < 15 + reach * 0.5 && y < you.y + 6 && y > you.y - 66 - reach * 0.5) {
      rabbit.kick({ rt: -520, lt: 160, squash: 2.6 });
      navigator.vibrate?.(9);
      return true;
    }
    return false;
  }

  toWorld(px, py) {
    const { z, ox, oy } = this.view;
    return { x: (px + this.size.left - ox) / z, y: (py + this.size.top - oy) / z };
  }

  toScreen(x, y) {
    const { z, ox, oy } = this.view;
    return { x: x * z + ox - this.size.left, y: y * z + oy - this.size.top, z };
  }

  // Where the phone's screen is, for the camera and in pixels of the stage.
  get phone() { return { x: this.you.x + PHONE.x * RABBIT, y: this.you.y + PHONE.y * RABBIT, w: PHONE.w * RABBIT }; }

  phoneBox() {
    if (!this.view) return null;
    const { x, y, w } = this.phone;
    return { ...this.toScreen(x, y), w: w * this.view.z };
  }

  destroy() {
    this.alive = false;
    cancelAnimationFrame(this.frame);
    this.leaving.abort();
    this.host.remove();
  }

  /* ---- Drawing ---- */

  #draw() {
    this.drawn = true;
    const { ctx, dpr, size, camera } = this;
    const z = size.w / Math.exp(camera.w.value);
    const j = this.shake * 7;
    const ox = size.left + size.w / 2 + camera.side.value - camera.x.value * z + Math.sin(this.clock * 61) * j;
    const oy = size.top + size.h * camera.ay.value - camera.y.value * z + Math.cos(this.clock * 53) * j;
    const low = size.high - this.hidden; // nothing to draw under the panel
    const view = { z, ox, oy, left: -ox / z, top: -oy / z, right: (size.wide - ox) / z, bottom: (low - oy) / z };
    this.view = view;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = view.top > 0 ? C.soil[this.soil.layerAt(view.bottom)] : C.sky;
    ctx.fillRect(0, 0, size.wide, low);
    ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * ox, dpr * oy);
    this.paint(ctx, view);
    this.#words(ctx, view);
    for (const c of this.crumbs) at(ctx, c.x, c.y, c.turn * 57, 1, 1, () => { ctx.fillStyle = c.colour; ctx.beginPath(); ctx.moveTo(-c.r, -c.r * 0.6); ctx.lineTo(c.r * 0.7, -c.r); ctx.lineTo(c.r, c.r * 0.5); ctx.lineTo(-c.r * 0.4, c.r); ctx.fill(); });
    this.#night(ctx, view);
  }

  // The first time that a phone paints each kind of thing it has to get ready for it, and you see a jerk. So all of it is
  // painted here once, on a sheet that nobody sees, while the first picture is still. `scenes` put things in their place
  async rehearse(scenes) {
    const sheet = page(this.canvas.width, this.canvas.height);
    const hidden = sheet.getContext('2d', { alpha: false });
    for (const scene of scenes) {
      do await new Promise((resolve) => { setTimeout(resolve, 60); }); while (!this.drawn); // first, the one that you see
      if (!this.frozen || !this.alive) return;
      const { ctx, view, you } = this;
      const springs = this.moving().map((s) => [s, s.value, s.target, s.speed]);
      Object.assign(this, { ctx: hidden, you: { ...you } });
      const undo = scene();
      try { this.#draw(); } finally {
        Object.assign(this, { ctx, view, you });
        for (const [s, value, target, speed] of springs) Object.assign(s, { value, target, speed });
        undo?.();
      }
      createImageBitmap(sheet, 0, 0, 1, 1).then((b) => b.close(), () => {}); // now it is really painted
    }
  }

  drawYou(ctx) {
    const { you } = this;
    // Seen from far away it grows a little: it must never get lost
    const s = RABBIT * (!this.view || this.view.z > 0.7 ? 1 : clamp(0.62 / this.view.z, 1, 1.75));
    at(ctx, you.x, you.y, you.spin, s, s, () => this.rabbit.draw(ctx, { phone: this.showPhone, turn: this.flip }));
  }

  // Words pinned to the ground, each with its arrow.
  #words(ctx, view) {
    const start = view.left + (this.camera.side.value * 2) / view.z; // where the text at the side ends
    for (const l of this.labels) {
      const { x, y, text, size, colour, arrow, pop } = l;
      const k = pop.step(1 / 60);
      if (this.still) pop.set(1);
      // Whole or not at all: off screen or too small to read, it stays out
      if (y - size < view.top || y > view.bottom || !(size * view.z >= 13)) continue;
      // Drawn again when the camera comes closer, or it would look blurred
      if (!(l.tag?.scale >= view.z * this.dpr)) l.tag = this.#tag(text, size, colour, l.back, view.z * this.dpr * 1.3);
      if (x < start || x + (l.tag.wide - size * 0.5) * k > view.right) continue;
      at(ctx, x, y, -4, k, k, () => {
        const { picture, wide, high } = l.tag;
        ctx.drawImage(picture, -size * 0.3, -size * 1.05, wide, high);
        if (arrow) line(ctx, colour, size * 0.11, arrow);
      });
    }
  }

  // A word with a thick edge, ready to stamp.
  #tag(text, size, colour, back, scale) {
    const font = `800 ${size}px ${FONT}`;
    this.ctx.font = font;
    const wide = this.ctx.measureText(text).width + size * 0.6;
    const high = size * 1.6;
    const c = page(Math.ceil(wide * scale), Math.ceil(high * scale)); // the page knows our letters
    const x = c.getContext('2d');
    x.scale(scale, scale);
    Object.assign(x, { font, lineJoin: 'round', strokeStyle: back, lineWidth: size * 0.26, fillStyle: colour });
    x.strokeText(text, size * 0.3, size * 1.05);
    x.fillText(text, size * 0.3, size * 1.05);
    return { picture: c, wide, high, scale };
  }

  label(l) {
    const one = { ...l, pop: new Spring(this.still ? 1 : 0, 260, 14) };
    one.pop.target = 1;
    this.labels.push(one);
    return () => { this.labels = this.labels.filter((x) => x !== one); };
  }

  // Darkness with a hole in it: the only lamp down here is a phone.
  #night(ctx, view) {
    const d = this.dark.value;
    if (d < 0.01) return;
    const { x, y } = this.spot ?? { x: this.you.x, y: this.you.y - 14 }; // around you, or around something else
    const r = Math.max(0, this.light.value + (this.still ? 0 : Math.sin(this.clock * 7) * 0.7));
    for (const [radius, strength] of [[r * 1.36, 0.62], [r, 0.8]]) {
      ctx.globalAlpha = d * strength;
      ctx.fillStyle = C.night;
      ctx.beginPath();
      ctx.rect(view.left - 5, view.top - 5, view.right - view.left + 10, view.bottom - view.top + 10);
      ctx.arc(x, y, radius, 0, Math.PI * 2, true);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

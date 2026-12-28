// The world behind the screen: one canvas, one camera and one clock, with a
// rabbit and a mole in it. The way down (burrow.js) and the way out (well.js)
// are two places of this world.

import { C, Spring, at, clamp, fill, line, page } from './ink.js';
import { CAVES } from './cave.js';
import { Mole } from './mole.js';
import { PHONE, Rabbit } from './rabbit.js';
import { picture } from './videos.js';

export const RABBIT = 0.4; // its size in the world
export const HOME = { x: 236, y: 0 }; // where you were sitting
export const FONT = '"Album", "Segoe UI Black", system-ui, sans-serif';

// Where a world is drawn: behind the page, all over the window.
export function newPlace(stage) {
  const place = Object.assign(document.createElement('section'), { className: 'world' });
  stage.prepend(place);
  return place;
}

export const breathe = () => new Promise((resolve) => { setTimeout(resolve, 12); });

export class World {
  constructor(host, copy, { still = false } = {}) {
    Object.assign(this, { host, copy, still, speed: 1, clock: 0, alive: true, points: [], labels: [], crumbs: [], pictures: {}, tasks: new Set() });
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
    on('pointerdown', (e) => this.#watch(e));
    on('pointermove', (e) => this.#watch(e));

    this.rabbit = new Rabbit();
    this.mole = new Mole();
    this.#measure();
    const calm = (v) => new Spring(v, 40, 12.6);
    this.camera = { x: calm(HOME.x), y: calm(0), w: calm(Math.log(300)), ay: calm(0.5), side: calm(0) };
    this.you = { x: HOME.x, y: HOME.y + 2, vy: 0, where: 'grass', spin: 0 };
    this.den = { rise: new Spring(0, 60, 11), x: 0, y: 0, s: 0.5 }; // where the mole is, and how much of it shows
    this.dark = new Spring(0, 30, 11);
    this.light = new Spring(30, 60, 10); // how far a phone reaches in the dark
    this.dawn = new Spring(0, 20, 9); // the light when somebody can see
    this.last = performance.now();
    this.frame = requestAnimationFrame((now) => this.#loop(now));
  }

  /* ---- What each place fills in ---- */

  moving() { return [...Object.values(this.camera), this.den.rise, this.dark, this.light, this.dawn]; }
  live() {} // one tick of what only happens here
  get calm() { return true; }
  paint() {}

  // One still frame of each video, a few at a time so that nothing stops.
  async develop(posts) {
    for (const post of posts) {
      if (this.pictures[post.id] || !this.alive) continue;
      this.pictures[post.id] = await picture(post);
      await breathe();
    }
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
  }

  /* ---- Camera and time ---- */

  // `w` is how much ground fits across the screen; `ay` where the middle goes, 0 top, 1 bottom.
  look({ x, y, w, ay }, force = 40) {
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

  arrived(slack = 0.02) {
    const { x, y, w } = this.camera;
    const span = Math.exp(w.value);
    return this.until(() => Math.abs(x.target - x.value) + Math.abs(y.target - y.value) < span * slack && Math.abs(w.target - w.value) < slack);
  }

  #loop(now) {
    if (!this.alive) return;
    this.frame = requestAnimationFrame((t) => this.#loop(t)); // first of all: one bad frame may not stop the world
    const dt = Math.min(0.05, (now - this.last) / 1000) * this.speed;
    this.last = now;
    this.#step(dt);
    // With the camera still, only ears and eyes move: half the frames are enough
    const { x, y, w, ay, side } = this.camera;
    const span = Math.exp(w.value);
    const quiet = this.calm && Math.abs(side.target - side.value) < 0.2 && !this.shake && !this.crumbs.length && !this.onFrame && Math.abs(x.target - x.value) + Math.abs(y.target - y.value) < span * 0.001 && Math.abs(w.target - w.value) < 0.001 && Math.abs(ay.target - ay.value) < 0.001;
    this.skip = quiet && !this.skip;
    if (!this.skip) this.#draw();
    this.onFrame?.(this);
  }

  #step(dt) {
    if (!this.still) this.clock += dt;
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
    this.live(dt);
    if (this.still) { this.rabbit.settle(); this.mole.settle(); } else { this.rabbit.step(dt); this.mole.step(dt); }
    this.shake = Math.max(0, this.shake - dt * 2.4);
    for (const c of this.crumbs) { c.vy += 620 * dt * c.g; c.x += c.vx * dt; c.y += c.vy * dt; c.turn += c.spin * dt; c.life -= dt; }
    if (this.crumbs.length) this.crumbs = this.crumbs.filter((c) => c.life > 0);
  }

  burst(x, y, n, { colours = [C.soil[0], C.soil[1], C.tunnel], push = 110, up = 120, size = 5, g = 1 } = {}) {
    if (this.still) return;
    for (let i = 0; i < n && this.crumbs.length < 130; i++) {
      this.crumbs.push({ x: x + (Math.random() - 0.5) * 20, y: y + (Math.random() - 0.5) * 12, vx: (Math.random() - 0.5) * push * 2, vy: -Math.random() * up, r: size * (0.4 + Math.random()), turn: Math.random() * 6, spin: (Math.random() - 0.5) * 12, colour: colours[i % colours.length], life: 0.7 + Math.random() * 0.7, g });
    }
  }

  // The view that shows some chambers in the part of the screen the text leaves free.
  frame4(points, { free = 0.44, pad = 26, top = 0, widest = 0 } = {}) {
    const { w, h, wide } = this.size;
    const room = this.split ? wide - this.camera.side.target * 2 - 70 : Math.min(wide, Math.max(w, h * 1.05));
    const left = Math.min(...points.map((p) => p.x - p.r * 1.16)) - pad;
    const right = Math.max(...points.map((p) => p.x + p.r * 1.16)) + pad;
    const high = Math.min(...points.map((p) => p.y - p.r * 1.16)) - pad - top;
    const low = Math.max(...points.map((p) => p.y + p.r * 1.16)) + pad;
    const tall = h * (1 - free);
    const across = Math.max((right - left) * (w / room), (low - high) * (w / tall), widest * (w / room));
    return { x: (left + right) / 2, y: (high + low) / 2, w: across, ay: (1 - free) / 2 };
  }

  // Both of them on the grass, side by side. Returns where to look.
  outside(x) {
    const { den, you } = this;
    Object.assign(den, { back: true, x: x + 78, y: 10, s: 0.46, floor: null, room: null });
    den.rise.set(0);
    den.rise.target = 1;
    this.mole.n.eyes.target = 1;
    Object.assign(you, { where: 'grass', x, y: 3, spin: 0 });
    this.gazeAt(-0.8, 0.4);
    return { x: x + 58, y: -40, w: 204 };
  }

  /* ---- Touch ---- */

  // Real buttons, invisible, over the drawing: fingers, keyboards and screen readers use them.
  buttons(onTap) {
    this.rooms?.remove();
    const box = document.createElement('div');
    box.className = 'rooms';
    this.points.forEach((p, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `room${p.lies ? ' lies' : ''}`;
      b.setAttribute('aria-label', `${i + 1}. ${p.post.beats[0]}`);
      const r = p.r + 12; // a finger is wider than it looks
      Object.assign(b.style, { left: `${p.x - r}px`, top: `${p.y - r}px`, width: `${r * 2}px`, height: `${r * 2}px` });
      b.addEventListener('click', (e) => { if (e.detail === 0 || !this.dragged) onTap(p); });
      b.addEventListener('focus', () => { this.ring = b.matches(':focus-visible') ? p : null; if (this.ring) this.visit?.(i); });
      b.addEventListener('blur', () => { if (this.ring === p) this.ring = null; });
      box.append(b);
    });
    this.host.append(box);
    this.rooms = box;
  }

  // The chamber under a finger, or right beside it.
  close(px, py) {
    const { x, y } = this.toWorld(px, py);
    let best = null;
    let least = 28 / this.view.z;
    for (const p of this.points) {
      const d = Math.hypot(p.x - x, p.y - y) - p.r;
      if (d < least) { least = d; best = p; }
    }
    return best;
  }

  #here(e) { return [e.clientX - this.size.left, e.clientY - this.size.top]; }

  // Two animals that notice when you touch them. `poked` tells the others that this touch was theirs.
  #touch(e) {
    this.poked = !e.target.closest?.('.panel, .room, .feed') && this.poke(...this.#here(e));
  }

  // The mole sneezes. The rabbit moves an ear and goes on with its things.
  poke(px, py) {
    if (!this.view || !this.soil || (this.dark.value > 0.9 && this.light.value < 60)) return false;
    const { x, y } = this.toWorld(px, py);
    const { den, you, mole, rabbit } = this;
    const reach = 26 / this.view.z; // a finger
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

  // Once it can see, the mole looks at your finger, and then back at the rabbit (`gaze`).
  #watch(e) {
    if (!this.gaze || !this.view || this.den.rise.value < 0.6) return;
    const { x, y } = this.toWorld(...this.#here(e));
    const { n } = this.mole;
    n.lookX.target = clamp((x - this.den.x) / 70, -1, 1);
    n.lookY.target = clamp((y - this.den.y + 150 * this.den.s) / 70, -1, 1);
    clearTimeout(this.away);
    this.away = setTimeout(() => { if (this.gaze) this.gazeAt(...this.gaze); }, 1500);
  }

  gazeAt(x, y) {
    this.gaze = [x, y];
    [this.mole.n.lookX.target, this.mole.n.lookY.target] = this.gaze;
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
    const { ctx, dpr, size, camera } = this;
    const z = size.w / Math.exp(camera.w.value);
    const j = this.shake * 7;
    const ox = size.left + size.w / 2 + camera.side.value - camera.x.value * z + Math.sin(this.clock * 61) * j;
    const oy = size.top + size.h * camera.ay.value - camera.y.value * z + Math.cos(this.clock * 53) * j;
    const low = size.high - this.hidden; // nothing to draw under the panel
    const view = { z, ox, oy, left: -ox / z, top: -oy / z, right: (size.wide - ox) / z, bottom: (low - oy) / z };
    this.view = view;
    if (this.rooms && !this.rooms.hidden) {
      const place = `translate(${(ox - size.left).toFixed(1)}px, ${(oy - size.top).toFixed(1)}px) scale(${z.toFixed(4)})`;
      if (place !== this.place) this.rooms.style.transform = this.place = place;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = view.top > 0 ? C.soil[this.soil?.layerAt(view.bottom) ?? 0] : C.sky;
    ctx.fillRect(0, 0, size.wide, low);
    ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * ox, dpr * oy);
    if (!this.soil) { this.drawYou(ctx); return; }
    this.paint(ctx, view);
    this.#marks(ctx, view);
    for (const c of this.crumbs) at(ctx, c.x, c.y, c.turn * 57, 1, 1, () => { ctx.fillStyle = c.colour; ctx.beginPath(); ctx.moveTo(-c.r, -c.r * 0.6); ctx.lineTo(c.r * 0.7, -c.r); ctx.lineTo(c.r, c.r * 0.5); ctx.lineTo(-c.r * 0.4, c.r); ctx.fill(); });
    this.#night(ctx, view);
  }

  drawMole(ctx) {
    const { rise, x, y, s, room, floor } = this.den;
    if (rise.value < 0.01) return;
    ctx.save();
    // Inside its room, whatever sticks out belongs to the ground
    if (room) { const box = new Path2D(); box.addPath(CAVES[room.k].room, new DOMMatrix([room.r / 100, 0, 0, room.r / 100, room.x, room.y])); box.rect(room.x - 400, room.y - 500, 800, 512); ctx.clip(box); }
    const sunk = (1 - rise.value) * 150 * s * 1.7;
    const hands = () => { if (rise.value > 0.3) at(ctx, x, y + sunk, 0, s, s, () => this.mole.hands(ctx)); };
    at(ctx, x, y + sunk, 0, s, s, () => this.mole.body(ctx));
    if (!rise.target) hands(); // going away, it lets go of the floor
    // The floor it leans on
    if (floor) fill(ctx, floor.colour, new Path2D(`M${x - 118} ${floor.y + 60}V${floor.y + 5}Q${x - 74} ${floor.y - 5} ${x - 30} ${floor.y + 3}T${x + 50} ${floor.y - 1}T${x + 118} ${floor.y + 3}V${floor.y + 60}Z`));
    ctx.restore();
    if (rise.target) hands();
  }

  drawYou(ctx) {
    const { you } = this;
    // Seen from far away it grows a little: it must never get lost
    const s = RABBIT * (!this.view || this.view.z > 0.7 ? 1 : clamp(0.62 / this.view.z, 1, 1.75));
    at(ctx, you.x, you.y, you.spin, s, s, () => this.rabbit.draw(ctx, { phone: this.showPhone, turn: this.flip }));
  }

  #marks(ctx, view) {
    const { key, ring, picked } = this;
    const halo = (p, colour, width) => at(ctx, p.x, p.y, 0, p.r / 100, p.r / 100, () => line(ctx, colour, width, p.lies ? p.shape.gum : p.shape.halo));
    if (picked) halo(picked, C.cream, 9);
    if (ring) halo(ring, '#ffffff', 11);
    if (key && !this.quietKey && !this.tally) halo(key, '#ffffff', 8 + Math.sin(this.clock * 5) * 3);
    if (this.tally) {
      // The seconds you stayed, going around the chamber like a clock
      const { p, share } = this.tally;
      const slice = new Path2D(`M${p.x} ${p.y}`);
      slice.arc(p.x, p.y, p.r * 2, -Math.PI / 2, -Math.PI / 2 + Math.max(0.001, share) * Math.PI * 1.999);
      ctx.save();
      if (share < 1) ctx.clip(slice);
      halo(p, '#ffffff', 13);
      ctx.restore();
    }
    const start = view.left + (this.camera.side.value * 2) / view.z; // where the text at the side ends
    for (const l of this.labels) {
      const { x, y, text, size = 40, colour = '#ffffff', arrow, align = 'left', pop } = l;
      let k = pop.step(1 / 60);
      if (this.still) pop.set(1);
      if (y - size < view.top || y > view.bottom) continue; // half a word is worse than none, here and below
      // From far away a word grows to stay readable, or steps aside.
      if (size * view.z < 13) { if (!l.keep) continue; k *= 16 / (size * view.z); }
      // Drawn again when the camera comes closer, or it would look blurred
      if (!(l.tag?.scale >= view.z * this.dpr)) l.tag = this.#tag(text, size, colour, l.back ?? C.tunnelDark, view.z * this.dpr * 1.3);
      if (x - (align === 'center' ? l.tag.wide / 2 : 0) * k < start || x + (align === 'center' ? l.tag.wide / 2 : l.tag.wide - size * 0.5) * k > view.right) continue;
      at(ctx, x, y, l.turn ?? -4, k, k, () => {
        const { picture: word, wide, high } = l.tag;
        ctx.drawImage(word, align === 'center' ? -wide / 2 : -size * 0.3, -size * 1.05, wide, high);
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
    const x = this.you.x;
    const y = this.you.y - 14;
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

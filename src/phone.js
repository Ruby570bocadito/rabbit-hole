// In and out of the phone. The page you are looking at is the screen in the rabbit's
// hands: the camera can leave it, and later it can go back in.

import { clamp, ease, mix } from './ink.js';

// Big words that come in one at a time.
export function shout(h, text) {
  h.textContent = text;
  h.classList.remove('in');
  void h.offsetWidth;
  if (text) h.classList.add('in');
}

export class Phone {
  // `screen` is the page. From now on it stays stuck to the phone in the drawing.
  constructor(world, screen, turned = 0) {
    Object.assign(this, { world, screen, turned }); // turned: 0 shows the screen, 1 the back
    world.rabbit.ready = true; // its paws are where the phone will be
    world.onFrame = () => this.#hold();
  }

  #hold() {
    const { world, screen, turned } = this;
    const p = world.phoneBox();
    if (!p) return;
    const { w, h } = world.size;
    const flat = Math.cos(turned * Math.PI);
    const s = p.w / w;
    screen.style.transform = `translate(${p.x - w / 2}px, ${p.y - h / 2}px) scale(${s * Math.max(0.001, flat)}, ${s})`;
    screen.style.visibility = flat > 0 ? '' : 'hidden';
    world.showPhone = flat <= 0;
    world.flip = Math.abs(flat);
  }

  // The camera inside the screen, where the page fills everything.
  inside() {
    this.world.cut({ ...this.world.phone, ay: 0.5 });
    this.world.host.classList.add('narrow');
  }

  // The edge of the phone shows, and something with fur behind it.
  peek() {
    const { x, y, w } = this.world.phone;
    this.screen.classList.add('phone');
    this.world.host.classList.add('widening');
    this.world.look({ x, y, w: w * 1.22 }, 9);
  }

  // The camera backs away to `view` while the phone turns its back on you.
  async leave({ beside, ...view }, ms = 1500) {
    const { world, screen } = this;
    if (beside && world.beside) Object.assign(view, beside);
    const from = world.looking;
    screen.classList.add('phone');
    world.host.classList.add('widening');
    await world.tween(ms, (t) => {
      const k = ease(t);
      world.cut({ x: mix(from.x, view.x, k), y: mix(from.y, view.y, k), w: from.w * (view.w / from.w) ** k, ay: mix(from.ay, view.ay, k) });
      this.turned = ease(clamp((t - 0.3) / 0.6, 0, 1));
    });
    world.onFrame = null;
    world.showPhone = true;
    world.flip = 1;
    world.host.classList.remove('narrow');
    world.rabbit.ready = false;
    if (this.kept) world.rabbit.paper = this.kept;
    screen.remove();
  }

  // And back in: the phone turns around and the page is there again.
  async enter(ms = 1300) {
    const { world, screen } = this;
    this.kept = world.rabbit.paper; // it puts its paper away meanwhile
    world.rabbit.paper = null;
    const from = world.looking;
    const { side } = world.camera;
    const shifted = side.value;
    screen.classList.add('phone');
    await world.tween(ms, (t) => {
      side.set(shifted * (1 - ease(t)));
      const to = world.phone;
      const w = from.w * (to.w / from.w) ** ease(t);
      const k = (w - to.w) / (from.w - to.w); // the phone stays put while it grows
      world.cut({ x: mix(to.x, from.x, k), y: mix(to.y, from.y, k), w, ay: mix(0.5, from.ay, k) });
      this.turned = 1 - ease(clamp((t - 0.08) / 0.5, 0, 1));
    });
    world.onFrame = null;
    Object.assign(screen.style, { transform: '', visibility: '' });
    screen.classList.remove('phone');
    world.rabbit.ready = false;
  }
}

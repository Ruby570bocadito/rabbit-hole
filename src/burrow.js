// The burrow: your visit drawn as a tunnel in the ground.
//   left to right  the order of the posts
//   depth          how many of your last ten posts were misleading
//   each chamber   one post; the wider it is, the longer you stayed

import { misleads } from './posts.js';
import { drawing } from './scenes.js';
import { seededRandom } from './belief.js';
import { SMALL_MOLE } from './mole.js';

const WIDTH = 1000;
const GROUND = 170;
const MARGIN = 84;
const FLOOR = 1290; // where the tunnel would be if every post misled
const RECENT = 10; // the same ten posts that the numbers on screen talk about

const NS = 'http://www.w3.org/2000/svg';
const make = (tag, attributes = {}, inner = '') => {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attributes)) el.setAttribute(k, v);
  el.innerHTML = inner;
  return el;
};
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const levelY = (share) => GROUND + 76 + share * (FLOOR - GROUND - 76);

export function plot(path) {
  const gap = (WIDTH - MARGIN * 2) / Math.max(1, path.length - 1);
  const points = path.map((step, i) => {
    const lies = misleads(step.post);
    const share = path.slice(Math.max(0, i + 1 - RECENT), i + 1).filter((s) => misleads(s.post)).length / RECENT;
    const r = 11 + 2.8 * Math.min(step.seconds, 8);
    const x = MARGIN + i * gap;
    return { ...step, i, x, r, lies, share, level: levelY(share) };
  });
  // The tunnel runs smoothly between levels; each chamber hangs just above or below it.
  return points.map((p, i) => {
    const before = points[i - 1] ?? p;
    const after = points[i + 1] ?? p;
    const y = (before.level + 2 * p.level + after.level) / 4;
    return { ...p, y, cy: y + (i % 2 ? 1 : -1) * (p.r * 0.7 + 13) };
  });
}

function curve(points) {
  const p = [{ x: MARGIN - 44, y: GROUND - 8 }, { x: MARGIN - 34, y: GROUND + 40 }, ...points];
  let d = `M${p[0].x} ${p[0].y}`;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, e] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]];
    d += `C${b.x + (c.x - a.x) / 6} ${b.y + (c.y - a.y) / 6} ${c.x - (e.x - b.x) / 6} ${c.y - (e.y - b.y) / 6} ${c.x} ${c.y}`;
  }
  return d;
}

const wave = (y, seed, size = 12) => {
  const random = seededRandom(seed);
  let d = `M-900 ${y}`;
  for (let x = -900; x < 1900; x += 140) d += `q70 ${(random() - 0.5) * size * 4} 140 0`;
  return `${d}V3200H-900z`;
};

function ground(levels) {
  const random = seededRandom(11);
  const between = (a, b) => a + random() * (b - a);
  const stones = Array.from({ length: 70 }, () => {
    const y = between(GROUND + 50, 1900);
    const r = between(5, 20);
    return `<ellipse cx="${between(-500, 1500)}" cy="${y}" rx="${r * 1.5}" ry="${r}" transform-origin="center" fill="#000" opacity="${y > 900 ? 0.22 : 0.13}"/>`;
  }).join('');
  const grass = Array.from({ length: 90 }, (_, i) => {
    const x = -500 + i * 23 + between(-6, 6);
    return `<path d="M${x} ${GROUND + 6}l${between(-9, 2)} ${between(-30, -14)} ${between(6, 10)} ${between(16, 24)}z" fill="#5f9d4f"/>`;
  }).join('');
  const line = (share, text) => {
    const y = levelY(share);
    return `<path d="M-900 ${y}H1900" stroke="#fff4dc" stroke-width="2.500" stroke-dasharray="3 15" stroke-linecap="round" opacity=".5"/><text class="level" x="30" y="${y - 14}">${text}</text>`;
  };
  return `
    <rect x="-900" y="-1600" width="2800" height="${1600 + GROUND + 20}" fill="var(--sky)"/>
    <circle cx="850" cy="70" r="44" fill="#ffd36b"/>
    <path d="${wave(GROUND, 2, 5)}" fill="var(--soil-1)"/>
    <path d="${wave(levelY(0.25), 3)}" fill="var(--soil-2)"/>
    <path d="${wave(levelY(0.5), 4)}" fill="var(--soil-3)"/>
    <path d="${wave(levelY(0.75), 5)}" fill="var(--soil-4)"/>
    ${stones}
    <path d="M-900 ${GROUND + 5}H1900" stroke="#5f9d4f" stroke-width="17"/>${grass}
    <g fill="none" stroke="#fff4dc" opacity=".3" stroke-width="7" stroke-linecap="round"><path d="M640 1190q34-34 68 0t0 62-52-6 14-40 24 14"/><path d="M180 1010l60 22M186 996a9 9 0 1 0-10 14M246 1022a9 9 0 1 1 4 17"/></g>
    ${line(0.5, levels[1])}${line(1, levels[2])}`;
}

export class Burrow {
  constructor(svg, path, copy) {
    this.svg = svg;
    this.copy = copy;
    this.points = plot(path);
    this.speed = 1;
    this.alive = true;
    svg.innerHTML = '';
    svg.append(make('g', {}, ground(copy.levels)));

    const d = curve(this.points);
    this.tunnel = make('path', { d, class: 'tunnel' });
    svg.append(this.tunnel);
    this.length = this.tunnel.getTotalLength();
    this.tunnel.style.strokeDasharray = `${this.length} ${this.length}`;
    this.tunnel.style.strokeDashoffset = this.length;
    this.stops = this.#measure();

    this.rooms = this.points.map((p) => this.#room(p));
    svg.append(...this.rooms);
    svg.append(make('g', { transform: `translate(${MARGIN - 78} ${GROUND - 88})` }, `<rect width="52" height="88" rx="10" fill="#1c1a27"/><rect x="5" y="8" width="42" height="68" rx="4" fill="#8fc7e8"/><text class="you" x="26" y="52">${copy.you}</text>`));
    this.digger = make('g', {}, SMALL_MOLE);
    svg.append(this.digger);
    this.#moveDigger(0);
    this.look({ x: 210, y: GROUND + 190, w: 470 });
  }

  look({ x, y, w }) {
    const box = this.svg.getBoundingClientRect();
    const h = w * (box.height / Math.max(1, box.width) || 2);
    this.camera = { x, y, w };
    this.svg.setAttribute('viewBox', `${x - w / 2} ${y - h / 2} ${w} ${h}`);
  }

  fly(to, ms = 1200) {
    const from = { ...this.camera };
    const flight = (this.flight = (this.flight ?? 0) + 1);
    return this.#animate(ms, (t) => {
      if (flight !== this.flight) return; // a newer flight took the camera
      const k = ease(t);
      this.look({ x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, w: from.w * (to.w / from.w) ** k });
    });
  }

  // Digs from one post to another. The camera trails behind the mole.
  async dig(from, to, onStep = () => {}) {
    const start = from < 0 ? 0 : this.stops[from];
    const end = this.stops[to];
    let opened = from;
    await this.#animate((to - from) * 250, (t) => {
      const at = start + (end - start) * t;
      this.tunnel.style.strokeDashoffset = this.length - at;
      const p = this.#moveDigger(at);
      const c = this.camera;
      this.look({ x: c.x + (p.x - c.x) * 0.09, y: c.y + (p.y + 130 - c.y) * 0.09, w: c.w + (470 - c.w) * 0.05 });
      while (opened < to && this.stops[opened + 1] <= at + 1) {
        opened += 1;
        this.rooms[opened].classList.add('open');
        onStep(opened);
      }
    });
  }

  focus(i) {
    const p = this.points[i];
    this.rooms[i].classList.add('key');
    return this.fly({ x: p.x, y: p.cy + 60, w: 220 }, 900);
  }

  // Names the stop that taught the feed the most.
  label(i) {
    const p = this.points[i];
    this.svg.append(make('text', { class: 'key-label', x: p.x + p.r + 14, y: Math.min(p.cy, p.y) - 12 }, this.copy.keyLabel));
  }

  // The whole burrow in the upper part of the screen; `free` is the share kept for text.
  whole({ free = 0.44, ms = 1700 } = {}) {
    const box = this.svg.getBoundingClientRect();
    const ratio = box.height / Math.max(1, box.width) || 2;
    const bottom = Math.max(levelY(0.62), ...this.points.map((p) => p.y + 90));
    const w = Math.max(WIDTH + 30, (bottom + 20) / (ratio * (1 - free)));
    if (Math.abs(w - this.camera.w) < 4) return Promise.resolve();
    return this.fly({ x: WIDTH / 2, y: (w * ratio) / 2 - 24, w }, ms);
  }

  // A second tunnel: the same person with a feed that follows another rule.
  async compare(path, label) {
    const points = plot(path);
    const line = make('path', { d: curve(points), class: 'other' });
    this.svg.insertBefore(line, this.rooms[0]);
    const length = line.getTotalLength();
    line.style.strokeDasharray = `${length} ${length}`;
    this.svg.classList.add('faded');
    await this.#animate(2600, (t) => { line.style.strokeDashoffset = length * (1 - ease(t)); });
    const last = points.at(-1);
    this.svg.append(make('text', { class: 'other-label', x: WIDTH - 40, y: last.y + 62 }, label));
  }

  // Chambers are smaller than a finger, so a tap picks the nearest one.
  onRoom(fn) {
    this.svg.addEventListener('click', (e) => {
      const box = this.svg.getBoundingClientRect();
      const scale = this.camera.w / box.width;
      const x = this.camera.x + (e.clientX - box.left - box.width / 2) * scale;
      const y = this.camera.y + (e.clientY - box.top - box.height / 2) * scale;
      const away = this.points.map((p) => Math.hypot(p.x - x, p.cy - y));
      const nearest = away.indexOf(Math.min(...away));
      if (away[nearest] < 44 * scale) fn(this.points[nearest]);
    });
    this.rooms.forEach((room, i) => {
      room.setAttribute('role', 'button');
      room.setAttribute('tabindex', '0');
      room.addEventListener('keydown', (e) => { if (e.key === 'Enter') fn(this.points[i]); });
    });
  }

  mark(i) {
    this.rooms.forEach((room, j) => room.classList.toggle('picked', i === j));
  }

  destroy() {
    this.alive = false;
  }

  #room(p) {
    const size = p.r * 1.45;
    const room = make('g', { class: `room${p.lies ? ' lies' : ''}` }, `
      <path d="M${p.x} ${p.y}L${p.x} ${p.cy}" class="neck"/>
      <circle class="wall" cx="${p.x}" cy="${p.cy}" r="${p.r}"/>
      ${drawing(p.post.scene, `x="${p.x - size / 2}" y="${p.cy - size / 2}" width="${size}" height="${size}"`)}`);
    room.setAttribute('aria-label', p.post.beats[0]);
    room.style.transformOrigin = `${p.x}px ${p.y}px`;
    return room;
  }

  // Distance along the tunnel at which each post sits.
  #measure() {
    const probe = make('path');
    this.svg.append(probe);
    const stops = this.points.map((_, i) => {
      probe.setAttribute('d', curve(this.points.slice(0, i + 1)));
      return probe.getTotalLength();
    });
    probe.remove();
    stops[stops.length - 1] = this.length;
    return stops;
  }

  #moveDigger(at) {
    const p = this.tunnel.getPointAtLength(at);
    const q = this.tunnel.getPointAtLength(Math.min(this.length, at + 4));
    const turn = at >= this.length - 4 ? this.turn ?? 0 : (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
    this.turn = turn;
    this.digger.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${turn}) scale(.62)`);
    return p;
  }

  #animate(ms, draw) {
    return new Promise((resolve) => {
      let done = 0;
      let last = performance.now();
      const frame = (now) => {
        if (!this.alive) return resolve();
        done += (Math.min(64, now - last) * this.speed) / ms;
        last = now;
        draw(Math.min(1, done));
        if (done < 1) requestAnimationFrame(frame);
        else resolve();
      };
      requestAnimationFrame(frame);
    });
  }
}

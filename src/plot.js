// Where every chamber goes. The burrow is your visit, and it can be read:
//   the tunnel     the order of the posts
//   depth          how many of your last ten posts were misleading
//   each chamber   one post; the wider it is, the longer you stayed
// A phone is tall and narrow, so the tunnel turns back whenever it runs out of ground.

import { seededRandom } from './belief.js';
import { misleads } from './posts.js';

export const RECENT = 10; // the same ten posts that the numbers on screen talk about
export const WIDTH = 1000;
export const DEN = { x: 236, y: 330, r: 112 }; // where the fall ends
const EDGE = 26;
const GAP = 30;

export const TOP = 176; // where nothing misleads
const SCALES = [1480, 1760, 2100, 2500]; // how far down "all of them mislead" is
const LOWEST = 1330; // the deepest true depth, for a burrow that fits on a phone
export const levelY = (share, scale) => TOP + share * scale;
// Long visits get smaller chambers. Otherwise they would not fit at their true depth.
export const tightness = (stops) => Math.min(1, Math.sqrt(30 / stops));
export const radius = (seconds) => 33 + 7.2 * Math.min(10, seconds);

// From a chamber to a straight bit of tunnel.
const away = (q, a, b) => {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const t = Math.min(1, Math.max(0, ((q.x - a.x) * dx + (q.y - a.y) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(a.x + dx * t - q.x, a.y + dy * t - q.y);
};
const side4 = (a, b, q) => Math.sign((b.x - a.x) * (q.y - a.y) - (b.y - a.y) * (q.x - a.x));
const crossing = ([a, b], [c, d]) => side4(a, b, c) !== side4(a, b, d) && side4(c, d, a) !== side4(c, d, b);

function attempt(steps, random, start, bounds, tight, scale) {
  const placed = [{ x: start.x, y: start.y, r: start.r }];
  const dug = []; // the tunnels between them, as straight lines
  const shaft = { x: start.x, r: 46 };
  let cost = 0;
  let dir = random() < 0.75 ? 1 : -1;
  const free = (x, y, r, skip) => {
    if (x - r < bounds.left || x + r > bounds.right || y - r < 44) return false;
    if (y < start.y && Math.abs(x - shaft.x) < r + shaft.r) return false;
    for (let j = 0; j < placed.length; j++) {
      const q = placed[j];
      const room = r + q.r + (j === skip ? 0 : 24 * tight);
      if ((q.x - x) ** 2 + (q.y - y) ** 2 < room * room) return false;
    }
    return true;
  };
  // A long tunnel may not go through anything, and nothing may be dug on top of a tunnel.
  const clear = (last, one) => {
    const wide = 34 * tight;
    for (let j = 0; j < placed.length - 1; j++) if (away(placed[j], last, one) < placed[j].r + wide) return false;
    for (let j = 0; j < dug.length; j++) if (away(one, ...dug[j]) < one.r + (j === dug.length - 1 ? 0 : wide) || (j < dug.length - 1 && crossing([last, one], dug[j]))) return false;
    return true;
  };
  for (const step of steps) {
    const last = placed.at(-1);
    let best = null;
    // At its true depth first. A longer tunnel is better than a chamber where it does not belong.
    for (let stretch = 0; stretch < 15; stretch++) {
      if (best && stretch * 0.5 > best.score) break;
      const D = last.r + step.r + GAP * tight + stretch * 30;
      for (const side of [1, -1]) {
        for (let a = -84; a <= 84; a += 12) {
          const rad = (a * Math.PI) / 180;
          const one = { x: last.x + side * dir * D * Math.cos(rad), y: last.y + D * Math.sin(rad), r: step.r, side };
          const miss = Math.abs(one.y - levelY(step.share, scale)) / scale; // in share: 0.1 is one post out of ten
          one.score = miss * 24 + stretch * 0.5 + (side < 0 ? 0.5 : 0) + Math.abs(a) / 260 + random() * 0.6;
          if (best && one.score >= best.score) continue;
          if (!free(one.x, one.y, step.r, placed.length - 1) || !clear(last, one)) continue;
          one.away = (miss * 18.5) ** 2 + stretch * 0.4;
          best = one;
        }
      }
    }
    if (!best) {
      // Nowhere left nearby: start a new row under everything.
      const low = Math.max(...placed.map((q) => q.y + q.r));
      best = { x: Math.min(bounds.right - step.r, Math.max(bounds.left + step.r, last.x)), y: low + step.r + GAP * tight, r: step.r, side: 1, away: 40 };
    }
    if (best.side < 0) dir = -dir;
    // The last one is the one that the numbers on the screen talk about
    cost += best.away * (step === steps.at(-1) ? 4 : 1);
    dug.push([last, best]);
    placed.push(best);
  }
  // The mole goes on digging from the last chamber: better if there is nothing underneath.
  const end = placed.at(-1);
  for (const q of placed.slice(1, -1)) if (q.y > end.y && Math.abs(q.x - end.x) < q.r + 50) cost += 2.5;
  // A burrow that spreads out reads better than one that piles up on one side.
  const xs = placed.map((p) => p.x);
  cost += (WIDTH - (Math.max(...xs) - Math.min(...xs))) / 160;
  return { placed, cost };
}

// Tries a few burrows and keeps the one where depth is most faithful. Whoever
// never goes far down gets a longer scale: many chambers, and little ground.
export async function plot(path, { start = DEN, bounds = { left: EDGE, right: WIDTH - EDGE }, tries = 48, scales = SCALES, breathe = () => Promise.resolve() } = {}) {
  const tight = tightness(path.length);
  const steps = path.map((step, i) => {
    const share = path.slice(Math.max(0, i + 1 - RECENT), i + 1).filter((s) => misleads(s.post)).length / RECENT;
    return { ...step, i, lies: misleads(step.post), share, r: radius(step.seconds) * tight };
  });
  const deepest = Math.max(...steps.map((s) => s.share));
  const fit = scales.filter((scale, k) => !k || deepest * scale <= LOWEST);
  const random = seededRandom(path.length * 7 + 5);
  let best = null;
  for (let k = 0; k < tries; k++) {
    const scale = fit[k % fit.length];
    const one = attempt(steps, random, start, bounds, tight, scale);
    if (!best || one.cost < best.cost) best = { ...one, scale };
    if (k % 2) await breathe();
  }
  const { placed, scale } = best;
  return { scale, points: steps.map((s, i) => ({ ...s, x: placed[i + 1].x, y: placed[i + 1].y })) };
}

// A walk along the burrow. u = -1 is the den, u = i is chamber i.
export class Trail {
  constructor(points, start = DEN) {
    const knots = [{ x: start.x, y: start.y + start.r * 0.42 }, ...points.map((p) => ({ x: p.x, y: p.y + p.r * 0.34 }))];
    this.last = points.length - 1;
    this.pieces = [];
    for (let i = 0; i < knots.length - 1; i++) {
      const [a, b, c, e] = [knots[i - 1] ?? knots[i], knots[i], knots[i + 1], knots[i + 2] ?? knots[i + 1]];
      const p1 = { x: b.x + (c.x - a.x) / 7, y: b.y + (c.y - a.y) / 7 };
      const p2 = { x: c.x - (e.x - b.x) / 7, y: c.y - (e.y - b.y) / 7 };
      const path = new Path2D(`M${b.x} ${b.y}C${p1.x} ${p1.y} ${p2.x} ${p2.y} ${c.x} ${c.y}`);
      this.pieces.push({ b, p1, p2, c, path });
    }
  }

  at(u) {
    const v = Math.min(this.pieces.length - 1e-6, Math.max(0, u + 1));
    const { b, p1, p2, c } = this.pieces[Math.floor(v)];
    const t = v % 1;
    const s = 1 - t;
    const x = s ** 3 * b.x + 3 * s * s * t * p1.x + 3 * s * t * t * p2.x + t ** 3 * c.x;
    const y = s ** 3 * b.y + 3 * s * s * t * p1.y + 3 * s * t * t * p2.y + t ** 3 * c.y;
    const dx = 3 * s * s * (p1.x - b.x) + 6 * s * t * (p2.x - p1.x) + 3 * t * t * (c.x - p2.x);
    const dy = 3 * s * s * (p1.y - b.y) + 6 * s * t * (p2.y - p1.y) + 3 * t * t * (c.y - p2.y);
    return { x, y, turn: (Math.atan2(dy, dx) * 180) / Math.PI };
  }

  // The piece of tunnel that is still being dug.
  partial(u) {
    const v = Math.max(0, u + 1);
    const i = Math.floor(v);
    if (i >= this.pieces.length) return null;
    const p = new Path2D();
    p.moveTo(this.pieces[i].b.x, this.pieces[i].b.y);
    for (let k = 1; k <= 8; k++) { const q = this.at(i - 1 + ((v % 1) * k) / 8); p.lineTo(q.x, q.y); }
    return p;
  }
}

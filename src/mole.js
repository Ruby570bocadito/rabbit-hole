// The mole: huge, blind, polite, and only doing its job.
// It wears a daisy it does not know about.

import { Spring, at, daisy, ease, fill, line, oval } from './ink.js';

const FUR = '#64496f';
const LIGHT = '#7f6189';
const LIGHTER = '#987a9f';
const DARK = '#472f54';
const SKIN = '#f9b7c0';
const SKIN_LIGHT = '#ffd7da';
const SKIN_DARK = '#df8b9b';
const CLAW = '#fff3d6';
const CLAW_DARK = '#dcc18e';
const INK = '#22162b';
const CRUMB = '#1b5344';

const CLAWS = [[-34, -46, -52, 0.8], [-20, -62, -24, 1.04], [1, -69, 2, 1.16], [22, -63, 25, 1], [36, -45, 52, 0.76]];

// A hand like an excavator. The wrist is at (0, 0) and the claws point up.
export function hand(ctx, spread = 0) {
  fill(ctx, FUR, 'M-27 30C-37 10 -36 -14 -26 -26L26 -26C36 -14 37 10 25 30C10 38 -12 38 -27 30Z');
  fill(ctx, LIGHT, 'M25 30C37 10 36 -14 26 -26L15 -26C25 -10 24 14 12 34C17 34 21 33 25 30Z');
  fill(ctx, DARK, 'M-30 -14l-8 -5 9 -3 -5 -8 11 3 2 -9 9 7 6 -8 6 8 8 -7 3 9 10 -2 -4 8 8 4 -8 4z');
  for (const [x, y, turn, size] of CLAWS) {
    at(ctx, x, y, turn * (1 + spread), size, size, () => {
      fill(ctx, CLAW, 'M-9 8C-11 -12 -6 -30 3 -40C8 -27 11 -10 9 8Z');
      fill(ctx, CLAW_DARK, 'M3 -40C8 -27 11 -10 9 8L2 8C6 -8 6 -24 3 -40Z');
    });
  }
  fill(ctx, SKIN, 'M-43 -34C-47 -56 -31 -72 -14 -68C-6 -78 12 -78 18 -68C34 -72 49 -54 44 -32C39 -6 -37 -6 -43 -34Z');
  fill(ctx, SKIN_DARK, 'M44 -32C49 -54 34 -72 18 -68C32 -58 34 -30 12 -14C28 -13 41 -18 44 -32Z');
  fill(ctx, SKIN_LIGHT, 'M-37 -40C-38 -54 -28 -63 -17 -61C-27 -56 -32 -49 -31 -38Z');
  line(ctx, SKIN_DARK, 3.4, 'M-22 -30Q-6 -20 9 -29M-12 -47Q-2 -42 8 -48');
  oval(ctx, CRUMB, -26, -21, 3.4, 2.6);
  oval(ctx, CRUMB, 20, -42, 2.6, 2.2);
}

// A yawn from 0 to 1: a long breath in, everything open, shut, and it tastes what is left. [when, how wide]
const YAWN = [[0, 0], [0.09, -0.07], [0.5, 0.88], [0.64, 1], [0.75, 0.96], [0.85, 0], [0.9, 0.17], [0.94, 0], [0.97, 0.09], [1, 0]];
export function wide(t) {
  if (!t) return 0;
  const i = Math.max(1, YAWN.findIndex(([when]) => when >= t));
  const [[a, v], [b, w]] = [YAWN[i - 1], YAWN[i]];
  return v + (w - v) * ease((t - a) / (b - a)) + (t > 0.5 && t < 0.76 ? Math.sin(t * 190) * 0.012 : 0);
}

export class Mole {
  constructor() {
    const s = (v, f, b) => new Spring(v, f, b);
    this.n = {
      lean: s(0, 90, 11), noseX: s(0, 240, 14), noseY: s(0, 240, 12),
      left: s(0, 260, 15), right: s(0, 260, 15), daisy: s(0, 70, 4), mouth: s(0, 260, 20), reach: s(0, 170, 19),
    };
    this.clock = 0;
    this.sniffing = 1;
    this.yawning = 0;
  }

  step(dt) {
    this.clock += dt;
    this.n.daisy.target = -this.n.lean.value * 0.6;
    for (const s of Object.values(this.n)) s.step(dt);
  }

  kick(how) { for (const [k, v] of Object.entries(how)) this.n[k].speed += v; }

  settle() { for (const s of Object.values(this.n)) s.set(s.target); }

  // Local units: it leans on (0, 0), about 300 wide and 250 tall. The hands go apart, over the floor.
  hands(ctx) {
    const [left, right] = [this.n.left.value, this.n.right.value];
    const tap = Math.max(0, Math.sin(this.clock * 2.1)) * 3;
    at(ctx, -112, -22 - left * 60 - tap, 180 - 8 + left * 40, 1.02, 1.02, () => hand(ctx));
    const reach = this.n.reach.value;
    at(ctx, 114 - reach * 62, -20 - right * 74 + reach * 10, 180 + 9 - right * 40 + reach * 34, -0.98, 0.98, () => {
      hand(ctx);
      if (this.holding) at(ctx, 2, -84, 180, -0.62, 0.62, () => this.holding(ctx)); // whatever it is showing
    });
  }

  body(ctx) {
    const v = Object.fromEntries(Object.entries(this.n).map(([k, s]) => [k, s.value]));
    const t = this.clock;
    const breath = Math.sin(t * 1.5) * 0.012;
    // Two quick sniffs, a rest, and again
    const beat = (t * 0.42) % 1;
    const sniff = beat < 0.34 ? Math.abs(Math.sin((beat / 0.34) * Math.PI * 2)) * this.sniffing : 0;
    const open = wide(this.yawning);
    at(ctx, 0, 0, v.lean * (1 - open), 1 + breath * 0.6 - open * 0.03, 1 - breath + open * 0.07, () => {
      fill(ctx, FUR, 'M-132 30C-150 -112 -98 -226 0 -226C98 -226 150 -112 132 30Z');
      fill(ctx, DARK, 'M132 30C150 -112 98 -226 0 -226C84 -196 112 -92 84 30Z');
      fill(ctx, LIGHT, 'M-132 30C-150 -112 -98 -226 0 -226C-70 -204 -112 -116 -108 30Z');
      // Fur that does not lie flat
      fill(ctx, LIGHT, 'M-124 -118l-19 1 13 11 -21 6 19 9 -14 12 24 -2z');
      fill(ctx, DARK, 'M124 -104l19 2 -13 10 20 8 -20 7 12 13 -22 -4z');
      fill(ctx, FUR, 'M-30 -219q-12 -13 -5 -26q5 12 13 13q-1 -16 9 -25q0 16 9 22q5 -12 16 -14q-5 11 1 24l-9 12z');
      fill(ctx, LIGHT, 'M-30 -219q-12 -13 -5 -26q5 12 13 13l3 12z');
      oval(ctx, CRUMB, -58, -196, 6, 4.6, -0.5);
      oval(ctx, CRUMB, -45, -206, 4, 3.2, -0.5);
      oval(ctx, CRUMB, 66, -190, 5, 4, 0.6);
      if (this.doctor) this.#kit(ctx);
      at(ctx, 34, -214, 14 + v.daisy, 1, 1, () => {
        line(ctx, '#7eae34', 5, 'M0 4Q-7 -14 1 -34');
        daisy(ctx, 2, -40, 22, 10);
      });
      this.#face(ctx, v, sniff * (1 - Math.abs(open)), open);
    });
  }

  // Not a doctor. It found these, and nobody asked.
  #kit(ctx) {
    line(ctx, '#cbd5e4', 8, 'M-93 -168Q-2 -206 96 -170');
    line(ctx, '#f6f9ff', 3, 'M-88 -173Q-2 -208 60 -188');
    oval(ctx, '#8f9cb3', -26, -194, 24, 23, -0.2);
    oval(ctx, '#dfe8f5', -27, -195, 21, 20, -0.2);
    oval(ctx, '#ffffff', -33, -202, 9, 6, -0.6);
    oval(ctx, '#3b2647', -25, -193, 5.6, 5.4);
  }

  // Eyes shut tighter than shut, and a tear
  #squeeze(ctx, k) {
    line(ctx, CLAW, 4.4, new Path2D([[-1, -84], [1, 85]].map(([side, x]) => [[-7, 9], [2, 12], [11, 8]].map(([y, long]) => `M${x} ${-152 + y}l${side * long * k} ${(y - 2) * 0.7 * k}`).join('')).join('')));
    oval(ctx, '#a4e2f7', 86, -134 + k * 7, 5.4 * k, 7.4 * k, 0.2);
    oval(ctx, '#ffffff', 84.5, -136 + k * 7, 1.6 * k, 2.2 * k);
  }

  // All the way down: jaw, throat, tongue and two teeth of its own
  #jaw(ctx, open) {
    const [w, top, low] = [27 + open * 21, -82 - open * 16, -64 + open * 62];
    const cave = (grow) => new Path2D(`M${-w - grow} ${top}C${-w * 1.16 - grow} ${low - 34 * open} ${-w * 0.74 - grow} ${low + grow} 0 ${low + grow}C${w * 0.74 + grow} ${low + grow} ${w * 1.16 + grow} ${low - 34 * open} ${w + grow} ${top}Z`);
    fill(ctx, LIGHT, cave(13));
    fill(ctx, LIGHTER, cave(9));
    fill(ctx, '#4a1737', cave(0));
    ctx.save();
    ctx.clip(cave(0));
    oval(ctx, '#2c0d24', 0, top + 26, w * 0.62, 34 * open);
    oval(ctx, SKIN_DARK, 0, low + 3, w * 0.8, 31 * open);
    oval(ctx, SKIN, -3, low + 5, w * 0.68, 27 * open);
    line(ctx, SKIN_DARK, 3.4, new Path2D(`M-1 ${low + 4}Q-5 ${low - 8 * open} -2 ${low - 15 * open}`));
    ctx.restore();
    const tooth = 11 * open;
    fill(ctx, CLAW, new Path2D(`M${-w * 0.56} ${low - 7 * open}l4 ${-tooth} 7 ${tooth + 3}zM${w * 0.56} ${low - 7 * open}l-4 ${-tooth} -7 ${tooth + 3}z`));
  }

  #face(ctx, v, sniff, open) {
    const nx = v.noseX * 12 * (1 - open);
    const ny = v.noseY * 10 - sniff * 6 - open * 27;
    // Eye sockets
    oval(ctx, '#543a61', -61, -150, 25, 21, 0.2);
    oval(ctx, '#3b2647', 62, -150, 24, 20, -0.2);
    line(ctx, CLAW, 5.6, 'M-77 -150Q-62 -134 -46 -148M47 -148Q63 -134 78 -150'); // closed: it cannot see
    if (open > 0.3) this.#squeeze(ctx, (open - 0.3) / 0.7);
    if (open > 0.02) this.#jaw(ctx, open);
    // The snout comes at you
    at(ctx, 0, -open * 22, 0, 1 + open * 0.05, 1 - open * 0.12, () => {
      fill(ctx, LIGHTER, 'M-33 -152C-64 -112 -52 -50 0 -48C52 -50 64 -112 33 -152C22 -172 -22 -172 -33 -152Z');
      fill(ctx, LIGHT, 'M33 -152C64 -112 52 -50 0 -48C32 -62 46 -108 16 -165C24 -163 29 -158 33 -152Z');
    });
    at(ctx, 0, -open * 22, 0, 1, 1, () => line(ctx, LIGHT, 4, 'M-13 -138Q-1 -144 11 -138M-10 -150Q0 -156 10 -150'));
    // Mouth and one tooth that went its own way
    if (open < 0.02) line(ctx, INK, 4.6, new Path2D(`M${nx * 0.4} -72V-64M-25 ${-68 - v.mouth * 5}Q-13 ${-54 + v.mouth * 4} ${nx * 0.4} -63Q14 ${-54 + v.mouth * 4} 27 ${-70 - v.mouth * 5}`));
    at(ctx, 0, -open * 24, 0, 1 + open * 0.25, 1 + open * 0.5, () => fill(ctx, CLAW, 'M9 -60l9 -3 -1 12q-6 2 -8 -9z'));
    at(ctx, -44, -88 - open * 22, open * 21, 1, 1, () => line(ctx, CLAW, 2.6, 'M0 -8Q-34 -22 -62 -12M-2 0Q-34 -2 -68 12M2 8Q-24 14 -48 32'));
    at(ctx, 44, -88 - open * 22, -open * 21, 1, 1, () => line(ctx, CLAW, 2.6, 'M0 -8Q34 -22 60 -10M2 0Q36 -2 66 10M-2 8Q24 16 46 30'));
    at(ctx, nx, ny, 0, 1 + sniff * 0.05, 1 - sniff * 0.04, () => {
      fill(ctx, SKIN_DARK, 'M-37 -104C-38 -124 -18 -131 0 -131C18 -131 38 -124 37 -104C35 -84 14 -73 0 -73C-14 -73 -35 -84 -37 -104Z');
      fill(ctx, SKIN, 'M-37 -104C-38 -124 -18 -131 0 -131C17 -131 32 -124 31 -108C28 -92 10 -84 -4 -84C-20 -84 -35 -90 -37 -104Z');
      oval(ctx, SKIN_LIGHT, -15, -119, 13, 6.6, -0.22);
      oval(ctx, '#8d3f5c', -13, -99, 6.2, 7.6, 0.3);
      oval(ctx, '#8d3f5c', 13, -99, 6.2, 7.6, -0.3);
    });
  }
}

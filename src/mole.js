// The mole: the feed's algorithm. Huge, blind, polite, and only doing its job.
// It wears a daisy it does not know about.

import { Spring, at, daisy, fill, line, oval } from './ink.js';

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
const IRIS = '#4fbfe8';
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

export class Mole {
  constructor() {
    const s = (v, f, b) => new Spring(v, f, b);
    this.n = {
      lean: s(0, 90, 11), rise: s(0, 95, 14), eyes: s(0, 260, 13), noseX: s(0, 240, 14), noseY: s(0, 240, 12),
      left: s(0, 260, 15), right: s(0, 260, 15), daisy: s(0, 70, 4), mouth: s(0, 260, 20), lookX: s(0, 120, 15), lookY: s(0, 120, 15),
    };
    this.clock = 0;
    this.sniffing = 1;
  }

  step(dt) {
    this.clock += dt;
    this.n.daisy.target = -this.n.lean.value * 0.6;
    for (const s of Object.values(this.n)) s.step(dt);
  }

  kick(how) { for (const [k, v] of Object.entries(how)) this.n[k].speed += v; }

  settle() { for (const s of Object.values(this.n)) s.set(s.target); }

  // Local units: it leans on (0, 0), about 300 wide and 250 tall.
  draw(ctx) {
    this.body(ctx);
    this.hands(ctx);
  }

  hands(ctx) {
    const [left, right] = [this.n.left.value, this.n.right.value];
    const tap = Math.max(0, Math.sin(this.clock * 2.1)) * 3;
    at(ctx, -112, -22 - left * 60 - tap, 180 - 8 + left * 40, 1.02, 1.02, () => hand(ctx));
    at(ctx, 114, -20 - right * 60, 180 + 9 - right * 40, -0.98, 0.98, () => hand(ctx));
  }

  body(ctx) {
    const v = Object.fromEntries(Object.entries(this.n).map(([k, s]) => [k, s.value]));
    const t = this.clock;
    const breath = Math.sin(t * 1.5) * 0.012;
    // Two quick sniffs, a rest, and again
    const beat = (t * 0.42) % 1;
    const sniff = beat < 0.34 ? Math.abs(Math.sin((beat / 0.34) * Math.PI * 2)) * this.sniffing : 0;
    at(ctx, 0, 0, v.lean, 1 + breath * 0.6, 1 - breath, () => {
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
      at(ctx, 34, -214, 14 + v.daisy, 1, 1, () => {
        line(ctx, '#7eae34', 5, 'M0 4Q-7 -14 1 -34');
        daisy(ctx, 2, -40, 22, 10);
      });
      this.#face(ctx, v, sniff);
    });
  }

  #face(ctx, v, sniff) {
    const nx = v.noseX * 12;
    const ny = v.noseY * 10 - sniff * 6;
    // Eye sockets
    oval(ctx, '#543a61', -61, -150, 25, 21, 0.2);
    oval(ctx, '#3b2647', 62, -150, 24, 20, -0.2);
    if (v.eyes < 0.5) line(ctx, CLAW, 5.6, 'M-77 -150Q-62 -134 -46 -148M47 -148Q63 -134 78 -150');
    if (v.eyes > 0.02) {
      const open = Math.max(0, v.eyes);
      for (const [x, r] of [[-62, 29], [62, 25]]) {
        at(ctx, x, -150, 0, 0.7 + 0.3 * open, open, () => {
          oval(ctx, '#ffffff', 0, 0, r, r * 1.08);
          oval(ctx, IRIS, v.lookX * 8, v.lookY * 8, r * 0.66);
          oval(ctx, INK, v.lookX * 10, v.lookY * 10, r * 0.38);
          oval(ctx, '#ffffff', v.lookX * 7 - r * 0.24, v.lookY * 7 - r * 0.28, r * 0.2);
          oval(ctx, '#ffffff', v.lookX * 7 + r * 0.22, v.lookY * 7 + r * 0.24, r * 0.09);
        });
      }
    }
    // The snout comes at you
    fill(ctx, LIGHTER, 'M-33 -152C-64 -112 -52 -50 0 -48C52 -50 64 -112 33 -152C22 -172 -22 -172 -33 -152Z');
    fill(ctx, LIGHT, 'M33 -152C64 -112 52 -50 0 -48C32 -62 46 -108 16 -165C24 -163 29 -158 33 -152Z');
    line(ctx, LIGHT, 4, 'M-13 -138Q-1 -144 11 -138M-10 -150Q0 -156 10 -150');
    // Mouth and one tooth that went its own way
    line(ctx, INK, 4.6, new Path2D(`M${nx * 0.4} -72V-64M-25 ${-68 - v.mouth * 5}Q-13 ${-54 + v.mouth * 4} ${nx * 0.4} -63Q14 ${-54 + v.mouth * 4} 27 ${-70 - v.mouth * 5}`));
    fill(ctx, CLAW, 'M9 -60l9 -3 -1 12q-6 2 -8 -9z');
    line(ctx, CLAW, 2.6, 'M-44 -96Q-78 -110 -106 -100M-46 -88Q-78 -90 -112 -76M-42 -80Q-68 -74 -92 -56M44 -96Q78 -110 104 -98M46 -88Q80 -90 110 -78M42 -80Q68 -72 90 -58');
    at(ctx, nx, ny, 0, 1 + sniff * 0.05, 1 - sniff * 0.04, () => {
      fill(ctx, SKIN_DARK, 'M-37 -104C-38 -124 -18 -131 0 -131C18 -131 38 -124 37 -104C35 -84 14 -73 0 -73C-14 -73 -35 -84 -37 -104Z');
      fill(ctx, SKIN, 'M-37 -104C-38 -124 -18 -131 0 -131C17 -131 32 -124 31 -108C28 -92 10 -84 -4 -84C-20 -84 -35 -90 -37 -104Z');
      oval(ctx, SKIN_LIGHT, -15, -119, 13, 6.6, -0.22);
      oval(ctx, '#8d3f5c', -13, -99, 6.2, 7.6, 0.3);
      oval(ctx, '#8d3f5c', 13, -99, 6.2, 7.6, -0.3);
    });
  }
}

// From above, swimming through the ground. It faces right, about 110 long.
export function digger(ctx, clock, effort = 1) {
  const stroke = (phase) => Math.sin(clock * 13 + phase) * effort;
  line(ctx, SKIN_DARK, 7, new Path2D(`M-48 0Q-60 ${5 + stroke(1) * 5} -70 ${stroke(2) * 7}`));
  for (const side of [-1, 1]) {
    const s = stroke(side > 0 ? 0 : Math.PI);
    at(ctx, 20 + s * 11, side * (29 + Math.abs(s) * 2), 90 + side * (34 + s * 40), 0.56 * side, 0.56, () => hand(ctx, 0.1));
  }
  fill(ctx, DARK, 'M-52 0C-54 -30 -26 -40 4 -35C32 -29 47 -13 52 0C47 14 32 30 4 36C-26 41 -54 30 -52 0Z');
  fill(ctx, FUR, 'M-52 0C-54 -30 -26 -40 4 -35C32 -29 47 -13 52 0C44 9 24 20 0 23C-28 27 -50 18 -52 0Z');
  fill(ctx, LIGHT, 'M-44 -8C-38 -28 -8 -32 18 -24C2 -22 -26 -20 -44 -8Z');
  fill(ctx, LIGHTER, 'M36 -13C50 -11 61 -6 64 0C61 6 50 11 36 13C42 5 42 -5 36 -13Z');
  line(ctx, CLAW, 2.6, 'M32 -17q5 -3 8 1M32 17q5 3 8 -1');
  oval(ctx, SKIN_DARK, 65, 1, 8.5, 8);
  oval(ctx, SKIN, 64, -1, 7, 6.4);
  daisy(ctx, 10, -2, 15, clock * 9);
}

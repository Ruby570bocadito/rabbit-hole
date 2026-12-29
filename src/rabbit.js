// You: a rabbit glued to a phone. It sits with its feet out and never looks up,
// not even while falling. The ears say what the face will not.
// Local units: it sits on (0, 0), the head ends near y = -108 and the ears near -175.

import { Spring, at, fill, leaf, line, oval } from './ink.js';
import { wide } from './mole.js';
import { slip } from './slip.js';

export const FUR = '#fffdf6';
export const SHADE = '#cfd9e6';
const LINE = '#9fb0c6';
export const PINK = '#f7bcc6';
const PINK_DARK = '#e695a6';
const TIRED = '#c4b4dd';
const INK = '#1a1d2b';
export const PHONE = { x: 0, y: -31, w: 25 };

// Each mood is a list of numbers, so any mood melts into any other.
//          left ear     right ear    eyes
//          turn  bend   turn  bend   lids  wide  brow
const MOODS = {
  glued: [-9, 12, 13, 118, 0.42, 0, 0],
  bored: [-34, -58, 30, 96, 0.56, 0, 0],
  curious: [-3, 4, 24, 26, 0.24, 0.05, 0.4],
  alert: [-8, -3, 8, 3, 0.02, 0.22, 1],
  falling: [-5, 5, 6, -4, 0.36, 0, 0],
  sees: [-12, 6, 14, 14, 0, 0.26, 1],
};
const NAMES = ['lt', 'lb', 'rt', 'rb', 'lids', 'wide', 'brow'];

export class Rabbit {
  constructor() {
    const s = (v, f, b) => new Spring(v, f, b);
    this.n = {
      lt: s(-9, 190, 11), lb: s(12, 130, 8), rt: s(13, 170, 10), rb: s(118, 110, 8),
      lids: s(0.42, 420, 30), wide: s(0, 380, 22), brow: s(0, 420, 24),
      squash: s(0, 330, 14), up: s(0, 210, 19), phone: s(1, 130, 14),
    };
    this.mood = 'glued';
    this.clock = Math.random() * 3;
    this.aspect = 2.1;
    this.yawning = 0;
    this.low = 0;
  }

  feel(mood) {
    if (mood === this.mood) return;
    this.mood = mood;
    MOODS[mood].forEach((v, i) => { this.n[NAMES[i]].target = v; });
  }

  // From now on it looks at you, or back at the phone.
  lookUp(on) {
    this.n.up.target = on ? 1 : 0;
    this.n.phone.target = on ? 0 : 1;
    this.feel(on ? 'sees' : 'glued');
  }

  kick(how) { for (const [k, v] of Object.entries(how)) this.n[k].speed += v; }

  settle() {
    for (const s of Object.values(this.n)) s.set(s.target);
    if (this.paper) { this.paper.pop.set(1); this.paper.turn.set(0); }
  }

  step(dt) {
    this.clock += dt;
    for (const s of Object.values(this.n)) s.step(dt);
    if (this.paper) { this.paper.pop.step(dt); this.paper.turn.step(dt); }
  }

  // Somebody gives it a slip of paper, and it holds it up to read it.
  take(text) {
    this.paper = { text, eaten: 0, pop: Object.assign(new Spring(0.3, 260, 15), { target: 1 }), turn: new Spring(0, 90, 6) };
    this.kick({ squash: 1.8, lt: -200, rt: 160 });
    this.paper.turn.speed = -190;
  }

  // `phone` is false while the screen itself is still the page.
  draw(ctx, { phone = true, turn = 1 } = {}) {
    const v = Object.fromEntries(Object.entries(this.n).map(([k, s]) => [k, s.value]));
    const breath = Math.sin(this.clock * 1.9) * 0.008;
    const twitch = Math.max(0, Math.sin(this.clock * 0.83 + 1) - 0.96) * 160;
    const open = wide(this.yawning);
    this.low = Math.max(0, open) * 13; // the phone, out of the way
    if (open) Object.assign(v, { lids: Math.max(v.lids, Math.min(0.88, open * 1.1)), lt: v.lt - open * 34, rt: v.rt + open * 30, squash: v.squash + open * 0.05, open });
    const sy = 1 + v.squash + breath;
    at(ctx, 0, 0, 0, 1 - v.squash * 0.7 - breath, sy, () => {
      // Tail and body
      oval(ctx, SHADE, 29, -13, 10, 9.5);
      oval(ctx, FUR, 27, -15, 7.5, 7);
      fill(ctx, FUR, 'M-27 -3C-34 -26 -25 -64 0 -64C25 -64 34 -26 27 -3C17 3 -17 3 -27 -3Z');
      fill(ctx, SHADE, 'M27 -3C34 -26 25 -64 0 -64C15 -52 20 -26 11 1C18 1 23 -1 27 -3Z');
      this.#ears(ctx, v, twitch);
      this.#head(ctx, v);
      if (phone) this.phone(ctx, turn);
      this.#arms(ctx, v);
      this.#feet(ctx);
      if (this.paper) this.#paper(ctx);
    });
  }

  #ears(ctx, v, twitch) {
    const width = (scale) => (t) => scale * (0.46 + 0.62 * Math.sin(Math.PI * Math.min(1, t * 0.86 + 0.06))) * (t > 0.8 ? Math.sqrt(Math.max(0, 1 - ((t - 0.8) / 0.2) ** 2)) : 1);
    const nod = v.up * -5 - (v.open ?? 0) * 6;
    const ear = (x, turn, bend, shade) => {
      const L = 74;
      const dir = (deg) => [Math.sin((deg * Math.PI) / 180), -Math.cos((deg * Math.PI) / 180)];
      const base = [x, -99 + nod];
      const [ax, ay] = dir(turn);
      const knee = [base[0] + ax * L * 0.58, base[1] + ay * L * 0.58];
      const [bx, by] = dir(turn + bend);
      const tip = [knee[0] + bx * L * 0.52, knee[1] + by * L * 0.52];
      leaf(ctx, shade ? SHADE : FUR, base, knee, tip, width(9.6));
      const inner = (p, d) => [p[0] + d, p[1] + 3];
      leaf(ctx, shade ? PINK_DARK : PINK, inner(base, 0), inner(knee, 0), [tip[0] - bx * 9, tip[1] - by * 9 + 2], width(5));
    };
    ear(14, v.rt, v.rb, true);
    ear(-14, v.lt + twitch, v.lb, false);
  }

  #head(ctx, v) {
    at(ctx, 0, v.up * -5 - (v.open ?? 0) * 6, (v.open ?? 0) * -4, 1, 1, () => {
      fill(ctx, FUR, 'M-32 -72l-9 1 6 4 -7 5 9 1 -3 6 12 -2z');
      fill(ctx, SHADE, 'M32 -72l9 1 -6 4 7 5 -9 1 3 6 -12 -2z');
      fill(ctx, FUR, 'M-35 -79C-35 -98 -21 -109 0 -109C21 -109 35 -98 35 -79C35 -63 21 -56 0 -56C-21 -56 -35 -63 -35 -79Z');
      fill(ctx, SHADE, 'M35 -79C35 -98 21 -109 4 -109C20 -103 27 -92 26 -77C25 -66 15 -59 3 -56C22 -56 35 -64 35 -79Z');
      fill(ctx, FUR, 'M-7 -107Q-9 -116 -3 -114Q-2 -121 3 -114Q9 -117 6 -107Z');
      // Bags under the eyes: it is late, and it knows
      const tired = 1 - v.up;
      if (tired > 0.05) {
        ctx.globalAlpha *= tired;
        line(ctx, TIRED, 2.6, 'M-23 -70.500Q-16 -66.500 -9.500 -70.500M9.500 -70.500Q16 -66.500 23 -70.500');
        ctx.globalAlpha /= tired;
      }
      this.#eye(ctx, -16, v, 1);
      this.#eye(ctx, 16, v, 0.94);
      if (v.brow > 0.05) line(ctx, INK, 2.2, `M-22 ${-96 - v.brow * 4}q6 -4 11 -1M22 ${-97 - v.brow * 4}q-6 -4 -11 -1`);
      // Two teeth first, then the lips over them
      fill(ctx, '#ffffff', 'M-4 -64h3.700v6.200q-1.800 1.600 -3.700 0zM.3 -64h3.700v6.200q-1.900 1.600 -3.700 0z');
      line(ctx, LINE, 0.9, 'M-4 -63v5.200q1.900 1.600 3.900 0v-5.200v5.200q1.900 1.600 4 0v-5.200');
      if (v.open > 0.04) {
        oval(ctx, '#4a1737', 0, -64 + v.open * 6, 5 + v.open * 5, 1 + v.open * 9.5);
        oval(ctx, PINK_DARK, 0, -58.5 + v.open * 8, 3 + v.open * 3.4, v.open * 4);
        fill(ctx, '#ffffff', 'M-4 -66h3.700v6.200q-1.800 1.600 -3.700 0zM.3 -66h3.700v6.200q-1.900 1.600 -3.700 0z');
      } else line(ctx, INK, 1.9, 'M0 -69V-66.500M0 -66.500Q-3.500 -62.500 -8 -65.500M0 -66.500Q3.500 -62.500 8 -65.500');
      fill(ctx, PINK_DARK, 'M-5 -73Q0 -76.500 5 -73Q3.500 -68 0 -68Q-3.500 -68 -5 -73Z');
      fill(ctx, PINK, 'M-5 -73Q0 -76.500 3 -74Q1 -70 -1.500 -69Q-4 -70 -5 -73Z');
    });
  }

  #eye(ctx, x, v, size) {
    const y = -82;
    const blink = Math.sin(this.clock * 0.97) > 0.995 ? 0.9 : 0;
    const rx = 8.6 * size * (1 + v.wide * 0.5);
    const ry = 10.4 * size * (1 + v.wide);
    oval(ctx, INK, x, y, rx, ry);
    // What it has in its eyes: the screen. When it looks up, the sky.
    if (v.up < 0.5) {
      const w = 6.2 * size;
      ctx.fillStyle = '#c9f1ff';
      ctx.beginPath();
      ctx.roundRect(x - w * 0.62, y - 0.5, w, 8.2 * size, 1.4);
      ctx.fill();
      oval(ctx, '#ffffff', x - 3.4, y - 5, 1.7);
    } else {
      oval(ctx, '#ffffff', x - 3, y - 4, 3.6);
      oval(ctx, '#a4e2f7', x + 3, y + 4, 2);
    }
    const lids = Math.max(v.lids, blink);
    if (lids > 0.03) {
      const edge = y - ry - 1.5 + lids * (ry * 2 + 2);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - rx - 3, y - ry - 3, rx * 2 + 6, edge - (y - ry - 3));
      ctx.clip();
      oval(ctx, FUR, x, y, rx + 1.2, ry + 1.2);
      ctx.restore();
      const half = Math.sqrt(Math.max(0, 1 - ((edge - y) / (ry + 1.2)) ** 2)) * (rx + 1.2);
      line(ctx, LINE, 2.2, new Path2D(`M${x - half} ${edge}Q${x} ${edge + 1.8} ${x + half} ${edge}`));
    }
  }

  #arms(ctx, v) {
    const drop = (1 - v.phone) * 13 + this.low;
    const h = (PHONE.w * this.aspect) / 2;
    const y = PHONE.y + drop - Math.min(6, h * 0.1);
    line(ctx, SHADE, 11.5, new Path2D(`M22 -49Q33 -36 15.500 ${y + 1}`));
    if (!this.paper) line(ctx, FUR, 11.5, new Path2D(`M-22 -49Q-33 -36 -15.500 ${y + 1}`));
    for (const s of this.paper ? [1] : [-1, 1]) {
      const c = s < 0 ? FUR : SHADE;
      oval(ctx, c, s * 13.4, y, 6.4, 7.2);
      for (let i = 0; i < 3; i++) oval(ctx, i % 2 ? c : s < 0 ? '#eef2f7' : '#bfcbdb', s * 9.4, y - 4.6 + i * 4.4, 4.6, 2.3, s * -0.12);
    }
  }

  // Held up beside its face; or in its mouth, and getting shorter.
  #paper(ctx) {
    const { text, pop, turn, eaten, eating } = this.paper;
    const bite = eating ? Math.abs(Math.sin(this.clock * 17)) * 2.4 : 0;
    const [x, y] = eating ? [-33 + 62 * eaten, -52 + bite] : [-56, -72];
    const k = 0.52 * pop.value;
    if (eaten < 1) {
      at(ctx, x, y, eating ? 6 - bite * 3 : -7 + turn.value, k, k, () => {
        if (eaten) {
          const edge = 60 - 120 * eaten;
          ctx.beginPath();
          ctx.moveTo(-80, -60);
          ctx.lineTo(edge - 4, -60);
          for (let i = 0; i < 4; i++) ctx.arc(edge, -40 + i * 26, 13, -Math.PI / 2, Math.PI / 2, true); // teeth marks
          ctx.lineTo(-80, 60);
          ctx.clip();
        }
        slip(ctx, text);
      });
    }
    const hand = eating ? [-30 + 22 * eaten, -40 + bite] : [-41, -51];
    line(ctx, FUR, 11.5, new Path2D(`M-22 -47Q-36 -38 ${hand[0]} ${hand[1]}`));
    oval(ctx, FUR, hand[0], hand[1] - 1, 7, 6.6);
    for (let i = 0; i < 3; i++) oval(ctx, i % 2 ? FUR : '#e3e9f2', hand[0] - 4 + i * 4, hand[1] - 5.5, 2.3, 4, 0.1);
  }

  #feet(ctx) {
    for (const s of [-1, 1]) {
      at(ctx, s * 24, -13, s * 13 + Math.sin(this.clock * 2.3 + s) * 2, 1, 1, () => {
        oval(ctx, s < 0 ? FUR : SHADE, 0, 0, 11.5, 17);
        if (s > 0) oval(ctx, '#e6ecf3', -2, -1, 9, 15);
        oval(ctx, PINK, 0, 6, 5.8, 6.6);
        oval(ctx, PINK, -5.4, -5.2, 2.5, 3);
        oval(ctx, PINK, 0, -8, 2.7, 3.3);
        oval(ctx, PINK, 5.4, -5.2, 2.5, 3);
      });
    }
  }

  // The back of the phone. `turn` 0..1 squeezes it while it flips.
  phone(ctx, turn = 1) {
    const drop = (1 - this.n.phone.value) * 13 + this.low;
    const { w } = PHONE;
    const h = w * this.aspect;
    at(ctx, PHONE.x, PHONE.y + drop, 0, Math.max(0.02, turn), 1, () => {
      ctx.fillStyle = '#12141f';
      ctx.beginPath();
      ctx.roundRect(-w / 2 - 0.9, -h / 2 - 0.9, w + 1.8, h + 1.8, 4.4);
      ctx.fill();
      ctx.fillStyle = '#2f3654';
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, 3.7);
      ctx.fill();
      ctx.fillStyle = '#414a70';
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, 3.4, h, [3.7, 0, 0, 3.7]);
      ctx.fill();
      ctx.fillStyle = '#1c2136';
      ctx.beginPath();
      ctx.roundRect(-w / 2 + 2.6, -h / 2 + 2.6, 8.4, 8.4, 2.4);
      ctx.fill();
      oval(ctx, '#5a6694', -w / 2 + 5.3, -h / 2 + 5.3, 1.7);
      oval(ctx, '#5a6694', -w / 2 + 8.3, -h / 2 + 8.3, 1.7);
      // A sticker, half peeled by a thumb that has nothing to do
      at(ctx, 3.5, h / 2 - 10, -12, 1, 1, () => {
        oval(ctx, '#f7c62f', 0, 0, 5.4, 5.4);
        line(ctx, INK, 1.1, 'M-2.400 -1.200v.1M2.200 -1.200v.1M-2.600 1.800Q0 .6 2.600 1.800');
      });
    });
  }
}

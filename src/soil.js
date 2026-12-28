// The ground cut in half, and what lives in it. The deeper, the stranger:
// roots and worms, then lost things, then bones, then eyes that open.

import { seededRandom } from './belief.js';
import { C, at, daisy, dry, fill, leaf, line, oval, sheet } from './ink.js';
import { DEN, TOP, levelY } from './plot.js';

const LEFT = -1500;
const RIGHT = 3300;
export const TREE = 1042;

const wave = (y, seed, size) => {
  const random = seededRandom(seed);
  let d = `M${LEFT} ${y}`;
  for (let x = LEFT; x < RIGHT; x += 150) d += `q75 ${((random() - 0.5) * size * 4).toFixed(1)} 150 0`;
  return new Path2D(`${d}V9000H${LEFT}z`);
};

// Things in the ground. Each fits in a circle of radius 50 and uses two tones.
const THINGS = {
  stones: (c, a, b) => { oval(c, a, -14, 6, 27, 19, -0.2); oval(c, b, -20, 0, 14, 7, -0.3); oval(c, a, 24, 16, 14, 10, 0.3); oval(c, a, 16, -18, 9, 7); },
  worm: (c, a, b) => { line(c, a, 15, 'M-40 14Q-26 -22 -8 4T26 6Q38 -4 40 -22'); line(c, b, 3, 'M-27 -9l7 -6M-14 -2l9 -3M4 12l1 -9M22 12l-4 -8M35 -1l-8 -4'); oval(c, '#0a2122', 37, -24, 1.8); oval(c, '#0a2122', 43, -23, 1.8); },
  bulb: (c, a, b) => { fill(c, a, 'M-2 -30C-6 -12 -34 -6 -30 20C-26 42 26 42 30 20C34 -6 8 -12 4 -30Z'); fill(c, b, 'M-3 -26C-8 -8 -24 0 -20 24C-14 34 -8 34 -6 34C-14 14 -8 -8 -1 -26Z'); line(c, a, 3, 'M-14 36q-4 10 -12 12M0 38q2 8 -2 14M13 36q8 6 8 14'); line(c, b, 5, 'M0 -28Q-2 -42 -12 -48M2 -28Q6 -40 14 -44'); },
  snail: (c, a, b) => { fill(c, a, 'M-46 30Q-46 14 -30 16L36 16Q48 16 47 2l6 0Q56 32 30 32Z'); oval(c, a, -6, 0, 29, 27); line(c, b, 6, 'M12 4A19 18 0 1 0 -8 18A13 12 0 1 0 -8 -6A7 7 0 0 0 -6 6'); line(c, a, 3.4, 'M46 4L40 -14M52 4L58 -12'); },
  beetle: (c, a, b) => { line(c, a, 4, 'M-24 -10L-42 -18M-26 6L-46 8M-22 20L-38 32M24 -10L42 -18M26 6L46 8M22 20L38 32M-8 -30L-18 -44M8 -30L18 -44'); oval(c, a, 0, -22, 15, 13); oval(c, a, 0, 8, 26, 30); line(c, b, 3.4, 'M0 -18V36'); oval(c, b, -11, 0, 5, 9, 0.2); },
  key: (c, a, b) => { line(c, a, 10, 'M-10 8L38 32M22 24L15 38M34 30L28 42'); oval(c, a, -24, 0, 21, 20); oval(c, b, -26, -2, 10, 9); },
  cable: (c, a, b) => { line(c, a, 6, 'M-34 -14C-10 -44 30 -34 24 -8S-24 6 -18 26S34 42 38 18'); fill(c, a, 'M-50 -18l14 -8 9 15 -14 8z'); fill(c, b, 'M-54 -12l7 -4 5 8 -7 4z'); fill(c, a, 'M31 20l3 -20 13 2 -3 20z'); },
  ball: (c, a, b) => { oval(c, a, 0, 0, 40, 40); fill(c, b, 'M0 -15l14 10 -5 17h-18l-5 -17zM-6 -39l8 0 12 6 -13 9 -14 -8zM34 -20l5 14 -1 12 -11 -8 -1 -12zM-34 -20l8 6 -1 12 -11 8 -1 -12zM-24 32l5 -14 14 1 2 14 -8 6zM24 32l-5 -14 -12 0 0 15 8 6z'); },
  sock: (c, a, b) => { fill(c, a, 'M-14 -42L18 -38L14 2C30 12 42 18 40 32C36 46 10 42 -6 32C-20 24 -20 8 -18 -6Z'); fill(c, b, 'M-14 -42L18 -38L17 -28L-15 -32ZM-16 -22L16 -18L15 -11L-17 -14ZM32 14C42 20 42 30 36 37C28 32 26 22 32 14Z'); },
  bud: (c, a, b) => { fill(c, a, 'M-22 -34C-2 -44 22 -30 18 -8C16 2 8 6 2 6L-2 40Q-10 46 -16 40L-14 2C-34 -6 -38 -26 -22 -34Z'); oval(c, b, 4, -18, 9, 12, -0.4); line(c, b, 3, 'M-10 12L-12 34'); },
  spoon: (c, a, b) => { line(c, a, 8, 'M-6 -4L36 40'); oval(c, a, -20, -20, 15, 23, -0.75); oval(c, b, -22, -22, 9, 15, -0.75); },
  shell: (c, a, b) => { oval(c, a, 0, 0, 42, 40); line(c, b, 6, 'M34 10A34 32 0 1 0 -14 30A25 24 0 1 0 -8 -18A16 15 0 1 0 6 12A8 8 0 0 0 0 -4'); line(c, b, 3.6, 'M-38 -10L-26 -6M-26 -30L-18 -20M-2 -40L-2 -28M24 -32L16 -22M38 -10L26 -6M-36 14L-24 10'); },
  trilobite: (c, a, b) => { fill(c, a, 'M-26 -20C-24 -46 24 -46 26 -20C30 -2 18 42 0 46C-18 42 -30 -2 -26 -20Z'); line(c, b, 3.6, 'M-25 -16Q0 -26 25 -16M-9 -20L-5 42M9 -20L5 42M-26 -4L26 -4M-24 8H24M-20 20H20M-14 31H14'); oval(c, b, -13, -30, 4, 5); oval(c, b, 13, -30, 4, 5); },
  bone: (c, a, b) => { line(c, a, 15, 'M-22 16L22 -16'); oval(c, a, -30, 12, 11, 10); oval(c, a, -21, 26, 11, 10); oval(c, a, 30, -12, 11, 10); oval(c, a, 21, -26, 11, 10); line(c, b, 4, 'M-16 6L10 -14'); },
  fish: (c, a, b) => { line(c, a, 5, 'M-18 0H34M-10 -14L-4 14M2 -19L8 19M14 -16L19 16M25 -10L29 10'); fill(c, a, 'M-48 0C-42 -20 -22 -20 -14 0C-22 20 -42 20 -48 0ZM32 0L50 -17L44 0L50 17Z'); oval(c, b, -34, -4, 5, 5); },
  brick: (c, a, b) => { fill(c, a, 'M10 -52h9v14h-9zM-22 -40Q-22 -44 -18 -44H18Q22 -44 22 -40V42Q22 48 16 48H-16Q-22 48 -22 42Z'); fill(c, b, 'M-14 -34H14V-10H-14Z'); for (let i = 0; i < 9; i++) oval(c, b, -11 + (i % 3) * 11, 4 + Math.floor(i / 3) * 12, 4, 3.4); },
  crystal: (c, a, b) => { fill(c, a, 'M-30 38L-34 0L-20 -16L-8 2L-10 38ZM-10 38L-12 -24L4 -46L18 -22L16 38ZM16 38L20 6L32 -6L42 12L36 38Z'); fill(c, b, 'M-12 -24L4 -46L4 38H-10ZM-34 0L-20 -16L-21 38H-30ZM20 6L32 -6L30 38H16Z'); },
  jaw: (c, a, b) => { fill(c, a, 'M-46 -18C-40 -40 -4 -40 10 -26L44 -18C50 -12 48 -4 40 -2L4 0L-8 8L42 12C48 20 40 28 30 27L-12 28C-36 28 -50 4 -46 -18Z'); oval(c, b, -18, -14, 9, 9); fill(c, b, 'M8 0l5 9 4 -9zM20 -1l5 9 4 -9zM31 -1l4 8 4 -9zM2 9l4 -7 5 8zM15 10l4 -7 5 8zM27 11l4 -7 5 8z'); },
};
// The ones worth finding: bigger, with colours of their own.
const GOLD = ['#e0b040', '#a87a24'];
const BONE = ['#f1e4c3', '#b7a57e'];
const LILAC = ['#b79ad6', '#7f63a3'];
const FINDS = [
  { layer: 0, r: 62, draw: (c) => { // a snail that left the light on
    at(c, 0, 0, 0, 1.15, 1.15, () => { THINGS.snail(c, ...LILAC); oval(c, '#ffd84f', -12, -4, 7.5, 7.5); line(c, '#7f63a3', 2.2, 'M-12 -11V3M-19 -4H-5'); });
  } },
  { layer: 0, r: 70, draw: (c) => { // two worms and one phone
    line(c, '#d9b8a6', 15, 'M-58 34Q-60 -4 -36 -8Q-22 -10 -20 -26'); line(c, '#c39d8a', 15, 'M52 36Q62 6 40 -4Q24 -10 24 -30');
    line(c, '#b98f7b', 2.6, 'M-62 14l12 2M-50 -8l4 9M50 14l11 -3M34 -14l9 -5'); oval(c, C.ink, -22, -30, 2.2); oval(c, C.ink, -14, -29, 2.2); oval(c, C.ink, 19, -33, 2.2); oval(c, C.ink, 27, -33, 2.2);
    fill(c, '#12141f', 'M-10 -14L12 -17L15 20L-7 23Z'); fill(c, '#c9f1ff', 'M-7 -11L10 -13L12 16L-5 18Z'); fill(c, '#7eae34', 'M-6 8L11 6L12 16L-5 18Z');
  } },
  { layer: 1, r: 74, draw: (c) => { // ants stealing an earbud
    at(c, 0, -14, 62, 0.95, 0.95, () => THINGS.bud(c, '#f7f7f2', '#b9c3cc'));
    for (const [x, y] of [[-44, 24], [-14, 28], [18, 28], [48, 22]]) { line(c, '#0a2122', 2.4, `M${x - 8} ${y}l-5 9M${x} ${y}l0 10M${x + 8} ${y}l5 9M${x + 12} ${y - 4}l5 -8`); oval(c, '#0a2122', x - 9, y, 6.4, 5); oval(c, '#0a2122', x, y - 1, 4, 3.4); oval(c, '#0a2122', x + 9, y - 2, 5, 4.6); }
  } },
  { layer: 1, r: 60, draw: (c) => at(c, 0, 0, -20, 1.15, 1.15, () => THINGS.key(c, ...GOLD)) },
  { layer: 1, r: 60, draw: (c) => at(c, 0, 0, 14, 1.15, 1.15, () => THINGS.sock(c, ...LILAC)) },
  { layer: 2, r: 56, draw: (c) => at(c, 0, 0, 20, 1.2, 1.2, () => THINGS.ball(c, '#f7f7f2', '#2b3040')) },
  { layer: 2, r: 60, draw: (c) => at(c, 0, 0, -8, 1.2, 1.2, () => THINGS.cable(c, '#f1e4c3', '#b7a57e')) },
  { layer: 3, r: 62, draw: (c) => at(c, 0, 0, 12, 1.25, 1.25, () => THINGS.shell(c, ...BONE)) },
  { layer: 3, r: 62, draw: (c) => at(c, 0, 0, -14, 1.1, 1.1, () => THINGS.brick(c, ...BONE)) }, // somebody's first phone
  { layer: 4, r: 92, draw: (c) => { // it also wanted one more video
    at(c, 0, 6, 0, 1.55, 1.55, () => { THINGS.jaw(c, ...BONE); line(c, '#2b3040', 7, 'M-40 -14C-44 -46 -6 -52 2 -26'); oval(c, '#2b3040', -36, -8, 9, 13, 0.1); oval(c, LILAC[0], -37, -8, 5, 9, 0.1); });
  } },
  { layer: 4, r: 60, draw: (c) => at(c, 0, 0, 24, 1.2, 1.2, () => THINGS.trilobite(c, ...BONE)) },
  { layer: 2, r: 60, draw: (c) => at(c, 0, 0, 30, 1.2, 1.2, () => THINGS.spoon(c, ...GOLD)) },
];
const BY_LAYER = [
  ['stones', 'worm', 'bulb', 'snail', 'beetle', 'stones', 'worm'],
  ['stones', 'key', 'cable', 'worm', 'ball', 'sock', 'spoon'],
  ['bud', 'cable', 'stones', 'key', 'shell', 'sock', 'bone'],
  ['bone', 'fish', 'shell', 'trilobite', 'brick', 'stones', 'eyes'],
  ['jaw', 'eyes', 'crystal', 'trilobite', 'eyes', 'fish', 'crystal'],
];

export const cloud = (ctx, x, y, s) => at(ctx, x, y, 0, s, s, () => fill(ctx, '#e9f9ff', 'M-92 20C-104 -6 -70 -20 -54 -12C-46 -44 0 -48 14 -22C34 -38 70 -26 66 -4C94 -8 100 20 82 22Z'));

// Its foot is at 0, 0.
export function tree(ctx, sway) {
  fill(ctx, '#3d3350', 'M-40 6C-22 -10 -24 -90 -30 -150L30 -150C22 -90 24 -10 44 6Z');
  fill(ctx, '#584a6d', 'M-40 6C-22 -10 -24 -90 -30 -150L-8 -150C-10 -90 -6 -20 -14 6Z');
  at(ctx, 0, -140, sway, 1, 1, () => {
    fill(ctx, '#2c8a58', 'M-150 -10C-190 -70 -150 -130 -104 -126C-100 -190 -20 -214 14 -168C64 -210 136 -168 128 -112C176 -96 176 -20 128 4C90 34 40 14 20 22C-30 40 -118 34 -150 -10Z');
    fill(ctx, '#46ab62', 'M-150 -10C-190 -70 -150 -130 -104 -126C-100 -190 -20 -214 14 -168C-30 -150 -20 -110 -52 -96C-90 -84 -84 -36 -120 -24C-134 -18 -142 -8 -150 -10Z');
  });
}

export class Soil {
  // `busy` says where not to bury anything; `scale`, how far down the last layer is;
  // `levels`, the depths with a dotted line; `mown`, a stretch with no flowers,
  // because somebody is going to sit there.
  constructor({ bottom, busy, scale = 1480, levels = [], mown = [0, 0] }) {
    Object.assign(this, { bottom, levels, scale });
    this.bands = [0.2, 0.4, 0.6, 0.8].map((s, i) => wave(levelY(s, scale), 31 + i * 7, 13));
    this.surface = wave(0, 9, 3);
    const random = seededRandom(23);
    const between = (a, b) => a + random() * (b - a);
    this.things = [];
    const near = [];
    for (const find of FINDS) {
      // Each one goes where there is most room for it in its layer
      let best = null;
      for (let k = 0; k < 70; k++) {
        const x = between(40, 960);
        const y = levelY(find.layer * 0.2, scale) + between(find.layer ? -10 : -90, scale * 0.2 - 6);
        const s = between(0.72, 1);
        if (y > bottom + 420 || busy(x, y, find.r * s + 6) || near.some((q) => Math.hypot(q.x - x, q.y - y) < q.r + find.r * s + 40)) continue;
        if (!best || s > best.s) best = { x, y, s, r: find.r * s, layer: find.layer, draw: find.draw, kind: 'find', turn: 0, phase: 0 };
      }
      if (best) { near.push(best); this.things.push(best); }
    }
    for (let k = 0; k < 900 && this.things.length < 190; k++) {
      const main = k < 460;
      const x = main ? between(-60, 1060) : between(LEFT + 200, RIGHT - 200);
      const y = between(70, bottom + 700);
      const layer = this.layerAt(y);
      const kind = BY_LAYER[layer][Math.floor(random() * BY_LAYER[layer].length)];
      const s = between(0.42, 0.86) * (kind === 'jaw' || kind === 'crystal' ? 1.5 : 1);
      const r = 52 * s;
      if (busy(x, y, r)) continue;
      if (near.some((q) => (q.x - x) ** 2 + (q.y - y) ** 2 < (q.r + r + 26) ** 2)) continue;
      near.push({ x, y, r });
      this.things.push({ kind, x, y, r, s, layer, turn: kind === 'eyes' ? 0 : between(-34, 34), phase: random() * 9 });
    }
    // Grass in stretches of 200, so that only what is on screen gets drawn
    const blades = {};
    const front = {};
    for (let x = LEFT; x < RIGHT; x += 9 + random() * 11) {
      const h = between(9, 26);
      const lean = between(-7, 7);
      const d = `M${(x - 3.4).toFixed(1)} 5Q${(x + lean * 0.2).toFixed(1)} ${(-h * 0.5).toFixed(1)} ${(x + lean).toFixed(1)} ${(-h).toFixed(1)}Q${(x + 3 + lean * 0.4).toFixed(1)} ${(-h * 0.4).toFixed(1)} ${(x + 4).toFixed(1)} 5z`;
      const row = random() < 0.5 || Math.abs(x - 236) < 25 || Math.abs(x - 1144) < 25 ? blades : front;
      const part = Math.floor(x / 200);
      row[part] = (row[part] ?? '') + d;
    }
    const stretches = (row) => Object.entries(row).map(([k, d]) => ({ x: k * 200, path: new Path2D(d) }));
    this.blades = stretches(blades);
    // The turf has a ragged hem: that is where the roots begin
    let hem = '';
    for (let x = RIGHT; x > LEFT;) { const step = between(5, 15); hem += `Q${(x - step / 2).toFixed(1)} ${between(7, 19).toFixed(1)} ${(x - step).toFixed(1)} ${between(5, 9).toFixed(1)}`; x -= step; }
    this.turf = new Path2D(`M${LEFT} -6H${RIGHT}V7${hem}V-6Z`);
    this.front = stretches(front);
    this.flowers = Array.from({ length: 34 }, () => ({ x: between(LEFT, RIGHT), h: between(18, 34), r: between(6, 9), turn: between(-14, 14) })).filter((f) => Math.abs(f.x - 236) > 70 && Math.abs(f.x - TREE) > 60 && Math.abs(f.x - 1215) > 95);
    this.flowers.push({ x: 1112, h: 22, r: 6, turn: -9 }, { x: 1298, h: 26, r: 7, turn: 8 });
    this.flowers.push({ x: 203, h: 15, r: 4.6, turn: -8 }, { x: 268, h: 21, r: 5.4, turn: 9 }, { x: 277, h: 12, r: 3.8, turn: 16 });
    this.flowers = this.flowers.filter((f) => f.x < mown[0] || f.x > mown[1]);
    this.roots = Array.from({ length: 9 }, (_, i) => ({ x: TREE - 38 + i * 9.5, dx: (i - 4) * between(40, 74), dy: between(150, 400) - Math.abs(i - 4) * 26, w: between(6, 12) }));
  }

  // Which layer a depth belongs to, 0 to 4.
  layerAt(y) { return Math.min(4, Math.max(0, Math.floor((y - TOP) / (this.scale * 0.2)))); }

  sky(ctx, view, clock, { sun: [sunX, sunY] = [60, -300], clear = false } = {}) {
    if (view.top > 4) return;
    ctx.fillStyle = C.sky;
    ctx.fillRect(view.left, view.top, view.right - view.left, 24 - view.top);
    oval(ctx, '#ffe9a0', sunX, sunY, 74);
    oval(ctx, '#ffd84f', sunX, sunY, 56);
    if (!clear) for (const [x, y, s] of [[420, -330, 1], [-240, -210, 0.8], [900, -470, 1.2], [1420, -300, 1], [1960, -420, 1.1], [2500, -280, 0.9]]) cloud(ctx, x + Math.sin(clock * 0.1 + x) * 14, y, s);
    fill(ctx, C.far, `M-9000 20V-90H${LEFT}Q-900 -210 -420 -92T260 -70T900 -120T1500 -64T2200 -140T${RIGHT} -80H9000V20Z`);
    fill(ctx, '#74bfae', `M-9000 20V-40H${LEFT}Q-700 -110 -160 -34T420 -52T1100 -26T1800 -74T2600 -30T${RIGHT} -40H9000V20Z`);
    if (view.right > TREE - 260 && view.left < TREE + 260) at(ctx, TREE, 4, 0, 1, 1, () => tree(ctx, Math.sin(clock * 0.7) * 1.2));
  }

  // The layers, and everything buried in them.
  ground(ctx, view, clock, awake) {
    if (view.bottom < -8) return;
    // However wide the window is, there is ground
    for (let i = 0; i < 5; i++) {
      const y = i ? levelY(0.2 * i, this.scale) : 0;
      if (y > view.bottom) break;
      ctx.fillStyle = C.soil[i];
      ctx.fillRect(view.left, Math.max(y, view.top), view.right - view.left, view.bottom - Math.max(y, view.top));
    }
    ctx.fillStyle = C.soil[0];
    ctx.fill(this.surface);
    this.bands.forEach((band, i) => {
      if (levelY(0.2 * (i + 1), this.scale) < view.bottom + 60) { ctx.fillStyle = C.soil[i + 1]; ctx.fill(band); }
    });
    if (view.top < 460 && view.right > TREE - 330) for (const r of this.roots) leaf(ctx, C.vein[0], [r.x, -4], [r.x + r.dx * 0.2, r.dy * 0.6], [r.x + r.dx, r.dy], (t) => r.w * (1 - t) + 1);
    if (view.top < DEN.y && view.left < 320 && view.right > 150) this.#nearby(ctx, clock);
    for (const o of this.things) {
      if (o.x + o.r < view.left || o.x - o.r > view.right || o.y + o.r < view.top || o.y - o.r > view.bottom) continue;
      if (o.kind === 'eyes') { if (!this.painting) this.#eyes(ctx, o, clock, awake); continue; }
      at(ctx, o.x, o.y, o.turn, o.s, o.s, () => o.draw ? o.draw(ctx) : THINGS[o.kind](ctx, C.vein[o.layer], C.soil[Math.max(0, o.layer - 1)]));
    }
  }

  // Small things around the place where you were sitting: they go by while you fall.
  #nearby(ctx, clock) {
    const dark = C.soil[1];
    const light = C.vein[0];
    for (const [x, dx, y, w] of [[196, -8, 34, 1.7], [205, 5, 22, 1.2], [213, -4, 40, 1.8], [224, 7, 27, 1.3], [238, -6, 36, 1.7], [249, 6, 24, 1.3], [258, -3, 42, 1.9], [270, 8, 30, 1.4], [282, -5, 36, 1.6]]) leaf(ctx, light, [x, 6], [x + dx * 1.6, y * 0.5], [x + dx, y], (t) => w * (1 - t) + 0.2);
    for (const [x, y, r] of [[199, 50, 3.4], [206, 54, 2.2], [221, 60, 2.8], [264, 57, 3.8], [271, 52, 2.2], [246, 66, 2.4], [188, 74, 4], [287, 78, 3.4]]) { oval(ctx, light, x, y, r * 1.3, r); oval(ctx, dark, x + r * 0.3, y + r * 0.35, r * 0.8, r * 0.5); }
    for (const [kind, x, y, s, turn] of [['worm', 178, 112, 0.34, 8], ['bulb', 297, 118, 0.34, -10], ['key', 176, 176, 0.32, 24], ['beetle', 299, 188, 0.28, -30], ['sock', 296, 236, 0.36, 14], ['snail', 172, 228, 0.3, 0]]) at(ctx, x, y + Math.sin(clock * 2 + x) * 0.6, turn, s, s, () => THINGS[kind](ctx, light, dark));
  }

  // From afar the ground is a set of painted tiles; only the eyes stay alive.
  // `carve` adds what has been dug. `rich` says how much of it: one burrow, or both.
  paint(x, y, rich = 1) {
    const key = `${Math.floor(x / 400)},${Math.floor(y / 400)}`;
    this.painted ??= new Map();
    if (this.painted.get(key)?.rich >= rich) return;
    const [left, top] = key.split(',').map((n) => n * 400);
    const c = sheet(500);
    const ctx = c.getContext('2d');
    ctx.setTransform(1.25, 0, 0, 1.25, -left * 1.25, -top * 1.25);
    const view = { left, top, right: left + 400, bottom: top + 400, z: 1.25 };
    this.painting = true;
    this.ground(ctx, view, 0, null);
    this.grass(ctx, view, 0);
    this.blade(ctx, view);
    this.painting = false;
    // The dotted lines of the scale
    ctx.setLineDash([2, 17]);
    if (left < 1100) for (const y of this.levels) if (y > top - 5 && y < top + 405) line(ctx, '#5fae8e', 4, `M${Math.floor(left / 19) * 19} ${y}H${Math.min(1090, left + 420)}`);
    ctx.setLineDash([]);
    this.carve?.(ctx, view);
    this.painted.set(key, { picture: dry(c), rich });
  }

  // 0: not ready. 1: the ground with the first burrow. 2: also the second one.
  tiles(ctx, view) {
    const at4 = (v) => Math.floor(v / 400);
    const want = [];
    for (let j = Math.max(-1, at4(view.top)); j <= at4(view.bottom); j++) for (let i = at4(view.left); i <= at4(view.right); i++) want.push([i, j]);
    // A missing tile is painted now, one per frame; until then the ground is drawn the slow way
    const gap = want.find(([i, j]) => !this.painted?.has(`${i},${j}`));
    if (gap) { this.paint(gap[0] * 400 + 1, gap[1] * 400 + 1); return 0; }
    let least = 2;
    // Every joint falls on a whole pixel. Otherwise a graphics card leaves a thin line between tiles.
    const now = ctx.getTransform();
    const px = (i) => Math.round(now.e + i * 400 * now.a);
    const py = (j) => Math.round(now.f + j * 400 * now.d);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (const [i, j] of want) {
      const tile = this.painted.get(`${i},${j}`);
      ctx.drawImage(tile.picture, px(i), py(j), px(i + 1) - px(i), py(j + 1) - py(j));
      least = Math.min(least, tile.rich);
    }
    ctx.setTransform(now);
    return least;
  }

  eyes(ctx, view, clock, awake) {
    for (const o of this.things) if (o.kind === 'eyes' && o.x + o.r > view.left && o.x - o.r < view.right && o.y + o.r > view.top && o.y - o.r < view.bottom) this.#eyes(ctx, o, clock, awake);
  }

  #eyes(ctx, o, clock, awake) {
    const d = awake ? Math.hypot(awake.x - o.x, awake.y - o.y) : 999;
    const open = (d < 330 ? 1 : 0.42) * (Math.sin(clock * 0.9 + o.phase) > 0.97 ? 0.1 : 1);
    const a = awake ? Math.atan2(awake.y - o.y, awake.x - o.x) : 0;
    for (const [x, r] of [[-17, 13], [16, 10.5]]) {
      oval(ctx, C.soil[1], o.x + x * o.s * 1.3, o.y, r * o.s * 1.7, r * o.s * 1.5);
      oval(ctx, C.cream, o.x + x * o.s * 1.3, o.y, r * o.s * 1.2, r * o.s * 1.2 * open);
      if (open > 0.3) oval(ctx, C.ink, o.x + x * o.s * 1.3 + Math.cos(a) * 4 * o.s, o.y + Math.sin(a) * 4 * o.s * open, r * o.s * 0.55, r * o.s * 0.62 * open);
    }
  }

  grass(ctx, view, clock) {
    if (view.top > 30 || view.bottom < -60) return;
    // Molehills. They were already on their way
    if (view.left < 190) for (const [x, r] of [[-216, 15], [-118, 18], [-26, 21], [58, 24], [139, 27]]) if (x + r * 2 > view.left) this.hill(ctx, x, r);
    this.#row(ctx, view, this.blades, C.grassDark);
    ctx.fillStyle = C.grass;
    ctx.fillRect(view.left, -6, view.right - view.left, 12);
    ctx.fill(this.turf);
    for (const f of this.flowers) {
      if (f.x < view.left - 20 || f.x > view.right + 20) continue;
      at(ctx, f.x, 0, f.turn + Math.sin(clock + f.x) * 2, 1, 1, () => { line(ctx, C.grassDark, 2.4, new Path2D(`M0 2Q-4 ${-f.h / 2} 0 ${-f.h}`)); daisy(ctx, 0, -f.h, f.r, f.x); });
    }
  }

  #row(ctx, view, row, colour) {
    ctx.fillStyle = colour;
    for (const { x, path } of row) if (x + 230 > view.left && x - 30 < view.right) ctx.fill(path);
  }

  hill(ctx, x, r) {
    at(ctx, x, -3, 0, r / 24, r / 24, () => {
      fill(ctx, C.soil[1], 'M-33 4C-30 -6 -22 -22 -9 -27C-2 -31 8 -29 13 -23C24 -16 30 -4 34 4Z');
      fill(ctx, C.soil[0], 'M-33 4C-30 -6 -22 -22 -9 -27C-2 -31 2 -30 5 -28C-6 -22 -10 -8 -8 4Z');
      oval(ctx, C.soil[0], 14, -10, 5, 4); oval(ctx, C.soil[2], 20, -4, 4, 3); oval(ctx, C.soil[1], -38, 2, 5, 4); oval(ctx, C.soil[1], 40, 3, 4, 3); oval(ctx, C.soil[2], -2, -18, 4, 3);
    });
  }

  blade(ctx, view) {
    if (view.top > 30 || view.bottom < -60) return;
    this.#row(ctx, view, this.front, C.grass);
  }
}

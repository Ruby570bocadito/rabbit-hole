// The place itself: the meadow, the hole, the ground cut in half and the mole's den.

import { C, Spring, at, fill, line, loop, oval, seededRandom } from './ink.js';
import { hand } from './mole.js';
import { DEN } from './plot.js';
import { Soil } from './soil.js';
import { HOME, World } from './world.js';

const LAMPLIT = '#3a7f62'; // the den floor with the lamps on

// The den was dug by hand: 100 units from the middle to the wall.
const SHAPE = (() => {
  const random = seededRandom(139);
  const rough = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2 + (random() - 0.5) * 0.16;
    const r = 100 * (1 + (random() - 0.5) * 0.15);
    const y = Math.sin(a) * r;
    return [Math.cos(a) * r, y > 66 ? 66 + (y - 66) * 0.42 : y];
  });
  const grow = (s) => loop(rough.map(([x, y]) => [x * s, y * s]));
  return { room: grow(1), halo: grow(1.13), floor: loop(rough.map(([x, y]) => [x * 0.985, y < 40 ? 40 : y * 0.985])) };
})();

export class Burrow extends World {
  constructor(host, { still, chart }) {
    super(host, { still });
    this.chart = chart; // the letters on the wall
    this.claws = { left: new Spring(0, 300, 17), right: new Spring(0, 300, 17) };
    this.hole = new Spring(0, 240, 20);
    this.warm = new Spring(0, 40, 12); // the den once the lamps are on
  }

  moving() { return [...super.moving(), this.claws.left, this.claws.right, this.hole, this.warm]; }

  // Plants the grass and buries things, away from where the hole and the den will be.
  bare() {
    const near = [{ ...DEN, r: 104 }, ...[40, 90, 140, 190].map((y) => ({ x: DEN.x, y, r: 44 }))];
    this.soil = new Soil({ bottom: 760, scale: 1120, busy: (x, y, r) => near.some((q) => (q.x - x) ** 2 + (q.y - y) ** 2 < (q.r + r + 16) ** 2) });
  }

  /* ---- Drawing ---- */

  // Back to front.
  paint(ctx, view) {
    this.soil.sky(ctx, view, this.clock);
    this.#hands(ctx);
    this.soil.ground(ctx, view, this.clock);
    // The two molehills beside you, until the ground gives way
    if (this.hole.value < 0.02 && view.top < 0) for (const [side, r] of [[-1, 10], [1, 13]]) this.soil.hill(ctx, HOME.x + side * 34, r);
    this.soil.grass(ctx, view, this.clock);
    this.#shaft(ctx, view, true);
    this.#shaft(ctx, view, false);
    this.#den(ctx, view);
    this.drawMole(ctx);
    this.drawYou(ctx);
    this.soil.blade(ctx, view);
    this.over?.(ctx);
  }

  // The claws that come up through the grass.
  #hands(ctx) {
    for (const [side, s] of [[-1, this.claws.left], [1, this.claws.right]]) {
      if (s.value < 0.01) continue;
      at(ctx, HOME.x + side * 33, 34 - s.value * 34, side * (-6 + 20 * Math.max(0, s.value - 1)), side * 0.42, 0.42, () => hand(ctx));
    }
  }

  // Dark edges first and light after, so that every tunnel opens into the next room.
  #shaft(ctx, view, edge) {
    const w = this.hole.value;
    if (w < 0.01 || view.top > DEN.y + DEN.r * 1.3) return;
    const warm = this.warm.value > 0.5;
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
      fill(ctx, edge || !warm ? C.tunnelDark : C.tunnel, edge ? SHAPE.halo : SHAPE.room);
    });
    if (edge || view.top > 10) return;
    // The far rim, and the turf hanging over the near one
    fill(ctx, C.grassDark, new Path2D(`M${x - half - 8} -8Q${x} -4.500 ${x + half + 8} -8V-3Q${x} 2 ${x - half - 8} -3Z`));
    fill(ctx, C.grass, new Path2D(`M${x - half - 14} -7Q${x - half} -12 ${x - half + 5} -2Q${x - half + 9} 16 ${x - half + 3} 26Q${x - half - 1} 10 ${x - half - 14} 9ZM${x + half + 14} -7Q${x + half} -12 ${x + half - 6} -1Q${x + half - 8} 12 ${x + half - 3} 20Q${x + half + 1} 9 ${x + half + 14} 9Z`));
  }

  #den(ctx, view) {
    if (view.top > DEN.y + DEN.r * 1.3 || this.hole.value < 0.01) return;
    const warm = this.warm.value > 0.5;
    at(ctx, DEN.x, DEN.y, 0, DEN.r / 100, DEN.r / 100, () => {
      fill(ctx, warm ? LAMPLIT : '#143a33', SHAPE.floor);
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
    // The letters to read out loud. There are four of them, always the same
    if (this.practice) {
      fill(ctx, '#0003', 'M61 -84L95 -80L91 -33L58 -37Z');
      fill(ctx, '#fff6df', 'M60 -86L94 -82L90 -35L57 -39Z');
      Object.assign(ctx, { fillStyle: C.ink, textAlign: 'center' });
      for (const [text, size, y] of this.chart.map((text, i) => [text, [15, 10, 7, 5][i], [-70, -59.5, -51, -44.5][i]])) at(ctx, 76, y, 6, 1, 1, () => { ctx.font = `800 ${size}px "Album", "Segoe UI Black", sans-serif`; ctx.fillText(text, 0, 0); });
      ctx.textAlign = 'left';
    }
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

  drawMole(ctx) {
    const { rise, x, y, s, room, floor } = this.den;
    if (rise.value < 0.01) return;
    ctx.save();
    // Inside its room, whatever sticks out belongs to the ground
    if (room) { const box = new Path2D(); box.addPath(SHAPE.room, new DOMMatrix([room.r / 100, 0, 0, room.r / 100, room.x, room.y])); box.rect(room.x - 400, room.y - 500, 800, 512); ctx.clip(box); }
    const sunk = (1 - rise.value) * 150 * s * 1.7;
    const hands = () => { if (rise.value > 0.3) at(ctx, x, y + sunk, 0, s, s, () => this.mole.hands(ctx)); };
    at(ctx, x, y + sunk, 0, s, s, () => this.mole.body(ctx));
    if (!rise.target) hands(); // going away, it lets go of the floor
    // The floor it leans on
    if (floor) fill(ctx, floor.colour, new Path2D(`M${x - 118} ${floor.y + 60}V${floor.y + 5}Q${x - 74} ${floor.y - 5} ${x - 30} ${floor.y + 3}T${x + 50} ${floor.y - 1}T${x + 118} ${floor.y + 3}V${floor.y + 60}Z`));
    ctx.restore();
    this.between?.(ctx); // whatever is on the floor, in front of it and behind its hands
    if (rise.target) hands();
  }
}

// One chamber: a hole dug around one video. The ones that mislead have teeth.

import { seededRandom } from './belief.js';
import { C, at, fill, loop, mix } from './ink.js';

// Eight shapes cut by hand, 100 units from the middle to the wall.
export const CAVES = Array.from({ length: 8 }, (_, k) => {
  const random = seededRandom(100 + k * 13);
  const rough = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2 + (random() - 0.5) * 0.16;
    const r = 100 * (1 + (random() - 0.5) * 0.15);
    const y = Math.sin(a) * r;
    return [Math.cos(a) * r, y > 66 ? 66 + (y - 66) * 0.42 : y];
  });
  const grow = (s, lump = 0) => loop(rough.map(([x, y], i) => [x * (s + (i % 2) * lump), y * (s + ((i + 1) % 2) * lump)]));
  const teeth = [];
  const shade = [];
  const bite = (deg, length, half) => {
    const a = (deg * Math.PI) / 180;
    const on = (angle, r) => [Math.cos(angle) * r, Math.sin(angle) * r * (Math.sin(angle) > 0 ? 0.84 : 1)];
    const [p, q] = [on(a - half, 104), on(a + half, 104)];
    const tip = on(a + (random() - 0.5) * 0.24, 100 - length);
    const m = on(a, 104);
    const bend = (u, v, s) => `${(mix(u[0], v[0], 0.5) + s * (v[1] - u[1]) * 0.12).toFixed(1)} ${(mix(u[1], v[1], 0.5) - s * (v[0] - u[0]) * 0.12).toFixed(1)}`;
    teeth.push(`M${p.join(' ')}Q${bend(p, tip, 1)} ${tip.join(' ')}Q${bend(tip, q, 1)} ${q.join(' ')}z`);
    shade.push(`M${m.join(' ')}L${tip.join(' ')}Q${bend(tip, q, 1)} ${q.join(' ')}z`);
  };
  // Few and uneven: a row of equal teeth looks like a saw
  for (let d = 206 + random() * 10; d < 342; d += 29 + random() * 10) bite(d, 32 + random() * 24, 0.2 + random() * 0.06);
  for (const d of k % 2 ? [22, 52, 146] : [30, 122, 154]) bite(d + random() * 8, 24 + random() * 16, 0.17 + random() * 0.05);
  return {
    room: grow(1), halo: grow(1.13), gum: grow(1.12, 0.07), lip: grow(1.03),
    floor: loop(rough.map(([x, y]) => [x * 0.985, y < 40 ? 40 : y * 0.985])),
    teeth: new Path2D(teeth.join('')), shade: new Path2D(shade.join('')),
  };
});

export const shape4 = (i, post) => CAVES[(i * 5 + post.id.length) % CAVES.length];

// `picture` is one frame of its video. `seen`: dug by somebody with eyes.
export function cave(ctx, p, picture, seen) {
  const { shape } = p;
  if (p.lies) {
    fill(ctx, C.lieDark, shape.gum);
    at(ctx, -2, -3, 0, 0.965, 0.965, () => fill(ctx, C.lie, shape.gum));
    fill(ctx, C.lieDark, shape.lip);
  } else fill(ctx, seen ? C.glow : C.tunnelDark, shape.halo);
  if (picture) {
    ctx.save();
    ctx.clip(shape.room);
    ctx.drawImage(picture, -108, -108, 216, 216);
    ctx.restore();
  } else fill(ctx, C.tunnel, shape.room);
  if (p.lies) { fill(ctx, C.cream, shape.teeth); fill(ctx, '#e6cf9e', shape.shade); }
}

// The same chamber with the light off: only the hole is left.
export function hollow(ctx, p) {
  fill(ctx, C.tunnelDark, p.shape.halo);
  fill(ctx, '#17463c', p.shape.room);
}

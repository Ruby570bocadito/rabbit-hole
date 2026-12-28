// The pencils every video is drawn with. One hand: flat shapes, one light from
// the upper left, a darker side on the right, and the same tired eyes.
//
// Everybody in the feed is an animal. An account is one animal in its own place,
// and a video is a joke (or a trap) in three beats: the drawing changes with the words.
//
// The board is 240 x 240, and a phone shows more of it: about x from -30 to 270
// and y from -150 (behind the title) to 440 (behind the caption). Three layers:
//   back    the place, from edge to edge     act   who does it
//   front   something close to the camera, at the corners
//
// What changes with the beats:
//   b1  b12  b2  b3  only2   there only on those beats (b2: from the second on)
//   in2  in3                 pops in on that beat, and stays
//   to2  to3                 moves there on that beat and stays, with a spring:
//                            style="--x:0px;--y:-20px;--r:12deg;--s:1.1;--t:.4s;--o:120px 180px"
//                            (--o is the point it turns around, on the board)
// What never stops: class "m-move" with the same numbers goes there and back; the
// other "m-" classes are in the stylesheet. One class per <g>: put one inside another.

export const INK = '#1a1d2b';
export const CREAM = '#fff3d6';
export const PAPER = '#fffdf6';
export const SHADE = '#d5dde6'; // the dark side of whatever is white
export const TIRED = '#b9a5d6'; // bags under the eyes

const n = (v) => +v.toFixed(1);

export const at = (x, y, inner, { r = 0, s = 1, sx = s, sy = s } = {}) =>
  `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ''}${sx !== 1 || sy !== 1 ? ` scale(${sx} ${sy})` : ''}">${inner}</g>`;
export const g = (cls, inner, style = '') => `<g class="${cls}"${style ? ` style="${style}"` : ''}>${inner}</g>`;

export const fill = (colour, d) => `<path d="${d}" fill="${colour}"/>`;
export const line = (colour, width, d) => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const oval = (colour, x, y, rx, ry = rx, turn = 0) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}"${turn ? ` transform="rotate(${turn} ${n(x)} ${n(y)})"` : ''} fill="${colour}"/>`;
export const box = (colour, x, y, w, h, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ''} fill="${colour}"/>`;
export const shadow = (x = 122, y = 226, rx = 66, ry = 8) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#0b1020" opacity=".2"/>`;

// An arm, a leg, a tail: a thick line with its dark side.
export const limb = (colour, dark, width, d) => line(dark, width, d) + at(n(-width * 0.09), n(-width * 0.07), line(colour, n(width * 0.8), d));

// Ink, one spark, and a lid of the colour of the skin. `lid` goes from 0 (wide awake) to 1.
export const eye = (x, y, r, lid = 0, skin = '#fff', edge = '#00000040') => {
  const [rx, ry] = [r * 0.84 + 1.6, r + 1.6];
  const cut = -r + lid * 2 * r;
  const half = rx * Math.sqrt(Math.max(0, 1 - (cut / ry) ** 2));
  const p = (v) => +v.toFixed(3); // half shut, a coarser number would leave a hair of the eye out
  return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(r * 0.84)}" ry="${n(r)}" fill="${INK}"/><circle cx="${n(x - r * 0.26)}" cy="${n(y - r * 0.1 + lid * r * 0.5)}" r="${n(r * 0.27)}" fill="#fff"/>${lid ? `<path d="M${p(x - half)} ${p(y + cut)}A${p(rx)} ${p(ry)} 0 ${cut > 0 ? 1 : 0} 1 ${p(x + half)} ${p(y + cut)}z" fill="${skin}"/><path d="M${n(x - half)} ${n(y + cut)}h${n(half * 2)}" stroke="${edge}" stroke-width="3" stroke-linecap="round"/>` : ''}`;
};
// Two of them, that blink together. The far one is a little smaller.
export const eyes = (x1, x2, y, r, lid, skin, edge) => `<g class="m-blink">${eye(x1, y, r, lid, skin, edge)}${eye(x2, y, r * 0.94, lid, skin, edge)}</g>`;
export const shut = (x1, x2, y, w = 10, up = 1) => line(INK, 4.6, `M${x1 - w} ${y}q${w} ${7 * up} ${w * 2} 0M${x2 - w} ${y}q${w} ${7 * up} ${w * 2} 0`); // up = -1: laughing
export const bags = (x1, x2, y, w = 9, colour = TIRED) => line(colour, 3.4, `M${x1 - w} ${y}q${w} ${w * 0.5} ${w * 2} 0M${x2 - w} ${y}q${w} ${w * 0.5} ${w * 2} 0`);
export const brows = (x1, x2, y, tilt = 0, w = 11, colour = INK) => line(colour, 5, `M${x1 - w} ${y - tilt}L${x1 + w} ${y + tilt}M${x2 - w} ${y + tilt}L${x2 + w} ${y - tilt}`); // tilt > 0: cross. < 0: worried
export const mouth = (d, width = 4.6) => line(INK, width, d);
// Talks while the video plays. (x, y) is the middle of the upper lip.
export const talk = (x, y, w = 13, h = 15, tongue = '#e07a94') =>
  `<g class="m-talk"><path d="M${x - w} ${y}Q${x} ${y - 4} ${x + w} ${y}Q${x + w - 1} ${y + h} ${x} ${y + h}Q${x - w + 1} ${y + h} ${x - w} ${y}Z" fill="${INK}"/><path d="M${x - w * 0.62} ${y + h * 0.78}Q${x} ${y + h * 0.36} ${x + w * 0.62} ${y + h * 0.78}Q${x} ${y + h * 1.12} ${x - w * 0.62} ${y + h * 0.78}Z" fill="${tongue}"/></g>`;

export const pixels = (rows, size, x0, y0, colour) =>
  rows
    .flatMap((row, y) => [...row].map((c, x) => (c === '#' ? `<rect x="${x0 + x * size}" y="${y0 + y * size}" width="${size + 0.4}" height="${size + 0.4}" fill="${colour}"/>` : '')))
    .join('');

export const spikes = (count, inner, outer, cx, cy) =>
  Array.from({ length: count * 2 }, (_, i) => {
    const r = i % 2 ? inner : outer * (1 + ((i * 5) % 3) * 0.05);
    const a = (Math.PI * i) / count;
    return `${(cx + r * Math.sin(a)).toFixed(1)},${(cy - r * Math.cos(a)).toFixed(1)}`;
  }).join(' ');

export const star = (x, y, r, colour = CREAM, cls = 'm-twinkle') =>
  `<path class="${cls}" style="animation-delay:${((x * 7 + y + 400) % 13) / 10}s" d="M${x} ${y - r}q${n(r * 0.18)} ${n(r * 0.82)} ${r} ${r}q${n(-r * 0.82)} ${n(r * 0.18)} ${-r} ${r}q${n(-r * 0.18)} ${n(-r * 0.82)} ${-r} ${-r}q${n(r * 0.82)} ${n(-r * 0.18)} ${r} ${-r}z" fill="${colour}"/>`;

// The graphics of whoever wants you to stay: a fat arrow drawn over the video.
export const arrow = (x, y, turn = 0, s = 1, colour = '#ffd23f') =>
  at(x, y, `<path d="M-46 -4C-34 -22 -14 -28 8 -22L6 -38L46 -10L16 20L13 4C-6 -2 -20 2 -30 14Z" fill="${INK}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>${fill(colour, 'M-46 -4C-34 -22 -14 -28 8 -22L6 -38L46 -10L16 20L13 4C-6 -2 -20 2 -30 14Z')}`, { r: turn, s });

// A place. `wall` is what the title is read against, so nothing may stand out in
// it above y = -10; `on` is the colour of the words over that wall.
export const place = (wall, on, art) => ({ wall, on, art });
export const floor = (colour, y = 236, d = `M-90 ${y + 5}Q30 ${y - 6} 130 ${y}T330 ${y - 2}V520H-90Z`) => fill(colour, d);

// One video. `still` is the beat that shows it best in a small picture.
export const video = (where, act, { front = '', back = '', punch = 0, still = 1 } = {}) => ({ place: where, act, front, back, punch, still });

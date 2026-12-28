// The mind and sleep: an elephant who listens, and an owl you would believe

import { CREAM, INK, PAPER, SHADE, arrow, at, bags, box, eye, eyes, fill, floor, g, limb, line, mouth, oval, place, shut, star, talk, video } from './art.js';

const GOLD = '#f7c93e';
const GREY = '#8b93a8';
const WHITE = [PAPER, SHADE];
// The pencils that wear out first
const [WOOD, OAK, SKY, HONEY, LIGHT, STEEL, AMBER, ROSE, CORN, BLUE] = ['#8a5d3b', '#a9774f', '#5a9fd4', '#f0c67c', '#ffe7a6', '#8b95b3', '#e2a93c', '#c4778a', '#e9b54a', '#5c86d6'];
// One drawing for each beat, or until something happens
const three = (a, b, c) => g('b1', a) + g('only2', b) + g('b3', c);
const until2 = (a, b) => g('b1', a) + g('b2', b);
const until3 = (a, b) => g('b12', a) + g('b3', b);
const one = (v) => +v.toFixed(1);
// The left half and, in the shade, the right one
const both = (half, x = 240) => half(0) + at(x, 0, half(1), { sx: -1 });
const duo = (c, light, dark) => fill(c[0], light) + fill(c[1], dark);
const round = (c, x, y, rx, ry = rx) => oval(c[1], x, y, rx, ry) + oval(c[0], x - rx * .1, y - ry * .07, rx * .88, ry * .9);
const tube = (c, w, d) => limb(c[0], c[1], w, d);
// How it looks at you { lid, look, blind, wakes } and says it { says, lip }
const gaze = (o, x1, x2, y, r, lid, skin, edge) => bags(x1, x2, one(y + r * 1.25), one(r * .8)) + (o.blind ? shut(x1, x2, y, one(r * .95), o.blind) : o.wakes ? until2(eye(x1, y, r, .7, skin, edge) + eye(x2, y, r * .94, .7, skin, edge), eyes(x1, x2, y, r, 0)) : at(o.look ?? 0, 0, eyes(x1, x2, y, r, o.lid ?? lid, skin, edge)));
const lips = (o, x, y, w, h, d) => (o.says ? talk(x, y, w, h) : mouth(o.lip ?? d));
const put = (x, y, s, thing) => at(x, y, thing, { s });
// The same for a head, which is drawn around (120, 100)
const mini = (x, y, s, head) => put(one(x - 120 * s), one(y - 100 * s), s, head);

// A tube through 'x y x y', as thick as you say at each point
const thick = (points, w) => points.match(/\S+ \S+/g).map((p, i) => [...p.split(' ').map(Number), w[i] ?? w.at(-1)]);
const hose = (pts) => {
  const P = [pts[0], ...pts, pts.at(-1)];
  const on = pts.slice(1).flatMap((_, i) => Array.from({ length: 9 }, (_, j) => [0, 1, 2].map((m) => {
    const [a, b, c, d] = P.slice(i, i + 4).map((p) => p[m]);
    const t = j / 8;
    return b + ((c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) / 2;
  })));
  const side = (k) => on.map(([x, y, w], i) => {
    const [a, b] = [on[i - 1] ?? on[0], on[i + 1] ?? on[i]];
    const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
    return `${one(x + k * w * Math.sin(turn))} ${one(y - k * w * Math.cos(turn))}`;
  });
  return `M${side(.5).join('L')}A1 1 0 0 1 ${side(-.5).reverse().join('L')}A1 1 0 0 1 ${side(.5)[0]}Z`;
};
const coil = (c, points, w) => {
  const pts = thick(points, w);
  return duo([c[1], c[0]], hose(pts), hose(pts.map(([x, y, v]) => [x - v * .06, y - v * .07, v * .8])));
};

// Something fluffy
const puff = (colour, x, y, rx, ry = rx, count = 9) => fill(colour, `M${Array.from({ length: count + 1 }, (_, i) => (i * 2 * Math.PI) / count).map((a) => `${one(x + rx * Math.cos(a))} ${one(y + ry * Math.sin(a))}`).join('A1 1 0 0 1 ')}Z`);

const bubble = (inner, tail = 'M-34 26-38 52-6 26Z') => box(PAPER, -56, -34, 112, 66, 16) + fill(PAPER, tail) + inner;
const ASK = line(INK, 8, 'M-13-12c1-16 27-16 27 0C14-2 0-2 0 9') + oval(INK, 0, 22, 5);
const dots = (c = INK) => oval(c, -22, 0, 7) + oval(c, 0, 0, 7) + oval(c, 22, 0, 7);
// Writing, for people who will not read it
const notes = (x, y, w, rows, gap = 15, c = GREY) => line(c, 5, Array.from({ length: rows }, (_, i) => `M${x} ${y + i * gap}h${Math.round(w * (.5 + ((i * 7) % 5) * .125))}`).join(''));
// Somebody going on and on
const chat = (x, y, s, tail) => put(x, y, s, bubble(notes(-44, -16, 84, 3), tail));
const drop = (x, y, s = 1, c = '#8fd6f7') => put(x, y, s, fill(c, 'M0-10C4-3 6 0 6 4A6 6 0 0 1-6 4c0-4 2-7 6-14Z'));
const falling = (inner, delay = 0) => at(0, 0, g('m-shot', inner, `animation-delay:-${delay}s`), { sx: 1, sy: -1 });
const rain = (d, c = '#a9d0ea') => falling(line(c, 4, d));
const mug = (x, y, s = 1) => put(x, y, s, `${line(SHADE, 6, 'M14-6Q28-6 24 6q-3 8-13 6')}${duo(WHITE, 'M-17-16H17L14 16Q0 21-14 16Z', 'M17-16 14 16Q8 19 2 19L6-16Z')}${oval(WOOD, 0, -16, 17, 4.5)}${g('m-steam', line('#ffffffa0', 4, 'M-5-26q-5-7 0-13t0-12M7-26Q2-33 7-39T7-51'))}`);
// Look here. And here
const here = (x, y, turn, s = .8) => at(x, y, g('m-move', arrow(0, 0), '--x:9px;--t:.4s'), { r: turn, s });
// Another room: it covers the one behind
const all = (c) => box(c, -90, -230, 420, 760);
// Dashes: a zip, the stripes of a scarf
const dashed = (c, w, dash, d) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}"/>`;
const zed = (x, y, s = 1, delay = 0, c = CREAM) => put(x, y, s, g('m-zed', line(c, 6, 'M-7-8H7L-7 8H7'), `animation-delay:${delay}s`));
const clock = (h, m = 0) => line(BLUE, 7, 'M-16 22l-6 9m38-9 6 9') + oval(BLUE, -17, -24, 10) + oval(BLUE, 17, -24, 10) + oval(BLUE, 0, 0, 29) + oval(PAPER, -1.5, -1.5, 23) + [[-11, h * 30 + m / 2], [-17, m * 6]].map(([y, r]) => at(0, 0, line(INK, 4.6, `M0 0V${y}`), { r })).join('');
const specs = (x, y, r = 18) => line('#b98a2e', 5, [x, 240 - x].map((v) => `M${v - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join('') + `M${x + r} ${y - 3}H${240 - x - r}`);

// Hablar ayuda: an elephant. All ears

const SKYLINE = ['#f3d5b5', '#d9a987', '#c98f6d'];
const LEAVES = ['#5b9a68', '#48835a', '#7fbb84'];
const POT = duo([CREAM, '#e4cfa8'], 'M-27-24H27L20 26H-20Z', 'M27-24 20 26H4l6-50Z') + box('#e4cfa8', -30, -28, 60, 10, 4);
const ROOM = place(SKYLINE[0], INK, `
  ${oval('#f9e4cb', 2, 58, 74)}${duo(['#e9b964', '#cf9a45'], 'M-34 44-20 4H22L36 44Z', 'M22 4L36 44H12L8 4Z')}${box(OAK, -2, 44, 6, 190, 3)}
  ${floor(SKYLINE[1], 214)}${fill(SKYLINE[2], 'M-90 262q150-12 420-2V520H-90Z')}
  ${at(262, 206, duo(LEAVES, 'M0-20c-40-14-46-56-34-82C-12-84 2-58 0-20Z', 'M0-20C32-32 46-64 40-94 16-82 2-56 0-20Z') + fill(LEAVES[2], 'M0-20C-12-56-6-96 8-120 22-88 18-52 0-20Z') + POT)}`);
const STOP = place(SKYLINE[0], INK, `
  ${oval('#f9e4cb', 176, 60, 66)}${fill('#e6bf98', 'M-90 140h80V96H34v44H52V74h60v66h16V110h50v30h18V84H330V240H-90Z')}
  ${box(OAK, 20, 40, 7, 210, 3)}${box('#3d6fb5', -4, 22, 54, 46, 9)}${box(CREAM, 6, 33, 34, 20, 5)}${fill('#3d6fb5', 'M10 37H21v8H10Zm15 0H36v8H25Z')}${oval(CREAM, 14, 55, 4)}${oval(CREAM, 32, 55, 4)}
  ${floor(SKYLINE[1], 238)}${fill(SKYLINE[2], 'M-90 274q150-8 420-2V520H-90Z')}`);
const STAGE = place(HONEY, INK, `${fill('#e9b964', 'M-90-230h38l12 750H-90Zm80 0H30l6 750H0Zm102 0h40l-2 750H92Zm104 0h38l-8 750H190Z')}${floor('#b9793f', 240)}`);
// Hangs from (0, 0), to the left. The right one, in the shade
const CLOTH = ['#a85a74', '#8a4560', '#6d3349'];
const drape = (k = 0) => fill(CLOTH[k], 'M-170 0H0C8 90-14 150 4 230c8 70-4 150 2 290H-170Z') + line(CLOTH[k + 1], 10, 'M-26 6c6 84-14 144 2 224s-6 150-2 290M-66 6c8 94-10 154 4 514M-108 6c6 94-10 154 4 514');

const HIDE = ['#9aaacd', '#7687b1', '#bcc8e4', '#566792'];
const WOOL = ['#3f9180', '#2f7063', '#5fae9c'];
// The trunk goes wherever it is needed
const nose = (points) => {
  const on = thick(points, [30, 37, 31, 25, 20, 18]);
  return duo([HIDE[1], HIDE[0]], hose(on), hose(on.map(([x, y, w], i) => [x - (i ? 2.6 : 0), y - (i ? 1.8 : 8), w * (i ? .84 : 1.1)])));
};
const DOWN = '120 98 119 126 113 152 95 168 74 158';
const LEAN = '120 98 124 126 136 148 156 160 172 176';
const HANKY = '120 98 125 126 142 146 166 146 176 124';
const BLOW = '120 98 117 124 99 146 64 151 30 144';

const elephant = ({ brow = 0, trunk = DOWN, ...o } = {}) => `
  ${both((k) => g('m-ear-l', fill(HIDE[k], 'M86 54C68 24 18 18-4 46c-20 28-6 76 18 104 12 14 30 8 42-6s24-20 34-24Z') + fill(['#e8b4bf', '#c98fa2'][k], 'M74 66C54 46 26 44 12 62 0 82 8 116 24 136c10 12 20 6 28-4 10-12 20-18 30-22Z') + (k ? '' : line(HIDE[2], 5, 'M4 58C16 36 44 30 64 42'))))}
  ${line(HIDE[1], 4, 'M112 36q-4-12-12-14m20 15q1-13-2-20m9 19q6-10 13-11')}
  ${duo(HIDE, 'M72 92c-4-38 20-60 38-57q10 2 20 0c18-3 42 19 38 57 0 28-14 38-21 50-11 15-43 15-54 0-7-12-21-22-21-50Z', 'M168 92c4-38-20-60-36-57 20 13 30 37 28 63s-16 44-36 55c11 0 18-4 23-11 7-12 21-22 21-50Z')}
  ${oval('#d9a5bd', 86, 116, 10, 6.5)}${oval('#b98aa8', 153, 116, 9, 6)}${lips(o, 135, 138, 9, 11, 'M122 144q18 4 27-12')}
  ${nose(trunk)}${line(HIDE[1], 3, 'M103 122q8 4 17 2m-20 14q8 5 17 4')}
  ${gaze(o, 92, 148, 92, 11.5, .2, HIDE[0], HIDE[3])}${line(HIDE[3], 4.4, `M80 ${74 + brow}Q90 66 100 ${70 - brow}M140 ${70 - brow}Q150 66 160 ${74 + brow}`)}`;
const paw = (x, y, turn = 0, s = 1) => at(x, y, round(HIDE, 0, -3, 22, 24) + oval(CREAM, -10, -20, 4.6, 5.6, -22) + oval(CREAM, 1, -23, 5, 5.6) + oval('#e4d6bd', 12, -18, 4.4, 5.4, 24), { r: turn, s });
const cardigan = `
  ${fill(HIDE[1], 'M86 126h68l18 94H68Z')}${fill(CREAM, 'M76 176q44 60 90 0V520H76Z')}
  ${duo(WOOL, 'M-18 520C-24 320 0 206 84 164c-2 46 20 72 28 104V520Zm276 0c6-200-18-314-102-356 2 46-20 72-28 104V520Z', 'M258 520c6-200-18-314-102-356 34 42 58 156 50 356Z')}
  ${line(WOOL[2], 9, 'M80 172c0 40 24 68 32 98V520')}${line(WOOL[1], 9, 'M160 172c0 40-24 68-32 98V520')}${oval(CREAM, 116, 300, 4.5)}${oval(CREAM, 116, 350, 4.5)}`;
// The rest of it, on a bench
const sitting = (head) => `${tube(HIDE, 27, 'M86 206q-4 20-4 32')}${limb(HIDE[1], HIDE[3], 27, 'M124 206q4 20 4 32')}${oval(HIDE[1], 78, 246, 19, 9)}${oval(HIDE[3], 126, 246, 19, 9)}
  ${duo(WOOL, 'M76 146c-22 18-24 54-18 68q47 10 94 0c6-14 4-50-18-68Z', 'M134 146c22 18 24 54 18 68q-12 3-28 4c10-22 10-48-2-72Z')}${fill(CREAM, 'M88 150q17 20 34 0l-14 66h-8Z')}
  ${mini(105, 106, .56, head)}${tube(WOOL, 23, 'M70 170q-12 26 12 34')}${limb(WOOL[1], '#28604f', 23, 'M142 170q10 26-14 34')}${oval(HIDE[0], 88, 205, 11, 10)}${oval(HIDE[1], 120, 205, 11, 10)}`;
// That is all a knot is
const knot = coil(HIDE, '118 178 108 196 90 206', [24, 21, 18]) + coil(HIDE, '148 146 122 162 92 174', [25, 27, 25]) + coil(HIDE, '90 146 118 160 148 176', [25, 28, 25]) + line(HIDE[1], 3, 'M104 142q6 8 2 18m20-6q6 8 2 18');
const cloth = fill(PAPER, 'M160 92q18-8 36 2-6 14 2 30-20-6-36 2 4-18-2-34Z') + line(SHADE, 3.4, 'M170 100q10 8 8 18m8-20q-4 6-2 12');
const breath = (d) => line('#ffffffb0', 6, d);

// The phone rings at grandma's
const RING = oval(WOOL[0], 0, 0, 13) + line(PAPER, 5, 'M-5-5Q-4 4 5 5');
const GRAN = elephant({ wakes: 1 }) + specs(92, 94, 20) + puff('#eef1f4', 120, 26, 26, 14, 8);
// Its friend, who closes up when things are bad
const DILLO = ['#b98577', '#8d5f55', '#f0cdb4', '#5f3f3a'];
const ball = `${round(DILLO, 0, 0, 38)}${line(DILLO[1], 4, 'M-27-20Q0-8 24-24M-35-5Q0 12 33-9M-31 13Q0 31 30 9')}${line('#d9ac9c', 4, 'M-25-26q11-9 23-9')}`;
const dillo = (o = {}) => `
  ${round(DILLO, 1, 26, 38, 36)}${line(DILLO[1], 4, 'M-37 14q11 6 19 4M-35 34q9 4 19 2M22 18q8 2 15-4M20 36q8 2 15-2')}${oval(DILLO[2], -1, 38, 18, 21)}
  ${both(() => oval(DILLO[1], -21, -21, 9, 11, -30) + oval(DILLO[2], -21, -20, 4.5, 6.5, -30), 0)}
  ${fill(DILLO[2], 'M-25-6c0-18 11-22 25-22S26-22 25-6C24 8 14 12 11 22c-3 8-19 8-22 0C-14 12-24 8-25-6Z')}
  ${fill(DILLO[0], 'M-27-8C-28-28-14-35 0-35S28-28 27-8C16-16 8-16 0-8c-8-8-16-8-27 0Z')}${line(DILLO[1], 3.4, 'M-22-19Q0-29 22-19')}
  ${gaze(o, -12, 12, 0, 7, .3, DILLO[2], DILLO[3])}${oval(DILLO[3], 0, 12, 5.5, 4)}${mouth('M-5 17q6 4 12-1', 3)}`;

// Mi cabeza: a brain with legs and too much free time

const LOBE = ['#f2a7b8', '#d17f99', '#fbc9d3', '#b9607f'];
const OLD = ['#dcb9cf', '#b48ba6', '#efd9e6', '#93688a'];
const brain = (o = {}, c = LOBE) => `
  ${duo(c, 'M120 46c-8-14-30-12-36 0-18-6-34 8-30 24-16 4-20 26-8 36-8 16 6 34 24 30 8 14 34 16 42 8q4 4 8 4t8-4c8 8 34 6 42-8 18 4 32-14 24-30 12-10 8-32-8-36 4-16-12-30-30-24-6-12-28-14-36 0Z', 'M156 46c18-6 34 8 30 24 16 4 20 26 8 36 8 16-6 34-24 30-8 14-34 16-42 8q-4 4-8 4c20-2 38-10 40-22 16-8 18-22 10-30 10-14 2-26-6-28 4-12-2-20-8-22Z')}
  ${line(c[1], 5, 'M120 46c-6 12 6 20-1 32M84 46c10 8 8 20-2 22M54 70c12-2 22 6 19 16M46 106c8-8 20-6 22 4M96 58c8 4 8 14 1 18m47-22c-8 6-6 16 2 20')}${line(c[3], 5, 'M186 70c-10 0-16 8-14 16m22 20c-8-6-18-4-20 6M156 46c-2 6 0 14 6 16')}${line(c[2], 5, 'M62 78c-8 4-12 12-9 20M94 42c6-4 14-2 18 4')}
  ${gaze(o, 98, 142, 100, 11.5, .34, c[0], c[3])}${lips(o, 120, 124, 12, 13, 'M108 127q12 9 26-1')}`;
const OLDIE = `${puff(OLD[1], 120, 26, 34, 24)}${puff(OLD[2], 117, 23, 29, 20)}${brain({ lid: .3 }, OLD)}${specs(98, 104)}`;
const noodle = (d, c = LOBE) => line(c[3], 11, d) + line(c[1], 8, d);
const shoe = (x, y) => at(x, y, fill('#3d6fb5', 'M-12-12H8C10-4 24-4 25 8H-12Z') + box(CREAM, -13, 6, 39, 6, 3));

const THREE = place('#2b2d5c', CREAM, `${box('#1f2148', 172, 12, 92, 120, 6)}${box('#4a4f8c', 179, 19, 78, 106, 3)}${oval(CREAM, 226, 50, 15)}${floor('#22244a', 222)}`);
const QUILT = duo(['#7d6bb0', '#5f4f90'], 'M-90 520V268c60-32 110-42 150-28q32 14 60 16 28-2 64-18c46-12 96 2 146 30V520Z', 'M184 238c46-12 96 2 146 30V520H210c26-120 14-230-26-282Z') + line('#9c8bcb', 7, 'M22 244C6 280 6 330 14 380M160 268c-8 32-8 72-2 112');
// Sixth grade, canteen, a Tuesday
const PASTA = puff('#d39f4a', 120, 58, 58, 18, 11) + puff(HONEY, 117, 54, 54, 15, 11) + line(HONEY, 9, 'M66 60q-8 24-2 46M172 60q10 26 2 52') + duo(WHITE, 'M66 46C70 10 96 0 120 0c26 0 50 10 54 46Z', 'M174 46c-4-36-28-46-42-46 18 14 24 30 24 46Z');
const DAY = place('#bfe0d2', INK, `${box('#dff1e6', -22, 0, 84, 104, 6)}${box('#a5d0c0', 16, 0, 7, 104)}${floor('#93c0ae', 214)}`);
// What comes out of a five-minute drawer
const SOCK = fill(SKY, 'M-22-18H8V2Q24 4 24 14q-2 8-16 8H-8Q-22 20-22 8Z') + box(CREAM, -24, -22, 34, 10, 4);
const heap = puff('#e0b45c', 178, 170, 58, 44) + puff(ROSE, 60, 176, 56, 46) + puff('#7566a8', 118, 160, 62, 48, 10) + box('#3f9180', 24, 118, 52, 14, 3) + box('#e9d7ae', 30, 106, 44, 12, 3) + at(182, 118, oval('#d9925a', 0, 0, 23) + line('#8c5430', 3.4, 'M-22-4Q0 6 22-6M-6-22Q4 0-4 23')) + line(INK, 5, 'M96 116c-26-26 44-32 34-4s40 28 30-16') + at(210, 176, SOCK, { r: 30 });
const note = (x, y, s = 1) => put(x, y, s, line(INK, 5, 'M7 16V-14l17-6V8') + oval(INK, 1, 17, 8, 6.4, -20) + oval(INK, 18, 9, 8, 6.4, -20));
const crochet = Array.from({ length: 12 }, (_, i) => at(98 + (i % 4) * 40, 236 + (i >> 2) * 40, box([CORN, ROSE, SKY, '#5fae9c'][(i * 3 + (i >> 2)) % 4], -20, -20, 41, 41, 4) + oval(CREAM, 0, 0, 13) + oval([ROSE, '#3f9180', CORN, '#8a72a8'][(i * 5) % 4], 0, 0, 7))).join('');

// Los que saben: moths around a lamp. There is always room for one more

const DUST = ['#eedcb8', '#c9ab7c', '#c8965c', '#96683c', '#6e4a30'];
const ASH = ['#d8cde4', '#a99bc0', '#8f7fb4', '#69598e', '#4c3f6c'];
const RUST = ['#e6bf94', '#b98a60', '#a2624a', '#774433', '#532d24'];
const LAMP = place('#2a2140', CREAM, `${oval('#3a2e55', 40, 56, 124)}${oval('#54416a', 40, 56, 68)}${line('#15102a', 8, 'M-16 240V34Q-16 4 14 4H40V20')}
  ${oval(LIGHT, 40, 48, 17, 13)}${duo(['#8a72a8', '#6b5685'], 'M12 48q2-28 28-28T68 48Z', 'M50 21q16 3 18 27H54q2-18-4-27Z')}${floor('#1f1831', 232)}`);
// From the neck up
const muzzle = (c, o) => `
  ${both((k) => fill(c[k], 'M-8-18C-20-36-36-50-58-54-56-36-36-18-8-18Z') + line(c[1 + 2 * k], 2.6, 'M-8-18Q-26-40-55-52m36 22-11 5m3-13-14 5m4-12-13 2m32 13-1-6m-8-2-1-7m-9 0-2-6'), 0)}
  ${puff(c[1], 0, 42, 30, 28, 13)}${puff(c[0], -3, 39, 25, 23, 12)}${round(c, 0, 0, 32, 28)}
  ${gaze(o, -14, 14, 0, 12, .3, c[0], c[3])}${lips(o, 0, 16, 6, 8, 'M-7 17q7 6 14 0')}`;
const moth = (c, { open, ...o } = {}) => both((k) => (open
  ? fill(c[2 + k], 'M-6 20c-24-42-72-64-98-56-8 32 6 76 38 94-4 24 16 42 38 34C-8 84-2 62-2 44Z') + line(c[3 + k], 5, 'M-95-24c2 30 15 54 37 66m-1 30c13 7 25 4 34-6') + oval(c[3 + k], -64, 6, 13, 15, -30) + oval(c[0], -66, 3, 7.5, 9, -30)
  : fill(c[2 + k], 'M0 22c-34-2-62 40-70 106 26 14 54 12 71-2Z') + line(c[3 + k], 5, 'M-60 122c18 8 36 8 50 0') + oval(c[3 + k], -40, 84, 12, 15, 16) + oval(c[0], -42, 81, 7, 9, 16)), 0) + muzzle(c, o);
// A friend. Not of theirs
const glow = oval('#ffe7a640', 4, 34, 46) + round([LIGHT, '#e9c264'], 4, 36, 19, 22) + fill('#516b39', 'M-20-4C-24 26-10 40 5 40S30 26 24-4Z') + round(['#eac9a0', '#c9a274'], 1, -8, 24, 21) + gaze({}, -10, 10, -10, 7, .2, '#eac9a0', '#8a6a48') + mouth('M-6 3Q0 9 7 2', 3.4);

// Mente clara: a white owl in a very tidy room

const WALL = place('#b4ced0', INK, floor('#8fb0b0', 232));
const STUDY = place(WALL.wall, INK, `${WALL.art}
  ${[['#4f7f86', 60], ['#3f6a72', 66], ['#e0b45c', 56], ['#d9925a', 62], ['#8a5a6a', 52], ['#6f4658', 58]].map(([c, h], i) => box(c, 190 + i * 13, 60 - h, 11, h, 2)).join('')}${box('#8fb0b4', 178, 60, 160, 9, 3)}${box('#7da0a5', 178, 69, 160, 4)}
  ${box('#9a6f4c', -26, 6, 62, 50, 3)}${box('#fdf8e8', -20, 12, 50, 38)}${line('#b9ad93', 3, 'M-10 22H20m-30 8H14')}${oval('#d8a53a', 18, 40, 6)}`);
const CINE = place('#25305a', CREAM, fill('#33406e', 'M212 6-90 40V190L212 22Z') + box(CREAM, 206, 4, 20, 20, 4));
const CALM = place('#364b73', CREAM, `${box('#24345a', -18, 2, 84, 116, 42)}${box('#5a76a8', -12, 8, 72, 104, 36)}${oval(CREAM, 26, 46, 16)}${floor('#24345a', 222)}${oval('#3b5080', 120, 254, 112, 18)}${oval('#1f2d50', 120, 252, 60, 8)}`);

const DOWNY = ['#fbfaf4', '#d3dbe4'];
const NECK = ['#34405f', '#262f49', '#4d5c80'];
// Seen from behind it is only this. Owls can turn all the way round
const crown = round(DOWNY, 120, 98, 67, 64) + line('#c3bfc0', 4, 'M100 46l3 6m13-10 1 7m15-6-1 7M92 56l3 5m29-6v6m-16-7 2 6');
const owl = (o = {}) => `${crown}
  ${both((k) => oval(['#e9edf0', '#dfe5ec'][k], 90, 100, 33, 35) + oval([LIGHT, '#f7d98c'][k], 92, 98, 22))}
  ${gaze(o, 92, 148, 98, 13, .24, LIGHT, '#c69a3e')}${specs(92, 98, 23)}
  ${line('#b98a2e', 5, 'M69 95 56 90m115 5 13-5')}${line('#fff', 2.4, 'M75 87a5 5 0 1 0 10 0 5 5 0 1 0-10 0m56 0a5 5 0 1 0 10 0 5 5 0 1 0-10 0')}
  ${both((k) => fill(['#fff', '#e4e9ef'][k], 'M121 92c-3-20-17-32-37-35-14-2-26-6-37-14 1 17 15 29 35 30 18 1 30 7 39 19Z'))}
  ${o.says ? talk(120, 122, 7, 12) : line('#8d97a8', 3.6, 'M106 134q7 7 14 2 7 5 14-2')}${duo([AMBER, '#bd8425'], 'M109 110q11-12 22 0-1 14-11 22-10-8-11-22Z', 'M131 110q-4-6-10-7 5 15-1 29 10-8 11-22Z')}`;
const jumper = `
  ${duo(NECK, 'M-6 520c-6-200 4-314 80-344h92c76 30 86 144 80 344Z', 'M166 176c76 30 86 144 80 344H186c20-120 18-270-36-344Z')}${line(NECK[2], 7, 'M8 330C6 260 22 214 56 196')}
  ${duo(NECK, 'M78 140h84l6 38q-48 30-96 0Z', 'M162 140l6 38q-12 8-28 12c8-16 8-34 6-50Z')}${line(NECK[1], 3.4, 'M74 164q46 28 92 0')}`;
// Four feathers that point, count and hold
const quill = (d) => line(DOWNY[1], 15, d) + at(-1.5, -1.5, line(DOWNY[0], 11.5, d));
// Somebody else who can do it
const fan = (c, x) => tube(c, 24, `M${x} 340V260`) + tube(c, 10, `M${x - 6} 256l-9 -22M${x - 1} 254l-6 -26M${x + 5} 254l6 -26M${x + 10} 256l9 -22`);
const POINT = 'M-7 6-9-31M1 5 2-9M9 6 11-5M3 9-3 4';
const wing = (x, y, turn = 0, d = 'M0 6-17-16M0 4-7-27M0 4 6-28M2 6 18-18', s = 1) => at(x, y, quill(d), { r: turn, s });
// Its arm, up to there
const reach = (x, y, ...how) => tube(NECK, 42, `M248 340Q${x + 56} ${y + 50} ${x + 10} ${y + 18}`) + wing(x, y, ...how);
// A photo, with whatever fits inside
const snap = (w, h, inner) => box('#bfe0d2', -w, -h, w * 2, h * 2) + inner + fill(PAPER, `M${-w - 7} ${-h - 7}H${w + 7}V${h + 20}H${-w - 7}ZM${-w} ${-h}V${h}H${w}V${-h}Z`);

// Un paseo: a moose with a scarf, and whoever lands on it

const PARK = place('#cfe2e6', INK, `${oval('#fdf3d3', 214, 50, 34)}${fill('#b5cfc4', 'M-90 168q70-72 160-18t260-22V260H-90Z')}${puff('#d9925a', -4, 128, 44, 48)}${puff('#e2ad62', 238, 146, 46, 44)}${line(WOOD, 11, 'M-4 154v86m242-74v74')}${floor('#c9a25e', 214)}`);
const FUR = ['#936a50', '#70503d', '#c39c7c', '#563a2c'];
const moose = ({ on = '', ...o } = {}) => `
  ${both((k) => fill(['#e3c794', '#b99762'][k], 'M100 62c-16-2-30-6-38-14-14 6-34 4-48-6S-10 18-10 4c8 8 16 12 23 12C9 8 9 0 12-7 18 4 26 10 34 11 32 4 34-3 39-8 43 2 49 9 57 13 58 6 62 0 67-3c2 15 7 31 19 41 8 6 14 10 20 14Z'))}${on}
  ${both((k) => fill(FUR[k], 'M88 74c-20-10-38-6-48 8 14 12 32 12 48 8Z'))}
  ${duo(FUR, 'M84 78c0-22 18-30 36-30s36 8 36 30c0 20 2 34 9 52 9 32-13 56-45 56s-54-24-45-56c7-18 9-32 9-52Z', 'M156 78c0-22-18-30-30-30 16 10 20 36 20 58 0 24 10 44 0 64-6 10-16 15-28 16 34 0 56-24 47-56-7-18-9-32-9-52Z')}
  ${fill(FUR[2], 'M76 144c8-18 80-18 88 0 4 22-14 40-44 40s-48-18-44-40Z')}${oval(FUR[3], 99, 148, 7, 9, 18)}${oval(FUR[3], 141, 148, 7, 9, -18)}${puff(FUR[3], 120, 52, 17, 9, 8)}
  ${gaze(o, 101, 141, 99, 10.5, .42, FUR[0], FUR[3])}${line(FUR[3], 4.6, 'M89 82l21-2m22 0 21 2')}${mouth('M102 172q18 6 36-3')}`;
const chest = duo(FUR, 'M-10 520c4-190 30-280 94-314l6-46h60l6 46c64 34 90 124 94 314Z', 'M156 206c64 34 90 124 94 314H170c26-120 20-250-30-314l6-46h4Z');
const YARN = ['#eab444', '#c98a26'];
const scarf = `${tube(YARN, 38, 'M72 196q48 30 96 0')}${duo(YARN, 'M72 214l34 8-8 84H62Z', 'M106 222l-8 84H84l8-87Z')}${line(CREAM, 5, 'M68 184q4 14 0 26m24-16q4 14 0 28m48-28q2 14-2 28m24-40q4 14 2 26M68 262h32M66 278H99')}`;
const PLUMES = [[SKY, '#3c78ab'], [CORN, '#c28a2b'], [ROSE, '#a35a70']];
const NAP = line(INK, 2.6, 'M-10-4q4 4 8 0');
// A bird, and what it brings
const bird = (i, x, y, sx = 1, o = oval(INK, -6, -4, 2.4), more = '') => at(x, y, `${fill(PLUMES[i][1], 'M8 4 26-4 20 10Z')}${round(PLUMES[i], 0, 0, 14, 12)}${fill(AMBER, 'M-12-4-22 0-12 4Z')}${o}${line(PLUMES[i][1], 4, 'M2 0Q8 6 13 0')}${more}`, { sx, sy: Math.abs(sx) });
const post = box(PAPER, -36, 0, 24, 16, 2) + line(GREY, 2.4, 'M-34 2-24 9-14 2');
const queue = (o) => bird(0, 28, -4, -1, o, post) + g('in2', bird(1, 74, 8, -.9, o, post) + bird(2, 164, 10, .9, o, post) + bird(0, 212, -4, 1, o, post));
const leaf = (x, y, turn) => at(x, y, duo(['#d9925a', '#b86f3c'], 'M-12 6q2-18 24-14Q12 10-12 6Z', 'M-12 6 12-8Q12 10-12 6Z'), { r: turn });
const WASH = place('#cfe2e6', INK, `${line('#bcd3d8', 4, 'M-90 60H330M-90 130H330M-90 200H330M60 0V60M10 60v70m50 0v70')}${floor('#a9b8bd', 226)}`);
// A scarf, rolled up. Look for a long time and somebody looks back
const ROLL = 'M0 0A9 9 0 0 1 18 0 18 18 0 0 1-18 0 27 27 0 0 1 36 0 36 36 0 0 1-36 0 45 45 0 0 1 54 0 54 54 0 0 1-54 0';
const drum = `${round([SHADE, '#aab6c4'], 0, 0, 104)}${oval(STEEL, 0, 0, 84)}${oval('#2c4a6e', 0, 0, 78)}${fill('#4f8fc0', 'M-77 12Q-40 0 0 12t77 0A78 78 0 0 1-77 12Z')}
  ${g('m-spin', oval('#ffffff00', 0, 0, 70) + tube(YARN, 14, ROLL) + dashed(CREAM, 14, '5 20.6', ROLL) + line(CREAM, 2, 'M-60 0V-10m3 10V-11m3 11V-10m3 10V-11m3 11V-10'))}
  ${g('b3', both(() => oval('#ffffff2b', -15, -38, 9, 35, -9), 0) + oval('#ffffff2b', 0, 14, 25, 22))}${line('#ffffff90', 8, 'M-58-26q12-26 36-34')}`;

// Tests y más: a fox who presents everything

const SET = place('#4a2456', CREAM, oval('#5d3169', 120, 110, 150) + floor('#38193f', 232));
const RED = ['#e08d3f', '#b9682a', '#fff6e4', '#6b3a22'];
const SUIT = ['#3d63bd', '#2b478f', '#6b8fe0'];
const fox = (o = {}) => `
  ${both((k) => fill(RED[k], 'M66 84c-6-28-8-50-2-70 20 8 38 22 48 46Z') + fill(RED[3], 'M61 40c-1-10 0-18 3-26 10 4 18 9 26 16Z'))}
  ${duo(RED, 'M64 82c4-30 30-40 56-40s52 10 56 40c2 16 12 30 24 38-20 4-34 12-46 25-10 11-22 16-34 16s-24-5-34-16c-12-13-26-21-46-25 12-8 22-22 24-38Z', 'M176 82c-4-30-30-40-48-40 22 10 32 30 32 52 0 10 4 18 10 34 8-4 18-6 30-8-12-8-22-22-24-38Z')}
  ${o.back ? '' : `${duo(['#fff6e4', '#e6d5c3'], 'M120 100c-18 12-38 12-68 21 18 4 28 14 38 25 10 10 20 14 30 14s20-4 30-14c10-11 20-21 38-25-30-9-50-9-68-21Z', 'M188 121c-22-7-38-9-50-13 10 16 2 38-16 52 12-1 20-5 28-14 10-11 20-21 38-25Z')}
  ${fill(RED[3], 'M88 54c-4-24 18-40 42-34 20 4 28 20 20 32-10-8-22-10-32-6-10-2-20 0-30 8Z')}${line('#94552f', 4, 'M98 40c6-13 20-15 32-12')}
  ${gaze(o, 96, 144, 93, 11.5, .26, RED[0], RED[3])}${line(RED[3], 5, 'M84 76l22-2m28-5q12-8 23 2')}
  ${fill(INK, 'M106 123q14-8 28 0-2 13-14 15-12-2-14-15Z')}${oval('#6b7083', 114, 123, 4, 2)}${lips(o, 120, 143, 12, 12, 'M104 143q16 13 34-3')}`}`;
const suit = `${duo(SUIT, 'M-6 520C-12 320 6 204 78 172h84c72 32 90 148 84 348Z', 'M162 172c72 32 90 148 84 348H180c26-120 20-270-30-348Z')}${duo(WHITE, 'M86 160h68l-12 80-20 60-24-60Z', 'M154 160l-12 80-20 60-2-120Z')}
  ${fill(SUIT[2], 'M82 168 60 214l22 12-8 14 48 66-30-86Z')}${fill(SUIT[1], 'M158 168l22 46-20 12 8 14-46 66 26-86Z')}
  ${duo([GOLD, '#d39f22'], 'M118 176 88 162v32Zm4 0 30-14v32Z', 'M122 176l30-14v32Z')}${oval('#d39f22', 120, 177, 8)}`;
const cuff = (d, x, y) => tube(SUIT, 38, d) + round([RED[3], '#50291a'], x, y, 18, 16);
const pail = (c, x, y, turn) => at(x, y, duo(['#a7b0c4', '#8089a3'], 'M-32-26H32L24 28H-24Z', 'M32-26 24 28H8l6-54Z') + oval(c, 0, -26, 32, 8) + line('#6b738c', 4, 'M-32-26Q0 34 32-26'), { r: turn });
// Its bed, from above
const quilt = duo(SUIT, 'M8 132q52-20 112-10t112-4V520H8Z', 'M232 118V520H196q14-220 8-404Z') + line(SUIT[2], 9, 'M14 142q48-18 106-8t106-4');
const tail = (points) => coil(RED, points, [16, 24, 29, 28, 24, 19]) + oval(RED[2], ...points.split(' ', 2).map(Number), 9);

// The quiet one of the group
const TARSI = ['#b99a74', '#92744f', '#e3b39c', '#5b432c'];
const tarsier = (o = {}) => `
  ${both((k) => oval(TARSI[k], 56, 74, 24, 28, -24) + oval(TARSI[2], 56, 76, 15, 19, -24))}${round(TARSI, 120, 104, 66, 55)}
  ${o.blind ? shut(88, 152, 104, 16) : `${both(() => oval(TARSI[3], 88, 102, 33) + oval('#f0b548', 88, 102, 29) + oval('#d9952d', 86, 105, 23))}${g('m-blink', oval(INK, 88, 102, 17, 18) + oval(INK, 152, 102, 17, 18) + oval('#fff', 81, 94, 6) + oval('#fff', 145, 94, 6))}`}
  ${fill(TARSI[3], 'M113 128q7-4 14 0l-7 8Z')}${mouth('M110 143q10 4 20-1', 4)}`;

// Buenas noches: a bear, a professional

const CAVE = place('#1f2c55', CREAM, `${oval('#2b3c6e', 206, 40, 58)}${oval(CREAM, 206, 40, 28)}${oval('#2b3c6e', 195, 32, 25)}${floor('#182244', 214)}`);
// A bed: [ blanket, dark blanket, wood, dark wood ]
const bed = (c) => box(c[3], 2, 22, 240, 400, 34) + box(c[2], -2, 18, 236, 400, 34);
const pillow = box(SHADE, 26, 84, 192, 96, 34) + box(PAPER, 24, 80, 186, 92, 32);
const cover = (c, y = 0) => at(0, y, duo(c, 'M-90 214q110-44 210-34t210 10V520H-90Z', 'M228 183l102 7V520H206q34-190 22-337Z') + line('#ffffff50', 8, 'M-22 210q72-24 148-16t124 6'));
const tent = (c, inside) => duo(c, 'M-50 262 98 18q14-18 28 0L280 262Z', 'M112 9q8 0 14 9L280 262H180Z') + fill(inside, 'M112 70l58 192H58Z');
const COT = [BLUE, '#3f63ad', '#8a6248', '#6b4934'];
const BEAR = ['#b57f50', '#8c5c36', '#edcfa4', '#5f3b22'];
const nightcap = `${duo(COT, 'M66 62c8-40 42-62 74-60 36 4 60 32 72 72-22-14-28-16-38-12Z', 'M174 62c-2-22-14-40-34-48 32-6 60 20 72 60-18-16-28-16-38-12Z')}${line('#dfe9ff', 6, 'M84 38q28-12 66-4M108 14q32-2 62 16')}
  ${tube(['#fff', '#cfd9ee'], 17, 'M64 66q56-26 112 0')}${puff('#cfd9ee', 213, 82, 12, 12, 8)}${puff('#fff', 211, 80, 10, 10, 8)}`;
const bear = ({ hat = nightcap, ...o } = {}) => `
  ${both((k) => oval(BEAR[k], 66, 58, 22) + oval(['#d9a978', '#a87450'][k], 67, 60, 12))}
  ${round(BEAR, 120, 104, 73, 61)}${round([BEAR[2], '#d9b888'], 121, 131, 38, 27)}${gaze(o, 92, 146, 99, 11, .5, BEAR[0], BEAR[3])}
  ${fill(BEAR[3], 'M104 118q16-10 32 0-2 14-16 16-14-2-16-16Z')}${oval('#a37a5c', 113, 118, 5, 2.4)}${mouth(o.lip ?? 'M106 142q14 10 28 0')}${hat}`;

// Cinco minutos más: a sloth and the bed that loves it

const DAWN = place('#e2cadb', INK, floor('#c4a4bd', 214));
const NEST = ['#e6b04a', '#bf8a30', '#b98aa6', '#9c6d8a'];
const SLOW = ['#a68c6e', '#7f6951', '#ecd9b4', '#66503d'];
const sloth = (o = {}) => `
  ${round(SLOW, 120, 99, 63, 58)}${round([SLOW[2], '#cfb98f'], 121, 106, 47, 41)}${oval(SLOW[3], 91, 104, 20, 12, -28)}${oval(SLOW[3], 147, 104, 20, 12, 28)}
  ${o.blind ? line(CREAM, 4.4, 'M86 100q9 7 18 0m30 0q9 7 18 0') : oval(PAPER, 96, 99, 11, 12) + oval(PAPER, 142, 99, 11, 12) + eyes(96, 142, 100, 9.5, o.lid ?? .5, SLOW[3], '#4a382a')}
  ${fill(SLOW[3], 'M108 112q12-8 24 0-2 11-12 12-10-1-12-12Z')}${mouth('M92 124q28 22 56 0')}
  ${duo(SLOW, 'M56 96c-2-44 32-60 66-60s66 18 62 62c-8-16-16-24-26-28 2 6 2 10 0 14-10-12-20-16-30-16 2 6 1 10-2 14-8-10-18-14-28-12 2 6 1 10-3 14-9-6-29-4-39 12Z', 'M184 98c4-44-28-62-52-62 22 8 34 22 36 40 6 4 12 12 16 22Z')}`;

// Modo examen: a raccoon. It was born with those bags

const DESK = place('#2b3a3c', CREAM, `${oval('#3b4d4c', 206, 62, 96)}${line('#e0b45c', 7, 'M250 190V96L214 40')}${fill('#e0b45c', 'M178 56l18-38 36 22-18 38Z')}${floor('#4e4238', 196)}`);
const table = box('#8a6248', -90, 250, 420, 270) + box(OAK, -90, 208, 420, 46);
const COON = ['#959bac', '#6f7589', '#eef1f4', '#3b3e50'];
const raccoon = (o = {}) => `
  ${both((k) => fill(COON[k], 'M56 84C46 56 52 34 66 30c18 2 32 14 38 28Z') + fill(COON[3], 'M64 74c-6-18-4-28 4-32 10 2 18 10 22 18Z'))}
  ${duo(COON, 'M46 106c4-40 36-60 74-60s70 20 74 60c3 18-14 28-28 38-14 14-30 18-46 18s-32-4-46-18c-14-10-31-20-28-38Z', 'M194 106c-4-40-36-60-66-60 30 12 44 36 42 62s-22 46-52 54c18 0 34-4 48-18 14-10 31-20 28-38Z')}
  ${fill(COON[2], 'M62 88c14-14 34-14 50 2 4 14 12 14 16 0 16-16 36-16 50-2 12 24-2 36-18 42-14 26-64 26-80 0-16-6-30-18-18-42Z')}${both(() => fill(COON[3], 'M58 118C54 96 76 82 96 86c14 2 20 14 16 28-6 16-26 10-54 4Z'))}
  ${o.blind ? line(COON[2], 4.6, 'M83 104q11 7 22 0m30 0q11 7 22 0') : oval(PAPER, 94, 102, 12.5, 13.5) + oval(PAPER, 146, 102, 12, 13) + eyes(94, 146, 103, 10.5, o.lid ?? .2, COON[3], '#24263a')}
  ${fill(INK, 'M109 127q11-7 22 0-1 10-11 12-10-2-11-12Z')}${lips(o, 120, 142, 10, 10, 'M108 143q12 8 25-2')}`;
const HOOD = ['#8a5a7a', '#6b4460'];
const hoodie = duo(HOOD, 'M30 270c6-80 50-106 90-106s84 26 90 106Z', 'M136 165c50 7 70 45 74 105H178q-6-70-42-105Z');
const tomes = (x, y, n) => PLUMES.concat(PLUMES).slice(0, n).map((c, i) => box(c[0], x + (i % 2) * 8, y - i * 19, 74, 18, 3) + box(CREAM, x + 24 + (i % 2) * 8, y + 5 - i * 19, 26, 7, 2)).join('');

// A tin that says nothing about itself
const TIN = both((k) => fill(WHITE[k], 'M-30 2C-62-34-84-22-78-8-70 4-66 6-60 6c6 10 20 10 30 4Z'), 0) + round(['#c7cede', GREY], 0, 0, 40, 25) + oval('#e9edf5', -4, -5, 31, 17) + put(-3, -5, .5, ASK);

// Club de las cinco: a bat. Early, for a bat

const DUSK = place('#3a2a5e', CREAM, floor('#2c1f4a', 214));
const BAT = ['#8d79b5', '#6a5891', '#e6b7c6', '#43356a'];
const bat = (o = {}) => `
  ${both((k) => fill(BAT[k], 'M72 88C46 72 28 44 26 14c32 4 66 18 86 44Z') + fill([BAT[2], '#c08fa6'][k], 'M72 74C56 62 44 44 40 28c22 4 46 16 58 32Z'))}
  ${both((k) => fill(['#7463a0', '#574781'][k], 'M120 146c-36-4-60 10-70 42-8 28 8 52 36 62 6-14 18-20 34-18Z') + line(BAT[3 - 2 * k], 3.4, 'M74 160c-12 24-10 54 10 84m14-92c-8 28-6 58 4 82'))}
  ${round(BAT, 120, 101, 55, 52)}${gaze(o, 98, 142, 100, 11, .4, BAT[0], BAT[3])}${fill(BAT[3], 'M111 118q9-10 18 0-9 8-18 0Z')}${mouth('M104 130q8 8 16 1 8 7 16-1')}${fill('#fff', 'M107 134l3 9 5-8Zm18 1 5 8 3-9Z')}`;

// Duerme pro: a parrot that never stops, and its brother

const CAGE = place('#1d4a4a', CREAM, oval('#245554', 60, 80, 120) + floor('#163a3b', 232));
const LEAF = ['#5fb567', '#3f8f52', '#97d683', '#2c6b40'];
const SEA = [SKY, '#3c78ab', '#a9d6f0', '#28557e'];
const parrot = (c, o = {}) => `
  ${duo([c[1], c[0]], 'M106 50c-12-16-8-34 2-44 4 12 8 16 12 20 4-12 12-20 22-22-4 14-2 30-8 46Z', 'M106 50c-8-16-6-30 1-40 3 12 9 18 12 22 3 8 3 14 1 18Z')}
  ${duo([c[1], c[0]], 'M58 98c0-80 124-80 124 0l2 92c0 72-128 72-128 0Z', 'M58 98c0-76 104-76 106 0l-4 92c-2 60-104 60-104 0Z')}
  ${oval(c[2], 112, 194, 32, 42)}${both((k) => fill(c[1 + 2 * k], 'M66 142c-26 22-24 72 0 94 18-22 22-60 16-90Z') + oval(['#f7f3e6', '#dedbd2'][k], 88, 98, 20, 22))}
  ${gaze(o, 88, 152, 97, 10.5, .4, '#f7f3e6', c[3])}${o.says ? g('m-talk', fill(INK, 'M106 116h28c0 38-28 38-28 0Z') + oval('#e07a94', 120, 136, 6, 5)) : ''}
  ${duo([CORN, '#c28a2b'], 'M98 96c2-18 42-18 44 0 2 16-10 30-22 40-12-10-24-24-22-40Z', 'M142 96c-2-12-12-16-20-16 10 12 10 36-2 56 12-10 24-24 22-40Z')}`;

// Nube rosa

const PINK = place('#f9cfe0', INK, puff('#fbe0ea', 20, 40, 44, 18, 8) + puff('#f5bcd3', 60, 300, 190, 60, 14));
const gummies = (n, spot) => Array.from({ length: n }, (_, i) => oval(['#5fb567', GOLD, '#8a72a8', '#e58fb4', SKY][i % 5], ...spot(i), 9, 8)).join('');
const JAR = box('#ffffffb0', -34, -32, 68, 78, 14) + gummies(8, (i) => [-20 + (i % 4) * 13, 34 - (i >> 2) * 17 - (i % 2) * 4]) + g('b3', box('#e58fb4', -38, -44, 76, 16, 6) + box('#c56a93', 20, -44, 18, 16, 6));
const cloud = (o = {}) => `${puff('#e58fb4', 124, 124, 82, 52, 10)}${puff('#f7aecb', 116, 118, 78, 47, 10)}${line('#fcd0e0', 12, 'M50 96c8-18 24-24 38-24')}
  ${o.wink ? bags(98, 146, 129, 10) + eye(98, 114, 12, .3, '#f7aecb', '#c56a93') + line(INK, 4.6, 'M135 117q11-10 22 0') : gaze(o, 98, 146, 114, 12, .4, '#f7aecb', '#c56a93')}${oval('#ee86ae', 76, 132, 10, 6)}${oval('#ee86ae', 168, 132, 10, 6)}${lips(o, 122, 134, 11, 11, 'M108 136q14 12 28 0')}`;

export const MIND = {
  // Three metres of speech, and in the end it was one question
  'mind-2': video(ROOM, `${cardigan}
  ${until2(elephant({ lid: .5, brow: 3, lip: 'M124 146q14-6 25-7' }), elephant({ look: -3, lid: .14 }))}
  ${g('to2', duo(WHITE, 'M54 186q66-12 132 0l10 334H44Z', 'M186 186l10 334H168l-4-337Z') + notes(66, 204, 92, 16), '--y:380px;--r:9deg;--t:.7s')}${g('in2', put(120, 238, 1.05, bubble(ASK, 'M-6-30 10-62 22-30Z')))}
  ${tube(WOOL, 44, 'M-6 290q20-40 50-72m202 72q-20-40-50-72')}${paw(54, 206, 36)}${paw(186, 206, -36)}
  ${g('in3', put(30, 226, 1.1, dillo({ look: 3, lid: .1 })) + put(38, 152, .56, bubble(line(WOOL[0], 12, 'M-18 0-5 13 20-14'), 'M-20 26l6 24L10 26Z')))}`, { still: 2 }),

  // The friend was too close to the trunk
  'mind-3': video(ROOM, `
  ${g('to3', until3(at(24, 214, dillo({ blind: 1 })), at(24, 222, ball)), '--x:-120px;--r:-320deg;--o:24px 222px;--t:1.6s')}
  ${put(17, 30, .86, g('to2', g('to3', cardigan + three(elephant({ blind: 1 }), elephant({ blind: 1, brow: -3, trunk: '120 98 118 124 101 146 72 143 59 119 64 100' }), elephant({ blind: 1, trunk: BLOW }) + breath('M12 138H-60M8 150H-30m42-24H-22')), '--s:.92;--o:120px 220px;--t:1.8s'), '--s:1.1;--o:120px 220px;--t:1.5s'))}
  ${line('#ffffff80', 9, 'M36 186V14H208V186Z')}${['stroke-dasharray="176" stroke="#fffdf6" stroke-width="9"', 'stroke-dasharray=".1 175.9" stroke="#f0ab2e" stroke-width="24"'].map((how) => `<path class="m-count" pathLength="176" ${how} d="M36 186V14H208V186Z" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}`),

  // It was not waiting for the bus
  'mind-4': video(STOP, `
  ${box(OAK, 40, 206, 190, 10, 4)}${box(WOOD, 56, 214, 9, 34)}${box(WOOD, 204, 214, 9, 34)}
  ${sitting(three(elephant({ lid: .46, brow: 3, look: -2, lip: 'M124 143q13 3 25-4' }), elephant({ blind: 1, brow: 5, lip: 'M124 146q14-6 25-5' }), elephant({ look: 3 })))}
  ${g('in3', put(196, 178, .84, dillo({ look: -2, lid: .12 })) + line(DILLO[3], 4, 'M172 196L160 92') + oval(DILLO[1], 173, 196, 8) + duo(['#f0b43c', '#c98a26'], 'M100 96c4-38 42-52 66-46 26 6 42 24 46 42q-16-8-28 0-16-10-28 1-16-9-28 2-14-7-28 1Z', 'M156 93c4-19 8-33 10-43 26 6 42 24 46 42q-16-8-28 0-16-10-28 1Z'))}
  ${g('to2', g('to3', rain('M70-50l3-12m9-16 3-12m9 44 3-12m9-12 3-12m9 30 3-12m9-16 3-12m7 44 3-12', '#7cb3dc') + puff('#7d88a6', 105, 37, 42, 14) + puff('#a3adc6', 101, 34, 38, 11), '--s:.6;--y:-10px;--x:-30px;--o:105px 30px;--t:.9s'), '--s:1.5;--y:4px;--o:105px 8px;--t:.8s')}`, { still: 3 }),

  // Butterflies are for others. This one gets a knot
  'mind-6': video(STAGE, `${at(0, 10, cardigan + until2(elephant({ lid: 0, look: 4, brow: 5, trunk: '120 98 120 124 120 142 120 156', lip: 'M124 143q14-6 25-2' }) + knot + drop(66, 62, 1.2) + drop(180, 52), elephant({ blind: 1, trunk: BLOW })))}
  ${g('only2', g('m-drift', breath('M12 152c-22-6-32 12-52 6m50 6c-16 4-26-4-44 6')))}
  ${g('b3', g('m-move', breath('M12 144C-24 126-26 42 16 22c30-14 72-9 104-3s58 3 76-5c16-7 36 1 26 12-8 8-18-1-12-7'), '--y:5px;--x:4px'))}
  ${line('#59627c', 7, 'M214 520V210')}${at(211, 190, round(['#59627c', '#2f3650'], 0, 0, 17, 21) + line(STEEL, 3, 'M-12-8 6-14M-14 0 10-8M-12 8 10 0'), { r: -22 })}`, { front: at(12, 10, drape()) }),

  // The first time, it only says "I'm fine"
  'mind-7': video(ROOM, `
  ${at(-26, -8, cardigan + until3(elephant({ look: 3, lid: .34, brow: 4, trunk: LEAN }), elephant({ blind: 1, brow: 2, trunk: LEAN })))}
  ${box(ROSE, 84, 236, 136, 40, 16)}${box('#d791a1', 84, 234, 128, 30, 14)}${g('b1', at(152, 204, g('m-shake-soft', ball)))}
  ${g('only2', at(152, 204, ball + oval(DILLO[3], -2, 4, 25, 11, 6) + at(-1, 4, eyes(-10, 9, 0, 6.5, .1, DILLO[3], DILLO[3]))) + put(204, 96, .5, bubble(ASK)) + g('m-move', put(196, 146, .8, bubble(ASK, 'M-34 26-52 46-6 26Z')), '--y:-4px;--t:.5s'))}
  ${g('b3', at(152, 196, dillo({ look: 3, lid: .16 })))}${g('in3', tube(YARN, 54, 'M290 60q-28 36-64 68') + paw(212, 142, 232, 1.3) + mug(196, 150))}`, { still: 2 }),

  // Three people who were hoping it would call
  'mind-11': video(ROOM, `
  ${box(INK, 44, 8, 152, 318, 22)}${box('#fbf3e4', 53, 18, 134, 296, 13)}
  ${[mini(100, 66, .25, moose({ wakes: 1 }) + specs(101, 99)), mini(100, 141, .36, bear({ hat: line('#3d6fb5', 8, 'M76 154q8 50 44 46 36 4 44-46'), wakes: 1 })), ''].map((who, i) => box(PAPER, 59, 23 + i * 80, 122, 74, 14) + oval(['#bcd8de', '#bfe0d2', PAPER][i], 100, 60 + i * 80, 32) + who + at(160, 60 + i * 80, until2(RING, g('m-shake', RING)))).join('')}
  ${g('to3', oval(HONEY, 100, 220, 32) + mini(100, 222, .24, GRAN), '--s:2.45;--x:20px;--y:-40px;--o:100px 220px;--t:.5s')}
  ${until3(g('m-move', nose('-76 292 -36 290 0 274 28 248 44 226'), '--x:7px;--y:-5px;--t:.45s'), nose('-76 292 -36 290 0 278 28 262 50 248') + g('m-throb', line('#f0ab2e', 6, 'M18 100 4 92M22 74 12 60m212 40 14-8M220 74l10-14')))}`, { still: 2 }),

  // Nothing is wasted. And its glass of water is a bucket
  'mind-12': video(ROOM, `${cardigan}
  ${three(elephant({ lid: .4, brow: 5, lip: 'M124 145q14-6 25-4', trunk: HANKY }) + cloth, elephant({ blind: 1, brow: 4, trunk: HANKY }) + cloth, elephant({ blind: 1, trunk: '120 98 118 126 106 152 90 174 78 206' }))}
  ${g('b12', falling(drop(87, -120, -1.3) + drop(147, -122, -1), .1) + falling(drop(90, -146, -1) + drop(149, -150, -1.3), .55))}
  ${g('to3', at(74, 262, g('to2', line(LEAVES[1], 7, 'M0-20Q4-44 0-66') + duo(LEAVES, 'M0-34c-22 0-30-12-32-24 18 0 30 8 32 24Z', 'M2-42c18 0 26-12 28-24C12-66 2-58 2-42Z') + g('in2', puff('#f0b43c', 0, -74, 15, 15, 6) + oval(OAK, 0, -74, 7)), '--x:0px;--s:1.25;--o:0px -20px;--t:.9s') + POT), '--x:112px')}
  ${g('b3', at(74, 236, fill('#7cc3ea', 'M-38-22H38L30 40H-30Z') + g('to3', oval('#dff1fa', 0, -20, 37, 8), '--y:14px;--s:.95;--o:0px 0px;--t:2.6s') + line('#a3adc6', 8, 'M-38-24-28 42H28L38-24')) + put(18, 218, .8, dillo({ look: 3 })))}`, { still: 2 }),

  // Look at its sleeve. It has been like that since March
  'mind-19': video(STUDY, `${jumper}
  ${fill(DOWNY[0], 'M-6 520c-6-190 4-264 26-294q24 18 46 10C50 300 48 420 48 520Z')}${line(DOWNY[1], 4, 'M8 300q8 8 16 0m-4 30q8 8 16 0')}${line(NECK[2], 8, 'M18 226q26 20 49 12')}${line(AMBER, 5, 'M2 216l68 44m10-50-68 54')}${line(NECK[2], 4, 'M30 246c-34 16-40 54-16 72s6 62-44 54')}
  ${owl({ says: 1 })}${three(reach(206, 196, -12, POINT, 1.15),
      g('in2', box(PAPER, 160, 134, 78, 48, 6) + line(INK, 6, 'M174 160q6-16 11-2t10-2 11 1 9-3 10 2')) + reach(212, 196, -8),
      g('in3', at(176, 214, box(OAK, -34, -46, 68, 92, 7) + box(PAPER, -27, -37, 54, 77, 3) + box(SHADE, -14, -51, 28, 14, 4) + notes(-8, -22, 28, 4, 17) + line(WOOL[0], 5, 'M-20-23l3 4 6-8M-20-6l3 4 6-8m-9 21 3 4 6-8'), { r: 6 })) + reach(220, 248, -64) + here(104, 236, 156))}`, { still: 3 }),

  // It knew, because it can see behind
  'mind-20': video(STUDY, `${until2(crown + line('#c3bfc0', 4, 'M86 80l3 6m15-12 2 7m16-5v7m18-9-2 7m16 1-3 6'), owl({ says: 1, lid: .16 }))}
  ${g('b3', g('in3', at(202, 138, box(PAPER, -26, -48, 52, 40, 3) + put(0, -34, .6, dots(GREY)) + box('#f1e3c4', -36, -22, 72, 48, 5) + line('#cdb88c', 4, 'M-34 24 0-2 34 24M-34-20 0 8 34-20') + oval('#c58a2a', 0, 6, 8), { r: 8 })) + tube(NECK, 42, 'M224 240q26-26 4-54') + wing(218, 172, -14))}
  ${duo(['#b0703f', '#8c5430'], 'M14 520V212c0-54 32-80 106-80s106 26 106 80V520Z', 'M226 520V212c0-54-32-80-86-80 46 10 60 38 60 80V520Z')}${line('#cf9058', 6, 'M30 250V212c2-38 26-58 66-64')}${line('#7c4727', 11, 'M70 200h.1m49.9-6h.1m49.9 6h.1M95 242h.1m49.9 0h.1')}`, { punch: 2, still: 2 }),

  // Evidence: they had a good time
  'mind-21': video(STUDY, `${jumper}${at(0, -16, owl({ lid: .3 }))}
  ${g('to3', at(120, 178, snap(78, 50, fill('#9cc59b', 'M-78 22Q0 12 78 22V50H-78Z') + oval(COON[1], -46, 48, 27, 20) + oval(BEAR[1], 10, 48, 30, 20) + mini(-46, 8, .42, raccoon()) + mini(10, 6, .42, bear({ hat: '', lid: .3 }))
      + g('in2', oval('#ffffff90', 56, 8, 20) + put(56, 6, .6, ASK))), { r: -3 }), '--s:.6;--x:-54px;--y:-2px;--r:-5deg;--o:120px 178px')}${g('b12', wing(38, 236, 62, undefined, 1.2) + wing(204, 232, -62, undefined, 1.2))}
  ${g('in3', at(172, 148, snap(36, 26, mug(-17, 8, .8) + mug(15, 8, .8)), { r: 7 }) + at(164, 228, snap(36, 24, put(0, 0, .5, bubble(dots()))), { r: -4 }) + line('#f0ab2e', 6, 'M150 122c40-16 76 2 70 34-8 32-78 28-84-2-2-16 10-28 28-34'))}`),

  // Says who
  'mind-22': video(STUDY, `${jumper}
  ${g('to2', g('to3', at(240, 200, owl({ says: 1, lid: .12 }), { r: 180 }), '--s:1;--y:-7px;--r:-34deg;--o:120px 100px'), '--r:180deg;--s:1.12;--o:120px 100px;--t:.6s')}
  ${g('in3', at(66, 238, box('#8a5a6a', -36, -30, 72, 62, 7) + box('#6f4658', 14, -30, 22, 62, 7) + box(HONEY, -42, -40, 84, 18, 6) + put(-6, 6, .7, ASK)))}${g('b3', g('m-move', reach(210, 226, -30), '--r:-10deg;--o:226px 270px;--t:.4s'))}`, { punch: 2 }),

  // Everybody can. That is the trick
  'mind-23': video(STUDY, `${at(-34, 6, jumper + until3(owl({ look: 6, says: 1 }), owl({ lid: .1 })))}
  ${tube(NECK, 84, 'M262 420q-12-90-72-134')}${put(172, 236, 2.5, g('to2', quill('M9 8l7-23') + quill('M3 6 6-23'), '--r:16deg;--o:0px 10px;--t:.3s') + g('to2', quill('M-3 6-4-24') + quill('M-9 8-14-16'), '--r:-14deg;--o:0px 10px;--t:.3s') + quill('M-5 15H6M-8 18-20 8'))}
  ${g('in3', at(176, 56, bubble(line(INK, 7, 'M-42 12h9m11 0h9m11 0H7m11 0h9m11 0h6'), 'M-34 26-58 44-6 26Z')))}`, { front: g('in2', fan(BEAR, 14) + fan(LEAF, 58) + fan(LOBE, 102)), still: 2 }),

  // It has seen it four times
  'mind-24': video(CINE, `
  ${[[-70, 96], [224, 96], [22, 196]].map(([x, w]) => box('#6b3450', x, 118, w, 420, 30) + box('#81425f', x + 6, 124, w - 22, 400, 24)).join('')}${jumper}
  ${until2(owl({ lid: .12, look: -3 }) + falling(drop(80, -124, -1) + drop(158, -120, -1), .1) + falling(drop(84, -146, -1) + drop(160, -142, -1), .5), owl({ says: 1 }))}
  ${g('b12', puff(CREAM, 60, 214, 32, 13) + duo(WHITE, 'M24 218H96L88 330H32Z', 'M96 218 88 330H72l4-112Z') + fill(ROSE, 'M38 218H52l2 112H43Zm30 0H82L77 330H65Z'))}${g('only2', at(30, 32, cloth) + reach(192, 150, -50))}
  ${g('b3', g('in3', line('#a7b0c4', 9, 'M176 262V420') + at(176, 214, box(INK, -40, -40, 80, 80, 10) + box(GOLD, -33, -33, 66, 66, 6), { r: 45 }) + drop(176, 216, 2.6, INK)) + reach(184, 306, -70))}`, { still: 3 }),

  // When it turns to you, they turn away
  'mind-25': video(WALL, `${put(24, 4, .8, `${box('#a87a2c', 2, 8, 236, 186, 8)}${box('#d8a53a', 2, 8, 228, 178, 8)}${box('#dfe9e6', 16, 22, 204, 154, 3)}
  ${[[62, 88, 38, 66], [178, 88, 38, 66], [120, 76, 42, 74], [120, 134, 27, 27]].map(([x, y, w, h], i) => duo(NECK, `M${x - w} 176q0 -${h} ${w} -${h}t${w} ${h}Z`, `M${x + 18} 176q2 -${h} -18 -${h}q${w} 0 ${w} ${h}Z`) + mini(x, y, w / 100, owl({ lid: .1 + i * .06 })) + g(i < 3 ? 'b2' : 'b3', mini(x, y, w / 100, crown))).join('')}`)}
  ${at(0, 127, jumper + until2(crown, owl({ says: 1, lid: .12 })))}`),

  // No strings. We asked
  'mind-26': video(CALM, g('m-float', `${duo(['#c9b08a', '#a08761'], 'M50 200c0-20 40-20 70-10 30-10 70-10 70 10 0 18-40 20-70 10-30 10-70 8-70-10Z', 'M190 200c0 18-40 20-70 10 26 0 46-4 52-26q18 2 18 16Z')}${oval(AMBER, 98, 214, 14, 6)}${oval('#bd8425', 142, 214, 14, 6)}
  ${duo(NECK, 'M72 194c-8-44 16-70 48-70s56 26 48 70q-48 12-96 0Z', 'M168 194c8-44-16-70-38-70 22 22 24 52 14 76q14-2 24-6Z')}${wing(54, 186, -8, undefined, .8)}${g('b1', wing(186, 186, 8, undefined, .8))}
  ${mini(120, 86, .68, three(owl({ blind: 1 }), owl(), owl({ blind: 1, says: 1 })))}${g('only2', tube(NECK, 24, 'M160 158q36 14 30-16') + wing(190, 132, 0, POINT, .9))}${g('b3', tube(NECK, 24, 'M160 156q10 22-26-6') + wing(127, 134, 5, POINT, .9))}`), { front: both((k) => g('to3', at(-150, 12, line(AMBER, 9, 'M-170 0H58') + drape(k)), '--x:212px;--t:1s')) }),

  // It opens its wings to anybody
  'mind-27': video(LAMP, `
  ${put(36, 142, .86, moth(ASH, { look: 3 }))}${put(204, 142, .86, moth(RUST, { look: -3 }))}
  ${three(put(120, 108, 1.16, moth(DUST, { says: 1 })),
      put(120, 108, 1.16, moth(DUST, { lid: .5 })) + g('in2', put(120, 222, 1.1, bubble(dots(SHADE) + line(GREY, 11, 'M-50 0H50') + dashed(PAPER, 8, '3 5', 'M-48 0H48') + g('to2', at(-46, 0, oval(AMBER, 0, 0, 9, 8) + line(AMBER, 6, 'M0 4V20')), '--x:92px;--t:1.5s'), 'M-6-30 4-52 18-30Z'))),
      put(120, 104, 1.2, moth(DUST, { open: 1, blind: 1 })) + oval('#6d5780', 118, 262, 74, 17) + g('in3', mug(118, 240, 1.3)))}`, { still: 3 }),

  // All hands in. Yours is the one that is missing
  'mind-28': video(LAMP, `
  ${g('b1', [[RUST, 50, 180], [ASH, 142, 182], [DUST, 96, 190]].map(([c, x, y]) => put(x, y, .48, moth(c, { look: 2 }))).join(''))}
  ${g('b2', g('in2', all(LAMP.wall) + oval('#3a2e55', 120, 146, 138) + oval('#54416a', 120, 146, 80) + oval('#8a72a8', 120, 146, 38) + oval(LIGHT, 120, 146, 27)))}
  ${[[RUST, -64], [ASH, 64], [RUST, 128], [ASH, -128], [DUST, 0]].map(([c, turn]) => g('b2', at(120, 146, put(0, -74, .76, oval(c[3], 0, -34, 70, 50) + g('in3', tube(c, 20, 'M20 40Q20 66 2 82')) + muzzle(c, {})), { r: turn }))).join('')}
  ${g('in3', here(120, 230, -90))}`, { still: 2 }),

  // It listens to nobody, and you should do as it says
  'mind-29': video(LAMP, `${star(196, 26, 11, LIGHT, 'm-pulse')}${star(222, 92, 7, LIGHT, '')}${star(20, 190, 8, LIGHT, '')}
  ${g('to3', at(126, 118, three(moth(DUST, { open: 1, says: 1 }), moth(DUST, { look: -5, lid: .5 }), moth(DUST, { lid: .12, says: 1 }))), '--s:1.5;--y:34px;--o:120px 118px;--t:.6s')}
  ${g('only2', g('in2', at(40, 128, line(ASH[1], 4, 'M0-66v26') + g('m-swing', duo(ASH, 'M0-46c26 6 32 36 28 66S10 62 0 62-24 50-28 20-26-40 0-46Z', 'M6-45c22 9 26 35 22 65S10 62 0 62C16 44 20-20 6-45Z') + line(ASH[1], 4, 'M-26-8Q0 4 28-12M-28 16Q0 28 28 10M-22 40Q0 50 24 34') + shut(-9, 9, -20, 6))) + zed(64, 84)))}
  ${g('b3', here(40, 236, -30, .95) + here(196, 236, -120, .95))}`),

  // The friend has left the light on
  'mind-30': video(LAMP, `${g('b12', at(52, 176, glow) + put(166, 112, 1.12, moth(DUST, { look: -4, says: 1 })))}
  ${g('only2', g('in2', fill(DUST[2], 'M167 138C120 90 32 94-24 134c0 62 18 104 48 122 56 16 106 16 143-2Z') + line(DUST[3], 6, 'M-12 150c10 56 32 86 68 96m32 10q36 4 66-8') + oval(DUST[3], 76, 178, 22, 26, 60) + oval(DUST[0], 74, 176, 12, 16, 60)) + g('m-pulse', oval('#ffe7a640', 58, 216, 34)))}
  ${g('b3', put(222, 54, .62, g('m-float', glow)) + put(200, 136, .94, moth(RUST, { blind: 1 })) + put(44, 136, .94, moth(ASH, { blind: 1 })) + put(120, 112, 1.12, moth(DUST, { lid: .1 })) + duo([ROSE, '#a35a70'], 'M-90 238q70-58 130-52 80 20 164 0 58-6 126 52V520H-90Z', 'M204 186q58-6 126 52V520H214q22-260-10-334Z') + line('#d791a1', 8, 'M-30 220q22-16 70-18 80 20 160 0') + g('in3', mug(120, 226, 1.3)))}`, { still: 3 }),

  // It keeps everything, and from several angles
  'mind-5': video(THREE, `${at(22, 58, clock(3))}
  ${g('b1', noodle('M96 196v64m44-64v64M66 156q-30-6-22-36') + mini(118, 146, .92, brain({ lid: 0, says: 1 })))}
  ${g('b2', noodle('M142 200v60m36-60v60') + fill('#ffffff1c', 'M58 214L54 20H222V126Z') + box(CREAM, 54, 20, 168, 106, 5) + box('#bfe0d2', 60, 26, 156, 94, 2))}
  ${g('only2', box('#8fb8a8', 60, 95, 156, 25) + mini(138, 71, .4, bear({ hat: PASTA, lid: 0 })) + bird(1, 84, 97, -1.1, NAP) + bird(0, 194, 97, 1.1, NAP) + mini(160, 176, .62, brain({ look: -4, lid: .1 })))}
  ${g('b3', mini(138, 83, .56, bear({ hat: PASTA, lid: 0, lip: 'M106 146q7-6 14 0t14 0' })) + noodle('M126 170q-18-10-14-32m84 32q18-10 14-32') + mini(160, 176, .62, brain({ blind: 1, lip: 'M100 124q20 22 42-2' })))}
  ${g('b2', at(58, 220, box('#59627c', -30, -14, 56, 34, 7) + oval(STEEL, 0, -14, 12) + oval(CREAM, 0, -14, 7)))}`, { front: QUILT, punch: 3 }),

  // It was all in there, since sixth grade
  'mind-8': video(DAY, `${box(WOOD, 4, 176, 232, 350, 10)}${box('#5c3d28', 18, 188, 204, 40, 4)}
  ${g('b1', mini(120, 128, .92, brain({ look: -2 })) + noodle('M50 150q-16 36 42 40m98-40q16 36-50 40') + at(116, 196, SOCK))}
  ${g('to3', g('in2', heap), '--y:22px;--t:.4s')}${g('only2', at(120, 140, bags(-15, 15, 14, 9) + eyes(-15, 15, 0, 12, .14, LOBE[0], LOBE[3])))}
  ${g('b3', mini(118, 80, .86, brain({ blind: 1, lip: 'M118 128h4' }) + at(122, 158, box('#e9d7ae', -9, -30, 18, 84, 7) + box('#b98a2e', -9, -30, 18, 14, 5) + line(INK, 6, 'M0 2h.1M0 16h.1M0 30h.1'), { r: -6 }) + noodle('M56 122q18 54 58 42m70-42q-16 78-56 68')) + g('m-float', note(28, 40)) + g('m-drift', note(212, 58, .8)) + note(198, 24, .6))}
  ${box('#c08a58', 8, 214, 224, 90, 8)}${box(OAK, 8, 292, 224, 12, 5)}${box(CREAM, 96, 244, 48, 13, 6)}`, { still: 3 }),

  // Her therapy, already long enough for two
  'mind-13': video(DAY, `${duo(['#7d8f5a', '#61713f'], 'M70 520V120c0-60 40-86 86-86 50 0 88 26 88 86V520Z', 'M244 120c0-60-38-86-74-86 36 16 46 56 44 96V520h30Z')}${mini(158, 112, .92, OLDIE)}
  ${g('b12', noodle('M28 190v50m26-50v50') + shoe(26, 246) + shoe(54, 246) + g('m-shake', mini(40, 166, .62, brain({ lid: 0, lip: 'M106 130q7-7 14 0t14 0' })) + mug(82, 206, .9)))}${g('b3', mini(46, 178, .66, brain({ blind: 1 })))}
  ${g('to2', g('to3', crochet, '--y:-34px;--x:-50px;--s:1.6;--t:1s'), '--y:-24px;--t:1s')}${noodle('M100 190q-8 24 18 26m98-26q8 24-18 26', OLD)}${line(STEEL, 5, 'M112 226l48-26m44 26-48-26')}`, { still: 3 }),

  // Its face has not changed. Everything above it has
  'mind-1': video(PARK, `${g('b1', all('#dccfbd') + box(PAPER, 172, 10, 76, 92, 5) + box('#a9d0d8', 179, 17, 62, 78, 3) + floor('#b39c82', 214))}
  ${at(0, 26, `${chest}${g('b2', scarf)}${g('b1', moose({ lid: .6 }))}${g('b2', moose({ lid: .6, on: g('in2', bird(0, 26, -4, -1) + leaf(196, -2, 20)) + g('in3', bird(1, 58, -2) + bird(2, 124, 35) + leaf(76, 14, -60) + at(192, -4, duo(['#5f8f86', '#467068'], 'M-20 8c0-28 40-28 40 0Z', 'M8-13Q20-8 20 8H10Z') + line('#467068', 6, 'M-30 8H30'))) }))}`)}
  ${g('b2', g('m-across', leaf(0, 120, 30) + leaf(-60, 60, 80) + leaf(-120, 176, 10), '--from:-20px;--to:420px;--t:4s'))}`, { still: 3 }),

  // They have the whole afternoon
  'mind-9': video(PARK, put(-14, 44, 1.12, `${chest}${scarf}${until3(moose({ on: queue() }), moose({ blind: 1, on: queue(NAP) }) + zed(112, 28, 1, 0, INK) + zed(130, 4, .8, .8, INK))}`), { still: 3 }),

  // Its scarf, on the other hand, does know why
  'mind-10': video(WASH, `
  ${g('b12', box('#aab6c4', 96, 96, 158, 430, 12) + box(PAPER, 90, 92, 154, 430, 12) + box(SHADE, 90, 92, 154, 30, 12) + oval(BLUE, 112, 107, 7) + line(STEEL, 6, 'M190 107h36') + put(168, 200, .6, drum))}
  ${g('to2', g('b12', g('m-shake-soft', at(0, 26, chest + moose({ blind: 1, on: at(208, 14, SOCK, { r: 20 }) })))), '--x:-62px;--y:34px;--s:.82;--t:.7s')}
  ${g('b3', all(PAPER) + box(SHADE, 236, -230, 94, 760) + g('m-shake-soft', put(116, 122, 1.06, drum)))}`, { punch: 2, still: 3 }),
  // There is a bucket for every colour. It has checked
  'mind-14': video(SET, at(0, 28, `${at(120, 96, g('m-spin-slow', [SKY, GOLD, '#5fb567', '#8a72a8', '#d9925a', '#d77fa6'].map((c, i) => at(0, 0, fill(c, 'M0 0V-104A104 104 0 0 1 90-52Z'), { r: i * 60 })).join('')))}
  ${suit}${until2(fox({ says: 1 }) + cuff('M260 300q-14-84-48-116', 207, 178), fox({ says: 1, lid: .5 }) + g('in2', fill(SKY, 'M58 60q62-40 124 0 10 24 2 64-6 8-11-2-1-30-13-46-30-10-32 14-6 10-13 0-3-22-31-16-14 10-15 42-6 12-12 0-7-30 1-56Z') + pail(SKY, 120, 24, 184)))}
  ${g('in3', g('m-swing', pail(GOLD, 28, 28, 22)) + g('m-swing', pail('#5fb567', 212, 28, -22)))}`), { punch: 2, still: 2 }),

  // The fifth one is putting some ice on it
  'mind-15': video(SET, `${at(0, 24, `${[0, 1, 2, 3, 4].map((i) => box(HONEY, i * 52 - 12, -4, 44, 46, 8) + box(CREAM, i * 52 - 8, 0, 36, 38, 5)).join('')}${oval(GOLD, 10, 19, 11)}${bird(1, 63, 20, .8)}${put(114, 21, .42, clock(6))}${put(166, 17, .6, ASK)}${put(217, 20, .6, SOCK)}${g('b2', box('#4a2456', 148, 0, 36, 38, 5) + line(STEEL, 6, 'M166 20q-26 6-6 16t-8 18'))}`)}
  ${at(0, 62, suit + three(fox({ says: 1 }), at(-8, 24, fox({ blind: -1, lip: 'M104 146q8-8 16 0t16 0' }), { r: -11 }), fox({ lid: .5 }) + at(168, 116, box('#f3d3a0', -21, -8, 42, 16, 7) + box('#e0b57c', -8, -8, 16, 16), { r: -38 })))}
  ${g('b2', star(62, 94, 10, GOLD))}${g('only2', line(STEEL, 6, 'M152 78q-22 6-6 16t-8 18') + at(132, 128, round(WOOL, 0, 0, 30, 26) + round([WOOL[2], WOOL[1]], -12, 10, 14, 10) + box(CREAM, 2, -34, 26, 15, 4), { r: 20 }) + star(46, 120, 15, GOLD) + star(212, 144, 12, GOLD))}`, { punch: 2, still: 2 }),

  // It has a notebook for each of us
  'mind-16': video(SET, at(0, 14, `${fill(COON[1], 'M140 520c-10-320 30-370 56-370s74 50 74 370Z')}${put(-42, 22, .72, parrot(LEAF, { says: 1 }))}${put(100, 26, .8, raccoon({ says: 1 }))}
  ${g('b12', chat(26, 13, .5) + chat(208, 13, .5, 'M34 26l4 26L6 26Z'))}
  ${fill(TARSI[1], 'M56 520C40 300 70 246 120 246s80 54 64 274Z')}${until2(mini(120, 206, .8, tarsier({ blind: 1 })), mini(120, 202, 1, tarsier()))}
  ${g('b12', cuff('M-60 330q50-10 82-52', 30, 268) + line('#2f3650', 14, 'M30 268l22-28') + oval(STEEL, 58, 232, 15))}${g('in3', tomes(-16, 236, 5))}`), { still: 2 }),

  // Only the tail knows
  'mind-17': video(SET, at(0, 18, `${box(WOOD, 6, -6, 228, 530, 14)}${box(PAPER, 16, 4, 208, 520, 10)}${box(SHADE, 40, 16, 160, 92, 24)}${box('#eef2f6', 40, 16, 154, 86, 22)}
  ${three(put(22, -4, .82, fox({ lid: 0 })), at(160, -50, fox({ blind: 1 }), { s: .82, r: 74 }), put(22, 0, .82, fox({ back: 1 })))}${quilt}
  ${g('only2', tail('62 104 70 142 104 162 150 150 196 176 206 236') + oval(RED[3], 92, 152, 13) + oval(RED[3], 124, 158, 13))}
  ${g('b3', tail('92 196 94 168 122 156 150 172 142 200 120 216 118 236') + oval(RED[0], 118, 262, 10))}`), { still: 2 }),


  // Some relationships are hard to leave
  'sleep-1': video(DAWN, `${bed(NEST)}${pillow}${at(212, 74, g('m-shake', clock(7)))}
  ${g('to3', mini(118, 112, .94, until3(sloth({ lid: .55 }), sloth({ blind: 1 }))), '--y:14px;--t:1.4s')}${cover(NEST)}
  ${g('in2', tube(NEST, 42, 'M264 290q-2-114-122-112') + tube(NEST, 42, 'M-24 290q2-130 116-108'))}${g('in3', tube(NEST, 34, 'M276 190q-12-94-76-98'))}`, { still: 2 }),

  // It only wanted to say good night
  'sleep-2': video(CAVE, `${at(-46, 0, `${bed(COT)}${pillow}${mini(118, 118, .9, until3(bear({ lid: .2 }), bear({ blind: 1 })))}${cover(COT)}`)}
  ${g('b1', oval('#bcd8ff30', 72, 140, 84, 66) + box(INK, 44, 156, 56, 88, 9) + oval(BEAR[0], 44, 214, 13, 16) + oval(BEAR[1], 100, 214, 13, 16))}${box('#3d4f8c', 170, 10, 160, 238)}${oval(HONEY, 184, 124, 5)}
  ${g('b2', box(HONEY, 178, 18, 152, 230) + g('to3', at(214, 154, box(INK, -27, -48, 54, 90, 10) + box('#bcd8ff', -21, -40, 42, 72, 5) + eyes(-9, 9, -8, 6) + line(INK, 6, 'M-12 42V86M12 42V86') + mouth('M-6 9Q0 5 6 9', 3) + g('b3', put(-46, -76, .38, nightcap))), '--x:-18px;--r:-9deg;--o:214px 240px;--t:.8s'))}
  ${g('b3', zed(134, 50) + zed(152, 26, .7, .8))}`, { still: 3 }),

  // An hour is a lot of watering cans
  'sleep-3': video(CAVE, `
  ${g('in2', at(-8, 0, duo(BEAR, 'M156 246c-14-76-4-130 34-130s54 54 42 130Z', 'M198 116c40 6 44 64 34 130H206q14-86-8-130Z') + mini(190, 78, .58, g('only2', bear({ lid: .4 })) + g('b3', bear({ blind: 1 }))) + tube(BEAR, 22, 'M178 142q-18 4-30-16') + duo(['#5fae9c', '#3f9180'], 'M106 84h40l4 42H106Z', 'M134 84h12l4 42H136Z') + line('#3f9180', 7, 'M106 112 82 78m64 14q24-8 4 26') + oval('#3f9180', 80, 76, 6, 14, 48)))}
  ${g('to2', `${until3(tent(['#f0b24c', '#c98a26'], '#fff0c0'), tent(['#8a6a40', '#6b4f2c'], '#3d2c1c'))}${line(WOOD, 6, 'M112 70V262')}${shoe(84, 254)}${shoe(134, 254)}`, '--s:.5;--x:-46px;--y:-14px;--o:112px 262px;--t:.6s')}
  ${g('b1', rain('M14-30V-42M40-76V-88M66-46V-58M90-90v-12m22 68V-46m26-26V-84m28 44V-52m30-28V-92m24 56V-48'))}
  ${g('only2', rain('M44-92v-8m8 24v-8m8-12v-8m8 24v-8m8-4v-8'))}${g('b3', rain('M62-88v-8') + zed(30, 120) + zed(14, 94, .7, .9))}`, { still: 2 }),

  // The night shift
  'sleep-4': video(CAVE, at(0, 11, `${put(-60, 8, 1.5, pillow)}${at(0, 76, bear({ hat: '', blind: 1 }))}${cover(COT, 60)}
  ${g('only2', box('#8a6248', 62, 86, 116, 54, 6) + box(CORN, 70, 66, 30, 40, 3) + box('#5fae9c', 142, 72, 28, 40, 3) + mini(120, 84, .5, noodle('M60 130Q40 96 56 60m124 70q20-30 6-60') + brain({ lid: .1 })) + box(OAK, 58, 106, 124, 40, 6) + notes(92, 124, 60, 1, 0, CREAM))}
  ${g('b3', g('m-shake-soft', noodle('M94 136 34 116m66 14L48 82') + at(22, 114, shoe(0, 0), { r: 108 }) + at(38, 75, shoe(0, 0), { r: 133 })))}${g('to2', g('to3', at(0, 76, nightcap), '--y:62px;--r:7deg;--t:.3s'), '--y:-70px;--r:-7deg;--o:120px 130px')}`), { still: 2 }),

  // The alarm did its best
  'sleep-5': video(DAWN, `${box('#fff', 10, 8, 132, 116, 8)}${box('#a9d9e6', 18, 16, 116, 100, 3)}${oval(GOLD, 50, 48, 18)}${g('b3', box('#2b2d5c', 18, 16, 116, 100, 3) + oval(CREAM, 50, 48, 14) + falling(line('#fff', 6, 'M40-26h.1M70-44h.1M100-30h.1M120-54h.1'), .3))}${box('#fff', 72, 12, 7, 108)}
  ${at(0, 14, pillow)}${mini(118, 128, .94, until3(sloth({ blind: 1 }), sloth({ lid: 0 }) + puff('#6d9a5b', 88, 50, 36, 13) + puff('#7fbb84', 148, 56, 30, 11, 8) + line('#48835a', 5, 'M112 42q-2-22 4-38') + puff('#e58fb4', 116, 0, 14, 14, 6) + oval(GOLD, 116, 0, 6) + bird(0, 164, 36, 1, NAP)))}
  ${g('b12', zed(192, 72, 1, 0, INK))}${cover(NEST, 8)}${at(214, 146, three(clock(4), g('m-shake', clock(4, 20)), clock(9, 20) + puff('#6d9a5b', 8, 26, 26, 9)))}`, { still: 3 }),

  // The coffee is the hard part
  'sleep-6': video(DUSK, `${g('to2', at(0, 8, `${at(26, 176, box('#59477f', -44, -50, 88, 100, 8) + until2(box('#46366a', -37, -43, 74, 86, 4), box('#f2a65a', -37, -43, 74, 86, 4) + oval('#fff0c0', 0, 24, 18)), { r: 180 })}${at(214, 186, clock(5), { r: 180 })}
  ${box(OAK, -90, 232, 420, 12, 4)}${at(0, -12, three(bat({ lid: .6 }), bat({ lid: 0 }), bat({ blind: 1 })))}${mug(184, 128)}${line(BAT[1], 14, 'M160 158q12-4 16-18')}`), '--r:180deg;--o:120px 130px;--t:.7s')}
  ${g('b2', falling(oval(WOOD, 56, -150, 8, 11) + oval(WOOD, 60, -170, 5, 7), .1) + oval('#6b4630', 56, 264, 34, 8))}`, { still: 2 }),

  // The third sign is the one who hears it all
  'sleep-7': video(CAGE, at(0, 16, `${line(WOOD, 11, 'M-90 236H330')}
  ${g('to3', parrot(LEAF, { blind: 1, says: 1 }) + g('m-float', chat(200, 32, .8, 'M-34 26-52 50-6 26Z')) + g('only2', zed(20, 44) + chat(32, 100, .7, 'M34 26L54 40L6 26Z') + put(212, 104, .6, bubble(ASK))), '--x:-150px;--t:.5s')}
  ${g('in3', at(36, 0, parrot(SEA, { lid: .5 }) + bags(88, 152, 116, 15) + bags(88, 152, 123, 12) + line('#59627c', 9, 'M54 92c0-78 132-78 132 0') + box(CORN, 40, 76, 24, 46, 11) + box('#c28a2b', 176, 76, 24, 46, 11)))}`), { punch: 3, still: 3 }),

  // It got an eight. The sheet did
  'sleep-8': video(DESK, `${hoodie}${g('only2', at(-8, 92, raccoon({ blind: 1 }), { r: -12 }))}${mini(120, 116, .96, g('b1', raccoon({ lid: .1 })) + g('b3', raccoon({ lid: 0 }) + at(92, 104, box(PAPER, -44, -52, 78, 100, 4) + notes(-34, -36, 58, 5) + line(WOOL[0], 6, 'M8 26l7 9L28 15'), { r: -9 })))}
  ${table}${g('b1', tomes(-14, 192, 4) + mug(196, 204) + mug(228, 208, .8))}${g('b12', fill(PAPER, 'M72 244l14-32h80l18 32Z') + notes(92, 222, 70, 2, 11))}${g('only2', zed(190, 90) + zed(212, 62, .7, .8))}`, { punch: 3, still: 3 }),

  // They fly, yes. They do not come back
  'mind-31': video(DESK, `${hoodie}${at(24, 44, clock(11, 40))}${mini(120, 118, .9, until3(raccoon({ lid: .1 }), raccoon({ says: 1 })))}
  ${g('b2', [[36, 118, 1], [206, 112, .8], [186, 26, .6]].map(([x, y, s], i) => put(x, y, s, g('m-hop', duo(PLUMES[i], 'M0 12Q-22-20-50-10l6 28Q-20 8 0 22Z', 'M0 12Q22-20 50-10L44 18Q20 8 0 22Z') + duo(WHITE, 'M0 8Q-20-20-44-12l5 22q21-8 39 6Z', 'M0 8Q20-20 44-12L39 10Q18 2 0 16Z')))).join(''))}
  ${g('in3', tube(HOOD, 30, 'M194 260q20-34 16-70') + at(208, 140, box(INK, -24, -44, 48, 86, 9) + box('#dff1fa', -18, -36, 36, 68, 4) + put(0, -4, .5, dots()) + round([COON[3], '#24263a'], -2, 40, 17, 12), { r: 8 }))}
  ${table}${g('b1', tomes(-8, 192, 4) + tomes(164, 192, 3))}${g('in2', at(120, 216, TIN))}`, { still: 2 }),

  // Nobody has read the label. There is no label
  'mind-32': video(PINK, `${g('only2', falling(gummies(5, (i) => [120 + i * 10, -88 - ((i * 3) % 5) * 10])))}${g('to2', three(at(0, 6, cloud({ says: 1 })), cloud({ look: 6 }), cloud({ wink: 1 })), '--y:-30px;--x:-22px;--s:.86;--o:120px 110px')}
  ${g('in2', tube(['#f0a3c4', '#d983aa'], 26, 'M300 250q-50-36-104-26') + at(150, 206, JAR))}
  ${g('b1', line(INK, 4.6, 'M98 42C84 14 132-2 146 22c12 26-42 46-50 16-4-22 58-24 56 2-4 24-42 22-44 2s30-26 32-8c0 16-22 16-20 4'))}${g('in3', put(200, 38, .8, bubble(box('#e58fb4', -20, -14, 40, 30, 5) + line('#e58fb4', 7, 'M-11-14v-6Q0-36 11-20v6') + oval(PAPER, 0, -2, 5))) + here(66, 214, -24))}`, { still: 2 }),
};

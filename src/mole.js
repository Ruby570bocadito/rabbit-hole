// The mole: blind, polite, and only doing its job.
// It wears a daisy it does not know about.

import { Spring, at, clamp, daisy, ease, fill, line, mix, oval, path } from './ink.js';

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
const [LX, LY] = [-0.62, -0.78]; // the light, from the upper left
const RAD = Math.PI / 180;
const { sin, cos, max, min, abs, hypot, atan2, sqrt, PI } = Math;
const put = Object.assign;

// ---- Hands: chubby, four fingers, and nails that never hurt anybody

const NAIL = 'M-6 3C-7 -4 -4.200 -9.500 0 -9.500C4.200 -9.500 7 -4 6 3Z';
const NAIL_SHADE = 'M2 -9C5.200 -7.500 6.800 -3.500 6 3H2.400C3.800 -1 3.800 -5.500 2 -9Z';
const FINGERS = [[-13.5, -25, -30, 10], [0, -29, 0, 11.5], [13.5, -25, 30, 9.5]]; // where, how it turns when open, how long
const CUFF = 'M-19 8C-24 2 -23 -6 -18.500 -10C-17 -6 -14 -5 -11 -6C-10.500 -11 -7 -14.500 -2.500 -16C-3 -11 -0.500 -8.500 3 -8C5.500 -12 9.500 -14 14 -13C12.500 -9 14.500 -6.500 18 -7.500C23.500 -4 24 3 19 8Z';

function cuff(ctx, lx) {
  fill(ctx, DARK, CUFF);
  at(ctx, lx * 1.4, 3.4, 0, 0.9, 0.98, () => fill(ctx, FUR, CUFF));
}

function strokes(ctx, colour, width, dx, dy, list) {
  put(ctx, { strokeStyle: colour, lineWidth: width, lineCap: 'round', lineJoin: 'round' });
  ctx.beginPath();
  for (const [x, y, tx, ty] of list) { ctx.moveTo(x + dx, y + dy); ctx.lineTo(tx + dx, ty + dy); }
  ctx.stroke();
}

// Some fingers, with or without the palm, as one soft lump with its shade below
function lump(ctx, list, palm, lx, ly) {
  for (const [, , tx, ty, turn, nail] of list) {
    if (nail > 0.05) at(ctx, tx + sin(turn * RAD) * 5, ty - cos(turn * RAD) * 5, turn, nail, nail, () => { fill(ctx, CLAW, NAIL); fill(ctx, CLAW_DARK, NAIL_SHADE); });
  }
  strokes(ctx, SKIN_DARK, 17, 0, 0, list);
  if (palm) oval(ctx, SKIN_DARK, 0, -18.5, 22.5, 19);
  strokes(ctx, SKIN, 13.4, lx * 1.7, ly * 1.7, list);
  if (palm) oval(ctx, SKIN, lx * 2, -18.5 + ly * 2, 20, 16.6);
}

// Wrist at (0, 0), fingers up, thumb on the left. `s` is how it is held and (lx, ly) where its light comes from.
// With something in it, it is drawn in two goes: the hand behind, the thumb in front.
function paw(ctx, s, lx, ly, what = 'all') {
  const reach = (x, y, turn, long, nail) => [x, y, x + sin(turn * RAD) * long, y - cos(turn * RAD) * long, turn, nail];
  const tucked = max(s.grip, s.fold * 0.8);
  const thumb = () => lump(ctx, [reach(-15, -13, mix(mix(-38, -70, s.spread), mix(16, 58, s.grip), tucked), 13 - s.fold * 5, 1 - s.fold * 0.5)], false, lx, ly);
  if (what === 'thumb') return thumb();
  const palm = s.palm > 0.5;
  if (!palm) thumb();
  const list = FINGERS.map(([x, y, turn, long], i) => {
    const fold = i ? s.fold : s.index; // less than nothing is a finger that points
    return reach(x, y + max(0, fold) * 4, turn * mix(0.25, 1, s.spread), fold < 0 ? long - fold * 10 : long * (1 - fold * 0.95), clamp(1.5 - fold * 1.7, 0, 1));
  });
  lump(ctx, list, true, lx, ly);
  // Between fingers that are together there is still a line
  if (s.spread < 0.6) for (const k of [-1, 1]) strokes(ctx, SKIN_DARK, 2, 0, 0, [[k * 6.6, -31 + s.fold * 3, k * 7, -40 + s.spread * 8 + s.fold * 8]]);
  if (palm) {
    oval(ctx, SKIN_DARK, 1.5, -14.5, 10.5, 8);
    for (const [x, y, tx, ty] of list) oval(ctx, SKIN_DARK, mix(x, tx, 0.6), mix(y, ty, 0.6), 4, 3.6);
    if (what === 'all') thumb();
  } else {
    oval(ctx, SKIN_LIGHT, lx * 11 - ly * 2, -18 + ly * 10 + lx * 2, 6.4, 3.2, atan2(ly, lx) + PI / 2);
    oval(ctx, CRUMB, 7, -17, 2.3, 1.8);
  }
}

// One hand on its own, for when only that comes out of the ground. About 90 wide and 110 tall.
// `spread`: -1 closed on something, 0 at ease, 1 wide open. `point`: one finger out.
export function hand(ctx, spread = 0, point = 0) {
  const shut = clamp(-spread, 0, 1);
  fill(ctx, DARK, 'M-29 38C-37 14 -36 -4 -29 -16H29C36 -4 37 14 29 38Z');
  fill(ctx, FUR, 'M-29 38C-37 14 -36 -4 -29 -16H15C22 -2 22 18 14 38Z');
  fill(ctx, LIGHT, 'M-29 38C-37 14 -36 -4 -29 -16H-19C-27 0 -27 18 -21 38Z');
  at(ctx, 0, 0, 0, 1.8, 1.8, () => paw(ctx, { palm: 0, spread: clamp(0.5 + spread * 0.5, 0, 1.1) * (1 - point), fold: Math.max(shut * 0.42, point), index: mix(shut * 0.42, -0.9, point), grip: 0 }, LX, LY));
  at(ctx, 0, 0, 0, 1.55, 1.55, () => cuff(ctx, LX));
}

// ---- Arms

const [UPPER, LOWER] = [56, 53];
const STEPS = 14;
const [AX, AY, BX, BY] = Array.from({ length: 4 }, () => new Float64Array(STEPS + 1));

// Two bones, solved: the hand goes where it is told. `elbow` says how much and to which side it bends. Out of reach, the arm gives a little
function solve(side, sx, sy, wx, wy, elbow) {
  const [dx, dy] = [(wx - sx) * side, wy - sy];
  const far = max(16, hypot(dx, dy));
  const give = max(1, far / (UPPER + LOWER) / 0.985);
  const [u, f] = [UPPER * give, LOWER * give];
  const along = (u * u - f * f + far * far) / (2 * far);
  const out = sqrt(max(0, u * u - along * along)) * elbow;
  const ex = sx + ((dx * along - dy * out) / far) * side;
  const ey = sy + (dy * along + dx * out) / far;
  return [sx, sy, mix(sx, ex, 0.74), mix(sy, ey, 0.74), mix(wx, ex, 0.74), mix(wy, ey, 0.74), wx, wy];
}

// A soft tube along the arm, from `a` to the wrist, with no joint to be seen: when it starts half way, its rims grow from nothing
const CORE = 0.76;
function tube(ctx, colour, p, a, size, shift) {
  let start = 0;
  for (let i = 0; i <= STEPS; i++) {
    const t = a + ((1 - a) * i) / STEPS;
    const u = 1 - t;
    const grown = a ? ease(min(1, (t - a) / 0.26)) : 1;
    const [dx, dy] = [LX * mix(-1.2, shift, grown), LY * mix(-1.2, shift, grown)];
    const x = u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6] + dx;
    const y = u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7] + dy;
    let vx = 3 * (u * u * (p[2] - p[0]) + 2 * u * t * (p[4] - p[2]) + t * t * (p[6] - p[4]));
    let vy = 3 * (u * u * (p[3] - p[1]) + 2 * u * t * (p[5] - p[3]) + t * t * (p[7] - p[5]));
    const wx = 6 * (u * (p[4] - 2 * p[2] + p[0]) + t * (p[6] - 2 * p[4] + p[2]));
    const wy = 6 * (u * (p[5] - 2 * p[3] + p[1]) + t * (p[7] - 2 * p[5] + p[3]));
    const l = hypot(vx, vy) || 1;
    const bend = (vx * wy - vy * wx) / (l * l * l);
    vx /= l; vy /= l;
    if (!i) start = atan2(vy, vx);
    const w = (25 - 6 * t + 2.5 * sin(PI * t)) * mix(CORE, size, grown);
    // On the inside of the elbow there is less room
    const [inner, outer] = [min(w, 0.94 / max(1e-4, bend)), min(w, 0.94 / max(1e-4, -bend))];
    AX[i] = x - vy * inner; AY[i] = y + vx * inner; BX[i] = x + vy * outer; BY[i] = y - vx * outer;
  }
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(AX[0], AY[0]);
  for (let i = 1; i < STEPS; i++) ctx.quadraticCurveTo(AX[i], AY[i], (AX[i] + AX[i + 1]) / 2, (AY[i] + AY[i + 1]) / 2);
  ctx.lineTo(AX[STEPS], AY[STEPS]);
  ctx.lineTo(BX[STEPS], BY[STEPS]);
  for (let i = STEPS - 1; i > 0; i--) ctx.quadraticCurveTo(BX[i], BY[i], (BX[i] + BX[i - 1]) / 2, (BY[i] + BY[i - 1]) / 2);
  ctx.lineTo(BX[0], BY[0]);
  if (!a) ctx.arc((AX[0] + BX[0]) / 2, (AY[0] + BY[0]) / 2, 25 * size, start - PI / 2, start + PI / 2, true);
  ctx.fill();
}

// ---- The yawn

// From 0 to 1: a long breath in, everything open, shut, and it tastes what is left. [when, how wide]
const YAWN = [[0, 0], [0.09, -0.07], [0.5, 0.88], [0.64, 1], [0.75, 0.96], [0.85, 0], [0.9, 0.17], [0.94, 0], [0.97, 0.09], [1, 0]];
export function wide(t) {
  if (!t) return 0;
  const i = Math.max(1, YAWN.findIndex(([when]) => when >= t));
  const [[a, v], [b, w]] = [YAWN[i - 1], YAWN[i]];
  return v + (w - v) * ease((t - a) / (b - a)) + (t > 0.5 && t < 0.76 ? Math.sin(t * 190) * 0.012 : 0);
}

// ---- What it can do

// An arm. The wrist: `x` outwards, `y` up. `turn` of the hand: 0 is fingers up, more is outwards. `elbow`: -1 low and out, 1 to the
// other side. `palm`: 0 is its back. `body` and `head`: how much it moves with them.
const BELLY = { x: 78, y: -74, turn: -106, elbow: -0.75, palm: 0, spread: 0.15, fold: 0, index: 0, grip: 0, body: 1, head: 0 };
const UP = { x: 134, y: -190, turn: 6, elbow: 1, palm: 1, spread: 0.85, body: 0.4 };
const EAR = { x: 104, y: -150, turn: 4, elbow: 0.9, palm: 1, spread: 0.15, body: 0, head: 1 }; // a hand behind it
const CARRY = { x: 112, y: -86, turn: 6, elbow: 1, palm: 1, grip: 1, body: 0.8, spread: 0.4 };
const STAND = { lean: 0, hip: 0, hop: 0, squash: 0, shrug: 0, turn: 0, own: 0, tilt: 0, nod: 0, sniff: 0, joy: 0, wink: 0, brow: 0, smile: 0.35, open: 0, round: 0 };

const leap = (t, from, long, high) => (t > from && t < from + long ? 4 * high * ((t - from) / long) * (1 - (t - from) / long) : 0);

// Each pose says where things should be `t` seconds after it starts, for the left arm, the right arm and the rest; the springs do the acting.
// [when it goes back to rest by itself, the moment that stands for all of it, what it does]
const POSES = {
  rest: [0, 0, () => {}],
  // To the wrong side first: it is blind, not rude
  wave: [4.2, 3, (t, l, r, b) => {
    const swing = sin(t * 13) * 17;
    if (t < 1.4) {
      put(r, UP, { x: 138, y: -168, turn: 9 + swing });
      put(b, { turn: 0.55, own: 1, tilt: 3, hip: -7, joy: 1, smile: 1 });
    } else if (t < 2.05) {
      // Nobody answers. It smells the air
      put(r, UP, { x: 126, y: -140, turn: -8, spread: 0.2 });
      put(b, { turn: t < 1.7 ? 0.6 : -0.15, own: 1, nod: 8, brow: 1.2, sniff: 1, hip: -5, smile: -0.2 });
    } else {
      put(l, UP, { x: 152, y: -184, turn: 10 + swing });
      put(b, { turn: -0.5, own: 1, tilt: -7, lean: -3, hip: -3, joy: 1, smile: 1.2, hop: leap(t, 2.1, 0.3, 11) });
    }
  }],
  show: [0, 1, (t, l, r, b) => {
    put(l, { x: 146, y: t < 0.24 ? -156 : -122, turn: (t < 0.24 ? -8 : 2) + sin(t * 2.2) * 2, elbow: 1, palm: 1, grip: 1, body: 0.2 });
    put(b, { lean: -3, turn: -0.62, own: 1, tilt: -4, brow: 0.7, smile: 0.6 });
  }],
  // With a small bow. And it insists
  give: [0, 1, (t, l, r, b) => {
    put(l, { x: 162 + max(0, sin(t * 2.6 - 1.4)) * 8, y: -54, turn: 50, elbow: 1, palm: 1, grip: 1, body: 0.2 });
    put(b, { lean: -8, hip: -8, turn: -0.7, own: 1, tilt: -6, nod: -7, smile: 0.9 });
  }],
  point: [0, 1, (t, l, r, b) => {
    put(l, { x: 130, y: (t < 0.22 ? -132 : -112) - sin(t * 2.4) * 3, turn: 70, elbow: 1, palm: 1, spread: 0.6, body: 0.2 });
    put(b, { lean: -4, hip: -5, turn: -0.75, own: 1, tilt: -5, brow: 0.7, smile: 0.7 });
  }],
  // Twice, on the top of the rock, and the second time it stays for a moment
  pat: [2.1, 1.3, (t, l, r, b) => {
    const down = (t > 0.46 && t < 0.72) || t > 0.98;
    put(l, down ? { x: 186, y: -146, turn: 99 } : { x: 176, y: -184, turn: 62 }, { elbow: -0.7, spread: 0.1, body: 0 });
    put(b, { lean: -8, hip: -9, turn: -0.8, own: 1, tilt: -6, nod: -3, smile: 0.9, joy: t > 0.9 ? 1 : 0 });
  }],
  shrug: [2.5, 0.6, (t, l, r, b) => {
    const k = t > 1.7 ? 0.4 : t > 0.78 && t < 0.94 ? 0.5 : 1;
    put(l, { x: 110, y: -92 - k * 14, turn: 44, elbow: 0.75, palm: 1, spread: 0.7, body: 0.5 });
    put(r, l);
    put(b, { shrug: k, tilt: (t < 0.86 ? 9 : -8) * k, nod: -4 * k, brow: 1.3 * k, smile: -0.6 * k, hip: (t < 0.86 ? 4 : -4) * k });
  }],
  think: [0, 1, (t, l, r, b) => {
    const tap = t % 2.6 > 1.6 ? max(0, sin((t % 2.6) * 12)) * 4 : 0;
    put(r, { x: 38, y: -84 + tap, turn: -21, index: -0.7, fold: 1, spread: 0, body: 0.4, head: 0.6 });
    put(l, { x: -26, y: -46, turn: -84, elbow: -1, spread: 0, body: 0.8 });
    put(b, { turn: 0.32, own: 1, tilt: 8, nod: 7, brow: 0.9, smile: -0.3 });
  }],
  cheer: [2.8, 0.95, (t, l, r, b) => {
    if (t < 0.18) {
      put(l, { x: 98, y: -70, turn: 40, elbow: -0.4, fold: 0.8, index: 0.8, body: 0.5 });
      put(b, { squash: 0.13, nod: -7 });
    } else {
      put(l, UP, { x: 122, y: -198, turn: 9 + sin(t * 15) * 9, spread: 1 });
      put(b, { hop: leap(t, 0.2, 0.46, 44) + leap(t, 0.82, 0.38, 24), nod: 7, joy: 1, open: 1, smile: 1, brow: 1, tilt: sin(t * 5) * 5 });
    }
    put(r, l);
  }],
  // Something nobody else should hear. First it makes sure that nobody is there, as far as it can
  secret: [0, 1, (t, l, r, b) => {
    if (t < 0.5) {
      put(r, { x: 56, y: -92, turn: -40, spread: 0 });
      put(b, { lean: 2, turn: 0.6, own: 1, tilt: 4, nod: 5, sniff: 1, brow: 0.9, shrug: 0.3 });
    } else {
      put(r, { x: 14, y: -112, turn: -12 + sin(t * 3.4) * 2, spread: 0, body: 0, head: 1 });
      put(b, { lean: -10, hip: -12, turn: -0.5, own: 1, tilt: -8 + sin(t * 3.4) * 1.5, nod: -2, joy: 1, wink: 1, smile: 0.9, brow: 0.7, shrug: 0.3 });
    }
  }],
  oops: [2.8, 0.7, (t, l, r, b) => {
    put(l, { x: 94, y: -140, turn: -14, elbow: 0.75, spread: 0.3, body: 0, head: 1 });
    put(r, l);
    put(b, { open: 1, round: 1, brow: 1.3, nod: 3, shrug: 0.4, tilt: t > 0.35 ? sin(t * 11) * 5 * max(0, 1.6 - t) : 0, squash: -0.04 });
  }],
  // It takes the mirror off, and it is only a mole
  doff: [0, 1, (t, l, r, b) => {
    if (t < 0.62) put(l, { x: 74, y: -221, turn: -46, elbow: 1, index: -0.4, fold: 1, spread: 0, head: 1, body: 0 });
    else put(l, { x: 126, y: -78, turn: 30, elbow: 1, palm: 1, grip: 1, body: 0.4 });
    put(b, { nod: t < 0.62 ? -4 : 5, tilt: t < 0.62 ? -4 : 3, brow: 0.7, smile: 0.5, joy: t > 0.8 ? 1 : 0, turn: -0.5, own: 1 });
  }],
  // An open hand, and there is no paper in it
  open: [0, 1, (t, l, r, b) => {
    put(l, { x: 150 + max(0, sin(t * 2.2 - 1.4)) * 4, y: -66, turn: 58, elbow: 1, palm: 1, spread: 0.8, body: 0.2 });
    put(b, { lean: -6, hip: -6, turn: -0.62, own: 1, tilt: -5, nod: -4, smile: 0.8, joy: 0.6 });
  }],
  // An ear on the rock. It is a very quiet patient
  listen: [0, 1, (t, l, r, b) => {
    put(l, { x: 176, y: -84, turn: 78, elbow: -0.6, spread: 0.3, body: 0 });
    put(b, { lean: -17, hip: -30, turn: -0.35, own: 1, tilt: -21, nod: -2, brow: t > 0.45 ? 1.2 : 0.3, smile: 0, round: 0.4 });
  }],
  // And on goes the paper
  slap: [1.5, 0.5, (t, l, r, b) => {
    put(l, t < 0.2 ? { x: 118, y: -196, turn: 16 } : { x: 184, y: -122, turn: 92 }, { elbow: -0.5, palm: 1, grip: 1, body: 0 });
    put(b, t < 0.2 ? { lean: 5, hip: 5, squash: -0.05 } : { lean: -10, hip: -13, squash: t < 0.34 ? 0.1 : 0 }, { turn: -0.72, own: 1, tilt: -6, nod: 2, joy: 1, smile: 1.1 });
  }],
  // Next to something that shines, and it is all the same
  dusk: [0, 1, (t, l, r, b) => { put(b, { turn: -0.5, own: 1, nod: 5, tilt: -5, lean: -3, smile: 0.7, brow: 0.5 }); }],
  // What was that?
  ear: [0, 1, (t, l, r, b) => {
    put(l, EAR, { turn: EAR.turn + sin(t * 3.1) * 3 });
    put(b, { lean: -9, hip: -5, turn: 0.4, own: 1, tilt: -17 + sin(t * 1.7) * 1.5, nod: -3, brow: 1.2, smile: 0.3 });
  }],
  // It can't see how you are: two empty hands. So it asks, comes down, and puts a hand behind its ear
  ask: [0, 1.8, (t, l, r, b) => {
    if (t < 0.8) {
      put(l, { x: 104, y: -96, turn: 34, elbow: 0.7, palm: 1, spread: 0.8, body: 0.5 });
      put(r, l);
      put(b, { brow: 1.3, round: 1, open: 0.5, nod: 3, turn: -0.45, own: 1, shrug: 0.5 });
    } else {
      put(l, EAR, { turn: EAR.turn + sin(t * 3.1) * 3 });
      put(b, { lean: -9, hip: -5, turn: 0.4, own: 1, tilt: -17 + sin(t * 1.7) * 1.5, nod: -3, brow: 1.2, smile: 0.7 });
    }
  }],
  // Two small nods: it has heard you
  hear: [0, 1.4, (t, l, r, b) => {
    if (t < 0.8) put(l, EAR);
    else put(l, { x: 148 + max(0, sin(t * 2.2 - 1.4)) * 4, y: -62, turn: 58, elbow: 1, palm: 1, spread: 0.8, body: 0.2 });
    put(b, { lean: -10, hip: t < 0.8 ? -5 : -16, turn: t < 0.8 ? 0.3 : -0.6, own: 1, tilt: t < 0.8 ? -14 : -7, nod: -5 + (t < 0.75 ? sin(t * 16.8) * 9 : 0), brow: 0.9, smile: 0.6 });
  }],
  glad: [0, 1, (t, l, r, b) => {
    put(b, { lean: -11, hip: -14, turn: -0.62, own: 1, tilt: 4, nod: -4 + (t < 0.75 ? sin(t * 16.8) * 9 : 0), joy: 1, brow: 0.8, smile: 1.2 });
  }],
  // Up you go
  toss: [2.6, 0.7, (t, l, r, b) => {
    if (t < 0.24) {
      put(l, { x: 158, y: -26, turn: 64, elbow: -0.4, palm: 1, spread: 0.6, body: 0 });
      put(b, { lean: -13, hip: -17, squash: 0.17, turn: -0.6, own: 1, nod: -9, smile: 0.8 });
    } else {
      put(l, UP, { x: 150, y: -214, turn: 12 + sin(t * 15) * (t > 0.9 ? 12 : 3), spread: 1, body: 0.2 });
      put(r, UP, { x: 118, y: -190 });
      put(b, { hop: leap(t, 0.24, 0.5, 40), nod: 12, joy: 1, open: 1, smile: 1, brow: 1, turn: -0.4, own: 1, tilt: -4 });
    }
  }],
  // Its two hands on an edge, to see you better. It does not see you
  edge: [0, 1, (t, l, r, b, yawning) => {
    const long = yawning > 0.1 && yawning < 0.8; // a yawn needs a good grip
    put(l, { x: 104, y: long ? -104 : -98, turn: -174, elbow: -0.35, spread: long ? 0.8 : 0.2 });
    put(r, l);
    put(b, { shrug: long ? 0.8 : 0 });
  }],
};

const ARM_SPRINGS = { x: [115, 15], y: [98, 13], turn: [140, 14], elbow: [90, 15], palm: [170, 21], spread: [240, 24], fold: [240, 24], index: [240, 24], grip: [260, 26], body: [90, 19], head: [90, 19] };
const BODY_SPRINGS = { lean: [90, 12], hip: [70, 13], hop: [2400, 96], squash: [260, 14], shrug: [170, 16], turn: [95, 13], own: [110, 21], tilt: [80, 11], nod: [90, 12], sniff: [120, 20], joy: [200, 22], wink: [200, 22], look: [170, 17], brow: [200, 17], smile: [200, 18], open: [420, 32], round: [300, 30] };
const springs = (table, start) => Object.fromEntries(Object.entries(table).map(([k, [f, b]]) => [k, new Spring(start[k], f, b)]));

const HEAD = 'M0 -98C58 -98 98 -58 108 -4C117 46 84 94 0 94C-84 94 -117 46 -108 -4C-98 -58 -58 -98 0 -98Z';
// Its head is a ball, and this is what grows on it: (sideways, down, towards you), and how much it goes down with the jaw
const SNOUT = [[0, -40, 96, 0], [18, -36, 94, 0], [31, -8, 100, 0], [60, 34, 98, 0.16], [47, 70, 90, 0.86], [0, 82, 94, 1], [-47, 70, 90, 0.86], [-60, 34, 98, 0.16], [-31, -8, 100, 0], [-18, -36, 94, 0]];
const SNOUT_SHADE = [[3, -39, 96, 0], [18, -36, 94, 0], [31, -8, 100, 0], [60, 34, 98, 0.16], [47, 70, 90, 0.86], [8, 81, 94, 1], [37, 62, 100, 0.95], [36, 16, 104, 0.1], [12, -14, 100, 0]];

// What a doctor has on the forehead
function mirror(ctx) {
  oval(ctx, '#8f9cb3', 0, 0, 24, 23, -0.2);
  oval(ctx, '#dfe8f5', -1, -1, 21, 20, -0.2);
  oval(ctx, '#ffffff', -7, -8, 9, 6, -0.6);
  oval(ctx, '#3b2647', 1, 1, 5.6, 5.4);
}
const handMirror = (ctx) => { line(ctx, '#cbd5e4', 7, 'M-34 16Q-30 -30 0 -30T34 16'); mirror(ctx); };

export class Mole {
  constructor() {
    const s = (v, f, b) => new Spring(v, f, b);
    // `n` is for the others: where it looks (turn), a push here or there. What a pose moves is its own business
    this.n = { lean: s(0, 90, 11), noseX: s(0, 240, 14), noseY: s(0, 240, 12), mouth: s(0, 260, 20), daisy: s(0, 70, 4), turn: s(0, 80, 12) };
    this.arms = [springs(ARM_SPRINGS, BELLY), springs(ARM_SPRINGS, BELLY)];
    this.b = springs(BODY_SPRINGS, STAND);
    this.late = { sway: s(0, 12, 6), tuft: s(0, 130, 7), glass: s(0, 210, 6), say: s(0, 190, 27), card: s(1, 260, 17) };
    this.all = [this.n, this.b, this.late, ...this.arms].flatMap((set) => Object.values(set));
    this.goal = [{}, {}, {}];
    put(this, { clock: 0, age: 0, act: 'rest', since: 0, sniffing: 1, yawning: 0, talking: false, doctor: false, holding: null, gave: false, top: 0 });
  }

  pose(name) { put(this, { act: POSES[name] ? name : 'rest', age: 0, since: performance.now(), fresh: true }); }

  // Where everything should be, `t` seconds into what it is doing
  #aim(t) {
    const [l, r, b] = this.goal;
    put(l, BELLY);
    put(r, BELLY, { y: -70 });
    put(b, STAND);
    this.late.glass.target = 0;
    this.late.say.target = this.talking ? 1 : 0;
    POSES[this.act][2](t, l, r, b, this.yawning);
    if (this.act === 'rest') this.#alone(t, l, r, b);
    if (this.holding && !l.grip) put(l, this.act === 'cheer' ? { grip: 1 } : CARRY);
    if (!this.holding && l.grip) put(l, { grip: 0, spread: 0.6 });
    [l, r, b].forEach((goal, i) => { const set = i < 2 ? this.arms[i] : this.b; for (const k in set) set[k].target = goal[k]; });
  }

  // With nothing to do it talks with its hands, stretches when it yawns, and now and then it finds something to do
  #alone(age, l, r, b) {
    const { yawning, talking, clock } = this;
    if (yawning > 0.12 && yawning < 0.8) {
      put(l, { x: 116, y: -150, turn: 24, elbow: 1, fold: 0.9, index: 0.9, body: 0.4 });
      put(r, l, { x: 108, y: -176, turn: 14 });
      return;
    }
    if (yawning) return;
    if (talking) return void put(r, { x: 84, y: -92 - sin(clock * 3.1) * 7, turn: -30 + sin(clock * 3.1 - 0.7) * 16, elbow: 0.2, palm: 1, spread: 0.55 });
    const t = (age % 8) - 5;
    if (t < 0 || this.holding) return;
    const what = Math.floor(age / 8) % 3;
    if (what === 1 && this.doctor) {
      // The mirror is not straight. It has never been
      if (t > 2) return;
      put(l, { x: 74, y: t > 0.7 && sin(t * 15) > 0 ? -226 : -219, turn: -46, elbow: 1, index: -0.4, fold: 1, spread: 0, head: 1, body: 0 });
      put(b, { nod: -4, tilt: -4, brow: 0.6 });
      this.late.glass.target = t > 0.7 && t < 1.5 ? 9 : 0;
    } else if (what === 2) {
      // It smells a flower, and it cannot find it
      if (t < 2.3) put(b, { sniff: 1, nod: 9, turn: t < 1.1 ? 0.45 : -0.4, own: 1, brow: 1, tilt: t < 1.1 ? 5 : -5, smile: 0.5 });
    } else if (t < 1.9) {
      put(r, { x: 50 + sin(t * 17) * 7, y: -62, fold: 0.35, index: 0.35, spread: 0.4 });
      put(b, { tilt: 5, nod: 3, joy: 0.9, smile: 0.5 });
    }
  }

  step(dt) {
    this.clock += dt;
    this.age += dt;
    const [ends] = POSES[this.act];
    if (ends && this.age > ends) this.pose('rest');
    this.#undo();
    this.#aim(this.age);
    const { n, b, late, arms } = this;
    if (this.fresh) {
      // Before going anywhere, a little of the opposite
      for (const arm of arms) for (const k of ['x', 'y']) arm[k].speed -= (arm[k].target - arm[k].value) * 5;
      b.squash.speed += this.act === 'rest' ? 0.4 : 1;
      this.fresh = false;
    }
    if (arms[0].x.value + arms[1].x.value > 96) this.top = this.act === 'think' ? 1 : 0; // the hand on top only changes when they are not touching
    if (this.holding && !this.had) late.card.value = 0.2;
    this.had = Boolean(this.holding);
    late.sway.target = clamp(sin(this.clock * 0.55) * 1.7, -1, 1);
    late.tuft.target = clamp(mix(n.turn.speed, b.turn.speed, b.own.value) * -1.5 - (b.tilt.speed + n.lean.speed) * 0.16, -16, 16);
    n.daisy.target = -n.lean.value * 0.6 - b.lean.value * 0.9 - b.tilt.value * 0.8 + sin(this.clock * 1.5 - 1) * 2;
    for (const s of this.all) s.step(dt);
  }

  kick(how) { for (const [k, v] of Object.entries(how)) (this.n[k] ?? this.b[k]).speed += v; }

  // The mirror goes from its head to its hand, and then away
  #undo() {
    if (this.act === 'doff' && this.doctor && performance.now() - this.since > 560) { this.doctor = false; this.holding = handMirror; }
    if (this.act !== 'doff' && this.holding === handMirror) this.holding = null;
  }

  // For people who asked for less motion: every pose is one picture
  settle() {
    const [ends, key] = POSES[this.act];
    if (ends && performance.now() - this.since > ends * 1000) this.pose('rest');
    this.#undo();
    this.#aim(key);
    this.b.hop.target = 0;
    this.top = this.act === 'think' ? 1 : 0;
    this.fresh = false;
    for (const s of this.all) s.set(s.target);
  }

  // Where its bones are now, in its own units
  #bones() {
    const { n, late, clock: t } = this;
    const b = {};
    for (const k in this.b) b[k] = this.b[k].value;
    const open = wide(this.yawning);
    const say = late.say.value;
    const sway = late.sway.value;
    const lean = (n.lean.value + b.lean + sway * 1.2) * (1 - max(0, open) * 0.6);
    const body = { x: b.hip + sway * 5, y: -28 - b.hop, a: lean * RAD, sx: 1 + b.squash * 0.7 + sin(t * 1.5) * 0.008, sy: 1 - b.squash + sin(t * 1.5) * 0.012 + open * 0.05 };
    const from = (o, px, py) => [o.x + px * cos(o.a) - py * sin(o.a), o.y + px * sin(o.a) + py * cos(o.a)];
    const onBody = (x, y) => from(body, x * body.sx, (y + 28) * body.sy);
    const [nx, ny] = onBody(0, -122);
    const beat = (t * 0.42) % 1; // two quick sniffs, a rest, and again
    const sniff = max(beat < 0.34 ? abs(sin((beat / 0.34) * PI * 2)) * this.sniffing : 0, abs(sin(t * 9)) * b.sniff * 1.3) * (1 - abs(open));
    const word = say * max(0, sin(t * 21) * 0.5 + sin(t * 7.3 + 1) * 0.32 + 0.24); // words come in lumps
    const head = {
      x: nx, y: ny + b.shrug * 6 + sin(t * 1.5 - 0.5) * 1.2,
      a: (lean * 0.4 + b.tilt - sway * 1.1 + say * sin(t * 2.3) * 2) * RAD,
      yaw: clamp(mix(n.turn.value, b.turn, b.own) + n.noseX.value * 0.12, -1.15, 1.15) * 37 * RAD,
      up: (b.nod + sniff * 1.6 + open * 11 + word * 2.4) * RAD,
    };
    const onHead = (x, y) => from(head, x, y + 122);
    const bones = { b, open, word, sway, sniff, body, head, onBody, onHead };
    bones.arms = [this.#arm(0, bones), this.#arm(1, bones)];
    return bones;
  }

  #arm(i, bones) {
    const side = i ? 1 : -1;
    const v = {};
    for (const k in this.arms[i]) v[k] = this.arms[i][k].value;
    const [sx, sy] = bones.onBody(side * 62, -112 - bones.b.shrug * 13);
    const [x, y] = [side * v.x, v.y];
    const [bx, by] = bones.onBody(x, y);
    const [hx, hy] = bones.onHead(x, y);
    const [wx, wy] = [x + (bx - x) * v.body + (hx - x) * v.head, y + (by - y) * v.body + (hy - y) * v.head];
    const p = solve(side, sx, sy, wx, wy, clamp(v.elbow, -1, 1));
    const drag = clamp(this.arms[i].x.speed * -0.05, -22, 22); // the hand arrives last
    return { side, v, p, x: wx, y: wy, turn: side * (v.turn + drag), lower: atan2(p[7] - p[5], p[6] - p[4]) / RAD + 90 };
  }

  #sleeve(ctx, { p }, from) {
    tube(ctx, DARK, p, from, 1, 0);
    tube(ctx, LIGHT, p, from, 0.88, 3);
    tube(ctx, FUR, p, from, CORE, -1.2);
  }

  #paw(ctx, { side, v, x, y, turn, lower }) {
    // Palm or back: it goes round on its wrist
    const face = v.palm * 2 - 1;
    const wideness = side * (face < 0 ? -1 : 1) * max(0.46, abs(face)) * 1.14;
    const a = turn * RAD;
    const [lx, ly] = [(LX * cos(a) + LY * sin(a)) * Math.sign(wideness), LY * cos(a) - LX * sin(a)];
    const held = this.holding && v.grip > 0.4;
    at(ctx, x, y, turn, wideness, 1.14, () => paw(ctx, v, lx, ly, held ? 'hand' : 'all'));
    if (held) {
      const card = this.#card(x, y, turn);
      const k = this.late.card.value;
      at(ctx, card.x, card.y, card.turn, k, k, () => this.holding(ctx));
      at(ctx, x, y, turn, wideness, 1.14, () => paw(ctx, v, lx, ly, 'thumb'));
    }
    const c = lower * RAD;
    at(ctx, x, y, lower, 1, 1, () => cuff(ctx, LX * cos(c) + LY * sin(c)));
  }

  // The middle of what it holds, for a hand at (x, y): always nearly upright
  #card(x, y, turn) {
    const tilt = turn * 0.3;
    const [px, py] = [x + sin(turn * RAD) * 27, y - cos(turn * RAD) * 27];
    return { x: px + sin(tilt * RAD) * 40, y: py - cos(tilt * RAD) * 40, turn: tilt };
  }

  // Where what it holds is now, in its own units
  held() {
    const { x, y, turn } = this.#bones().arms[0];
    return this.#card(x, y, turn);
  }

  // Everything that goes behind the patient
  body(ctx) {
    const bones = (this.bones = this.#bones());
    const { b, body, head, arms } = bones;
    oval(ctx, '#0003', 2, 0, 92 - b.hop * 0.5, 11 - b.hop * 0.06); // its shadow stays on the floor
    this.#legs(ctx, bones);
    ctx.save();
    ctx.translate(body.x, body.y);
    ctx.rotate(body.a);
    ctx.scale(body.sx, body.sy);
    fill(ctx, FUR, 'M-56 -110C-80 -90 -95 -58 -90 -30C-85 -8 -52 1 0 1C52 1 85 -8 90 -30C95 -58 80 -90 56 -110Z');
    fill(ctx, DARK, 'M56 -110C80 -90 95 -58 90 -30C85 -8 52 1 0 1C40 -6 64 -24 63 -54C62 -78 54 -94 38 -110Z');
    fill(ctx, LIGHT, 'M-56 -110C-80 -90 -95 -58 -90 -30C-88 -20 -79 -12 -66 -7C-78 -28 -78 -68 -42 -110Z');
    ctx.translate(sin(head.yaw) * 9, 0);
    fill(ctx, LIGHTER, 'M-4 -104C36 -104 57 -72 54 -42C51 -16 28 -6 -3 -6C-37 -6 -60 -18 -59 -46C-58 -74 -40 -104 -4 -104Z');
    fill(ctx, LIGHT, 'M18 -100C45 -90 57 -68 54 -42C51 -16 28 -6 -3 -6C23 -13 37 -28 37 -52C37 -72 29 -88 12 -102Z');
    ctx.restore();
    this.#sleeve(ctx, arms[1], 0);
    this.#sleeve(ctx, arms[0], 0);
    this.#head(ctx, bones);
    for (const arm of this.top ? arms : [arms[1], arms[0]]) {
      // The part of the arm that may cross its face
      const over = this.top === (arm === arms[1] ? 1 : 0) && this.top;
      if (over || hypot((arm.p[4] + arm.x) / 2 - head.x, (arm.p[5] + arm.y) / 2 - head.y + 88) < 150) this.#sleeve(ctx, arm, over ? 0.22 : 0.46);
      this.#paw(ctx, arm);
    }
  }

  // The arm that goes in front of the patient; or both, on an edge
  hands(ctx) {
    const { arms } = (this.bones ??= this.#bones());
    for (const arm of this.act === 'edge' ? arms : arms.slice(0, 1)) {
      if (this.act !== 'edge' && arm.x > -100) continue;
      this.#sleeve(ctx, arm, 0.46);
      this.#paw(ctx, arm);
    }
  }

  // Where its nose is, in its own units
  nose() {
    const { head } = this.#bones();
    const [x, y] = this.#spot(head, 0, 24, 130);
    return { x: head.x + x * cos(head.a) - (y - 88) * sin(head.a), y: head.y + x * sin(head.a) + (y - 88) * cos(head.a), r: 34 };
  }

  // A place on its head, seen from here
  #spot({ yaw, up }, x, y, z) {
    const depth = z * cos(yaw) - x * sin(yaw);
    return [x * cos(yaw) + z * sin(yaw), y * cos(up) - depth * sin(up), depth];
  }

  #legs(ctx, { b, body, onBody, sway }) {
    for (const side of [1, -1]) {
      const [hx, hy] = onBody(side * 42, -50);
      const [x, y] = [side * 46, -b.hop * 0.94];
      strokes(ctx, side > 0 ? DARK : FUR, 48, 0, 0, [[hx, hy, x, y - 26]]);
      const light = max(0, -side * (sway + body.a * 8)); // the foot with no weight on it
      at(ctx, x, y, side * (6 - b.hop * 0.4) - side * light * 3, 1, 1, () => {
        fill(ctx, SKIN_DARK, 'M-34 -7C-36 -21 -20 -28 0 -28C20 -28 36 -21 34 -7C32 2 -32 2 -34 -7Z');
        fill(ctx, SKIN, 'M-34 -9C-35 -21 -20 -28 -2 -28C16 -28 30 -22 29 -11C25 -4 -30 -3 -34 -9Z');
        line(ctx, SKIN_DARK, 2.2, 'M-10 -13V-6M10 -13V-6');
        for (const k of [-20, 0, 20]) oval(ctx, CLAW, k, k ? -3.5 : -2, 6, 4.6);
      });
    }
  }

  #head(ctx, bones) {
    const { open, head } = bones;
    const { n, late } = this;
    const spot = (x, y, z) => this.#spot(head, x, y, z);
    ctx.save();
    ctx.translate(head.x, head.y);
    ctx.rotate(head.a);
    fill(ctx, DARK, 'M-54 -14C-36 23 38 25 58 -14Z'); // the shade it throws on its own chest
    ctx.scale(1 - open * 0.03, 1 + open * 0.05);
    ctx.translate(0, -88);
    // Fur that does not lie flat
    fill(ctx, LIGHT, 'M-104 14C-114 22 -119 30 -123 40C-115 38 -110 40 -108 44C-112 52 -113 58 -112 65C-104 58 -97 57 -88 61Z');
    fill(ctx, DARK, 'M104 10C114 18 119 26 123 36C115 34 110 36 108 40C112 48 113 55 111 62C103 55 97 55 88 60Z');
    fill(ctx, FUR, HEAD);
    fill(ctx, DARK, 'M0 -98C58 -98 98 -58 108 -4C117 46 84 94 0 94C52 82 84 44 78 -6C73 -50 48 -84 0 -98Z');
    fill(ctx, LIGHT, 'M0 -98C-58 -98 -98 -58 -108 -4C-114 30 -101 63 -65 81C-90 50 -98 -48 0 -98Z');
    at(ctx, spot(-6, -92, 10)[0], -92, late.tuft.value, 1, 1, () => {
      fill(ctx, FUR, 'M-26 6q-10 -13 -3 -26q4 12 11 13q0 -15 10 -23q-1 15 7 21q5 -11 15 -13q-5 11 1 24l-8 10z');
      fill(ctx, LIGHT, 'M-26 6q-10 -13 -3 -26q4 12 11 13l3 12z');
    });
    for (const [x, y, z, r] of [[-56, -62, 52, 5], [-44, -74, 48, 3.4], [68, -56, 46, 4.4]]) { const [cx, cy] = spot(x, y, z); oval(ctx, CRUMB, cx, cy, r, r * 0.8, -0.5); }
    if (this.doctor) this.#kit(ctx, head, spot);
    const [dx, dy] = spot(44, -83, 26);
    if (!this.gave) at(ctx, dx, dy, 15 + n.daisy.value, 1, 1, () => {
      line(ctx, '#7eae34', 5, 'M0 6Q-6 -10 1 -26');
      daisy(ctx, 2, -32, 20, 10);
    });
    this.#face(ctx, bones, spot);
    ctx.restore();
  }

  // Not a doctor. It found this, and nobody asked
  #kit(ctx, head, spot) {
    const band = (colour, width, from, to, lift) => {
      put(ctx, { strokeStyle: colour, lineWidth: width, lineJoin: 'round' });
      ctx.beginPath();
      for (let i = 0; i <= 14; i++) {
        const a = mix(from, to, i / 14) * RAD - head.yaw;
        const [x, y] = spot(101 * sin(a), -40 - 25 * cos(a) + lift, 101 * cos(a));
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.stroke();
    };
    ctx.save();
    ctx.clip(path(HEAD));
    band('#cbd5e4', 9, -90, 90, 0);
    band('#f6f9ff', 3, -78, 30, -2.4);
    ctx.restore();
    const [x, y, z] = spot(-20, -64, 82);
    at(ctx, x, y, this.late.glass.value, clamp(z / 80, 0.5, 1), 1, () => mirror(ctx));
  }

  #face(ctx, { b, open, sniff, head, word }, spot) {
    const { n } = this;
    const side = sin(head.yaw);
    const shut = clamp((open - 0.25) / 0.6, 0, 1);
    for (const which of [-1, 1]) {
      const joy = ease(clamp(b.joy - (which < 0 ? b.wink : 0) + shut * 1.2, 0, 1));
      const [cx, cy, cz] = spot(which * 76, 32, 66);
      oval(ctx, '#a06a8f', cx, cy, 13 * clamp(cz / 66, 0.15, 1.3), 8);
      // Eyes: closed, because it cannot see. How they are closed says the rest
      const [x, y, z] = spot(which * 54, -9, 88);
      at(ctx, x, y, 0, clamp(z / 88, 0.3, 1.12), 1, () => {
        oval(ctx, which < 0 ? '#543a61' : '#3b2647', 0, 0, 23, 19);
        put(ctx, { strokeStyle: CLAW, lineWidth: 5.4, lineCap: 'round' });
        const [end, mid] = [mix(-1, 5, joy), mix(15, -14, joy)];
        ctx.beginPath();
        ctx.moveTo(-13.5, end);
        ctx.quadraticCurveTo(0, mid, 13.5, end);
        if (shut) for (const [y0, long] of [[-6, 9], [1, 12], [8, 9]]) { ctx.moveTo(which * 21, y0); ctx.lineTo(which * (21 + long * shut), y0 * (1 + shut * 0.8)); }
        ctx.stroke();
      });
      const [bx, by, bz] = spot(which * 52, -36 - b.brow * 7, 82);
      at(ctx, bx, by, which * (9 - b.brow * 11 + b.round * 24), clamp(bz / 82, 0.3, 1.1), 1, () => line(ctx, LIGHTER, 6, 'M-9 2Q0 -4 9 1'));
    }
    if (shut) {
      const [x, y] = spot(82, 4 + shut * 6, 60);
      oval(ctx, '#a4e2f7', x, y, 5.4 * shut, 7.4 * shut, 0.2);
      oval(ctx, '#ffffff', x - 1.5, y - 2, 1.6 * shut, 2.2 * shut);
    }
    // Snout and mouth. The jaw takes the chin down with it
    const drop = max(clamp(b.open * 0.75 + word * 0.62, 0, 1) * 28, max(0, open) * 84);
    if (drop > 6) {
      // Over the belly, which has the same colour, the chin needs its own shade
      this.#snout(ctx, DARK, SNOUT, drop, spot, 15);
      this.#snout(ctx, FUR, SNOUT, drop, spot, 8);
    }
    this.#snout(ctx, LIGHTER, SNOUT, drop, spot);
    this.#snout(ctx, LIGHT, SNOUT_SHADE, drop, spot);
    const [mx, my, mz] = spot(0, 57, 102);
    at(ctx, mx, my, 0, clamp(mz / 102, 0.6, 1.05), 1, () => this.#mouth(ctx, b, drop, open, n.mouth.value));
    // Whiskers, that arrive after the rest
    const drag = clamp(this.late.tuft.value * 0.3, -5, 5);
    put(ctx, { strokeStyle: CLAW, lineWidth: 2.8, lineCap: 'round' });
    ctx.beginPath();
    for (const which of [-1, 1]) {
      for (const k of [-1, 0, 1]) {
        const lift = (sniff * 4 + open * 18 + b.brow * 3) * (k - 0.5) - drag * which;
        const [x, y] = spot(which * (45 + (k ? 0 : 4)), 37 + k * 8, 98);
        const [qx, qy] = spot(which * 80, 25 + k * 13 + lift * 0.4, 90);
        const [tx, ty] = spot(which * (106 + (k ? 0 : 8)), 31 + k * 18 + lift, 60);
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(qx, qy, tx, ty);
      }
    }
    ctx.stroke();
    // The nose goes first, everywhere
    const [x, y] = spot(n.noseX.value * 5, 25 + n.noseY.value * 9, 130);
    at(ctx, x, y - sniff * 3, side * 4, 0.9 * (1 + sniff * 0.05), 0.9 * (1 - sniff * 0.05), () => {
      fill(ctx, SKIN_DARK, 'M-37 -2C-38 -22 -18 -29 0 -29C18 -29 38 -22 37 -2C35 18 14 29 0 29C-14 29 -35 18 -37 -2Z');
      fill(ctx, SKIN, 'M-37 -2C-38 -22 -18 -29 0 -29C17 -29 32 -22 31 -6C28 10 10 18 -4 18C-20 18 -35 12 -37 -2Z');
      oval(ctx, SKIN_LIGHT, -15, -17, 13, 6.6, -0.22);
      for (const k of [-13, 13]) oval(ctx, '#8d3f5c', side * 9 + k, 3, 6.2, 7.6, k * -0.023);
    });
  }

  #snout(ctx, colour, points, drop, spot, more = 0) {
    const p = points.map(([x, y, z, down]) => { const [a, c] = spot(x * (1 + down * drop * 0.0016 + more * down * 0.006), y, z); return [a, c + down * (drop + more)]; });
    ctx.fillStyle = colour;
    ctx.beginPath();
    const [end, first] = [p[p.length - 1], p[0]];
    ctx.moveTo((end[0] + first[0]) / 2, (end[1] + first[1]) / 2);
    p.forEach(([x, y], i) => { const [nx, ny] = p[(i + 1) % p.length]; ctx.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2); });
    ctx.fill();
  }

  // Closed, talking, "oh" or all the way down: always the same mouth. (0, 0) is the middle of its upper lip
  #mouth(ctx, b, drop, open, more) {
    const smile = b.smile + more;
    const w = mix(mix(20, 27, clamp(smile, 0, 1)), 12, b.round) + max(0, open) * 17;
    const [lip, top, dip] = [mix(-4 - smile * 4, 8, b.round), mix(0, -5, b.round), mix(9 + smile * 3, -6, b.round)];
    const k = drop / 84;
    if (drop > 1.5) {
      const cave = new Path2D();
      cave.moveTo(-w, lip * 0.6);
      cave.quadraticCurveTo(-w * 0.5, dip * 0.5, 0, top + 1);
      cave.quadraticCurveTo(w * 0.5, dip * 0.5, w, lip * 0.6);
      cave.bezierCurveTo(w * 1.14, drop * 0.55, w * 0.72, drop + 1, 0, drop + 1);
      cave.bezierCurveTo(-w * 0.72, drop + 1, -w * 1.14, drop * 0.55, -w, lip * 0.6);
      fill(ctx, '#4a1737', cave);
      if (drop > 7) {
        ctx.save();
        ctx.clip(cave);
        if (k > 0.3) oval(ctx, '#2c0d24', 0, drop * 0.26, w * 0.62, drop * 0.36);
        oval(ctx, SKIN_DARK, 0, drop + 3, w * 0.8, drop * 0.36);
        oval(ctx, SKIN, -3, drop + 5, w * 0.68, drop * 0.32);
        if (k > 0.3) line(ctx, SKIN_DARK, 3.2, new Path2D(`M-1 ${drop + 4}Q-5 ${drop - 8 * k} -2 ${drop - 15 * k}`));
        ctx.restore();
        const tooth = 11 * k;
        if (k > 0.3) fill(ctx, CLAW, new Path2D(`M${-w * 0.56} ${drop - 7 * k}l4 ${-tooth} 7 ${tooth + 3}zM${w * 0.56} ${drop - 7 * k}l-4 ${-tooth} -7 ${tooth + 3}z`));
      }
    }
    put(ctx, { strokeStyle: INK, lineWidth: 4.4, lineCap: 'round', lineJoin: 'round' });
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(0, top);
    ctx.moveTo(-w, lip);
    ctx.quadraticCurveTo(-w * 0.48, dip, 0, top);
    ctx.quadraticCurveTo(w * 0.5, dip, w + 2 * (1 - b.round), lip - 1);
    ctx.stroke();
    // One tooth that went its own way
    at(ctx, w * 0.44, mix(3.5, -1.5, b.round), 0, 1 + open * 0.2, 1 + open * 0.4, () => fill(ctx, CLAW, 'M-4 0l9 -2 -1 12q-6 2 -8 -10z'));
  }
}

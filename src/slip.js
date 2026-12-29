// What you get after a test: a slip of paper, torn from a roll. The same one comes out for anybody.

import { C, at, fill, line, oval } from './ink.js';
import { hand } from './mole.js';

const PAPER = '#fffaf0';
const teeth = (y, dir) => Array.from({ length: 8 }, (_, i) => `L${dir * (15 * i - 52.5)} ${y - 6 * dir}L${dir * (15 * i - 45)} ${y}`).join('');
const EDGE = `M-60 -34${teeth(-34, 1)}V36${teeth(36, -1)}Z`;
const HEAD = `M-60 -34${teeth(-34, 1)}V-17H-60Z`;
const FONT = '"Album", "Segoe UI Black", system-ui, sans-serif';
// Capitals are wide: the big word takes the room there is
const big = (text) => Math.min(35, 104 / (text.length * (text === text.toUpperCase() ? 0.8 : 0.6)));

// About 120 wide and 76 tall, around (0, 0). `head` goes in small letters on the coloured strip.
export function slip(ctx, [small, large], head = '') {
  at(ctx, 2, 4, 0, 1, 1, () => fill(ctx, '#00000030', EDGE));
  fill(ctx, PAPER, EDGE);
  fill(ctx, C.lie, HEAD);
  Object.assign(ctx, { fillStyle: C.ink, textAlign: 'center' });
  ctx.font = `800 17px ${FONT}`;
  ctx.fillText(small, 0, 0, 104);
  ctx.font = `800 ${big(large)}px ${FONT}`;
  ctx.fillText(large, 0, 28, 106);
  ctx.font = '700 9px "Page", system-ui, sans-serif';
  ctx.fillText(head, 0, -21.5, 108);
  ctx.textAlign = 'left';
}

export const slipSvg = ([small, large], head = '') => `<svg viewBox="-63 -42 126 84" role="img" aria-label="${small} ${large}"><path d="${EDGE}" fill="#0004" transform="translate(1.500 3)"/><path d="${EDGE}" fill="${PAPER}"/><path d="${HEAD}" fill="${C.lie}"/><g fill="${C.ink}" text-anchor="middle"><text y="-21.500" font-family="Page" font-weight="700" font-size="9">${head}</text><g font-family="Album" font-weight="800"><text y="0" font-size="17">${small}</text><text y="28" font-size="${big(large).toFixed(1)}">${large}</text></g></g></svg>`;

// The hand of somebody very polite, with a paper in it. Its wrist is at (0, 8)
export function offer(ctx, paper, withHand = !paper, point = 0) {
  if (paper) at(ctx, 0, -42, -3, 0.62, 0.62, () => slip(ctx, paper));
  if (withHand) at(ctx, 0, 8, 0, 0.3, 0.3, () => hand(ctx, 0, point));
}

// Your phone, with Alex in it, still writing
export function cell(ctx, clock) {
  const box = (colour, x, y, w, h, r) => { ctx.fillStyle = colour; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
  box(C.ink, -12, -18, 24, 36, 4.5);
  box('#efe6d0', -10.2, -10.2, 20.4, 26.4, [0, 0, 3, 3]);
  oval(ctx, C.grass, -6.6, -14, 2.4, 2.4);
  box(C.cream, -2.4, -14.9, 8.4, 1.8, 0.9);
  box('#cfe7a0', -5, -7.8, 13, 7.4, 2.6);
  box('#fffaf0', -8.2, 2, 14.8, 8.8, 3.2);
  for (let i = 0; i < 3; i++) oval(ctx, '#7b8498', -4.7 + i * 3.8, 6.8 - Math.max(0, Math.sin(clock * 6.3 - i * 0.9)) * 1.9, 1.2, 1.2);
}

// The next in the queue. It has never had anything on its mind.
export function stone(ctx) {
  oval(ctx, '#0003', 2, 11, 22, 5);
  fill(ctx, '#7b8498', 'M-22 9C-26 -3 -18 -15 -4 -16C11 -18 22 -9 23 3C23 9 20 12 12 12H-13C-18 12 -21 12 -22 9Z');
  fill(ctx, '#a9b2c3', 'M-22 9C-26 -3 -18 -15 -4 -16C6 -17 13 -14 17 -9C6 -11 -8 -5 -11 11H-13C-18 12 -21 12 -22 9Z');
  fill(ctx, '#7eae34', 'M7 -16C13 -15 21 -9 23 -1C19 -5 15 -4 13 -8C10 -7 9 -11 7 -16Z');
  // The white in limestone is calcite, which is calcium too
  line(ctx, '#ffffff', 2.3, 'M-9 -15C-10 -9 -3 -8 -4 -2S1 3 0 11');
  line(ctx, '#ffffff', 1.500, 'M-4 -2C-9 0 -10 4 -14 5');
}

// Where patients sit, their feet on the floor at (0, 0).
export function stool(ctx) {
  oval(ctx, '#0003', 1, 0, 23, 4.5);
  line(ctx, '#8a5a33', 4.2, 'M-13 -17L-17 -1M13 -17L17 -1');
  line(ctx, '#6f4627', 3.4, 'M-15 -8H15');
  fill(ctx, '#6f4627', 'M-22 -20C-22 -15 22 -15 22 -20V-22H-22Z');
  oval(ctx, '#c98f55', 0, -21.5, 22, 4.6);
}

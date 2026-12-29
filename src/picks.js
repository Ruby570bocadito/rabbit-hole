// What you choose before the mole writes to you. It makes no difference at all.

import { at, fill, line, oval } from './ink.js';

const INK = '#1a1d2b';

const PICKS = [
  // The sun and the moon
  [(ctx) => {
    for (let i = 0; i < 12; i++) at(ctx, 0, 0, i * 30, 1, 1, () => fill(ctx, i % 2 ? '#ffd95a' : '#f2b21f', i % 2 ? 'M-6 -31L0 -43L6 -31Z' : 'M-7 -31L0 -48L7 -31Z'));
    oval(ctx, '#f7c62f', 0, 0, 30);
    oval(ctx, '#ffe58f', -9, -11, 13, 9, -35);
    for (const s of [-1, 1]) { oval(ctx, INK, s * 10, -1, 3, 4); oval(ctx, '#fff', s * 10 + 1, -2.500, 1.100); oval(ctx, '#f59a5b', s * 18, 7, 4.500, 3); }
    line(ctx, INK, 2.600, 'M-7 8Q0 15 7 8');
  }, (ctx) => {
    fill(ctx, '#e3d9a8', 'M15 -39A40 40 0 1 0 37 22A32 32 0 1 1 15 -39Z');
    fill(ctx, '#f6efcf', 'M9 -38A38 38 0 1 0 31 25A34 34 0 1 1 9 -38Z');
    line(ctx, INK, 2.600, 'M-23 2Q-18 7 -13 2M-19 16Q-14 20 -10 17');
    for (const [x, y, s] of [[26, -22, 1], [39, 2, 0.6], [18, 3, 0.7]]) at(ctx, x, y, 0, s, s, () => fill(ctx, '#ffd95a', 'M0 -11Q2 -2 11 0Q2 2 0 11Q-2 2 -11 0Q-2 -2 0 -11Z'));
  }],
  // A carrot and a lettuce
  [(ctx) => at(ctx, -4, 8, 28, 1.05, 1.05, () => {
    for (const [x, y, turn, colour] of [[-9, -30, -28, '#4f8a26'], [9, -30, 28, '#4f8a26'], [0, -36, 0, '#7db23a']]) oval(ctx, colour, x, y, 5.500, 15, turn);
    fill(ctx, '#f08a3c', 'M-15 -17Q0 -27 15 -17Q13 14 0 42Q-13 14 -15 -17Z');
    fill(ctx, '#d96f24', 'M5 -22Q12 -21 15 -17Q13 14 0 42Q9 10 5 -22Z');
    line(ctx, '#c65f18', 2.200, 'M-13 -5H-5M-10 9H-3M2 2H10M-6 22H0');
  }), (ctx) => {
    for (let i = 0; i < 9; i++) oval(ctx, '#4f8a26', Math.cos(i * 0.7) * 25, 3 + Math.sin(i * 0.7) * 22, 17, 15);
    for (let i = 0; i < 8; i++) oval(ctx, '#8cc63f', Math.cos(i * 0.785 + 0.3) * 17, 3 + Math.sin(i * 0.785 + 0.3) * 15, 14, 12);
    for (let i = 0; i < 6; i++) oval(ctx, '#bfe37d', Math.cos(i * 1.05) * 8, 2 + Math.sin(i * 1.05) * 7, 10, 9);
    line(ctx, '#eef8d8', 2.600, 'M0 6V31M0 14L-15 24M0 14L15 24M0 6L-9 -8M0 6L9 -8');
  }],
  // To run or to sit
  [(ctx) => {
    line(ctx, '#1a1d2b55', 3.500, 'M-48 -14H-38M-52 0H-42M-48 14H-40');
    fill(ctx, '#2a4fd0', 'M-31 20Q-35 -8 -29 -27Q-17 -20 -5 -28Q2 -10 24 -5Q44 0 46 20Z');
    fill(ctx, '#1c388f', 'M18 -7Q44 0 46 20H22Q32 8 18 -7Z');
    fill(ctx, '#fffaf0', 'M-33 18H48V24Q48 31 40 31H-27Q-34 31 -34 24Z');
    line(ctx, '#fffaf0', 3.200, 'M-1 -14L10 -21M6 -7L16 -15M14 -2L23 -10');
    oval(ctx, '#ffd95a', -18, 0, 6);
  }, (ctx) => {
    fill(ctx, '#543a72', 'M-29 26H-21V38H-29ZM21 26H29V38H21Z');
    fill(ctx, '#7f5f9f', 'M-27 -30Q0 -44 27 -30V14H-27Z');
    fill(ctx, '#9a7ab8', 'M-19 -25Q0 -35 19 -25V6H-19Z');
    fill(ctx, '#b79ac4', 'M-25 4H25Q29 4 29 9V24H-29V9Q-29 4 -25 4Z');
    for (const s of [-1, 1]) at(ctx, 0, 0, 0, s, 1, () => { fill(ctx, '#6b4c8a', 'M-42 0Q-42 -11 -33 -11Q-24 -11 -24 0V30H-42Z'); oval(ctx, '#8d6dac', -33, -2, 5.500, 5); });
  }],
];

// The two of them, each on its button
export function draw(foot, pair) {
  foot.querySelectorAll('canvas').forEach((canvas, i) => {
    const ctx = canvas.getContext('2d');
    const k = canvas.width / 112;
    ctx.setTransform(k, 0, 0, k, canvas.width / 2, canvas.height / 2);
    PICKS[pair][i](ctx);
  });
}

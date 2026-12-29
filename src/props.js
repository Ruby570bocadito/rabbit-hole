// What the questions are about, in a bubble over the rock: a phone that rings, a clock, a cake. It doesn't care.

import { C, at, fill, line, oval } from './ink.js';

const THINGS = [
  // Messages
  (ctx, t) => at(ctx, 0, 1, Math.sin(t * 40) * (t % 1.4 < 0.7 ? 5 : 0), 1, 1, () => {
    fill(ctx, C.ink, 'M-9 -17H9Q12 -17 12 -14V14Q12 17 9 17H-9Q-12 17 -12 14V-14Q-12 -17 -9 -17Z');
    fill(ctx, '#a4e2f7', 'M-9.500 -13H9.500V11H-9.500Z');
    fill(ctx, '#fffaf0', 'M-6.500 -9H5V-4H-3L-6.500 -1ZM-3 2H6.500V7H3L0 9.500V7H-3Z');
    oval(ctx, '#f7c62f', 11, -15, 6.4, 6.4);
    line(ctx, C.ink, 2, 'M9 -17.500H13L10.500 -12');
  }),
  // Nothing at all
  (ctx, t) => { for (let i = 0; i < 3; i++) oval(ctx, '#8b7c94', -11 + i * 11, Math.min(0, Math.sin(t * 5 - i) * 5), 3.4, 3.4); },
  // The morning
  (ctx, t) => at(ctx, 0, 1, Math.sin(t * 46) * (t % 1.6 < 0.9 ? 7 : 0), 1, 1, () => {
    line(ctx, '#472f54', 3.4, 'M-8 11L-12 17M8 11L12 17');
    fill(ctx, '#f7c62f', 'M-14 -7Q-17 -15 -10 -16Q-5 -16 -4 -12ZM14 -7Q17 -15 10 -16Q5 -16 4 -12Z');
    oval(ctx, '#7f6189', 0, 1, 14, 14);
    oval(ctx, '#fffaf0', 0, 1, 10.5, 10.5);
    line(ctx, C.ink, 2.2, 'M0 -5V1L5 4');
  }),
  // A puzzle, almost done
  (ctx, t) => {
    fill(ctx, '#7eae34', 'M-16 -15H-1V0H-16Z');
    fill(ctx, '#4f86e0', 'M1 -15H16V0H1Z');
    fill(ctx, '#f7c62f', 'M-16 2H-1V17H-16Z');
    line(ctx, '#8b7c94', 1.8, 'M2 3H15M15 3V16M15 16H2M2 16V3');
    at(ctx, 13, 11 + Math.sin(t * 3) * 1.5, 14, 0.8, 0.8, () => fill(ctx, '#d17ab8', 'M-7 -7H7V7H-7Z'));
  },
  // Your birthday
  (ctx, t) => {
    oval(ctx, '#d9ccb0', 0, 14, 19, 4);
    fill(ctx, '#f7a8b8', 'M-15 -1Q0 -6 15 -1V12Q0 18 -15 12Z');
    fill(ctx, '#fffaf0', 'M-15 -1Q0 -7 15 -1Q15 6 11 5Q8 4 7 7Q5 10 2 6Q-1 3 -4 7Q-7 9 -9 5Q-14 8 -15 -1Z');
    for (const x of [-7, 0, 7]) { line(ctx, '#4f86e0', 2.6, `M${x} -3V-11`); oval(ctx, '#f7c62f', x + Math.sin(t * 9 + x) * 0.6, -14.5, 1.9, 3.2); }
  },
];

export function thought(ctx, about, t) {
  oval(ctx, '#0002', 2, 4, 28, 26);
  fill(ctx, '#fff3d6', 'M-28 0C-28 -17 -15 -27 1 -27C17 -27 29 -16 29 0C29 16 17 26 2 26C-2 26 -5 25 -7 25C-9 30 -13 34 -19 35C-16 31 -15 27 -16 21C-24 16 -28 9 -28 0Z');
  THINGS[about](ctx, t);
}

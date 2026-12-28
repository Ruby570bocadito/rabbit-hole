// The videos of the feed: what each one shows, and how it is put on a card.

import { dry, sheet } from './ink.js';
import { FOOD } from './videos-food.js';
import { GYM } from './videos-gym.js';
import { MIND } from './videos-mind.js';
import { PLAY } from './videos-play.js';

export const VIDEOS = { ...GYM, ...FOOD, ...MIND, ...PLAY };

const layer = (name, inner) => `<svg class="${name}" viewBox="0 0 240 240" aria-hidden="true">${inner}</svg>`;

// The three layers of a video, the farthest first.
export function film(post) {
  const { place, act, front, back, punch } = VIDEOS[post.id];
  return `<div class="film"${punch ? ` data-punch="${punch}"` : ''}>${layer('back', place.art + back)}${layer('act', act)}${front ? layer('front', front) : ''}</div>`;
}

export const colours = (post) => VIDEOS[post.id].place;

// What a still picture leaves out: everything that belongs to other beats.
const GONE = { 1: '.b2,.b3,.only2,.in2,.in3', 2: '.b1,.b3,.in3', 3: '.b1,.b12,.only2' };
const MOVED = { 1: '', 2: '.to2', 3: '.to2,.to3' };

// One frame of a video as a picture, for the chambers of the burrow.
export async function picture(post, size = 320, beat = 0) {
  const { place, act, front, back, ...own } = VIDEOS[post.id];
  const still = beat || own.still;
  const moved = MOVED[still] && `${MOVED[still]}{transform:translate(var(--x,0px),var(--y,0px)) rotate(var(--r,0deg)) scale(var(--s,1));transform-origin:var(--o,120px 120px)}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -14 268 268" width="${size}" height="${size}"><style>${GONE[still]}{display:none}${moved}</style><rect x="-14" y="-14" width="268" height="268" fill="${place.wall}"/>${place.art}${back}${act}${front}</svg>`;
  const img = new Image();
  img.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  await img.decode();
  const c = sheet(size);
  c.getContext('2d').drawImage(img, 0, 0, size, size);
  return dry(c);
}

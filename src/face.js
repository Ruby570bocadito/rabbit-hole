// The face of the made-up account that posts the tests: an owl with glasses, drawn by hand in SVG.

const line = (colour, width, d, extra = '') => `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
const fill = (colour, d) => `<path d="${d}" fill="${colour}"/>`;
const oval = (colour, x, y, rx, ry = rx) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${colour}"/>`;
const box = (colour, x, y, w, h, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${colour}"/>`;
const mirror = (inner) => `<g transform="translate(240 0) scale(-1 1)">${inner}</g>`;

const brow = (colour) => `<g transform="rotate(5.02 121 92)">${fill(colour, 'M121 92c-3-20-17-32-37-35-14-2-26-6-37-14 1 17 15 29 35 30 18 1 30 7 39 19Z')}</g>`;
const pupil = (x, y, rx, ry, glint, lid) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#1a1d2b"/><circle cx="${glint[0]}" cy="${glint[1]}" r="${glint[2]}" fill="#fff"/>${fill('#ffe7a6', lid[0])}${line('#c69a3e', 1, lid[1])}`;
const hand = 'M-7 6-9-31M1 5 2-9M9 6 11-5M3 9-3 4';

const OWL = [
  box('#b4ced0', -14, -14, 268, 268), // the wall, and a shelf
  box('#4f7f86', 190, 0, 11, 60, 2), box('#8fb0b4', 178, 60, 160, 9, 3), box('#7da0a5', 178, 69, 160, 4),
  // jumper
  fill('#34405f', 'M78 140h84l6 38q-48 30-96 0Z'), fill('#262f49', 'M162 140l6 38q-12 8-28 12c8-16 8-34 6-50Z'), line('#262f49', 3.4, 'M74 164q46 28 92 0'),
  // head
  oval('#d3dbe4', 120, 98, 67, 64), oval('#fbfaf4', 113.3, 93.5, 59, 57.6), line('#c3bfc0', 4, 'M100 46l3 6m13-10 1 7m15-6-1 7M92 56l3 5m29-6v6m-16-7 2 6'),
  oval('#e9edf0', 90, 100, 33, 35), oval('#ffe7a6', 92, 98, 22), mirror(oval('#dfe5ec', 90, 100, 33, 35) + oval('#f7d98c', 92, 98, 22)),
  pupil(98.96, 107, 11.58, 13.78, [95.37, 103.49, 3.72], ['M92.7 93.47A13.18 15.38 0 0 1 105.22 93.47z', 'M92.7 93.47L105.22 93.47']),
  pupil(154.96, 107, 10.86, 12.93, [151.6, 103.7, 3.49], ['M149.04 94.21A12.46 14.53 0 0 1 160.88 94.21z', 'M149.04 94.21L160.88 94.21']),
  // glasses
  line('#b98a2e', 5, 'M69 98a23 23 0 1 0 46 0a23 23 0 1 0 -46 0M125 98a23 23 0 1 0 46 0a23 23 0 1 0 -46 0M115 95H125'), line('#b98a2e', 5, 'M69 95 56 90m115 5 13-5'),
  line('#fff', 2.4, 'M75 87a5 5 0 1 0 10 0 5 5 0 1 0-10 0m56 0a5 5 0 1 0 10 0 5 5 0 1 0-10 0'),
  brow('#fff'), mirror(brow('#e4e9ef')),
  // mouth and beak
  fill('#1a1d2b', 'M114.93 119.32Q120 110.32 125.07 119.32Q124.07 129.03 120 129.03Q115.93 129.03 114.93 119.32Z'), fill('#e07a94', 'M116.85 127.09Q120 123.21 123.15 127.09Q120 130.01 116.85 127.09Z'),
  fill('#e2a93c', 'M109 110q11-12 22 0-1 14-11 22-10-8-11-22Z'), fill('#bd8425', 'M131 110q-4-6-10-7 5 15-1 29 10-8 11-22Z'),
  // one wing, pointing
  line('#262f49', 40, 'M214 250Q108.46 218.28 186.03 140'), line('#34405f', 32, 'M214 250Q108.46 218.28 186.03 140', ' transform="translate(-3.6 -2.8)"'),
  `<g transform="translate(186.03 140) rotate(14.74)">${line('#d3dbe4', 15, hand)}<g transform="translate(-1.5 -1.5)">${line('#fbfaf4', 11.5, hand)}</g></g>`,
  // the tops of what is falling at the bottom edge
  `<g transform="translate(122 200) scale(1.16)">${box('#c4778a', -13, -38, 20, 20, 3)}<g transform="translate(16 -36) rotate(24)">${box('#5fae9c', -9, -9, 18, 18, 3)}</g></g>`,
].join('');

// A 220 px square with the owl's face. A promise, because the drawing has to load.
export async function avatar() {
  const img = new Image();
  img.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -14 268 268" width="460" height="460">${OWL}</svg>`)}`;
  await img.decode();
  const big = Object.assign(document.createElement('canvas'), { width: 460, height: 460 });
  big.getContext('2d').drawImage(img, 0, 0, 460, 460);
  const face = Object.assign(document.createElement('canvas'), { width: 220, height: 220 });
  face.getContext('2d').drawImage(big, 104, 46, 246, 246, 0, 0, 220, 220);
  return face;
}

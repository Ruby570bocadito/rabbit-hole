// A picture of your burrow, to keep or to send. It never says what the videos
// were about: only the shape, the teeth and one number.

import { C, fill, page } from './ink.js';
import { TITLE } from './title.js';
import { trap } from './trap.js';

const W = 1080;
const H = 1920;
const TOP = 520; // the ground starts here
const FOOT = 470; // the dark band with the words
const DISPLAY = 'Album, Georgia, serif';
const TEXT = 'Page, "Segoe UI", sans-serif';

async function load(svg, w, h) {
  const img = new Image();
  img.src = `data:image/svg+xml,${encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `))}`;
  await img.decode();
  return img;
}

// Writes a text in lines.
function write(ctx, text, x, y, { font, size, wide, colour, step = 1.12 }) {
  ctx.font = font.replace('$', `${size}px`);
  ctx.fillStyle = colour;
  for (const part of text.split('\n')) {
    let line = '';
    for (const word of [...part.split(' '), null]) {
      const longer = `${line} ${word ?? ''}`.trim();
      if (word !== null && ctx.measureText(longer).width <= wide) { line = longer; continue; }
      ctx.fillText(line, x, y);
      line = word;
      y += size * step;
    }
  }
}

export async function postcard(burrow, { deep, ends, misleadingLast }, { card }) {
  const c = page(W, H);
  const ctx = c.getContext('2d');
  burrow.portrait(ctx, { width: W, top: TOP, high: H - TOP - FOOT + 30 });
  ctx.drawImage(await load(TITLE, 600, 420), 70, 34);
  const edge = H - FOOT;
  fill(ctx, C.night, new Path2D(`M0 ${edge + 18}L70 ${edge - 4}L150 ${edge + 12}L240 ${edge - 14}L330 ${edge + 8}L420 ${edge - 2}L520 ${edge + 16}L610 ${edge - 6}L700 ${edge + 6}L800 ${edge - 16}L890 ${edge + 8}L980 ${edge - 4}L1080 ${edge + 12}V${H}H0Z`));
  // The number, and who dug
  ctx.font = `800 250px ${DISPLAY}`;
  ctx.fillStyle = deep ? C.lie : C.cream;
  ctx.fillText(misleadingLast, 66, edge + 226);
  const beside = 66 + ctx.measureText(misleadingLast).width + 34;
  write(ctx, card.of(ends), beside, edge + 122, { font: `700 $ ${TEXT}`, size: 60, wide: Math.min(620, W - beside - 60), colour: C.cream });
  write(ctx, deep ? card.fell : card.held, 70, edge + 312, { font: `800 $ ${DISPLAY}`, size: 52, wide: W - 130, colour: C.cream, step: 1.06 });
  write(ctx, card.small, 70, edge + 432, { font: `600 $ ${TEXT}`, size: 34, wide: W - 130, colour: '#b9d8c4' });
  return c;
}

// Shows it big. The button saves it; on a phone, holding the picture works too.
export function showCard(stage, picture, { card, back }) {
  const url = picture.toDataURL('image/png');
  const box = document.createElement('div');
  box.className = 'postcard';
  box.innerHTML = `<img src="${url}" alt="${card.alt}"><div class="row"><a class="go" download="rabbit-hole.png" href="${url}">${card.save}</a><button class="go quiet" type="button">${back}</button></div>`;
  const shut = trap(box, () => shut());
  box.querySelector('button').addEventListener('click', shut);
  stage.append(box);
  box.querySelector('a').focus({ preventScroll: true });
}

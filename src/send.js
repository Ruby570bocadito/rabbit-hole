// The answer for whoever sent you a test: a picture of the stone with what that test said about it, and a link to do
// the same one. What it said about you is never in the picture.

import { $, byHand, calledOff, tapped } from './dom.js';
import { C, at, fill, line, oval, page } from './ink.js';
import { TITLE } from './logo.js';
import { Mole } from './mole.js';
import { cite } from './paper.js';
import { RULES, STONE } from './rules.js';
import { slip, stone, stool } from './slip.js';
import { SOURCES } from './sources.js';
import { sound } from './sound.js';

const [W, H] = [1080, 1350];
const DISPLAY = '"Album", Georgia, serif';
const TEXT = '"Page", "Segoe UI", system-ui, sans-serif';
const ROOM = 'M96 730C78 490 262 338 540 338C818 338 1002 490 984 730C972 900 930 1000 846 1036H234C150 1000 108 900 96 730Z';
const EDGE = Array.from({ length: 13 }, (_, i) => `L${i * 90} ${1046 + [6, -5, 2, -8, 4, -3, 8, -6, 1, -9, 5, -2, 3][i]}`).join('');

// The words, one line under another, from (x, y), smaller if they need more than `most` lines. Gives where the next
// one would go, and where the last one ends: [below, right, its own line].
function write(ctx, text, { x, y, size, font, high = 1.04, wide = W - 2 * x, most = 3, colour = C.cream }) {
  Object.assign(ctx, { font: font.replace('#', size), fillStyle: colour, textAlign: 'left', textBaseline: 'alphabetic' });
  const lines = text.split('\n').flatMap((part) => part.split(' ').reduce((all, word) => {
    const longer = all.length ? `${all.at(-1)} ${word}` : word;
    return all.length && ctx.measureText(longer).width <= wide ? [...all.slice(0, -1), longer] : [...all, word];
  }, []));
  if (lines.length > most && size > 20) return write(ctx, text, { x, y, size: size - 2, font, high, wide, most, colour });
  lines.forEach((words, i) => ctx.fillText(words, x, y + i * size * high));
  const below = y + lines.length * size * high;
  return [below, x + ctx.measureText(lines.at(-1)).width, below - size * high];
}

const drawn = (svg) => new Promise((resolve) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => resolve(null);
  image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
});

// Some chats keep the picture and lose the link, so the picture has it too. Not while the page is only on this computer.
function address() {
  const { protocol, hostname, host, pathname } = location;
  const here = `${host}${pathname}`.replace(/(index\.html)?$/, '').replace(/\/$/, '');
  return /^https?:$/.test(protocol) && hostname.includes('.') && !/^[\d.]+$/.test(hostname) && here.length < 48 ? here : '';
}

export async function picture(copy, id, where = address()) {
  const test = copy.tests[id];
  const paper = page(W, H);
  const ctx = paper.getContext('2d');
  ctx.fillStyle = C.soil[0];
  ctx.fillRect(0, 0, W, H);
  line(ctx, C.tunnelDark, 62, ROOM);
  fill(ctx, C.tunnel, ROOM);
  ctx.save();
  ctx.clip(new Path2D(ROOM));
  fill(ctx, '#3a7f62', 'M0 948Q540 916 1080 948V1100H0Z');
  // The light that comes down the hole
  const light = ctx.createLinearGradient(0, 330, 0, 1000);
  light.addColorStop(0, '#d9f2a84d');
  light.addColorStop(1, '#d9f2a800');
  fill(ctx, light, 'M250 330H470L620 1046H60Z');
  oval(ctx, '#2f6d53', 306, 1034, 238, 24);
  oval(ctx, '#2f6d53', 712, 1030, 158, 19);
  ctx.restore();
  const mole = new Mole();
  Object.assign(mole, { doctor: true, sniffing: 0, clock: 0.4 });
  mole.pose('show');
  mole.settle();
  at(ctx, 712, 1030, 0, 1.98, 1.98, () => { mole.body(ctx); mole.hands(ctx); });
  // The patient, and what the test found in it
  at(ctx, 306, 1040, 0, 4.9, 4.9, () => { stool(ctx); at(ctx, 0, -37, 0, 1.42, 1.42, () => stone(ctx)); });
  at(ctx, 700, 900, 4, 3.9, 3.9, () => slip(ctx, test.papers[RULES[id](STONE)], test.asks));
  // What is true, and who says so
  fill(ctx, '#071915', `M0 1046${EDGE}V1350H0Z`);
  const [, end, base] = write(ctx, copy.send.head, { x: 64, y: 156, size: 116, font: `800 #px ${DISPLAY}`, high: 0.98, most: 2 });
  write(ctx, copy.send.got, { x: end + 30, y: base, size: 50, font: `600 #px ${TEXT}`, wide: W - 94 - end, most: 1 });
  const top = where ? 1106 : 1120;
  const [, , fact] = write(ctx, test.sent, { x: 64, y: top, size: 50, font: `800 #px ${DISPLAY}`, high: 1.06, most: 2 });
  const small = { x: 64, size: 28, font: `600 #px ${TEXT}`, wide: 780, most: 1 };
  write(ctx, `${copy.detail.source} ${copy.detail.by(SOURCES[test.sentBy].by)}`, { ...small, y: fact + 40 });
  const logo = await drawn(TITLE.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="3140" height="2200" ').replaceAll('#1a1d2b', C.cream));
  if (logo) ctx.drawImage(logo, 868, 1212, 154, 108);
  // Whoever sent the test may be asking for real, so this is the line to read
  write(ctx, (test.worried ?? copy.send.worried).replace(/([.:?]) /, '$1\n'), { ...small, size: 42, y: top + 146, high: 1.08, most: 2, colour: C.sky });
  if (where) write(ctx, where, { ...small, y: 1332 });
  return paper;
}

// The picture on a page of its own, with a button that does the best this browser can. One at a time.
let open = null;
export const answer = (what) => (open ??= show(what).finally(() => { open = null; }));

async function show({ stage, copy, id }) {
  const s = copy.send;
  const from = document.activeElement;
  const paper = await picture(copy, id);
  const link = `${location.href.split(/[?#]/)[0]}?test=${id}`;
  const text = `${s.message} ${link}`;
  const name = `rabbit-hole-${id}`;
  const blob = await new Promise((resolve) => { paper.toBlob(resolve, 'image/jpeg', 0.9); });
  const file = new File([blob], `${name}.jpg`, { type: blob.type });
  const shares = navigator.canShare?.({ files: [file], text });
  const sheet = Object.assign(document.createElement('section'), { className: 'keep answer', tabIndex: -1 });
  sheet.innerHTML = `<div class="who" role="group" aria-label="${s.who}">${s.whos.map((x, i) => `<button type="button" aria-pressed="${!i}">${x}</button>`).join('')}</div>
    <img alt="${s.alt(copy.tests[id].papers[RULES[id](STONE)].join(' '))}" src="${paper.toDataURL('image/jpeg', 0.9)}">
    <div class="saying" hidden><h2>${s.ask}</h2><blockquote>${s.say}</blockquote><p>${copy.tests[id].worried ? `<b>${copy.tests[id].worried}</b> ` : ''}${s.then}</p>${cite(s.sources, copy)}</div>
    <div class="foot"><button class="go" type="button">${shares ? s.go : s.picture}</button><p class="tip" aria-live="polite">${s.tip}</p>
    <div class="ways"><button class="link copy" type="button">${s.link}</button>${shares ? '' : `<a class="link" download="${name}.jpg" href="${paper.toDataURL('image/jpeg', 0.9)}">${s.save}</a>`}<button class="link back" type="button">${s.back}</button></div></div>`;
  stage.append(sheet);
  sheet.focus({ preventScroll: true });
  sound.play('page');
  const [tip, go] = [$(sheet, '.tip'), $(sheet, '.go')];
  // A joke gets the stone. Somebody who is worried gets a question
  let worried = false;
  const both = [...sheet.querySelectorAll('.who button')];
  both.forEach((button, i) => button.addEventListener('click', () => {
    worried = i === 1;
    both.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    for (const e of sheet.querySelectorAll('img, .copy, .ways a')) e.hidden = worried;
    $(sheet, '.saying').hidden = !worried;
    go.textContent = worried ? s.words[navigator.share ? 0 : 1] : shares ? s.go : s.picture;
    tip.textContent = worried ? s.yours : s.tip;
  }));
  const say = async () => {
    try {
      if (navigator.share) return await navigator.share({ text: s.say });
      await navigator.clipboard.writeText(s.say);
    } catch (error) { if (calledOff(error)) return null; byHand(s.say); }
    tip.textContent = s.copied;
    return null;
  };
  go.addEventListener('click', async () => {
    if (worried) return say();
    try {
      if (shares) return await navigator.share({ files: [file], text });
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': new Promise((resolve) => { paper.toBlob(resolve, 'image/png'); }) })]);
      tip.textContent = s.copied;
    } catch (error) { if (!calledOff(error)) tip.textContent = s.hold; }
    return null;
  });
  $(sheet, '.copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(text); } catch { byHand(text); }
    tip.textContent = s.copied;
  });
  // The way back of the phone closes this page, not the whole visit
  const left = new Promise((resolve) => { window.addEventListener('popstate', resolve, { once: true }); });
  let mine = true;
  try { history.pushState(null, ''); } catch { mine = false; }
  await Promise.race([left, tapped($(sheet, '.back')).then(() => { if (!mine) return null; history.back(); return left; })]);
  sheet.remove();
  from?.focus?.({ preventScroll: true });
}

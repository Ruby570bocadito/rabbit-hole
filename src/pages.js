// The sheets of paper on top of the story: how to catch a bad test, "give your test to the rock", and the one to take with
// you if you are worried.

import { $, choice, send, byHand, tapped, wait } from './dom.js';
import { at } from './ink.js';
import { cite } from './paper.js';
import { shout } from './phone.js';
import { answer } from './send.js';
import { slipSvg, stone } from './slip.js';
import { sound } from './sound.js';

// A small button in the corner, always there after the first paper: for whoever is worried for real. Nothing goes on behind.
export function corner({ stage, copy, waiting }) {
  const button = Object.assign(document.createElement('button'), { type: 'button', className: 'corner', textContent: copy.story.worry });
  // `straight`: the paper has just said the rest
  stage.help = async (straight) => {
    waiting(true);
    await sheet({ stage, copy, attention: true, back: copy.catch.back, straight });
    waiting(false);
    button.focus({ preventScroll: true });
  };
  let open = false;
  button.addEventListener('pointerdown', (e) => e.stopPropagation());
  button.addEventListener('click', async () => { if (open) return; open = true; sound.play('page'); await stage.help(false); open = false; });
  stage.append(button);
}

// To take home: three questions for any test, why a rock, and who says each thing.
export async function catches({ stage, copy }) {
  const { catch: c, tests } = copy;
  const paper = Object.assign(document.createElement('section'), { className: 'keep catches', tabIndex: -1 });
  paper.innerHTML = `<h2>${c.title}</h2><ol>${c.asks.map(([q, a]) => `<li><b>${q}</b>${a}</li>`).join('')}</ol>
    <details><summary>${c.why[0]}</summary>${c.why.slice(1).map((p) => `<p>${p}</p>`).join('')}<p>${cite(c.whySources, copy)}</p></details>
    <details><summary>${c.who}</summary><p>${c.lead}</p>${Object.values(tests).map((x) => `<p><b>${x.kind}.</b> ${x.truth} ${cite(x.sources, copy)}</p>`).join('')}</details>
    <div class="foot"><button class="go" type="button">${c.back}</button><button class="link answer" type="button">${c.answer}</button></div>`;
  stage.append(paper);
  paper.focus({ preventScroll: true });
  sound.play('page');
  $(paper, '.answer').addEventListener('click', () => answer({ stage, copy, id: 'yawn' }));
  await tapped($(paper, '.go'));
  paper.remove();
}

// Any test you find out there, answered the way a stone would: nobody reads it. In a real questionnaire, whoever does
// that tends to look ill (Zorowitz and others, 2023).
export async function own({ stage, copy }) {
  const { own: o, sheet: s } = copy;
  const paper = Object.assign(document.createElement('section'), { className: 'keep file ask', tabIndex: -1 });
  stage.append(paper);
  const rock = (mark = '') => `<div class="rock"><canvas width="440" height="300" aria-hidden="true"></canvas>${mark}</div>`;
  const page = (inner, foot) => {
    paper.innerHTML = `${inner}<div class="foot">${foot}</div>`;
    const ctx = $(paper, 'canvas').getContext('2d');
    at(ctx, 220, 176, 0, 8, 8, () => stone(ctx));
    paper.scrollTop = 0;
    paper.focus({ preventScroll: true });
    sound.play('page');
  };
  const buttons = (answers, other) => `<div class="answers${answers.length === 3 ? ' three' : ''}">${answers.map((x, i) => `<button type="button" value="${i}">${x}</button>`).join('')}${other ? `<button class="link" type="button" value="-1">${other}</button>` : ''}</div>`;

  page(`<h2>${o.title}</h2><p class="lead">${o.lead}</p>${rock()}<ol>${o.how.map((x) => `<li>${x}</li>`).join('')}</ol>`, `<h3>${o.result}</h3>${buttons(o.answers, o.none)}`);
  const got = await choice(paper);
  let [kind, verdict, mark] = [null, [o.found, o.fair, o.shut][got], got === 2 ? o.locked : o.nothing];
  if (got < 0) {
    // One of ours, for whoever has none. It does not look at the answers
    const t = o.sample;
    page(`<h2>${t.title}</h2><p class="lead">${o.stone}</p><button class="rock" type="button" aria-label="${o.toss}"><canvas width="440" height="300" aria-hidden="true"></canvas><i></i><span aria-live="assertive"></span></button>`, `<h3>${t.lines[0]}</h3><button class="go" type="button">${o.toss}</button>`);
    await Promise.race([tapped($(paper, '.go')), tapped($(paper, '.rock'))]);
    paper.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    // You toss it once, and it goes through all of them
    for (const line of t.lines) {
      $(paper, '.foot h3').textContent = line;
      const coin = $(paper, '.rock');
      coin.classList.remove('up');
      void coin.offsetWidth;
      coin.classList.add('up');
      shout($(coin, 'span'), o.coin[Math.floor(Math.random() * 2)]);
      sound.play('effect', { name: 'snap' });
      navigator.vibrate?.(12);
      await wait(1150);
    }
    [kind, verdict, mark] = [t.kind, o.ours, t.paper];
  } else if (got === 0) {
    page(`<h2>${o.title}</h2>${rock()}`, `<h3>${o.what}</h3>${buttons(o.kinds)}`);
    kind = o.kinds[await choice(paper)];
    mark = [o.sample.paper[0], kind];
  }
  page(`<h2>${verdict[0]}</h2>${rock(`<div class="mark">${slipSvg(mark, copy.result)}</div>`)}<p class="lead">${verdict[1]}</p>${got === 0 ? `<p>${o.real} ${cite(o.sources, copy)}</p>` : ''}<p>${s.no} <b>${s.yes}</b></p><p class="help">${s.help}</p>`, buttons([o.back, o.three]));
  if (await choice(paper)) await sheet({ stage, copy, attention: kind === o.kinds[0], back: copy.catch.back });
  paper.remove();
  return mark; // for the rock
}

// Something to keep, and to take to somebody who knows.
// `back`: it was on top of the story, and the story goes on
export async function sheet({ stage, copy, attention, back, straight }) {
  const { sheet: s } = copy;
  const paper = Object.assign(document.createElement('section'), { className: 'keep', tabIndex: -1 });
  paper.innerHTML = `${straight ? `<h2>${s.lead}</h2>` : `<h2><small>${s.no}</small> ${s.yes}</h2><p class="lead">${s.lead}</p>`}
    <ol>${s.three.map(([q, a]) => `<li><b>${q}</b>${a}</li>`).join('')}</ol>${attention ? cite(['nimh'], copy) : ''}<details${stage.classList.contains('room') ? ' open' : ''}><summary>${s.said[0]}</summary><p>${s.said[1]}</p></details><p class="help">${s.help}</p>
    <div class="foot"><button class="go" type="button">${s.copy}</button><p class="tip" aria-live="polite">${s.tip}</p><button class="link share" type="button">${s.share}</button><button class="link again" type="button">${back ?? s.again}</button></div>`;
  stage.append(paper);
  paper.focus({ preventScroll: true });
  if (!back) sound.bed('cave', 0, 2);
  $(paper, '.go').addEventListener('click', async () => {
    const text = s.text(attention);
    try { await navigator.clipboard.writeText(text); } catch { byHand(text); }
    $(paper, '.tip').textContent = s.copied;
  });
  // To whoever sent you the test
  $(paper, '.share').addEventListener('click', async () => { if (await send(s.message)) $(paper, '.tip').textContent = s.shared; });
  await tapped($(paper, '.again'));
  if (back) paper.remove();
}

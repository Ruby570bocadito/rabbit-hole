// The three sheets of paper: the games, "give your test to the rock", and the one to take with you.

import { $, choice, send, byHand, tapped, wait } from './dom.js';
import { icon } from './icons.js';
import { at } from './ink.js';
import { cite } from './panel.js';
import { shout } from './phone.js';
import { ROCKS } from './rules.js';
import { answer } from './send.js';
import { slipSvg, stone } from './slip.js';
import { sound } from './sound.js';

// The games, and what the ones you have done were hiding. It says which one is next, or nothing to go to the last page.
export function games({ stage, copy, done, brought }) {
  const { menu: m, tests } = copy;
  const left = m.order.filter((id) => !done[id]);
  const [, ...three] = copy.lesson.three;
  const paper = Object.assign(document.createElement('section'), { className: 'keep games', tabIndex: -1 });
  const pair = ([you, hers], [mine, other] = [m.you, m.stone]) => `<span class="pair"><span>${mine}${you ? slipSvg(you) : `<em>${m.yours}</em>`}</span>${hers ? `<span>${other}${slipSvg(hers)}</span>` : ''}</span>`;
  const card = (id) => `<li class="${done[id] ? 'done' : ''}"><button type="button" value="${id}">${done[id] ? pair(done[id].papers, done[id].papers[1] ? tests[id].both : undefined) : '<canvas width="300" height="170" aria-hidden="true"></canvas>'}<b>${tests[id].game}</b><small>${done[id] ? tests[id].kind : m.play}</small>${id === 'breath' && done[id] ? `<time data-since="${done[id].since}"></time>` : ''}</button></li>`;
  paper.innerHTML = `<h2>${m.title(Object.values(done).filter(({ papers }) => papers[0]).length)}</h2>${left.length ? `<p class="lead">${m.lead}</p>` : ''}
    <ul>${m.order.map(card).join('')}</ul>
    ${brought.length ? `<ul class="brought">${brought.map(({ kind, paper: p }) => `<li><p><b>${m.mine}${kind ? `: ${kind}` : ''}</b>${slipSvg(p)}</p></li>`).join('')}</ul>` : ''}
    <button class="dare" type="button">${m.dare}</button>
    <div class="rules"><h3>${m.rules}</h3><ol>${three.map(([q], i) => `<li><b>${q}</b>${m.short[i]}</li>`).join('')}</ol></div>
    <button class="own" type="button" value="own"><canvas width="220" height="150" aria-hidden="true"></canvas><span><b>${m.own}</b><small>${m.any}</small></span></button>
    <details><summary>${m.why[0]}</summary>${m.why.slice(1).map((p) => `<p>${p}</p>`).join('')}<p>${cite(m.whySources, copy)}</p></details>
    <button class="link answer" type="button">${m.answer}</button>
    <div class="foot">${left.length ? `<button class="go" type="button" value="${left[0]}">${copy.next}: ${tests[left[0]].game}</button>` : ''}<button class="${left.length ? 'link' : 'go'} out" type="button" value="">${m.out}</button></div>`;
  stage.append(paper);
  for (const canvas of paper.querySelectorAll('li canvas')) icon(canvas, canvas.parentNode.value);
  const ctx = $(paper, '.own canvas').getContext('2d');
  at(ctx, 110, 88, 0, 4, 4, () => stone(ctx));
  paper.focus({ preventScroll: true });
  sound.play('page');
  const born = performance.now();
  // The one to pass on doesn't say what it is: whoever gets it finds out like you did
  $(paper, '.dare').addEventListener('click', async ({ target }) => { sound.play('tap'); if (await send(m.message)) target.textContent = m.dared; });
  const last = Object.keys(done).filter((id) => ROCKS.includes(id)).at(-1);
  $(paper, '.answer').addEventListener('click', () => answer({ stage, copy, id: last ?? ROCKS[0] }));
  // It is still holding its breath
  const clock = paper.querySelector('time');
  (function tick() {
    if (!clock || !paper.isConnected) return;
    const s = Math.floor((performance.now() - clock.dataset.since) / 1000);
    clock.textContent = tests.breath.still(`${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`);
    setTimeout(tick, 1000);
  })();
  // A tap that was meant for the rabbit does not choose a game
  return new Promise((resolve) => paper.querySelectorAll('button[value]').forEach((b) => b.addEventListener('click', () => { if (performance.now() - born > 380) { paper.remove(); resolve(b.value); } })));
}

// Any test you find out there, answered the way a stone would: nobody reads it. In a real questionnaire, whoever does
// that tends to look ill (Zorowitz and others, 2023).
export async function own({ stage, copy, still, brought }) {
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
  brought.push({ kind, paper: mark });
  page(`<h2>${verdict[0]}</h2>${rock(`<div class="mark">${slipSvg(mark, copy.result)}</div>`)}<p class="lead">${verdict[1]}</p>${got === 0 ? `<p>${o.real} ${cite(o.sources, copy)}</p>` : ''}<p>${s.no} <b>${s.yes}</b></p><p class="help">${s.help}</p>`, buttons([o.back, o.three]));
  const out = await choice(paper);
  paper.remove();
  return out ? { kind } : null; // what to talk about, or back to the file
}

// Something to keep, and to take to somebody who knows.
export async function sheet({ stage, copy, attention }) {
  const { sheet: s } = copy;
  const paper = Object.assign(document.createElement('section'), { className: 'keep', tabIndex: -1 });
  paper.innerHTML = `<h2><small>${s.no}</small> ${s.yes}</h2>
    <p class="lead">${s.lead}</p>
    <ol>${s.three.map(([q, a]) => `<li><b>${q}</b>${a}</li>`).join('')}</ol>${attention ? cite(['nimh'], copy) : ''}<details${stage.classList.contains('room') ? ' open' : ''}><summary>${s.said[0]}</summary><p>${s.said[1]}</p></details><p class="help">${s.help}</p>
    <div class="foot"><button class="go" type="button">${s.copy}</button><p class="tip" aria-live="polite">${s.tip}</p><button class="link share" type="button">${s.share}</button><button class="link again" type="button">${s.again}</button></div>`;
  stage.append(paper);
  paper.focus({ preventScroll: true });
  sound.bed('cave', 0, 2);
  $(paper, '.go').addEventListener('click', async () => {
    const text = s.text(attention);
    try { await navigator.clipboard.writeText(text); } catch { byHand(text); }
    $(paper, '.tip').textContent = s.copied;
  });
  // To whoever sent you the test
  $(paper, '.share').addEventListener('click', async () => { if (await send(s.message)) $(paper, '.tip').textContent = s.shared; });
  await tapped($(paper, '.again'));
}

// For somebody you know, on their own phone: three questions, two tests, the same three questions, and one line to send
// back to whoever passed the link. Nothing leaves the page unless they send it.
//
// A joke can make people doubt everything (Hoes and others, 2024). So we ask about a bad video, about good advice and
// about telling somebody: only the first one should go down. `experiment/friends.mjs` counts the lines.

import { $, byHand, calledOff, choice, tapped } from './dom.js';
import { at } from './ink.js';
import { cite } from './panel.js';
import { stone } from './slip.js';
import { sound } from './sound.js';
import { visit } from './visit.js';

export async function friend({ stage, copy, step, avatar }) {
  const { friend: f } = copy;
  stage.replaceChildren();

  const show = (name, inner, foot) => {
    step(name);
    stage.classList.add('open'); // the whole window: on a computer, nobody has opened it yet
    const paper = Object.assign(document.createElement('section'), { className: 'keep file ask', tabIndex: -1 });
    paper.innerHTML = `${inner}<div class="rock"><canvas width="440" height="300" aria-hidden="true"></canvas></div><div class="foot">${foot}</div>`;
    const ctx = $(paper, 'canvas').getContext('2d');
    at(ctx, 220, 176, 0, 8, 8, () => stone(ctx));
    stage.append(paper);
    paper.focus({ preventScroll: true });
    return paper;
  };
  const ask = async (lead, text, question, foot) => {
    const paper = show('ask', `<p class="lead">${lead}</p><h2>${text}</h2>`, `<h3>${question}</h3>${foot}`);
    const answer = await choice(paper);
    sound.play('tap');
    paper.remove();
    return answer;
  };
  // From 1 to 5, and what the two ends mean
  const three = async (lead) => {
    const marks = [];
    for (const [text, question, ends] of f.items) marks.push(await ask(lead, text, question, `<div class="answers five">${[1, 2, 3, 4, 5].map((n) => `<button type="button" value="${n}">${n}</button>`).join('')}</div><p class="ends"><span>1: ${ends[0]}</span><span>5: ${ends[1]}</span></p>`));
    return marks;
  };

  const before = await three(f.before);
  await visit({ stage, copy, step, avatar, only: ['fingers', 'breath'] });
  stage.replaceChildren();
  const after = await three(f.after);
  const pass = await ask(f.one, f.pass, '', `<div class="answers">${f.passes.map((x, i) => `<button type="button" value="${1 - i}">${x}</button>`).join('')}</div>`);

  const line = `${f.name} ${before.join('-')} > ${after.join('-')} ${f.passes[1 - pass].toLowerCase()}`;
  const paper = show('line', `<h2>${f.thanks}</h2><p class="lead">${f.last}</p><p class="line">${line}</p><p>${f.truth} ${cite(['fear'], copy)}</p>`, `<button class="go" type="button">${f.send}</button><p class="tip" aria-live="polite"></p><button class="link more" type="button">${f.more}</button>`);
  $(paper, '.go').addEventListener('click', async () => {
    try { return await navigator.share({ text: line }); } catch (error) { if (calledOff(error)) return null; }
    try { await navigator.clipboard.writeText(line); } catch { byHand(line); }
    $(paper, '.tip').textContent = f.copied;
    return null;
  });
  await tapped($(paper, '.more'));
}

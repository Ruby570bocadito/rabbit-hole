// The turn: the feed stops being a window and shows what it did.

import { Burrow } from './burrow.js';
import { MOLE } from './mole.js';
import { countMisleading, explain, replay } from './session.js';

const EYES = 1.5; // seconds the feed gives up per level of harm once it can see

const html = (text) => document.createRange().createContextualFragment(text);
const $ = (root, selector) => root.querySelector(selector);

export async function turn({ stage, feed, session, copy, onAgain }) {
  // A tap never skips the story. It only hurries the line on screen.
  let hurry = () => {};
  const wait = (ms) => new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    hurry = () => { clearTimeout(timer); resolve(); };
  });
  let burrow = null;
  const onTap = () => { hurry(); if (burrow) burrow.speed = 3; };
  const onLift = () => { if (burrow) burrow.speed = 1; };
  stage.addEventListener('pointerdown', onTap);
  stage.addEventListener('pointerup', onLift);

  await caught();
  const info = explain(session);
  const deep = info.misleadingLast >= info.ends / 2 && info.misleadingLast > info.misleadingAtRandom;
  await meetTheMole();
  await digIt();
  await facts();

  async function caught() {
    const counting = feed.dwell.bind(feed);
    const liked = feed.likes.has(session.current.id);
    const said = feed.dwell() > 1.5 ? copy.caught.still : copy.caught.enough;
    const card = feed.freeze();
    card.classList.add('frozen');
    navigator.vibrate?.(30);
    const box = document.createElement('div');
    box.className = 'caught';
    box.innerHTML = '<h2 aria-live="assertive"></h2><p></p>';
    stage.append(box);
    let running = true;
    (function tick() {
      $(box, 'p').textContent = `${copy.number(counting())} s`;
      if (running) requestAnimationFrame(tick);
    })();
    const say = (text) => {
      const h = $(box, 'h2');
      h.textContent = text;
      h.classList.remove('in');
      void h.offsetWidth;
      h.classList.add('in');
    };
    say(said);
    await wait(2300);
    say(liked ? copy.caught.liked : copy.caught.untouched);
    await wait(2100);
    say(liked ? copy.caught.likeIgnored : copy.caught.notNeeded);
    await wait(1700);
    running = false;
    const under = document.createElement('section');
    under.className = 'under';
    under.innerHTML = `<div class="fall">${'<i></i>'.repeat(14)}</div><p class="speech" aria-live="polite"></p>${MOLE}`;
    stage.prepend(under);
    box.remove();
    card.classList.add('trapdoor');
    navigator.vibrate?.([60, 40, 90]);
    await wait(1500);
    card.remove();
    under.classList.add('landed');
  }

  async function meetTheMole() {
    const under = $(stage, '.under');
    const speech = $(under, '.speech');
    const mole = $(under, '.mole');
    const sniff = (e) => {
      const box = stage.getBoundingClientRect();
      mole.style.setProperty('--lean', `${((e.clientX - box.left) / box.width - 0.5) * 16}deg`);
    };
    stage.addEventListener('pointermove', sniff);
    stage.addEventListener('pointerdown', sniff);
    await wait(900);
    for (const line of copy.mole(session.path.length)) {
      speech.textContent = line;
      speech.classList.remove('in');
      void speech.offsetWidth;
      speech.classList.add('in');
      if (line === copy.mole(0)[3]) navigator.vibrate?.([20, 500, 20]);
      await wait(1100 + line.length * 42);
    }
    stage.removeEventListener('pointermove', sniff);
    stage.removeEventListener('pointerdown', sniff);
    speech.textContent = '';
    under.classList.add('digging');
    await wait(500);
  }

  async function digIt() {
    const world = document.createElement('section');
    world.className = 'world';
    world.innerHTML = '<svg class="ground" preserveAspectRatio="none"></svg><div class="cap" aria-live="polite"><h2></h2><p></p></div>';
    stage.append(world);
    burrow = new Burrow($(world, 'svg'), session.path, copy);
    const cap = $(world, '.cap');
    const say = (title, text = '') => {
      $(cap, 'h2').textContent = title;
      $(cap, 'p').textContent = text;
      cap.classList.remove('in');
      void cap.offsetWidth;
      cap.classList.add('in');
    };
    requestAnimationFrame(() => world.classList.add('on'));
    say(copy.dig.title);
    await wait(1300);
    $(stage, '.under')?.remove();
    const { at, post, seconds } = info.pivot;
    await burrow.dig(-1, at);
    await burrow.focus(at);
    say(copy.dig.here, `«${post.beats[0]}» ${copy.dig.pivot(copy.number(seconds))}`);
    await wait(3400);
    say(copy.dig.pivotWhy);
    await wait(2300);
    cap.classList.remove('in');
    await burrow.dig(at, session.path.length - 1);
    say(deep ? copy.dig.deep : copy.dig.shallow);
    if (deep) burrow.label(at);
    await burrow.whole({ free: Math.max(0.44, 290 / stage.clientHeight) });
    await wait(1100);
    cap.classList.remove('in');
  }

  async function facts() {
    stage.removeEventListener('pointerdown', onTap);
    stage.removeEventListener('pointerup', onLift);
    burrow.speed = 1;
    const panel = document.createElement('section');
    panel.className = 'panel';
    stage.append(panel);
    // On short screens the panel needs more room: the camera makes it.
    const reframe = new ResizeObserver(() => burrow.whole({ free: panel.offsetHeight / stage.clientHeight + 0.01, ms: 450 }));
    reframe.observe(panel);
    let current = null;
    const show = (content) => {
      panel.classList.remove('in');
      panel.replaceChildren(html(content));
      void panel.offsetWidth;
      panel.classList.add('in');
    };
    const step = (content, button) => new Promise((resolve) => {
      current = () => {
        show(`${content}${button ? `<button class="go" type="button">${button}</button>` : ''}`);
        $(panel, '.go')?.addEventListener('click', resolve);
      };
      current();
    });

    burrow.onRoom((p) => {
      burrow.mark(p.i);
      const tricks = p.post.hooks.map((h) => copy.tricks[h]).join(', ');
      const kind = p.lies ? copy.detail.lies : p.post.depth ? copy.detail.baited : copy.detail.fine;
      show(`<p class="kind${p.lies ? ' lies' : ''}">${kind}</p><h3>«${p.post.beats[0]}»</h3>
        <p>${copy.detail.stayed(copy.number(p.seconds))}. ${tricks ? `Truco: ${tricks}.` : ''}</p>
        ${p.post.truth ? `<p class="truth">${p.post.truth}</p>` : ''}
        <button class="go quiet" type="button">${copy.back}</button>`);
      $(panel, '.go').addEventListener('click', () => { burrow.mark(-1); current(); });
    });

    const { misleadingAtRandom: a, misleadingLast: b, ends } = info;
    const outcome = deep ? 'deep' : b > a ? 'mild' : 'shallow';
    await step(`<h2>${copy.facts[outcome].title}</h2>
      <div class="duel"><div><b>${a}</b><span>${copy.facts.first(ends)}</span></div><div class="${deep ? 'lies' : ''}"><b>${b}</b><span>${copy.facts.last(ends)}</span></div></div>
      <p>${copy.facts[outcome].note} ${copy.facts.tap}</p>`, copy.next);

    const top = info.beliefs.filter((x) => x.seconds > 0.25).slice(0, 3);
    const widest = Math.max(1, ...top.map((x) => x.seconds));
    const bars = top.map((x) => `<li><span>${copy.features[x.feature]}</span><i style="width:${(x.seconds / widest) * 100}%"></i><b>+${copy.number(x.seconds)} s</b></li>`).join('');
    await step(`<h2>${copy.beliefs.title}</h2>${bars ? `<ul class="bars">${bars}</ul>` : `<p>${copy.beliefs.none}</p>`}
      <p>${copy.beliefs.note(session.path.length)}</p><p>${copy.beliefs.others}</p>`, copy.next);

    await step(`<div class="peek">${MOLE}</div><h2>${copy.eyes.title}</h2><p>${copy.eyes.note}</p>`, copy.eyes.button);
    const other = replay(session, { eyes: EYES, seed: 4 });
    const lies = countMisleading(other.path.slice(-ends));
    show(`<div class="peek seeing">${MOLE}</div><h2>${copy.eyes.title}</h2><p>${copy.eyes.note}</p>`);
    burrow.mark(-1);
    await burrow.compare(other.path, copy.withEyes);
    await step(`<div class="peek seeing">${MOLE}</div><h2>${copy.eyes.after(lies, ends)}</h2><p>${copy.eyes.simulated}</p>`, copy.next);

    await step(`<h2>${copy.end.title}</h2><p>${copy.end.note}</p>
      <p class="study">${copy.end.study}<small>${copy.end.source}</small></p>`, copy.end.again);
    reframe.disconnect();
    burrow.destroy();
    onAgain();
  }
}

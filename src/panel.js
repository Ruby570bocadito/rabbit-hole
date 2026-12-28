// The pages under the world. Touching a chamber shows its trick and its truth.

import { SOURCES, STUDIES } from './sources.js';

// A number and its % never part at the end of a line.
const html = (text) => document.createRange().createContextualFragment(text.replace(/(\d) %/g, '$1&nbsp;%'));
const $ = (root, selector) => root.querySelector(selector);

// Who says so, to open and read.
const PAGES = { ...SOURCES, ...STUDIES };
export function cite(ids, copy) {
  // A long list goes by surname and year
  const name = (by) => (ids.length > 2 ? by.replace(' and others,', '') : copy.detail.by(by));
  // The dot stays with the name before it when the line breaks
  const one = (id, i) => `<span><a href="${PAGES[id].url}" target="_blank" rel="noopener">${name(PAGES[id].by)}</a>${i < ids.length - 1 ? ' ·' : ''}</span>`;
  return ids.length ? `<cite>${copy.detail.source} ${ids.map(one).join(' ')}</cite>` : '';
}

// A page of short notes: a title, and [what, text, sources] for each.
const list = (rows, copy) => rows.map(([what, text, ids]) => `<p class="truth"><b>${what}</b> ${text}${cite(ids, copy)}</p>`).join('');
export const notes = ({ title, list: rows }, copy) => `<h2>${title}</h2>${list(rows.map(([what, ...rest]) => [`${what}.`, ...rest]), copy)}`;
// The same with every lie they saw, next to its truth.
export const lessons = (lies, copy) => `<h2>${copy.lies.title(lies.length)}</h2>${list(lies.map(({ post }) => [copy.quote(post.beats[0]), post.truth, post.sources]), copy)}<p>${copy.lies.help}</p>`;

function about(p, copy) {
  const tricks = p.post.hooks.map((h) => copy.tricks[h]).join(', ');
  const kind = p.lies ? copy.detail.lies : p.post.depth ? copy.detail.baited : copy.detail.fine;
  const did = p.weight > 1 ? copy.detail.refused : copy.detail.stayed(copy.number(p.seconds));
  return `<p class="kind${p.lies ? ' lies' : ''}">${kind}. ${did}.</p><h3>${copy.quote(p.post.beats[0])}</h3>
    ${p.post.truth ? `<p class="truth big">${p.post.truth}${cite(p.post.sources, copy)}</p>` : ''}
    ${tricks ? `<p>${copy.detail.tricks(tricks)}${p.lies ? ` ${copy.detail.ask(copy.asks[p.post.hooks[0]])}` : ''}</p>` : ''}`;
}

export function openPanel(world, copy) {
  const { host } = world;
  const panel = Object.assign(document.createElement('section'), { className: 'panel', tabIndex: -1 });
  host.append(panel);
  const closing = new AbortController();
  // How much of the height it takes. Beside the picture, none.
  const free = () => (world.split ? 0 : (panel.offsetHeight + 4) / host.clientHeight);
  const settle = () => world.aside(world.split ? panel.offsetWidth : 0);
  settle();

  let aim = () => {}; // where the camera goes on this page
  let open = false; // reading something on the side
  let current = () => {};
  let covering;
  let born = 0; // when this page came up
  // The second half of a double click is not an answer to the next page.
  const press = (button, fn) => button.addEventListener('click', () => { if (performance.now() - born > 300) fn(); });
  // Behind the panel there is nothing to paint, once it has stopped fading in.
  const cover = () => { world.hidden = world.size.wide < world.size.w + 2 ? panel.offsetHeight - 14 : 0; };
  // On short screens the panel needs more room: the camera makes it.
  const reframe = new ResizeObserver(() => { settle(); if (!open) aim(free()); if (world.hidden) cover(); });
  reframe.observe(panel);

  const show = (content) => {
    world.hidden = 0;
    clearTimeout(covering);
    covering = setTimeout(cover, 520);
    panel.classList.remove('in');
    panel.replaceChildren(html(content));
    panel.scrollTop = 0;
    born = performance.now();
    void panel.offsetWidth;
    panel.classList.add('in');
    panel.focus({ preventScroll: true }); // so that Tab and screen readers go on from here
  };

  // Something to read, and a button that goes back to the page.
  const read = (content) => {
    open = true;
    show(`${content}<div class="row"><button class="go quiet" type="button">${copy.back}</button></div>`);
    press($(panel, '.go'), () => { open = false; world.picked = null; current(); aim(free()); });
  };
  const enter = (p) => {
    world.picked = p;
    world.visit?.(p.i);
    world.onRoom?.(p);
  };
  const near = (p) => world.look({ x: p.x, y: p.y, w: Math.max(250, p.r * 3.6), ay: (1 - free()) / 2 }, 30);
  const detail = (p) => { enter(p); read(about(p, copy)); near(p); };
  world.buttons(detail);
  // A finger is wide and the camera moves: close to a chamber is close enough.
  host.addEventListener('click', (e) => {
    if (world.poked || world.dragged || world.rooms.hidden || e.target.closest('.panel, button')) return;
    const p = world.close(e.clientX - world.size.left, e.clientY - world.size.top);
    if (p) detail(p);
  }, { signal: closing.signal });

  // Shows a page and waits for its button. There may be another one that does
  // something else: { text, act, first }. The first one is the big one. Without
  // `act`, it is another answer.
  const step = (content, button, other) => new Promise((resolve) => {
    current = () => {
      const both = [[button, () => resolve()], other && [other.text, other.act ?? (() => resolve('other'))]].filter(Boolean);
      if (other?.first) both.reverse();
      show(`${content}<div class="row">${both.map(([text], i) => `<button class="${i ? 'link' : 'go'}" type="button">${text}</button>`).join('')}</div>`);
      panel.querySelectorAll('.row button').forEach((b, i) => press(b, both[i][1]));
    };
    current();
  });
  // The view of this page, now and whenever the panel changes size.
  const view = (fn) => { aim = fn; if (!open) fn(free()); };

  return {
    show,
    read,
    free,
    view,
    step,
    // One chamber as a page of the story.
    async room(p, button, other) {
      enter(p);
      const answer = step(about(p, copy), button, other);
      view(() => { world.picked = p; near(p); });
      await answer;
      world.picked = null;
    },
    // Shows a question and waits for one of its answers.
    ask: (question, answers) => new Promise((resolve) => {
      current = () => {
        show(`${question}<div class="answers">${answers.map(([value, text]) => `<button class="go quiet" type="button" value="${value}">${text}</button>`).join('')}</div>`);
        panel.querySelectorAll('.answers button').forEach((b) => press(b, () => resolve(b.value)));
      };
      current();
    }),
    close() {
      clearTimeout(covering);
      world.hidden = 0;
      world.aside(0);
      closing.abort();
      reframe.disconnect();
      panel.remove();
      if (world.rooms) world.rooms.hidden = true;
    },
  };
}

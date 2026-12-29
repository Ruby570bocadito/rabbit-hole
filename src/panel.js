// The sheet of text at the bottom (or at the side on a wide window) that explains what was on screen.

import { SOURCES } from './sources.js';

// A number and its % never part at the end of a line.
const html = (text) => document.createRange().createContextualFragment(text.replace(/(\d) %/g, '$1&nbsp;%'));

// Who says so, to open and read.
export function cite(ids, copy) {
  const name = (by) => copy.detail.by(by);
  // The dot stays with the name before it when the line breaks
  const one = (id, i) => `<span><a href="${SOURCES[id].url}" target="_blank" rel="noopener">${name(SOURCES[id].by)}</a>${i < ids.length - 1 ? ' ·' : ''}</span>`;
  return ids.length ? `<cite>${copy.detail.source} ${ids.map(one).join(' ')}</cite>` : '';
}

export function openPanel(world) {
  const { host } = world;
  const panel = Object.assign(document.createElement('section'), { className: 'panel', tabIndex: -1 });
  host.append(panel);
  // How much of the height it takes. Beside the picture, none.
  const free = () => (world.split ? 0 : (panel.offsetHeight + 4) / host.clientHeight);
  const settle = () => world.aside(world.split ? panel.offsetWidth : 0);
  settle();

  let aim = () => {}; // where the camera goes on this page
  let covering;
  let born = 0; // when this page came up
  // The second half of a double click is not an answer to the next page.
  const press = (button, fn) => button.addEventListener('click', () => { if (performance.now() - born > 300) fn(); });
  // Behind the panel there is nothing to paint, once it has stopped fading in.
  const cover = () => { world.hidden = world.size.wide < world.size.w + 2 ? panel.offsetHeight - 14 : 0; };
  // On short screens the panel needs more room: the camera makes it.
  const reframe = new ResizeObserver(() => { settle(); aim(free()); if (world.hidden) cover(); });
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

  return {
    // Shows a page and resolves when one of its buttons is pressed: true if it was the link. Anything in `aside` does
    // its own thing, and the page stays.
    step: (content, button, other, aside = '') => new Promise((resolve) => {
      show(`${content}<div class="row"><button class="go" type="button">${button}</button>${aside}${other ? `<button class="link" type="button">${other}</button>` : ''}</div>`);
      press(panel.querySelector('.row .go'), () => resolve(false));
      if (other) press(panel.querySelector('.row .link'), () => resolve(true));
    }),
    // Where the camera looks, now and whenever the panel changes size.
    view(fn) { aim = fn; fn(free()); },
    close() {
      clearTimeout(covering);
      world.hidden = 0;
      world.aside(0);
      reframe.disconnect();
      panel.remove();
    },
  };
}

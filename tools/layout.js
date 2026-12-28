// Nothing may cover anything else, in any post, at any screen size. Needs a real
// browser: open the app, set the window size and run in the console
//   (await import('/tools/layout.js')).layout()

import { climbBoard } from '../src/climb.js';
import { en, es } from '../src/copy.js';
import { postCard } from '../src/feed.js';
import { EN, inWords } from '../src/posts.en.js';
import { POSTS } from '../src/posts.js';

const cover = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

export function layout(language = 'es', posts = language === 'es' ? POSTS : inWords(POSTS, EN), copy = language === 'es' ? es : en) {
  const stage = document.querySelector('#stage');
  stage.classList.remove('open');
  stage.innerHTML = `<main class="feed climbing"></main><div class="extras">${climbBoard}<div class="hint"></div><button class="leave" type="button"></button></div><button class="mute" type="button"></button>`;
  stage.dataset.step = 'climb';
  const feed = stage.firstChild;
  const board = stage.querySelector('.tomorrow');
  board.style.animation = 'none';
  const say = (text, verdict) => { board.classList.toggle('verdict', verdict); board.firstChild.textContent = text; return board.getBoundingClientRect(); };
  const screen = stage.getBoundingClientRect();
  const leave = stage.querySelector('.leave').getBoundingClientRect();
  const mute = stage.querySelector('.mute').getBoundingClientRect();
  const problems = [];
  // The board of the way out, with the longest things it can say.
  const boards = [say(copy.out.tomorrow(10), false), ...Object.values(copy.tricks).map((t) => say(copy.out.missed(t), true)), ...[copy.out.elsewhere, copy.out.hurried, copy.out.stayed, copy.out.felt].map((t) => say(t, true))];
  // The words of advice over the video
  const advice = stage.querySelector('.hint');
  advice.style.animation = 'none';
  const hints = [copy.out.stay, copy.out.hold, copy.intro.hint, copy.intro.hintMouse].map((t) => { advice.textContent = t; return advice.getBoundingClientRect(); });
  const boardBottom = Math.max(...boards.map((b) => b.bottom));
  if (boards.some((b) => b.right > leave.left)) problems.push('the board of the way out covers the close button');
  for (const post of posts) {
    const card = postCard(post, copy);
    feed.append(card);
    const box = (selector) => card.querySelector(selector).getBoundingClientRect();
    const [title, film, rail, foot, who, badge] = ['.hook span', '.film svg', '.rail', 'footer', '.who', '.who small'].map(box);
    const wrong = (what, yes) => yes && problems.push(`${post.id}: ${what}`);
    wrong(`board of the way out covers the title by ${Math.round(boardBottom - title.top)} px`, title.top + 3 < boardBottom);
    wrong('a word of advice covers the buttons', hints.some((h) => cover(h, rail)));
    wrong('title leaves the screen', title.right > screen.right - 6);
    wrong(`title goes ${Math.round(title.bottom - film.top)} px into the drawing`, title.bottom > film.top + film.height * 0.02);
    wrong('title under the close button', cover(title, leave) > 60);
    wrong('name under the sound button', Math.max(who.right, badge.right) > mute.left - 2);
    // The drawing leaves the top for the words: nothing important climbs over them, in any beat
    for (const beat of [1, 2, 3]) {
      card.dataset.beat = beat;
      let most = 0;
      for (const shape of card.querySelectorAll('.act :is(path, ellipse, rect, circle, polygon)')) {
        const s = shape.getBoundingClientRect();
        if (s.width && s.width < screen.width * 0.9) most = Math.max(most, cover(s, title));
      }
      wrong(`something covers ${Math.round((100 * most) / (title.width * title.height))} % of the title in beat ${beat}`, most > title.width * title.height * 0.12); // less than that is only the corner of a box
    }
    const line = card.querySelector('.line span');
    for (const beat of post.beats.slice(1)) {
      line.textContent = beat;
      const l = line.getBoundingClientRect();
      wrong(`line covers the buttons: ${beat}`, cover(l, rail));
      wrong(`line covers the name: ${beat}`, cover(l, foot));
      wrong(`line covers too much of the drawing: ${beat}`, l.top < film.top + film.height * 0.8);
      wrong(`line leaves the screen: ${beat}`, l.right > screen.right || l.left < screen.left);
    }
    card.remove();
  }
  return { size: `${innerWidth}x${innerHeight} ${language}`, posts: posts.length, problems };
}

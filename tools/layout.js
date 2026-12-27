// Nothing may cover anything else, in any post, at any screen size. Needs a real
// browser: open the app, set the window size and run in the console
//   (await import('/tools/layout.js')).layout()

import { postCard } from '../src/feed.js';
import { POSTS } from '../src/posts.js';

const cover = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));

export function layout(posts = POSTS) {
  const stage = document.querySelector('#stage');
  stage.innerHTML = '<main class="feed"></main><button class="leave" type="button"></button>';
  const feed = stage.firstChild;
  const screen = stage.getBoundingClientRect();
  const leave = stage.lastChild.getBoundingClientRect();
  const problems = [];
  for (const post of posts) {
    const card = postCard(post);
    feed.append(card);
    const box = (selector) => card.querySelector(selector).getBoundingClientRect();
    const [title, scene, rail, foot, who, badge] = ['.hook span', '.scene', '.rail', 'footer', '.who', 'footer em'].map(box);
    const wrong = (what, yes) => yes && problems.push(`${post.id}: ${what}`);
    wrong('title leaves the screen', title.right > screen.right - 6);
    wrong('title covers the drawing', title.bottom > scene.top + scene.height * 0.1);
    wrong('title under the close button', cover(title, leave) > 60);
    wrong('name leaves the screen', Math.max(who.right, badge.right) > screen.right - 6);
    for (const sticker of card.querySelectorAll('.sticker')) {
      const s = sticker.getBoundingClientRect();
      wrong('sticker covers the buttons', cover(s, rail));
      wrong('sticker covers the title', cover(s, title) > 60);
      wrong('sticker leaves the screen', s.right > screen.right || s.left < screen.left);
    }
    const line = card.querySelector('.line span');
    for (const beat of post.beats.slice(1)) {
      line.textContent = beat;
      const l = line.getBoundingClientRect();
      wrong(`line covers the buttons: ${beat}`, cover(l, rail));
      wrong(`line covers the name: ${beat}`, cover(l, foot));
      wrong(`line covers the drawing: ${beat}`, l.top < scene.top + scene.height * 0.86);
      wrong(`line leaves the screen: ${beat}`, l.right > screen.right || l.left < screen.left);
    }
    card.remove();
  }
  return { size: `${innerWidth}x${innerHeight}`, posts: posts.length, problems };
}

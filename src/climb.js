// Climbing out: the same feed and the same mole, now that you know the gesture.
// Nothing is made easier. The number on screen is the model's own forecast.

import { Feed, press } from './feed.js';
import { Lawn } from './lawn.js';
import { misleads } from './posts.js';
import { forecast } from './session.js';
import { sound } from './sound.js';

export const OUT = 3; // misleading posts out of ten: what chance alone would give
const LEAST = 6;
const MOST = 12; // in simulation, following the advice is enough for most people (sim/exit.mjs)
const VERDICT = 1300; // ms a verdict stays on screen, and
const LETTER = 45; // some more for each letter of the truth, unless they move on before
const CLEAR = 0.15; // of ten videos: less than this is no change
const RUSHED = 4; // seconds: less than this on a good post tells the feed to go back to the others

export const tomorrow = (session) => Math.round(forecast(session).misleading);
// The number on screen moves only when the forecast has clearly moved.
export const steady = (shown, misleading) => (Math.abs(misleading - shown) > 0.6 ? Math.round(misleading) : shown);
export const finished = (posts, now) => posts >= MOST || (posts >= LEAST && now <= OUT);

// What kept somebody down there: the key of the advice that helps the most.
function why({ steps, caught, misleading }) {
  const good = steps.filter((s) => !misleads(s.post) && s.weight === 1);
  if (steps.length < MOST) return 'early';
  if (steps.filter((s) => s.weight > 1 && !s.post.depth).length > 2) return 'all';
  if (caught < misleading) return 'slow';
  return good.filter((s) => s.seconds < RUSHED).length * 3 > good.length ? 'hurried' : 'more';
}

// How it went, without flattering anybody.
export const outcome = (before, after) => (after <= OUT ? 'free' : before - after >= 2 ? 'higher' : 'stuck');

const tricksOf = (post, copy) => post.hooks.map((h) => copy.tricks[h]).join(', ');

// Tomorrow's ten posts: ten small holes, and the ones that mislead have teeth.
const HOLE = '<i><svg viewBox="0 0 26 20"><path class="hole" d="M2 10C1 3 7 1 13 1s12 2 11 9-5 9-11 9S3 17 2 10z"/><path class="teeth" d="M4 3l4 7 2-9zM10 1l3 8 3-8zM16 1l2 7 5-4zM6 18l3-6 3 7zM15 19l2-6 4 4z"/></svg></i>';
export const climbBoard = `<div class="tomorrow" aria-live="polite"><p></p><span aria-hidden="true">${HOLE.repeat(10)}</span></div>`;

// The feed again, paused on the post where it caught you. `begin` starts it, and
// resolves with { from, before, after, posts, caught, misleading, why } once the climb is over.
export function climb({ stage, session, copy }) {
  const from = session.path.length;
  const before = tomorrow(session);
  let now = before;
  let board;
  let lawn;
  let over = () => {};
  let taught = false; // the two pieces of advice, one after the other

  const root = document.createElement('main');
  root.className = 'feed climbing';
  root.tabIndex = -1;
  root.setAttribute('aria-label', copy.feed);
  stage.append(root);

  // On a computer you also see it at both sides of the phone: the sky opens as you go up.
  const near = OUT + 0.5;
  let exactly = forecast(session).misleading;
  const bottom = Math.max(near + 1, exactly);
  const look = () => {
    exactly = forecast(session).misleading;
    now = steady(now, exactly);
    lawn.deep((exactly - near) / (bottom - near));
  };

  let quiet;
  const count = () => {
    board.classList.remove('verdict');
    board.querySelector('p').textContent = copy.out.tomorrow(now);
    board.querySelectorAll('i').forEach((hole, i) => {
      hole.classList.toggle('lies', i < now);
      // The last one closes little by little: not every "no" is enough to move the number
      hole.style.setProperty('--bite', i === now - 1 ? Math.max(0.4, Math.min(1, exactly - i)) : 1);
    });
  };
  // Why the number moved, next to the holes that have just changed.
  const verdict = (text) => {
    clearTimeout(quiet);
    count();
    board.classList.add('verdict');
    board.querySelector('p').textContent = text;
    quiet = setTimeout(count, VERDICT + 900);
  };

  // A word of advice under the video, or nothing.
  const hint = (text) => {
    const box = stage.querySelector('.hint');
    box.classList.toggle('gone', !text);
    if (text) { box.classList.remove('hold'); box.textContent = text; setTimeout(() => { if (box.textContent === text) box.classList.add('gone'); }, 3200); }
  };

  const feed = new Feed(root, session, {
    copy,
    // The answer comes right after the gesture, on the post itself: earth on top of it.
    onRefuse: (card, post) => {
      hint();
      const lies = misleads(post);
      // Refusing a baited post is not a mistake: it says what the bait was.
      const [title, tricks] = lies ? [copy.out.caught, true] : post.depth ? [copy.out.baited, true] : [copy.out.harmless, false];
      const earth = document.createElement('div');
      earth.className = `earth${lies ? ' lies' : ''}`;
      earth.setAttribute('role', 'status');
      earth.innerHTML = `<div class="stamp"><b>${title}</b>${tricks ? `<span>${tricksOf(post, copy)}</span>` : ''}</div>${lies ? `<p>${post.truth}</p>` : ''}`;
      card.classList.add('refused');
      card.append(earth);
      sound.play('shovel', { good: lies });
      navigator.vibrate?.(lies ? [14, 60, 30] : 12);
      const was = [now, exactly];
      look();
      clearTimeout(quiet);
      count();
      const less = was[1] - exactly;
      if (now > was[0] || (lies && less < CLEAR)) { verdict(copy.out.elsewhere); sound.play('elsewhere'); } // it happens: the feed tries another way in
      else if (now === was[0] && less >= CLEAR) verdict(copy.out.felt);
      return new Promise((done) => { setTimeout(done, VERDICT + LETTER * (lies ? post.truth.length : 0)); });
    },
    onMove: () => {
      const { post, weight, seconds } = session.path.at(-1);
      const was = now;
      look();
      hint(weight > 1 && !taught && copy.out.stay);
      taught ||= weight > 1;
      if (weight === 1 && misleads(post)) { verdict(copy.out.missed(copy.tricks[post.hooks[0]])); sound.play('missed'); } // one trick, so it never covers the title
      else if (weight === 1 && now > was) { verdict(seconds < RUSHED ? copy.out.hurried : copy.out.elsewhere); sound.play('elsewhere'); }
      else if (weight === 1 && now < was) verdict(copy.out.stayed);
      else if (!board.classList.contains('verdict')) count();
      if (finished(session.path.length - from, now)) over();
    },
  });
  feed.show();

  const begin = () => new Promise((resolve) => {
    const extras = document.createElement('div');
    extras.className = 'extras';
    extras.innerHTML = `${climbBoard}
      <div class="hint hold" aria-hidden="true"><i></i>${misleads(session.current) ? copy.out.holdThis : copy.out.hold}</div>
      <button class="leave" type="button" aria-label="${copy.out.stop}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
    stage.append(extras);
    lawn = new Lawn({ up: true });
    board = extras.querySelector('.tomorrow');
    count();
    root.focus({ preventScroll: true });
    over = () => {
      over = () => {};
      clearTimeout(quiet);
      feed.freeze();
      lawn.leave();
      extras.remove();
      const steps = session.path.slice(from);
      const wrong = steps.filter((s) => misleads(s.post));
      const counts = { misleading: wrong.length, caught: wrong.filter((s) => s.weight > 1).length };
      resolve({ from, before, after: now, posts: steps.length, ...counts, why: why({ steps, ...counts }) });
    };
    press(extras.querySelector('.leave'), () => over());
    feed.start();
  });

  return { root, begin };
}

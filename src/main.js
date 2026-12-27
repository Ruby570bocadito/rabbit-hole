import { es as copy } from './copy.js';
import { Feed, press } from './feed.js';
import { POSTS, misleads } from './posts.js';
import { Session } from './session.js';
import { turn } from './turn.js';

// When the feed turns around: once it has seen enough, the next time the
// person lingers on something misleading. If that never happens, a bit later.
const ENOUGH = 24;
const LINGER = 4;
const LATE = 32;
const LAST = 38;
const FULL = 60; // somebody who never stops at all still gets an ending

const stage = document.querySelector('#stage');
const options = new URLSearchParams(location.search);

let watch;

function intro() {
  clearInterval(watch);
  stage.innerHTML = `
    <section class="intro">
      <div class="intro-text"><h1>${copy.intro.title}</h1><p class="lead">${copy.intro.lead}</p>
      <p>${copy.intro.note} ${copy.intro.privacy}</p></div>
      <button class="go" type="button">${copy.intro.start}</button>
      <svg class="mound" viewBox="0 0 400 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path d="M-400 120h1200v400H-400z" fill="var(--soil-1)"/><path d="M-400 186q200-14 400 0t400 0 400 0v300H-400z" fill="var(--soil-2)"/>
        <g class="heap"><path d="M96 124c30-10 40-66 104-66s74 56 104 66z" fill="var(--soil-3)"/><path d="M128 118c24-10 34-46 72-48-20 14-30 34-34 50z" fill="var(--soil-2)"/></g>
        <g class="crumbs" fill="var(--soil-3)"><circle cx="150" cy="62" r="6"/><circle cx="204" cy="46" r="8"/><circle cx="250" cy="64" r="5"/></g>
        <path d="M-400 121h1200" stroke="#5f9d4f" stroke-width="11"/>
      </svg>
    </section>`;
  stage.querySelector('.go').addEventListener('click', visit);
}

function visit() {
  const seed = Number(options.get('seed')) || (Math.random() * 2 ** 31) | 0;
  const session = new Session({ posts: POSTS, seed });
  rehearse(session);
  stage.innerHTML = `<main class="feed" aria-label="Feed"></main><div class="hint" aria-hidden="true"><i></i>${copy.intro.hint}</div>
    <button class="leave" type="button" aria-label="${copy.leave}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`;
  const root = stage.querySelector('.feed');
  const feed = new Feed(root, session, {
    onMove: () => stage.querySelector('.hint')?.classList.add('gone'),
  });
  feed.start();

  watch = setInterval(() => {
    const seen = session.path.length;
    const still = feed.locked || feed.grab ? 0 : feed.dwell();
    const caught = seen >= ENOUGH && misleads(session.current) && still >= LINGER;
    const late = seen >= LATE && still >= 2.5;
    const last = seen >= LAST && still >= 0.6;
    if (caught || late || last || seen >= FULL) turnAround();
  }, 80);

  // Leaving early still shows what was true and what was not.
  press(stage.querySelector('.leave'), () => (session.path.length < 4 ? intro() : turnAround()));

  function turnAround() {
    clearInterval(watch);
    stage.querySelectorAll('.hint, .leave').forEach((el) => el.remove());
    root.classList.add('turning');
    turn({ stage: root, feed, session, copy, onAgain: visit });
  }
}

// For testing and filming: ?like=gym&skip=24&seed=3 plays the first posts alone.
function rehearse(session) {
  const skip = Number(options.get('skip'));
  if (!skip) return;
  const like = options.get('like');
  const baited = Number(options.get('hooks') ?? 0.5);
  for (let i = 0; i < skip; i++) {
    const { topic, hooks, id } = session.current;
    const wobble = ((id.length * 37 + i * 53) % 17) / 10 - 0.8;
    const pull = hooks.filter((h) => !['howto'].includes(h)).length * baited;
    session.commit(Math.max(0.5, 2.2 + (topic === like ? 2.2 : 0) + pull + wobble));
  }
}

intro();

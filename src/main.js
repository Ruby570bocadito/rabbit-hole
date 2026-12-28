import { en, es } from './copy.js';
import { cover } from './cover.js';
import { Feed, press } from './feed.js';
import { askFriends, visitFacts } from './friends.js';
import { Lawn } from './lawn.js';
import { muteButton } from './mute.js';
import { openPanel } from './panel.js';
import { EN, inWords } from './posts.en.js';
import { POSTS, misleads } from './posts.js';
import { fallen, rehearse } from './rehearse.js';
import { Session, explain, stayed } from './session.js';
import { sound } from './sound.js';
import { TITLE } from './title.js';
import { turn } from './turn.js';
import { openWorld, wayOut } from './way-out.js';

// When the feed turns around: once it has seen enough, the next time the
// person lingers on something misleading. If that never happens, a bit later.
const ENOUGH = 16; // about a minute, and it digs almost as deep as with thirty
const LEAST = 12;
const SLOW = 5; // seconds: with somebody slow it is the time that counts, each five as one video
const LINGER = 4;
const LATE = 20;
const LAST = 26;
const FULL = 40; // somebody who never stops at all still gets an ending

const stage = document.querySelector('#stage');
const options = new URLSearchParams(location.search || location.hash.slice(1));

let watch;
let copy;
let posts;

function speak(language) {
  copy = language === 'es' ? es : en;
  posts = language === 'es' ? POSTS : inWords(POSTS, EN);
  document.documentElement.lang = language;
  document.title = copy.intro.title;
  document.querySelector('#tilt').textContent = copy.intro.tilt;
}

// Where the visit is. Only tests and cameras read it.
const step = (name) => { stage.dataset.step = name; };

function intro() {
  clearInterval(watch);
  sound.rest();
  sound.bed('meadow', 0.5);
  step('intro');
  stage.classList.add('open');
  stage.innerHTML = `
    <section class="intro">
      <h1 aria-label="${copy.intro.title}">${TITLE}</h1>
      <p class="lead">${copy.intro.lead}</p>
      <div class="row"><button class="go" type="button">${copy.intro.start}</button>
      <button class="link" type="button" lang="${copy === es ? 'en' : 'es'}">${copy.intro.other}</button></div>
      <p class="fine">${copy.intro.note} ${copy.intro.privacy}</p>
    </section>`;
  muteButton(stage, copy);
  const scene = cover(stage.querySelector('.intro'));
  stage.querySelector('.go').addEventListener('click', () => { scene.stop(); sound.wake(); visit(); });
  stage.querySelector('.link').addEventListener('click', () => { scene.stop(); speak(copy === es ? 'en' : 'es'); intro(); });
}

// For testing and filming: ?like=gym&skip=18&seed=3 plays the first posts alone,
// and &now=1 turns the feed around right after. &out=1 goes straight to the way
// out. A # works like the ?.
function visit() {
  const seed = Number(options.get('seed')) || (Math.random() * 2 ** 31) | 0;
  const session = new Session({ posts, seed });
  rehearse(session, { like: options.get('like'), skip: Number(options.get('skip')), hooks: Number(options.get('hooks') ?? 0.5) });
  sound.rest();
  stage.classList.remove('open');
  stage.replaceChildren();
  muteButton(stage, copy);
  if (options.get('out') && session.path.length) return justTheWayOut(session);
  step('feed');
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  stage.insertAdjacentHTML('afterbegin', `<main class="feed" tabindex="-1" aria-label="${copy.feed}"></main>
    <div class="extras"><div class="hint" aria-hidden="true">${mouse ? copy.intro.hintMouse : `<i></i>${copy.intro.hint}`}</div>
    <button class="leave" type="button" aria-label="${copy.leave}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>`);
  const root = stage.querySelector('.feed');
  root.focus({ preventScroll: true });
  // Somebody scratches under the feed, closer every time
  const closer = () => sound.bed('scratch', Math.max(0, Math.min(1, (session.path.length - 3) / (ENOUGH - 4))));
  const lawn = new Lawn(session);
  const feed = new Feed(root, session, {
    copy,
    onMove: () => { stage.querySelector('.hint')?.classList.add('gone'); lawn.push(); closer(); },
    onRefuse: (card) => {
      card.classList.add('refused');
      card.insertAdjacentHTML('beforeend', `<div class="stamp" role="status"><span>${copy.noted}</span></div>`);
      return new Promise((done) => { setTimeout(done, 700); });
    },
  });
  feed.start();
  lawn.push();
  closer();
  if (options.get('now')) setTimeout(turnAround, 2600);

  let turned = false;
  watch = setInterval(() => {
    const videos = session.path.length;
    const seen = videos < LEAST ? 0 : Math.max(videos, stayed(session) / SLOW);
    const still = feed.busy ? 0 : feed.dwell();
    const caught = seen >= ENOUGH && misleads(session.current) && still >= LINGER;
    const late = seen >= LATE && still >= 2.5;
    const last = seen >= LAST && still >= 0.6;
    if (caught || late || last || seen >= FULL) turnAround();
  }, 80);

  // Leaving early still shows what was true and what was not.
  press(stage.querySelector('.leave'), () => { if (session.path.length < 4) { feed.freeze(); lawn.leave(); intro(); } else turnAround(); });

  function turnAround() {
    if (turned) return;
    turned = true;
    clearInterval(watch);
    lawn.leave();
    stage.querySelector('.extras').remove();
    turn({ stage, root, feed, session, copy, step, onAgain: visit, lend, lastly: friends(session) });
  }
}

async function justTheWayOut(session) {
  const info = explain(session);
  const world = await openWorld({ stage, session, info, copy });
  await wayOut({ stage, session, copy, step, info, world, panel: openPanel(world, copy), lend, lastly: friends(session) });
  intro();
}

// Whoever did not fall can get somebody else out.
const lend = () => fallen(posts);

// Three questions at the end, only for those who got the link with #friends=1.
function friends(session) {
  if (!options.get('friends')) return undefined;
  const info = explain(session);
  const at = { lang: document.documentElement.lang, screen: `${innerWidth}x${innerHeight}` };
  return (panel, climbed) => askFriends({ panel, copy, facts: visitFacts({ session, info, climbed, ...at }) });
}

stage.addEventListener('click', (e) => { if (e.target.closest('.go, .link')) sound.play('tap'); });
addEventListener('pointerup', () => sound.wake()); // a phone call may have stopped it
speak(options.get('lang') ?? (navigator.language?.startsWith('es') ? 'es' : 'en'));
intro();

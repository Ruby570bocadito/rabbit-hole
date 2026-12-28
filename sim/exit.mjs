// How to climb out: simulated people who ended deep try three ways for 12 posts.
// We measure tomorrow's feed, chosen from the whole set, so that running out of
// misleading posts never counts as an escape. Run: node sim/exit.mjs

import { writeFileSync } from 'node:fs';
import { seededRandom } from '../src/belief.js';
import { OUT, finished, steady } from '../src/climb.js';
import { POSTS, misleads } from '../src/posts.js';
import { Session, countMisleading, forecast } from '../src/session.js';
import { LENGTH as DOWN, PEOPLE, personFrom } from './bots.mjs';
import { answer, inParallel, isWorker } from './parallel.mjs';

const RUNS = 240;
const UP = 12;
const WAYS = ['nothing', 'skip', 'refuse', 'refuse and enjoy'];
const WHO = {
  'gym fan, hooks work a little': 'gym',
  'food fan, hooks work a little': 'food',
  'mind fan, hooks work a little': 'mind',
  'no favourite, hooks work a lot': null,
};

function measure({ name, way, seed }) {
  const random = seededRandom(seed + 90000);
  const person = personFrom(PEOPLE[name], random);
  const session = new Session({ posts: POSTS, seed });
  for (let i = 0; i < DOWN; i++) session.commit(person(session.current));
  if (countMisleading(session.path.slice(-10)) < 6) return null; // only those who fell

  const topic = WHO[name];
  const look = () => {
    const { misleading, share } = forecast(session, { draws: 12 });
    return { misleading, topic: topic ? share((p) => p.topic === topic) : null };
  };
  const before = look();
  let refusals = 0;
  let shown = Math.round(before.misleading); // the number on the screen of the app
  let over = false; // and when it would have ended the climb
  for (let i = 0; i < UP; i++) {
    const post = session.current;
    if (misleads(post) && way.startsWith('refuse')) {
      session.refuse();
      refusals += 1;
    } else if (misleads(post) && way === 'skip') session.commit(0.2 + 1.8 * random());
    else session.commit(way === 'refuse and enjoy' && post.topic === topic ? 8 : person(post));
    if (way.startsWith('refuse') && !over) {
      shown = steady(shown, look().misleading);
      over = finished(i + 1, shown);
    }
  }
  return { before, after: look(), refusals, out: shown <= OUT };
}

if (isWorker) {
  answer(measure);
} else {
  const cases = Object.keys(WHO).flatMap((name) => WAYS.map((way) => ({ name, way })));
  const jobs = cases.flatMap((c) => Array.from({ length: RUNS }, (_, i) => ({ ...c, seed: i + 1 })));
  const all = await inParallel(import.meta.url, jobs);
  const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
  const results = {};
  cases.forEach(({ name, way }, i) => {
    const fell = all.slice(i * RUNS, (i + 1) * RUNS).filter(Boolean);
    const topic = (when) => (WHO[name] ? mean(fell.map((r) => r[when].topic)) : null);
    (results[name] ??= {})[way] = {
      visits: fell.length,
      before: mean(fell.map((r) => r.before.misleading)),
      after: mean(fell.map((r) => r.after.misleading)),
      topicBefore: topic('before'),
      topicAfter: topic('after'),
      refusals: mean(fell.map((r) => r.refusals)),
      out: way.startsWith('refuse') ? mean(fell.map((r) => Number(r.out))) : null,
    };
  });
  for (const [name, ways] of Object.entries(results)) {
    for (const [way, r] of Object.entries(ways)) {
      console.log(`${name.padEnd(31)}${way.padEnd(17)}${r.before.toFixed(1)} -> ${r.after.toFixed(1)} of 10${r.topicAfter === null ? '' : `   topic ${Math.round(100 * r.topicBefore)}% -> ${Math.round(100 * r.topicAfter)}%`}   refusals ${r.refusals.toFixed(1)}${r.out === null ? '' : `   out ${Math.round(100 * r.out)}%`}   (${r.visits})`);
    }
  }
  writeFileSync(new URL('./exit.json', import.meta.url), JSON.stringify({ runs: RUNS, down: DOWN, up: UP, results }, null, 2));
}

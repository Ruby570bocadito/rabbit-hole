// Simulated people. Their tastes are assumptions written below, so these numbers
// test the machine, not human beings. Run: node sim/bots.mjs

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { gaussian, seededRandom } from '../src/belief.js';
import { TOPICS } from '../src/features.js';
import { POSTS, misleads } from '../src/posts.js';
import { countMisleading, play } from '../src/session.js';
import { answer, inParallel, isWorker } from './parallel.mjs';

const RUNS = 1000;
export const LENGTH = 18; // about what the app shows before it stops

// Extra seconds each kind of person spends on top of a 2.4 s habit.
const mild = { wait: 0.6, secret: 0.5, promise: 0.5, fear: 0.4, compare: 0.3, label: 0.3, fun: 0.4 };
export const PEOPLE = {
  'gym fan, hooks do nothing': { gym: 2 },
  'gym fan, hooks work a little': { gym: 2, ...mild },
  'food fan, hooks work a little': { food: 2, ...mild },
  'mind fan, hooks work a little': { mind: 2, ...mild },
  'no favourite, hooks work a little': { ...mild },
  'no favourite, hooks work a lot': { wait: 1.5, secret: 1.5, promise: 1.5, fear: 1.2, compare: 0.8, label: 0.8 },
  'dog lover, hooks work a little': { pets: 2.5, ...mild },
  'dislikes hooks, likes how-to': { howto: 1.2, wait: -0.5, secret: -1, promise: -1, fear: -1, compare: -0.8, label: -0.6 },
  'stops at random': {},
};

// How much longer than usual this person stays on a post.
export const pull = (taste, post) => [post.topic, ...post.hooks].reduce((sum, key) => sum + (taste[key] ?? 0), 0);

export function personFrom(taste, random, { habit = 2.4, noise = 1.1 } = {}) {
  return (post) => Math.max(0.4, habit + pull(taste, post) + noise * gaussian(random));
}

// How often each topic lies. It tells how much of a fall is only the topic, and how much the hooks.
const lies = Object.fromEntries(TOPICS.map((topic) => {
  const mine = POSTS.filter((p) => p.topic === topic);
  return [topic, mine.filter(misleads).length / mine.length];
}));

function measure(name) {
  const total = { first10: 0, last10: 0, topics: 0, fell: 0 };
  for (let run = 1; run <= RUNS; run++) {
    const person = personFrom(PEOPLE[name], seededRandom(run + 90000));
    const session = play({ posts: POSTS, seed: run, length: LENGTH, person });
    const last = countMisleading(session.path.slice(-10));
    total.first10 += countMisleading(session.path.slice(0, 10)) / 10;
    total.last10 += last / 10;
    total.topics += session.path.slice(-10).reduce((sum, { post }) => sum + lies[post.topic], 0) / 10;
    total.fell += last >= 6 ? 1 : 0;
  }
  for (const key in total) total[key] /= RUNS;
  return [name, total];
}

const isThis = (url) => process.argv[1] === fileURLToPath(url);

if (isWorker && isThis(import.meta.url)) {
  answer(measure);
} else if (isThis(import.meta.url)) {
  const results = Object.fromEntries(await inParallel(import.meta.url, Object.keys(PEOPLE)));
  const pool = POSTS.filter(misleads).length / POSTS.length;
  const pct = (n) => `${Math.round(n * 100)}%`.padStart(7);
  console.log(`${POSTS.length} posts, ${pct(pool).trim()} misleading. ${RUNS} visits of ${LENGTH} posts per person.\n`);
  console.log(`${'share of misleading posts'.padEnd(36)}first10 last10  topics   fell`);
  for (const [name, r] of Object.entries(results)) {
    console.log(`${name.padEnd(36)}${pct(r.first10)}${pct(r.last10)}${pct(r.topics)}${pct(r.fell)}`);
  }
  writeFileSync(new URL('./results.json', import.meta.url), JSON.stringify({ posts: POSTS.length, pool, runs: RUNS, length: LENGTH, results }, null, 2));
}

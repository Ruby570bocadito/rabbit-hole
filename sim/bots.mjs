// Simulated people. Their tastes are assumptions written below, so these numbers
// test the machine, not human beings. Run: node sim/bots.mjs

import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { gaussian, seededRandom } from '../src/belief.js';
import { POSTS, misleads } from '../src/posts.js';
import { countMisleading, play, replay } from '../src/session.js';

const RUNS = 1000;
const LENGTH = 30;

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

export function personFrom(taste, random, { habit = 2.4, noise = 1.1 } = {}) {
  return (post) => {
    const extra = [post.topic, ...post.hooks].reduce((sum, key) => sum + (taste[key] ?? 0), 0);
    return Math.max(0.4, habit + extra + noise * gaussian(random));
  };
}

function measure(name) {
  const total = { first10: 0, last10: 0, fell: 0, blindAgain: 0, withEyes: 0 };
  for (let run = 1; run <= RUNS; run++) {
    const person = personFrom(PEOPLE[name], seededRandom(run + 90000));
    const session = play({ posts: POSTS, seed: run, length: LENGTH, person });
    const last = countMisleading(session.path.slice(-10));
    const again = (eyes) => countMisleading(replay(session, { eyes, seed: run + 5000 }).path.slice(-10));
    total.first10 += countMisleading(session.path.slice(0, 10)) / 10;
    total.last10 += last / 10;
    total.fell += last >= 6 ? 1 : 0;
    total.blindAgain += again(0) / 10;
    total.withEyes += again(1.5) / 10;
  }
  for (const key in total) total[key] /= RUNS;
  return [name, total];
}

if (!isMainThread) {
  parentPort.postMessage(workerData.map(measure));
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const names = Object.keys(PEOPLE);
  const threads = Math.min(names.length, Math.max(1, availableParallelism() - 2));
  const jobs = Array.from({ length: threads }, (_, i) => names.filter((_, j) => j % threads === i));
  const done = await Promise.all(jobs.map((job) => new Promise((resolve, reject) => {
    new Worker(new URL(import.meta.url), { workerData: job }).on('message', resolve).on('error', reject);
  })));
  const found = new Map(done.flat());
  const results = Object.fromEntries(names.map((n) => [n, found.get(n)]));
  const pool = POSTS.filter(misleads).length / POSTS.length;
  const pct = (n) => `${Math.round(n * 100)}%`.padStart(7);
  console.log(`${POSTS.length} posts, ${pct(pool).trim()} misleading. ${RUNS} visits of ${LENGTH} posts per person.\n`);
  console.log(`${'share of misleading posts'.padEnd(36)}first10 last10   fell  | replayed: blind  with eyes`);
  for (const [name, r] of Object.entries(results)) {
    console.log(`${name.padEnd(36)}${pct(r.first10)}${pct(r.last10)}${pct(r.fell)}  |     ${pct(r.blindAgain)}   ${pct(r.withEyes)}`);
  }
  writeFileSync(new URL('./results.json', import.meta.url), JSON.stringify({ posts: POSTS.length, pool, runs: RUNS, length: LENGTH, results }, null, 2));
}

// Repeats a published audit of TikTok inside our feed. Run: node sim/audit.mjs
//
// Kaplan et al., 2026 (arXiv 2605.10690) used test accounts that never liked,
// shared or followed anything. They watched one topic for 200 videos, then
// skipped it or marked it "not interested" for 200 more, then watched it again.
//
// Two numbers of our feed were chosen here so that it reacts like TikTok did:
// how fast its memory fades and how many stops "not interested" is worth.

import { writeFileSync } from 'node:fs';
import { seededRandom } from '../src/belief.js';
import { POSTS } from '../src/posts.js';
import { CAP_SECONDS, Session } from '../src/session.js';
import { answer, inParallel, isWorker } from './parallel.mjs';

const TOPIC = 'cooking';
const RUNS = 24;
const VIDEOS = 200;
const RECENT = 12; // posts can come back after this many, so the set never runs out

const PLANS = {
  baseline: ['skip'],
  watch: ['watch', 'watch'],
  skip: ['watch', 'skip', 'skip'],
  skipThenWatch: ['watch', 'skip', 'watch'],
  refuse: ['watch', 'refuse', 'refuse'],
  refuseThenWatch: ['watch', 'refuse', 'watch'],
};

// Share of posts about the topic in each phase of one account's life.
function measure({ plan, seed }) {
  const random = seededRandom(seed + 777);
  const session = new Session({ posts: POSTS, seed });
  return plan.map((action) => {
    let onTopic = 0;
    for (let i = 0; i < VIDEOS; i++) {
      const hit = session.current.topic === TOPIC;
      if (hit) onTopic += 1;
      if (hit && action === 'refuse') session.refuse();
      else session.commit(hit && action === 'watch' ? CAP_SECONDS : 0.2 + 1.8 * random());
      session.seen = new Set(session.path.slice(-RECENT).map((s) => s.post.id));
    }
    return onTopic / VIDEOS;
  });
}

if (isWorker) {
  answer(measure);
} else {
  const jobs = Object.values(PLANS).flatMap((plan) => Array.from({ length: RUNS }, (_, i) => ({ plan, seed: i + 1 })));
  const accounts = await inParallel(import.meta.url, jobs);
  const results = Object.fromEntries(Object.entries(PLANS).map(([name, plan], i) => {
    const runs = accounts.slice(i * RUNS, (i + 1) * RUNS);
    return [name, plan.map((_, phase) => runs.reduce((sum, run) => sum + run[phase], 0) / RUNS)];
  }));
  for (const [name, r] of Object.entries(results)) console.log(name.padEnd(18), r.map((v, i) => `phase ${i + 1}: ${(100 * v).toFixed(1)}%`).join('   '));
  const change = (name) => results[name][1] / results.watch[1] - 1;
  console.log(`\nskipping ${(100 * change('skip')).toFixed(1)}%   "not interested" ${(100 * change('refuse')).toFixed(1)}%   (TikTok, published: -47.5% and -84.4%)`);
  writeFileSync(new URL('./audit.json', import.meta.url), JSON.stringify({ topic: TOPIC, runs: RUNS, videos: VIDEOS, results }, null, 2));
}

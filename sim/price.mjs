// What a feed would lose if it did not lie. Every lie of a simulated visit is swapped for a post
// on the same topic that does not mislead. We wrote the tastes of these people, so we know how
// long they would have stayed there. The app does not: it only has their stops to go by, and here
// we check what it says. Run: node sim/price.mjs

import { writeFileSync } from 'node:fs';
import { seededRandom } from '../src/belief.js';
import { POSTS } from '../src/posts.js';
import { CAP_SECONDS, play, stayed, withoutLies } from '../src/session.js';
import { LENGTH, PEOPLE, personFrom, pull } from './bots.mjs';
import { answer, inParallel, isWorker } from './parallel.mjs';

const RUNS = 1000;

function measure(name) {
  const taste = PEOPLE[name];
  return Array.from({ length: RUNS }, (_, i) => {
    const session = play({ posts: POSTS, seed: i + 1, length: LENGTH, person: personFrom(taste, seededRandom(i + 90001)) });
    const said = withoutLies(session);
    // The same moment and the same mood, with another post in front
    const really = { path: session.path.map((s, k) => {
      const { post } = said.path[k];
      return post === s.post ? s : { seconds: Math.min(CAP_SECONDS, Math.max(0.4, s.seconds + pull(taste, post) - pull(taste, s.post))) };
    }) };
    const topic = session.path.every((s, k) => s.post.topic === said.path[k].post.topic);
    return { lies: stayed(session), honest: stayed(really), app: stayed(said), topic };
  });
}

if (isWorker) {
  answer(measure);
} else {
  const names = Object.keys(PEOPLE);
  const all = await inParallel(import.meta.url, names);
  const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;
  const middle = (list) => [...list].sort((a, b) => a - b)[list.length >> 1];
  const miss = (visits) => middle(visits.map((v) => Math.abs(v.app - v.honest)));
  const results = Object.fromEntries(names.map((name, i) => {
    const [lies, honest, app] = ['lies', 'honest', 'app'].map((key) => mean(all[i].map((v) => v[key])));
    return [name, { lies, honest, lost: 1 - honest / lies, app: 1 - app / lies, off: miss(all[i]), topic: mean(all[i].map((v) => Number(v.topic))) }];
  }));
  const off = miss(all.flat());
  const pct = (n) => `${(n * 100).toFixed(1)}%`.padStart(7);
  for (const [name, r] of Object.entries(results)) console.log(`${name.padEnd(36)}${r.lies.toFixed(1)} s -> ${r.honest.toFixed(1)} s   it loses${pct(r.lost)}   the app says${pct(r.app)}   off by ${r.off.toFixed(1)} s   same topics${pct(r.topic)}`);
  console.log(`\nThe app is usually off by ${off.toFixed(1)} s`);
  writeFileSync(new URL('./price.json', import.meta.url), JSON.stringify({ runs: RUNS, length: LENGTH, off, results }, null, 2));
}

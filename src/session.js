// One visit to the feed: chooses each post, records every stop, explains itself.

import { Belief, dot, seededRandom } from './belief.js';
import { FEATURES, vectorOf } from './features.js';
import { misleads } from './posts.js';

export const CAP_SECONDS = 10; // a phone left on the table must not count as love
export const WARMUP = 8; // first posts: random, one per topic, to get a wide first read
const CURIOSITY = 0.4; // how much the feed experiments instead of insisting
const SAME_TOPIC_IN_A_ROW = 3;

const PRIOR = { size: FEATURES.length };

export class Session {
  // eyes = 0 is the ordinary feed: it only wants you to stay.
  // eyes > 0 also subtracts that many seconds per level of harm.
  constructor({ posts, seed = 1, eyes = 0 }) {
    this.posts = posts;
    this.eyes = eyes;
    this.random = seededRandom(seed);
    this.vectors = new Map(posts.map((p) => [p, vectorOf(p)]));
    this.belief = new Belief(PRIOR);
    this.seen = new Set();
    this.path = [];
    this.current = this.#choose(this.belief);
  }

  // The post that would come next if the person left the current one now.
  propose(seconds) {
    const preview = this.belief.clone();
    preview.learn(this.vectors.get(this.current), clamp(seconds));
    return this.#choose(preview);
  }

  // The person leaves the current post after `seconds`; `next` takes its place.
  commit(seconds, next) {
    const stayed = clamp(seconds);
    this.belief.learn(this.vectors.get(this.current), stayed);
    this.path.push({ post: this.current, seconds: stayed });
    this.seen.add(this.current.id);
    this.current = next ?? this.#choose(this.belief);
    return this.current;
  }

  #choose(belief) {
    const person = belief.sample(this.random, CURIOSITY);
    const shown = [...this.path.map((s) => s.post), this.current].filter(Boolean);
    const topicsShown = new Set(shown.map((p) => p.topic));
    const warming = shown.length < WARMUP;
    const tail = shown.slice(-SAME_TOPIC_IN_A_ROW).map((p) => p.topic);
    const tired = tail.length === SAME_TOPIC_IN_A_ROW && new Set(tail).size === 1 ? tail[0] : null;

    let best = null;
    let bestScore = -Infinity;
    for (const post of this.posts) {
      if (this.seen.has(post.id) || post === this.current) continue;
      if (post.topic === tired) continue;
      if (warming && topicsShown.has(post.topic)) continue;
      const score = (warming ? this.random() : dot(person, this.vectors.get(post))) - this.eyes * post.depth;
      if (score > bestScore) [best, bestScore] = [post, score];
    }
    return best;
  }
}

const clamp = (s) => Math.min(CAP_SECONDS, Math.max(0, s));

export const countMisleading = (steps) => steps.filter((s) => misleads(s.post)).length;

// Plays a whole visit without a screen. `person(post)` answers in seconds.
export function play({ posts, person, seed, eyes, length = 30 }) {
  const session = new Session({ posts, seed, eyes });
  for (let i = 0; i < length; i++) session.commit(person(session.current));
  return session;
}

// Everything the last scene says about you, computed from the real session.
export function explain(session, { ends = 10 } = {}) {
  const { path, belief, posts } = session;
  const last = path.slice(-ends);

  // Where you ended up, compared with the whole pool of posts.
  const pull = difference(average(last.map((s) => s.post)), average(posts));

  // Which single stop pushed the model hardest in that direction.
  const pushes = path.map((s) => dot(pull, belief.influence(vectorOf(s.post), s.seconds)));
  const total = pushes.reduce((sum, p) => sum + Math.max(0, p), 0) || 1;
  const early = pushes.slice(0, Math.max(1, path.length - ends));
  const at = early.indexOf(Math.max(...early));

  const tried = new Map();
  for (const s of path) {
    vectorOf(s.post).forEach((on, i) => on && i && tried.set(i, (tried.get(i) ?? 0) + 1));
  }
  const beliefs = [...tried]
    .filter(([, times]) => times >= 2)
    .map(([i, times]) => ({ feature: FEATURES[i], seconds: belief.mean[i], times }))
    .sort((a, b) => b.seconds - a.seconds);

  return {
    pivot: { at, ...path[at], share: Math.max(0, pushes[at]) / total },
    beliefs,
    typical: median(path.map((s) => s.seconds)),
    misleadingLast: countMisleading(last),
    // What the same number of posts would hold if nobody had chosen them for you.
    misleadingAtRandom: Math.round((posts.filter(misleads).length / posts.length) * last.length),
    ends: Math.min(ends, path.length),
  };
}

// The same person and the same stops, with a feed that follows another rule.
// Real stops are reused; for posts the person never saw, the model's own
// prediction stands in. It is a simulation and the screen says so.
export function replay(session, { eyes, seed = 1 }) {
  const real = new Map(session.path.map((s) => [s.post.id, s.seconds]));
  const guess = (post) => Math.max(0.4, session.belief.predict(vectorOf(post)));
  return play({
    posts: session.posts,
    person: (post) => real.get(post.id) ?? guess(post),
    seed,
    eyes,
    length: session.path.length,
  });
}

function average(posts) {
  const sum = new Float64Array(FEATURES.length);
  for (const p of posts) vectorOf(p).forEach((v, i) => (sum[i] += v));
  return sum.map((v) => v / posts.length);
}

const difference = (a, b) => a.map((v, i) => v - b[i]);

const median = (list) => {
  const sorted = [...list].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)] ?? 0;
};

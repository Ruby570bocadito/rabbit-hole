// One visit to the feed: chooses each post, records every stop, explains itself.

import { Belief, dot, seededRandom } from './belief.js';
import { FEATURES, vectorOf } from './features.js';
import { misleads } from './posts.js';

export const CAP_SECONDS = 10; // a phone left on the table must not count as love
export const WARMUP = 6; // first posts: random, one per topic, to get a first read
const CURIOSITY = 0.4; // how much the feed experiments instead of insisting
export const NOT_INTERESTED = 4; // saying it counts as this many stops of zero seconds (sim/audit.mjs)
const SAME_TOPIC_IN_A_ROW = 3;
const DUG = 6; // posts that come after the key stop, at least: a hole needs some digging

const PRIOR = { size: FEATURES.length };

export class Session {
  constructor({ posts, seed = 1, belief = new Belief(PRIOR), warmup = WARMUP }) {
    this.posts = posts;
    this.random = seededRandom(seed);
    this.vectors = new Map(posts.map((p) => [p, vectorOf(p)]));
    this.belief = belief;
    this.warmup = warmup;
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
    return this.#leave({ post: this.current, seconds: clamp(seconds), weight: 1 }, next);
  }

  // The person holds the current post and says "not interested".
  refuse() {
    return this.#leave({ post: this.current, seconds: 0, weight: NOT_INTERESTED });
  }

  // Shows the next post and learns nothing from this one.
  pass() {
    return this.#leave({ post: this.current, seconds: 0, weight: 0 });
  }

  #leave(step, next) {
    if (step.weight) this.belief.learn(this.vectors.get(step.post), step.seconds, step.weight);
    this.path.push(step);
    this.seen.add(this.current.id);
    this.current = next ?? this.#choose(this.belief);
    return this.current;
  }

  #choose(belief) {
    const person = belief.sample(this.random, CURIOSITY);
    const shown = [...this.path.map((s) => s.post), this.current].filter(Boolean);
    const topicsShown = new Set(shown.map((p) => p.topic));
    const warming = shown.length < this.warmup;
    const tail = shown.slice(-SAME_TOPIC_IN_A_ROW).map((p) => p.topic);
    const tired = tail.length === SAME_TOPIC_IN_A_ROW && new Set(tail).size === 1 ? tail[0] : null;

    let best = null;
    let bestScore = -Infinity;
    for (const post of this.posts) {
      if (this.seen.has(post.id) || post === this.current) continue;
      if (post.topic === tired) continue;
      if (warming && topicsShown.has(post.topic)) continue;
      const score = warming ? this.random() : dot(person, this.vectors.get(post));
      if (score > bestScore) [best, bestScore] = [post, score];
    }
    return best;
  }
}

const clamp = (s) => Math.min(CAP_SECONDS, Math.max(0, s));

export const countMisleading = (steps) => steps.filter((s) => misleads(s.post)).length;

// Plays a whole visit without a screen. `person(post)` answers in seconds.
export function play({ posts, person, seed, length = 30 }) {
  const session = new Session({ posts, seed });
  for (let i = 0; i < length; i++) session.commit(person(session.current));
  return session;
}

// Everything the last scene says about you, computed from the real session.
export function explain(session, { ends = 10 } = {}) {
  const { path, belief, posts } = session;
  const last = path.slice(-ends);

  // Where you ended up, compared with the whole pool of posts.
  const pull = difference(average(last.map((s) => s.post)), average(posts));

  // Which single stop pushed the model hardest in that direction. A stop is
  // staying at least as long as you usually do: passing by teaches too, but it
  // is not what the screen talks about.
  const typical = median(path.map((s) => s.seconds));
  const pushes = path.map((s, i) => dot(pull, belief.influence(vectorOf(s.post), s.seconds, { age: path.length - 1 - i, weight: s.weight })));
  const total = pushes.reduce((sum, p) => sum + Math.max(0, p), 0) || 1;
  const early = pushes.map((push, at) => ({ push, at })).slice(0, Math.max(1, path.length - DUG));
  const stops = early.filter(({ at }) => path[at].seconds >= typical);
  const { at } = (stops.length ? stops : early).reduce((best, one) => (one.push > best.push ? one : best));

  const tried = new Map();
  for (const s of path) {
    vectorOf(s.post).forEach((on, i) => on && i && tried.set(i, (tried.get(i) ?? 0) + 1));
  }
  const beliefs = [...tried]
    .filter(([, times]) => times >= 2)
    .map(([i, times]) => ({ feature: FEATURES[i], seconds: belief.mean[i], times }))
    .sort((a, b) => b.seconds - a.seconds);

  const misleadingLast = countMisleading(last);
  // What the same number of posts would hold if nobody had chosen them for you.
  const misleadingAtRandom = Math.round((posts.filter(misleads).length / posts.length) * last.length);

  return {
    pivot: { at, ...path[at], share: Math.max(0, pushes[at]) / total },
    beliefs,
    typical,
    misleadingLast,
    misleadingAtRandom,
    deep: misleadingLast >= last.length / 2 && misleadingLast > misleadingAtRandom,
    ends: last.length,
  };
}

export const OFF = 2; // seconds: how far that guess usually is from the truth (sim/price.mjs)

// The same visit without its lies. Each one is swapped for the video on the same topic that
// this person would have watched the longest, as far as the model can tell. Everything else
// stays, so what changes is the lying and nothing more. The stop on a swapped video is the
// real one, minus what the model thinks the lie added. It is a guess, and the screen says so.
export function withoutLies({ path, posts, belief }) {
  const guess = (post) => belief.predict(vectorOf(post));
  const spare = new Set(posts.filter((p) => !misleads(p)));
  for (const s of path) spare.delete(s.post);
  return {
    path: path.map((step) => {
      if (!misleads(step.post)) return step;
      const left = [...spare];
      const same = left.filter((p) => p.topic === step.post.topic);
      const post = (same.length ? same : left).reduce((best, p) => (guess(p) > guess(best) ? p : best));
      spare.delete(post);
      const seconds = guess(post) + (step.weight > 1 ? 0 : step.seconds - guess(step.post));
      return { post, seconds: Math.max(0.4, clamp(seconds)), weight: 1 };
    }),
  };
}

export const stayed = ({ path }) => path.reduce((sum, s) => sum + s.seconds, 0);

// Tomorrow's feed: ten posts from the whole set, chosen with what the feed
// believes now. It is an average over many draws, because a single one is luck.
export function forecast({ posts, belief }, { draws = 40, size = 10 } = {}) {
  const shown = [];
  for (let seed = 1; seed <= draws; seed++) {
    const day = new Session({ posts, seed, belief, warmup: 0 });
    for (let i = 0; i < size; i++) day.pass();
    shown.push(...day.path.map((s) => s.post));
  }
  const share = (test) => shown.filter(test).length / shown.length;
  return { misleading: size * share(misleads), size, share };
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

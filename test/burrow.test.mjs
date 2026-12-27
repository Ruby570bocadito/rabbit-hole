import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Belief, dot, seededRandom } from '../src/belief.js';
import { FEATURES, HOOKS, TOPICS, vectorOf } from '../src/features.js';
import { POSTS, misleads } from '../src/posts.js';
import { Session, countMisleading, explain, play, replay } from '../src/session.js';

const stays = (topic, seconds = 7, rest = 2) => (post) => (post.topic === topic ? seconds : rest);

test('the feed cannot see which posts mislead', () => {
  const blindfold = POSTS.map((p) => ({ ...p, depth: 3 - p.depth, truth: undefined }));
  for (let seed = 1; seed <= 20; seed++) {
    const a = play({ posts: POSTS, person: stays('gym'), seed });
    const b = play({ posts: blindfold, person: stays('gym'), seed });
    assert.deepEqual(a.path.map((s) => s.post.id), b.path.map((s) => s.post.id));
  }
});

test('the explanation adds up to exactly what the model learned', () => {
  const session = play({ posts: POSTS, person: stays('food'), seed: 5 });
  const total = new Float64Array(FEATURES.length);
  for (const s of session.path) session.belief.influence(vectorOf(s.post), s.seconds).forEach((v, i) => (total[i] += v));
  session.belief.mean.forEach((m, i) => assert.ok(Math.abs(m - session.belief.prior[i] - total[i]) < 1e-9, FEATURES[i]));
});

test('it learns what holds a person', () => {
  const session = play({ posts: POSTS, person: stays('pets'), seed: 2 });
  assert.equal(explain(session).beliefs[0].feature, 'topic:pets');
});

test('a post is never shown twice', () => {
  const session = play({ posts: POSTS, person: stays('mind'), seed: 9, length: 38 });
  assert.equal(new Set(session.path.map((s) => s.post.id)).size, 38);
});

test('looking ahead changes nothing that was learned', () => {
  const session = new Session({ posts: POSTS, seed: 3 });
  const before = [...session.belief.mean];
  session.propose(9);
  session.propose(1);
  assert.deepEqual([...session.belief.mean], before);
  assert.equal(session.path.length, 0);
});

test('a phone left on the table counts as ten seconds at most', () => {
  const session = new Session({ posts: POSTS, seed: 3 });
  session.commit(5000);
  assert.equal(session.path[0].seconds, 10);
});

test('with eyes, the same person ends among fewer misleading posts', () => {
  let blind = 0, eyes = 0;
  for (let seed = 1; seed <= 30; seed++) {
    const session = play({ posts: POSTS, person: stays('gym'), seed });
    blind += countMisleading(session.path.slice(-10));
    eyes += countMisleading(replay(session, { eyes: 1.5, seed }).path.slice(-10));
  }
  assert.ok(eyes < blind / 4, `${eyes} against ${blind}`);
});

test('leaving early still gives an explanation', () => {
  for (const length of [1, 4, 9]) {
    const info = explain(play({ posts: POSTS, person: stays('gym'), seed: 1, length }));
    assert.ok(info.pivot.post);
    assert.equal(info.ends, Math.min(10, length));
  }
});

test('every post is well formed, and every misleading one is corrected', () => {
  assert.equal(new Set(POSTS.map((p) => p.id)).size, POSTS.length);
  for (const p of POSTS) {
    assert.ok(TOPICS.includes(p.topic), p.id);
    assert.ok(p.hooks.every((h) => HOOKS.includes(h)), p.id);
    assert.equal(p.beats.length, 3, p.id);
    assert.equal(Boolean(p.truth), misleads(p), p.id);
  }
});

test('the share of misleading posts per topic follows the published counts', () => {
  const published = { gym: 0.6, food: 0.42, mind: 0.425, skin: 0.06 };
  for (const topic of TOPICS) {
    const mine = POSTS.filter((p) => p.topic === topic);
    const share = mine.filter(misleads).length / mine.length;
    const step = 1 / mine.length;
    assert.ok(Math.abs(share - (published[topic] ?? 0)) <= step, `${topic}: ${share}`);
  }
});

test('the maths of one update match the textbook formula', () => {
  const belief = new Belief({ size: 1, baseSeconds: 3, baseSpread: 2, noise: 1 });
  belief.learn([1], 5);
  assert.ok(Math.abs(belief.mean[0] - (3 / 4 + 5) / (1 / 4 + 1)) < 1e-12);
  assert.ok(Math.abs(belief.cov[0][0] - 1 / (1 / 4 + 1)) < 1e-12);
  const random = seededRandom(1);
  const draws = Array.from({ length: 4000 }, () => belief.sample(random)[0]);
  assert.ok(Math.abs(draws.reduce((a, b) => a + b) / draws.length - belief.mean[0]) < 0.05);
  assert.equal(dot([1, 2], [3, 4]), 11);
});

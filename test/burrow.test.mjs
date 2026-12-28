import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { Belief, dot, seededRandom } from '../src/belief.js';
import { FEATURES, HOOKS, TOPICS, vectorOf } from '../src/features.js';
import { POSTS, misleads } from '../src/posts.js';
import { SOURCES, STUDIES } from '../src/sources.js';
import { Session, countMisleading, explain, forecast, play, withoutLies } from '../src/session.js';
import { OUT, finished, outcome, steady, tomorrow } from '../src/climb.js';
import { levelY, plot } from '../src/plot.js';
import { en, es } from '../src/copy.js';
import { VERSION, line, read, visitFacts } from '../src/friends.js';
import { fallen } from '../src/rehearse.js';
import { EN, inWords } from '../src/posts.en.js';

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
  session.refuse(); // a stop that weighs more must add up too
  session.path.forEach((s, at) => session.belief
    .influence(vectorOf(s.post), s.seconds, { age: session.path.length - 1 - at, weight: s.weight })
    .forEach((v, i) => (total[i] += v)));
  session.belief.mean.forEach((m, i) => assert.ok(Math.abs(m - session.belief.prior[i] - total[i]) < 1e-9, FEATURES[i]));
});

test('it learns what holds a person', () => {
  const session = play({ posts: POSTS, person: stays('pets'), seed: 2 });
  assert.equal(explain(session).beliefs[0].feature, 'topic:pets');
});

test('a post is never shown twice', () => {
  const session = play({ posts: POSTS, person: stays('mind'), seed: 9, length: 44 });
  assert.equal(new Set(session.path.map((s) => s.post.id)).size, 44);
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

test('without lies, only the lies change: same topics, same other stops, nothing repeated', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const session = play({ posts: POSTS, person: stays(['gym', 'food', 'mind'][seed % 3]), seed, length: 18 });
    const { path } = withoutLies(session);
    assert.equal(path.length, 18);
    assert.equal(countMisleading(path), 0);
    assert.equal(new Set(path.map((s) => s.post.id)).size, 18);
    path.forEach((s, i) => {
      const was = session.path[i];
      assert.equal(s.post.topic, was.post.topic);
      if (!misleads(was.post)) assert.equal(s, was);
      assert.ok(s.seconds >= 0.4 && s.seconds <= 10);
    });
  }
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
    assert.ok(p.beats[0].length <= 42 && p.beats.every((b) => b.length <= 44), `${p.id}: long line`);
    assert.ok((p.truth ?? '').length <= 96, `${p.id}: long correction`);
    assert.equal(Boolean(p.truth), misleads(p), p.id);
  }
});

// These corrections only explain the trick. They say nothing about health, so they need no source.
const TRICK_ONLY = ['gym-15', 'gym-16', 'gym-19', 'gym-22', 'gym-23', 'food-21', 'food-25', 'food-28', 'food-30', 'mind-20', 'mind-21', 'mind-22'];

test('every other correction names its sources, and no source is left over', () => {
  const used = new Set();
  for (const p of POSTS) {
    assert.equal(p.sources.length === 0, !misleads(p) || TRICK_ONLY.includes(p.id), p.id);
    for (const id of p.sources) assert.ok(SOURCES[id], `${p.id}: ${id}`);
    p.sources.forEach((id) => used.add(id));
  }
  assert.deepEqual([...used].sort(), Object.keys(SOURCES).sort());
  for (const { url } of Object.values(SOURCES)) assert.equal(new URL(url).protocol, 'https:');
});

test('the notes in the app name studies that exist', () => {
  for (const copy of [en, es]) {
    const named = [...Object.values(copy.facts.real).flatMap(([, ids]) => ids), ...[copy.proof, copy.real.works].flatMap(({ list }) => list.flatMap(([, , ids]) => ids))];
    for (const id of named) assert.ok(STUDIES[id], id);
  }
  assert.ok(Object.values(STUDIES).every(({ url, check }) => new URL(url).protocol === 'https:' && check instanceof RegExp));
  assert.ok(!Object.keys(STUDIES).some((id) => SOURCES[id]));
});

test('the drawing does not lie: a chamber is as deep as its share of misleading posts', async () => {
  const miss = [];
  for (const like of ['gym', 'food', 'mind', 'pets']) {
    for (let seed = 1; seed <= 5; seed++) {
      const random = seededRandom(seed);
      const { path } = play({ posts: POSTS, person: (p) => stays(like, 5)(p) + random() * 2, seed, length: 15 + 2 * seed });
      const { points, scale } = await plot(path);
      for (const p of points) miss.push(Math.abs((p.y - levelY(0, scale)) / scale - p.share));
    }
  }
  miss.sort((a, b) => a - b);
  assert.ok(miss[miss.length >> 1] < 0.03, `usually ${miss[miss.length >> 1]}`);
  assert.ok(miss[Math.floor(miss.length * 0.9)] < 0.16, `nine of ten within ${miss[Math.floor(miss.length * 0.9)]}`);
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

test('the memory fades: a new habit beats an older and longer one', () => {
  const after = (memory) => {
    const belief = new Belief({ size: 2, memory });
    for (let i = 0; i < 200; i++) belief.learn([1, 1], 9);
    for (let i = 0; i < 60; i++) belief.learn([1, 1], 1);
    return belief.predict([1, 1]);
  };
  assert.ok(after(1) > 6, 'without fading, the old habit still wins');
  assert.ok(after(0.97) < 3, 'with fading, the feed has let go');
});

test('looking at tomorrow teaches the feed nothing', () => {
  const session = play({ posts: POSTS, person: stays('gym'), seed: 4, length: 18 });
  const [mean, seen, current] = [[...session.belief.mean], session.seen.size, session.current];
  const { misleading, size, share } = forecast(session);
  assert.ok(misleading >= 0 && misleading <= size);
  assert.ok(share((p) => p.topic === 'gym') > 0.5);
  assert.deepEqual([[...session.belief.mean], session.seen.size, session.current], [mean, seen, current]);
});

test('saying "not interested" to what misleads empties tomorrow of it', () => {
  const climb = (refuses) => {
    const session = play({ posts: POSTS, person: stays('gym'), seed: 4, length: 18 });
    for (let i = 0; i < 12; i++) {
      if (refuses && misleads(session.current)) session.refuse();
      else session.commit(stays('gym')(session.current));
    }
    return forecast(session).misleading;
  };
  assert.ok(climb(true) < climb(false) - 2);
});

test('the number on the way out moves only when the forecast has clearly moved', () => {
  assert.deepEqual([6.5, 7.5, 6.3, 7.7, 2.2].map((forecasted) => steady(7, forecasted)), [7, 7, 6, 8, 2]);
});

test('the climb never flatters: it is over at 12 posts, and says what happened', () => {
  assert.equal(finished(5, 0), false, 'too soon, even if it looks solved');
  assert.equal(finished(6, OUT), true);
  assert.equal(finished(11, OUT + 1), false);
  assert.equal(finished(12, 9), true, 'it stops anyway');
  assert.deepEqual([outcome(7, 3), outcome(7, 5), outcome(7, 6), outcome(5, 7)], ['free', 'higher', 'stuck', 'stuck']);
});

test('following the advice gets most people out, and passing by does not', () => {
  const climbOut = (like, seed, advice) => {
    const session = play({ posts: POSTS, person: stays(like), seed, length: 18 });
    let now = tomorrow(session);
    for (let n = 0; !finished(n, now); n++) {
      const post = session.current;
      if (advice && misleads(post)) session.refuse();
      else session.commit(misleads(post) ? 1 : advice && post.topic === like ? 7 : stays(like)(post));
      now = tomorrow(session);
    }
    return now <= OUT;
  };
  const cases = ['gym', 'food', 'mind'].flatMap((like) => [1, 2].map((seed) => [like, seed]));
  const free = (advice) => cases.filter(([like, seed]) => climbOut(like, seed, advice)).length;
  assert.ok(free(true) >= 5, 'at least five of six');
  assert.ok(free(false) < free(true));
});

test('every post exists in English, short enough and with its correction', () => {
  assert.deepEqual(Object.keys(EN).sort(), POSTS.map((p) => p.id).sort());
  for (const p of inWords(POSTS, EN)) {
    assert.equal(p.beats.length, 3, p.id);
    assert.ok(p.beats[0].length <= 42, `${p.id}: long title`);
    assert.ok(p.beats.every((b) => b.length <= 44), `${p.id}: long line`);
    assert.equal(Boolean(p.truth), misleads(p), `${p.id}: correction`);
    assert.ok((p.truth ?? '').length <= 96, `${p.id}: long correction`);
    assert.ok(!/[¿¡ñáéíóú«»]/i.test([p.name, ...p.beats, p.truth].join(' ')), `${p.id}: still in Spanish`);
  }
});

test('the feed behaves the same in both languages', () => {
  const ids = (posts) => play({ posts, person: stays('gym'), seed: 9 }).path.map((s) => s.post.id);
  assert.deepEqual(ids(inWords(POSTS, EN)), ids(POSTS));
});

test('both languages say the same things, and none is missing', () => {
  const shape = (value) => {
    if (typeof value === 'function') return `function/${value.length}`;
    if (Array.isArray(value)) return value.map(shape);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)]));
    return typeof value;
  };
  assert.deepEqual(shape(en), shape(es));
  assert.equal(en.mole(3).length, es.mole(3).length);
  for (const f of FEATURES.slice(1)) assert.ok(es.features[f] && en.features[f], f);
});

test('the key stop is a real stop: never shorter than what is usual for that person', () => {
  for (const like of ['gym', 'food', 'mind']) {
    for (let seed = 1; seed <= 25; seed++) {
      const random = seededRandom(seed);
      const session = play({ posts: POSTS, person: (p) => stays(like)(p) + random() * 2, seed, length: 18 });
      const { pivot, typical } = explain(session);
      assert.ok(pivot.seconds >= typical, `${like} ${seed}: ${pivot.seconds} of ${typical}`);
      assert.ok(pivot.at < 12, 'at least six posts come after it');
    }
  }
});

test('the line people send back can be read again, and says nothing about who they are', () => {
  const session = play({ posts: POSTS, person: stays('gym'), seed: 8, length: 26 });
  const info = explain(session);
  const climbed = { from: 20, before: 6, after: 2, posts: 7, caught: 3, misleading: 4 };
  const facts = visitFacts({ session, info, climbed, lang: 'es', screen: '390x844' });
  const said = { chose: 'stops', knew: 'no', share: 'yes' };
  const [back] = read(`hola!! ${line({ ...facts, ...said })}\nadios`);
  assert.deepEqual(back, Object.fromEntries(Object.entries({ ...facts, ...said }).map(([k, v]) => [k, String(v)])));
  assert.deepEqual(Object.keys(back), ['v', 'lang', 'screen', 'posts', 'random', 'last', 'stop', 'refused', 'before', 'after', 'caught', 'climb', 'chose', 'knew', 'share']);
  assert.equal(JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version, VERSION);
});

test('whoever did not fall can get somebody else out', () => {
  const session = fallen(POSTS);
  assert.equal(explain(session).misleadingLast, 8);
  assert.ok(tomorrow(session) > OUT + 2);
  assert.ok(misleads(session.current), 'the first thing they see there is a lie to refuse');
  const facts = visitFacts({ session: play({ posts: POSTS, person: stays('pets'), seed: 1, length: 17 }), info: explain(session), climbed: { from: 17, posts: 6, lent: true, before: 7, after: 3, caught: 3, misleading: 3 } });
  assert.deepEqual([facts.posts, facts.climb, facts.lent], [17, 6, 1]);
});

test('nothing in the code can send or store anything', () => {
  const src = new URL('../src/', import.meta.url);
  const files = readdirSync(src).filter((f) => f.endsWith('.js'));
  assert.ok(files.length > 10);
  for (const file of files) {
    const code = readFileSync(new URL(file, src), 'utf8');
    assert.doesNotMatch(code, /\b(fetch|XMLHttpRequest|WebSocket|EventSource|RTCPeerConnection|sendBeacon|localStorage|sessionStorage|indexedDB|cookie)\b/, file);
  }
});

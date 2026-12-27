// The numbers people read in docs/evidence.md are the ones the simulation saved.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { POSTS, misleads } from '../src/posts.js';

const doc = readFileSync(new URL('../docs/evidence.md', import.meta.url), 'utf8');
const { results, pool } = JSON.parse(readFileSync(new URL('../sim/results.json', import.meta.url), 'utf8'));
const percent = (x) => `${Math.round(x * 100)}%`;

test('the simulation table matches the saved run', () => {
  const rows = doc.split('\n').filter((l) => /^\|.*%.*\|.*%.*\|.*%.*\|$/.test(l)).map((l) => l.split('|').slice(2, 5).map((c) => c.trim()));
  const saved = Object.values(results).map((r) => [percent(r.first10), percent(r.last10), percent(r.fell)]);
  assert.deepEqual(rows, saved);
});

test('the share of the whole set matches', () => {
  assert.ok(doc.includes(`close to the ${percent(pool)} of the whole set`));
});

test('the posts per topic match', () => {
  for (const [topic, name] of [['gym', 'Gym'], ['food', 'Food'], ['mind', 'Mind'], ['skin', 'Skin']]) {
    const all = POSTS.filter((p) => p.topic === topic);
    assert.ok(doc.includes(`| ${name} | ${all.filter(misleads).length} of ${all.length} `), name);
  }
});

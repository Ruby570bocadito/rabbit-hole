// The numbers people read in docs/evidence.md are the ones the simulation saved.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { POSTS, misleads } from '../src/posts.js';
import { en, es } from '../src/copy.js';
import { OFF } from '../src/session.js';
import { SOURCES } from '../src/sources.js';
import { table } from '../tools/corrections-table.mjs';

const doc = readFileSync(new URL('../docs/evidence.md', import.meta.url), 'utf8');
const saved = (name) => JSON.parse(readFileSync(new URL(`../sim/${name}.json`, import.meta.url), 'utf8'));
const { results, pool } = saved('results');
const percent = (x) => `${Math.round(x * 100)}%`;

const cells = (from, to) => doc.slice(doc.indexOf(from), doc.indexOf(to)).split('\n').filter((l) => l.startsWith('| ')).slice(1).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));

test('the simulation table matches the saved run', () => {
  const rows = cells('| Simulated person | First 10', 'So the feed does not').map((r) => r.slice(1));
  assert.deepEqual(rows, Object.values(results).map((r) => [percent(r.first10), percent(r.last10), percent(r.topics), percent(r.fell)]));
});

test('the audit table matches the saved run', () => {
  const { baseline, watch, skip, refuse } = saved('audit').results;
  const change = (r) => `${((r[1] / watch[1] - 1) * 100).toFixed(1)}%`.replace('-', '−');
  const ours = cells('| What the account does', 'Our first version').map((r) => r[2]);
  assert.deepEqual(ours, [`${(baseline[0] * 100).toFixed(1)}%`, `${(watch[0] * 100).toFixed(1)}%`, change(skip), change(refuse)]);
});

test('the share of people who get out matches the saved run', () => {
  const ways = Object.values(saved('exit').results);
  const range = (list) => `${percent(Math.min(...list))} to ${percent(Math.max(...list))}`;
  const flat = doc.replace(/\s+/g, ' ');
  assert.ok(flat.includes(`In simulation, ${range(ways.map((w) => w.refuse.out))} get out by marking what misleads.`));
  assert.ok(flat.includes(`get out ${range(ways.filter((w) => w.refuse.topicAfter !== null).map((w) => w['refuse and enjoy'].out))} of the time`));
});

test('the climbing table matches the saved run', () => {
  const rows = cells('| Simulated person | Before', 'About three').map((r) => r.slice(1));
  const wanted = Object.values(saved('exit').results).map((w) => [
    w.nothing.before, w.nothing.after, w.skip.after, w.refuse.after, w.refuse.topicAfter === null ? 'no topic' : w['refuse and enjoy'].after,
  ].map((v) => (typeof v === 'number' ? v.toFixed(1) : v)));
  assert.deepEqual(rows, wanted);
});

test('the price of not lying matches the saved run', () => {
  const { off, results: price } = saved('price');
  const rows = cells('| Simulated person | With lies', 'So lying is worth').map((r) => r.slice(1));
  const all = Object.values(price);
  const loss = (x) => percent(x).replace(/^-0%/, '0%').replace('-', '−');
  assert.deepEqual(rows, all.map((r) => [`${Math.round(r.lies)} s`, `${Math.round(r.honest)} s`, loss(r.lost), loss(r.app), `${r.off.toFixed(1)} s`]));
  const risky = all.slice(1, 4).map((r) => r.lost);
  assert.ok(doc.replace(/\s+/g, ' ').includes(`So lying is worth ${percent(Math.min(...risky))} to ${percent(Math.max(...risky))} of the time of somebody with a risky favourite topic, and ${percent(all[5].lost)} with somebody who falls for every hook`));
  assert.equal(OFF, Math.round(off), 'the error that the app admits');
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

test('the counts of corrections and sources match', () => {
  const wrong = POSTS.filter(misleads);
  const sourced = wrong.filter((p) => p.sources.length).length;
  assert.ok(doc.includes(`${sourced} of our ${wrong.length} corrections say something about health`));
  assert.ok(doc.includes(`The other ${wrong.length - sourced} only`));
  assert.ok(doc.includes(`opens all ${Object.keys(SOURCES).length} sources`));
  for (const copy of [en, es]) assert.match(copy.proof.list[0][1], new RegExp(`${wrong.length} correc.* ${Object.keys(SOURCES).length} `));
});

test('what the readme measures matches the saved runs', () => {
  const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8').replace(/\s+/g, ' ');
  const people = Object.values(results);
  const [gym] = Object.values(saved('exit').results);
  const { watch, skip, refuse } = saved('audit').results;
  const change = (r) => `${((r[1] / watch[1] - 1) * 100).toFixed(1)}%`.replace('-', '−');
  for (const text of [
    `Skipping a topic: ${change(skip)}. "Not interested": ${change(refuse)}`,
    `${percent(people[1].fell)} of those who like the gym end deep | ${percent(people[8].fell)} of those who stop at random`,
    `${percent(people[1].last10)} of the last videos lie to those who like the gym | ${percent(people[1].topics)} if it picked at random inside the same topics`,
    `from ${gym.refuse.before.toFixed(1)} of 10 to ${gym.refuse.after.toFixed(1)}. Staying on the good ones too: ${gym['refuse and enjoy'].after.toFixed(1)} | Doing nothing: ${gym.nothing.after.toFixed(1)}. Skipping: ${gym.skip.after.toFixed(1)}`,
  ]) assert.ok(readme.includes(text), text);
});

test('the table of corrections is up to date', () => {
  assert.equal(readFileSync(new URL('../docs/corrections.md', import.meta.url), 'utf8'), table());
});

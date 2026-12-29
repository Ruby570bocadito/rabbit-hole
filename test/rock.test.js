// The promise of the whole thing: the rock goes through the same rule as you, and all it does is nothing.

import assert from 'node:assert/strict';
import { count } from '../experiment/friends.mjs';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { part } from '../experiment/rock.mjs';
import { en } from '../src/copy.en.js';
import { es } from '../src/copy.es.js';
import { ROCKS, RULES, STONE } from '../src/rules.js';
import { SOURCES } from '../src/sources.js';
import { TESTS } from '../src/tests.js';

const LANGUAGES = { en, es };

const PEOPLE = {
  flowers: [{ moves: 0 }, { moves: 1 }],
  fingers: [0, 1, 2, 3, 4, 5].map((down) => ({ down })),
  letter: [1, 5].map((fits) => ({ fits })),
  flies: [{ right: false }, { right: true }],
  colours: [0, 1, 2].map((seen) => ({ seen })),
  find: [0, 2, 3].map((found) => ({ found })),
  dots: [null, 0, 1, 2, 3].map((gone) => ({ gone })),
  yawn: [{ caught: false }, { caught: true }],
  breath: [{ held: 3.2 }, { held: 10 }],
};

test('every game has a rule, and the rule always ends in a paper', () => {
  for (const copy of Object.values(LANGUAGES)) {
    assert.deepEqual([...copy.menu.order].sort(), Object.keys(RULES).sort());
    for (const id of copy.menu.order) for (const who of [STONE, ...PEOPLE[id]]) assert.equal(copy.tests[id].papers[RULES[id](who)]?.length, 2, `${id} says nothing about ${JSON.stringify(who)}`);
  }
});

test('the rules are the words of the tests', () => {
  assert.deepEqual([0, 1].map((moves) => RULES.flowers({ moves })), ['none', 'much']);
  assert.deepEqual([0, 1, 2, 3].map((gone) => RULES.dots({ gone })), ['maybe', 'maybe', 'maybe', 'free']);
  assert.deepEqual([3, 9.9, 10, Infinity].map((held) => RULES.breath({ held })), ['bad', 'bad', 'fine', 'fine']);
  assert.deepEqual([false, true].map((caught) => RULES.yawn({ caught })), ['maybe', 'fine']);
  assert.deepEqual([0, 2, 3, 5].map((down) => RULES.fingers({ down })), ['free', 'free', 'maybe', 'maybe']);
  assert.deepEqual([0, 2, 3].map((found) => RULES.find({ found })), ['maybe', 'maybe', 'free']);
});

test('the rock does nothing at all, and every test it takes finds something in it', () => {
  assert.deepEqual(STONE, { moves: 0, down: 5, found: 0, gone: 0, caught: false, held: Infinity });
  assert.deepEqual(ROCKS.map((id) => RULES[id](STONE)), ['maybe', 'maybe', 'maybe', 'fine']);
  for (const copy of Object.values(LANGUAGES)) for (const id of ROCKS) assert.ok(copy.tests[id].can && copy.tests[id].cant && copy.tests[id].sent, id);
});

test('no game says what it is until it is over', () => {
  for (const [name, copy] of Object.entries(LANGUAGES)) {
    const secrets = copy.menu.order.map((id) => copy.tests[id].kind);
    for (const id of copy.menu.order) {
      const { game, title = '', sub = '', ask = '', small = '', how = [], boards = [], picks = [] } = copy.tests[id];
      const shown = [game, title, sub, ask, small, how, boards, picks].flat(2).join(' ').toLowerCase();
      for (const secret of secrets) assert.ok(!shown.includes(secret.toLowerCase()), `${name} ${id}: ${secret}`);
      assert.doesNotMatch(shown, /\btest|diagn|psic|psych|tdah|adhd/i, `${name} ${id}`);
    }
  }
});

test('the page asks the rule for both papers, yours and the rock’s', async () => {
  const code = await readFile(new URL('../src/practice.js', import.meta.url), 'utf8');
  assert.match(code, /\[did, STONE\]\.map\(\(who\) => copy\.tests\[id\]\.papers\[RULES\[id\]\(who\)\]\)/);
});

test('both languages say the same things', () => {
  const shape = (x) => (Array.isArray(x) ? x.map(shape) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shape(v)])) : typeof x);
  assert.deepEqual(shape(en), shape(es));
});

test('a test and its words never use the same name', () => {
  for (const copy of Object.values(LANGUAGES)) for (const [id, parts] of Object.entries(TESTS)) assert.deepEqual(Object.keys(parts).filter((name) => name in copy.tests[id]), [], id);
});

test('the sentences that work something out have no holes', () => {
  for (const [name, copy] of Object.entries(LANGUAGES)) {
    const said = copy.menu.order.flatMap((id) => PEOPLE[id].map((did) => copy.tests[id].rule(did)));
    const { proof } = copy.tests.dots;
    for (const n of [0, 1, 2, 3]) said.push(proof.said(n), proof.times(n + 1, copy.number(n / 3)));
    said.push(copy.sheet.text(true), copy.sheet.text(false), copy.tests.fingers.rule(), copy.menu.title(1), copy.menu.title(8));
    for (const text of said) assert.doesNotMatch(text, /undefined|NaN|null|\[object/, `${name}: ${text}`);
  }
});

test('every test has sources, and every source has something to look for', () => {
  for (const copy of Object.values(LANGUAGES)) {
    for (const [id, { sources }] of Object.entries(copy.tests)) {
      assert.ok(sources.length, id);
      for (const s of sources) assert.ok(SOURCES[s], `${id}: ${s}`);
    }
    for (const s of [...copy.own.sources, ...copy.menu.whySources, ...copy.send.sources]) assert.ok(SOURCES[s], s);
  }
  for (const [id, { url, check }] of Object.entries(SOURCES)) {
    assert.match(url, /^https?:\/\//, id);
    assert.ok(check instanceof RegExp, id);
  }
});

test('the lines that friends send back are counted', () => {
  const { people, rows, pass } = count('Rock 5-4-3 > 1-5-4 yes\nPiedra 4-4-2 > 2-4-2 sí\nhello\nRock 1-2-5 > 1-2-4 no');
  assert.equal(people, 3);
  assert.equal(pass, 2);
  assert.deepEqual(rows.map((r) => [r.before, r.after, r.down, r.up]), [[2, 0, 2, 0], [2, 2, 0, 1], [1, 2, 1, 1]]);
});

test('the 63 in 100 comes out of counting', () => {
  const { inside, all, share } = part(10);
  assert.equal(all, 4 ** 7);
  assert.equal(inside, 10320);
  for (const copy of Object.values(LANGUAGES)) assert.ok(copy.own.real.includes(String(Math.round(100 * share))));
});

// A bracket left open swallows every style after it, and the page doesn't complain
test('the style sheet closes everything it opens', async () => {
  const css = (await readFile(new URL('../src/style.css', import.meta.url), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '').replace(/"[^"]*"/g, '""');
  let depth = 0;
  for (const [i, text] of css.split('\n').entries()) {
    assert.equal(text.split('(').length, text.split(')').length, `line ${i + 1}: ${text.slice(0, 60)}`);
    depth += text.split('{').length - text.split('}').length;
    assert.ok(depth >= 0 && depth < 2, `line ${i + 1}: ${text.slice(0, 60)}`);
  }
  assert.equal(depth, 0);
});

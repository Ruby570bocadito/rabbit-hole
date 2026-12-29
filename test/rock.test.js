// The promise of the whole thing: the rock goes through the same rule as you, and all it does is nothing.

import assert from 'node:assert/strict';
import { answers, asked, count } from '../experiment/friends.mjs';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { part } from '../experiment/rock.mjs';
import { en } from '../src/copy.en.js';
import { es } from '../src/copy.es.js';
import { ROCKS, RULES, STONE } from '../src/rules.js';
import { SOURCES } from '../src/sources.js';
import { TESTS } from '../src/tests.js';
import { letter } from '../src/yours.js';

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
    assert.deepEqual(Object.keys(copy.tests).sort(), Object.keys(RULES).sort());
    for (const id of Object.keys(RULES)) for (const who of [STONE, ...PEOPLE[id]]) assert.equal(copy.tests[id].papers[RULES[id](who)]?.length, 2, `${id} says nothing about ${JSON.stringify(who)}`);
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
  for (const copy of Object.values(LANGUAGES)) for (const id of ROCKS) assert.ok(copy.tests[id].sent, id);
});

test('no game says what it is until it is over', () => {
  for (const [name, copy] of Object.entries(LANGUAGES)) {
    const secrets = Object.values(copy.tests).map(({ kind }) => kind);
    for (const [id, { title = '', sub = '', ask = '', small = '', boards = [], picks = [] }] of Object.entries(copy.tests)) {
      const shown = [title, sub, ask, small, boards, picks, copy.hall.things[id] ?? []].flat(3).join(' ').toLowerCase();
      for (const secret of secrets) assert.ok(!shown.includes(secret.toLowerCase()), `${name} ${id}: ${secret}`);
      assert.doesNotMatch(shown, /\btest|diagn|psic|psych|tdah|adhd/i, `${name} ${id}`);
    }
    // And in the dark nobody warns you either
    const { moves, stare, one, gone } = copy.story;
    assert.doesNotMatch([moves, stare, one, gone].join(' '), /\btest|tdah|adhd|atenci|attention/i, name);
  }
});

test('everything in the hall hides a test, and there is no test without a place', () => {
  for (const copy of Object.values(LANGUAGES)) {
    const { order, things } = copy.hall;
    assert.deepEqual(Object.keys(things), [...order, 'own']);
    for (const id of order) assert.ok(TESTS[id].play && copy.tests[id].was, id);
    for (const id of order) assert.ok(ROCKS.includes(id) || copy.tests[id].remark, `${id}: neither a paper for the rock nor a word from the mole`);
  }
});

test('the language is the one in the address, or the first one of the browser that we speak', async () => {
  const visits = [
    ['', ['es-ES'], 'es'], ['', ['ca-ES', 'es-ES', 'en'], 'es'], ['', ['en-GB', 'es'], 'en'], ['', ['fr-FR'], 'en'],
    ['?lang=en', ['es-ES'], 'en'], ['?lang=es', ['en-US'], 'es'], ['?lang=fr', ['es-ES'], 'es'],
    ['?class', ['en-US'], 'en'], ['?clase', ['en-US'], 'es'], ['?amigo', ['en-US'], 'es'], ['?amigo=&lang=en', ['es-ES'], 'en'],
  ];
  for (const [i, [search, languages, expected]] of visits.entries()) {
    globalThis.location = { search };
    Object.defineProperty(globalThis, 'navigator', { value: { languages }, configurable: true });
    const { lang, others } = await import(`../src/copy.js?${i}`);
    assert.equal(lang, expected, `${search} ${languages}`);
    assert.deepEqual(others, lang === 'es' ? [['en', 'English']] : [['es', 'Español']]);
  }
});

test('the rock gets the papers that the rules give to a rock', () => {
  for (const copy of Object.values(LANGUAGES)) {
    // In the story, the same one as yours. In the hall, one for each test it takes
    assert.equal(RULES.dots({ gone: 1 }), RULES.dots(STONE));
    for (const id of ['dots', ...ROCKS]) assert.ok(copy.tests[id].papers[RULES[id](STONE)], id);
  }
});

test('it never says yes or no to anybody, and nobody is the joke', () => {
  const words = (x) => (typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(words) : []);
  for (const [name, copy] of Object.entries(LANGUAGES)) {
    assert.match(copy.sheet.no, name === 'es' ? /no puede decirte que sí\. Tampoco que no/ : /can’t tell you yes\. It can’t tell you no/);
    for (const text of words({ ...copy, lesson: null })) assert.doesNotMatch(text, /\bcieg[oa]s?\b|\bblind\b|\bloc[oa]s?\b|\bcrazy\b/i, `${name}: ${text.slice(0, 80)}`);
    assert.doesNotMatch(words(copy.story).join(' '), /tienes (tdah|ansiedad|estrés)|you have (adhd|anxiety|stress)/i, name);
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
    const said = copy.hall.order.flatMap((id) => PEOPLE[id].map((did) => copy.tests[id].rule(did)));
    for (let n = 0; n < 10; n++) said.push(copy.story.end(n), copy.story.end(n, true));
    for (const attention of [true, false]) for (const some of [[[], [], []], [[1], [], []], [[], [0], [0, 1]], [[3], [0, 1, 2], [0, 1, 2]], [[0], [3], [3]]]) said.push(letter(copy.sheet, attention, some));
    said.push(copy.why(1), copy.why(3));
    for (const text of said) assert.doesNotMatch(text, /undefined|NaN|null|\[object|…| \.|\s{2}/, `${name}: ${text}`);
  }
});

test('your own paper only says what you have said', () => {
  assert.equal(letter(es.sheet, true, [[2], [0], [1]]), 'Quiero hablar de mi atención. Llevo meses así. Me pasa en clase o en el trabajo. Me cuesta dormir.');
  assert.equal(letter(en.sheet, false, [[3], [3], [3]]), 'I want to tell you how I’m feeling. It’s been like this for years. It happens everywhere.');
  assert.equal(letter(en.sheet, true, [[], [], []]), 'I want to talk about my attention.');
  assert.equal(letter(es.sheet, undefined, [[], [], []]), 'Quiero contarte cómo estoy.');
});

test('every test has sources, and every source has something to look for', () => {
  for (const copy of Object.values(LANGUAGES)) {
    for (const [id, { sources }] of Object.entries(copy.tests)) {
      assert.ok(sources.length, id);
      for (const s of sources) assert.ok(SOURCES[s], `${id}: ${s}`);
    }
    for (const s of [...copy.own.sources, ...copy.catch.whySources, ...copy.send.sources, ...copy.sheet.sources]) assert.ok(SOURCES[s], s);
  }
  for (const [id, { url, check }] of Object.entries(SOURCES)) {
    assert.match(url, /^https?:\/\//, id);
    assert.ok(check instanceof RegExp, id);
  }
});

test('the lines that friends send back are counted', () => {
  const lines = 'Rock 5-4 > 1-5 yes | AB | haha | how are you? | how long?\nPiedra 4-4 > 2-4 sí | BA | ¿estás bien? | ¿cómo estás?\nhello\nRock 1-2 > 1-2 no | AB | ok | ok | ok';
  const { people, rows, pass } = count(lines);
  assert.equal(people, 3);
  assert.equal(pass, 2);
  assert.deepEqual(rows.map((r) => [r.before, r.after, r.down, r.up]), [[2, 0, 2, 0], [2, 2, 0, 1]]);
  // Whoever judges the answers can't tell which came first, and then they are put back together
  const all = answers(lines);
  assert.equal(new Set(all.map((x) => x.code)).size, 8); // two of them answered the next day too
  const asks = new Map(all.map((x) => [x.code, /how|bien|cómo/.test(x.text)]));
  assert.deepEqual(asked(lines, asks), { people: 3, before: 1, after: 2, started: 1, stopped: 0, later: { people: 2, asks: 1, started: 1, kept: 1 } });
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

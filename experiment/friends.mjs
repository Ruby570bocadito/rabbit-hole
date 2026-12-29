// What people answered before and after, from the lines they sent back.
// Usage: node experiment/friends.mjs [lines] [judged]
//
// One line each, like "Rock 4-5 > 1-5 yes | AB | haha what | a test can't know that. how are you?". AB says which friend wrote first.
// The next day they get one more message, by chat, about a test that isn't in the story. What they say goes at the end of their
// line, after another "|". Whoever only asked because the story had just told them to has had a night to forget it.
//
// The first time it writes `answers.csv`: all the answers, shuffled, and nothing that says which came before. Somebody who
// has not seen the lines puts a 1 or a 0 in `asks`: does it ask how the friend is, or what is going on? Then run it again with that file.

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const LINE = /([1-5])-([1-5])\s*>\s*([1-5])-([1-5])\s+(yes|sí|si|no)\s*\|\s*(AB|BA)\s*\|([^|]*)\|([^|]*)(?:\|([^|]*))?$/i;
const WHEN = ['before', 'after', 'later']; // the three answers of a line
const QUESTIONS = ['believe the bad video', 'believe the good advice'];

const read = (text) => text.split('\n').map((line) => LINE.exec(line.trim())).filter(Boolean);

export function count(text) {
  const people = read(text);
  const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor((list.length - 1) / 2)];
  const rows = QUESTIONS.map((question, i) => {
    const [before, after] = [1, 3].map((from) => people.map((p) => Number(p[from + i])));
    const change = before.map((b, k) => after[k] - b);
    return {
      question,
      before: before.filter((n) => n >= 4).length, // a 4 or a 5
      after: after.filter((n) => n >= 4).length,
      middle: [middle(before), middle(after)],
      down: change.filter((n) => n < 0).length,
      same: change.filter((n) => n === 0).length,
      up: change.filter((n) => n > 0).length,
    };
  });
  return { people: people.length, rows, pass: people.filter((p) => p[5].toLowerCase() !== 'no').length };
}

// Every answer with a code that says nothing about when it was written, in the order of the codes
export function answers(text) {
  return read(text).flatMap((p, who) => WHEN.map((when, i) => ({ who, when, text: (p[7 + i] ?? '').trim(), code: createHash('sha256').update(`${who} ${7 + i} ${p[7 + i]}`).digest('hex').slice(0, 6) })))
    .filter((x) => x.when !== 'later' || x.text) // not everybody has answered the next day
    .sort((a, b) => (a.code < b.code ? -1 : 1));
}

// Who asked before, who asks after, who changed, and who still asks the next day. `asks`: code → true or false
export function asked(text, asks) {
  const people = [];
  for (const { who, when, code } of answers(text)) (people[who] ??= {})[when] = asks.get(code);
  const whole = people.filter((p) => p.before !== undefined && p.after !== undefined);
  const next = whole.filter((p) => p.later !== undefined);
  const started = (p) => !p.before && p.after;
  return {
    people: whole.length,
    before: whole.filter((p) => p.before).length,
    after: whole.filter((p) => p.after).length,
    started: whole.filter(started).length,
    stopped: whole.filter((p) => p.before && !p.after).length,
    later: { people: next.length, asks: next.filter((p) => p.later).length, started: next.filter(started).length, kept: next.filter((p) => started(p) && p.later).length },
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const text = readFileSync(process.argv[2] ?? new URL('friends.txt', import.meta.url), 'utf8');
  const { people, rows, pass } = count(text);
  console.log(`${people} people\n`);
  for (const r of rows) console.log(`${r.question.padEnd(26)} a 4 or a 5: ${r.before} before, ${r.after} after · middle ${r.middle.join(' → ')} · down ${r.down}, same ${r.same}, up ${r.up}`);
  console.log(`${'would send it to somebody'.padEnd(26)} ${pass} of ${people}`);
  const file = process.argv[3] ?? fileURLToPath(new URL('answers.csv', import.meta.url));
  if (existsSync(file)) {
    const asks = new Map(readFileSync(file, 'utf8').split('\n').map((l) => /^([0-9a-f]{6})[;,]\s*([01])/.exec(l)).filter(Boolean).map(([, code, yes]) => [code, yes === '1']));
    const a = asked(text, asks);
    console.log(`${'asks how the friend is'.padEnd(26)} ${a.before} before, ${a.after} after, of ${a.people} · started ${a.started}, stopped ${a.stopped}`);
    if (a.later.people) console.log(`${'the next day'.padEnd(26)} ${a.later.asks} of ${a.later.people} ask · of the ${a.later.started} who had started, ${a.later.kept} still do`);
  } else {
    writeFileSync(file, `code;asks;answer\n${answers(text).map((x) => `${x.code};;${x.text}`).join('\n')}\n`);
    console.log(`\nThe answers, shuffled, are in ${file}. Somebody who has not seen the lines puts 1 or 0 in "asks".`);
  }
}

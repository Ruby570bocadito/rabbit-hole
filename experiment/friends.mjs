// What people answered before and after, from the lines they sent back.
// Usage: node experiment/friends.mjs [file]     one line each, like "Rock 4-5-3 > 1-5-4 yes"

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const LINE = /([1-5])-([1-5])-([1-5])\s*>\s*([1-5])-([1-5])-([1-5])\s+(yes|sí|si|no)/i;
const QUESTIONS = ['believe the bad video', 'believe the good advice', 'would tell somebody'];

export function count(text) {
  const people = text.split('\n').map((line) => LINE.exec(line)).filter(Boolean);
  const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor((list.length - 1) / 2)];
  const rows = QUESTIONS.map((question, i) => {
    const [before, after] = [1, 4].map((from) => people.map((p) => Number(p[from + i])));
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
  return { people: people.length, rows, pass: people.filter((p) => p[7].toLowerCase() !== 'no').length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { people, rows, pass } = count(readFileSync(process.argv[2] ?? new URL('friends.txt', import.meta.url), 'utf8'));
  console.log(`${people} people\n`);
  for (const r of rows) console.log(`${r.question.padEnd(26)} a 4 or a 5: ${r.before} before, ${r.after} after · middle ${r.middle.join(' → ')} · down ${r.down}, same ${r.same}, up ${r.up}`);
  console.log(`${'would send it to somebody'.padEnd(26)} ${pass} of ${people}`);
}

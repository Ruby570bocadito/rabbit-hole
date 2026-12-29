// Writes the table of the experiment into README.md, from tests.json.
//
//   npm run table

import { readFileSync, writeFileSync } from 'node:fs';

export const tests = JSON.parse(readFileSync(new URL('tests.json', import.meta.url), 'utf8'));
export const count = (pile) => tests.filter(({ rock }) => rock === pile).length;

const SAYS = {
  something: ({ result }) => `**Finds something:** ${result}`,
  healthy: ({ result }) => `**Healthy:** ${result}`,
  silent: ({ result }) => `**Doesn’t say:** ${result}`,
  cannot: ({ result }) => `Can’t be done: ${result}`,
};

export const table = () => [
  '| | Test | What it says | The rock | What is behind it | Reviewed by |',
  '|---|---|---|---|---|---|',
  ...tests.map((t, i) => `| ${i + 1} | ${t.test} <br> ${t.where}, since ${t.since} | ${t.says} | ${SAYS[t.rock](t)} | ${t.behind} | [${t.by}](${t.url}) |`),
].join('\n');

if (process.argv[1]?.endsWith('table.mjs')) {
  const page = new URL('README.md', import.meta.url);
  const text = readFileSync(page, 'utf8');
  const [start, end] = ['<!-- table -->\n', '\n<!-- end -->'];
  const [a, b] = [text.indexOf(start), text.indexOf(end)];
  if (a < 0 || b < a) throw new Error('README.md has no place for the table');
  writeFileSync(page, text.slice(0, a + start.length) + table() + text.slice(b));
  console.log(`${tests.length} tests: ${count('cannot')} can't be done, ${count('something')} find something, ${count('healthy')} say healthy, ${count('silent')} don't say`);
}

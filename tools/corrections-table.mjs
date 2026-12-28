// Writes docs/corrections.md: every misleading post, its correction and the source behind it.
//   node tools/corrections-table.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { EN, inWords } from '../src/posts.en.js';
import { POSTS, misleads } from '../src/posts.js';
import { SOURCES } from '../src/sources.js';

export function table() {
  const wrong = POSTS.filter(misleads);
  const sourced = wrong.filter((p) => p.sources.length);
  const english = inWords(wrong, EN);
  const row = (p) => `| ${p.beats.join(' ')} | ${p.truth} | ${p.sources.map((id) => `[${SOURCES[id].by}](${SOURCES[id].url})`).join('<br>') || 'Explains the trick only'} |`;
  return `# Corrections

The feed holds ${wrong.length} invented posts that mislead. Each one has a correction, shown at the end of the visit.

${sourced.length} corrections say something about health, and each of those rests on a source we opened and read on
27 December 2026. The other ${wrong.length - sourced.length} only explain the trick.

\`node tools/check-sources.mjs\` opens all ${Object.keys(SOURCES).length} sources and checks that each still says what we rely on.
This file is written by \`node tools/corrections-table.mjs\`. The project is not medical advice.

| Invented post | Correction | Source |
|---|---|---|
${english.map(row).join('\n')}

## In Spanish

The same posts, in the same order, as they were first written and checked.

| Post | Correction |
|---|---|
${wrong.map((p) => `| ${p.beats.join(' ')} | ${p.truth} |`).join('\n')}
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(new URL('../docs/corrections.md', import.meta.url), table());

// Opens every source of every correction, and every study behind the feed, and checks that
// it still says what we rely on.
//   node tools/check-sources.mjs
import { SOURCES, STUDIES } from '../src/sources.js';

const headers = { 'user-agent': 'Mozilla/5.0 (compatible; source-check/1.0)', accept: 'text/html,application/json,*/*', 'accept-language': 'en' };
const entities = { amp: '&', quot: '"', '#39': "'", '#x27': "'", rsquo: "'", nbsp: ' ' };
const plain = (html) => html
  .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&([#\w]+);/g, (all, name) => entities[name] ?? ' ')
  .replace(/[‘’]/g, "'")
  .replace(/\s+/g, ' ');

async function read({ url, pmid, from: page = url }) {
  const from = pmid ? `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:${pmid}%20AND%20SRC:MED&resultType=core&format=json` : page;
  for (let attempt = 1; ; attempt++) {
    try {
      const answer = await fetch(from, { headers, signal: AbortSignal.timeout(15000) });
      if (!answer.ok) throw new Error(`HTTP ${answer.status}`);
      return plain(pmid ? (await answer.json()).resultList.result[0]?.abstractText ?? '' : await answer.text());
    } catch (error) {
      if (attempt === 2) throw error;
    }
  }
}

const results = await Promise.all(Object.entries({ ...SOURCES, ...STUDIES }).map(async ([id, source]) => {
  try {
    return [id, source.check.test(await read(source)) ? 'ok' : 'CHANGED: it no longer says it'];
  } catch (error) {
    return [id, `UNREACHABLE: ${error.message}`];
  }
}));

for (const [id, state] of results) if (state !== 'ok') console.log(id.padEnd(26), state);
const good = results.filter(([, state]) => state === 'ok').length;
console.log(`${good} of ${results.length} sources say what we rely on`);
process.exitCode = good === results.length ? 0 : 1;

// Opens every source of every test and checks that
// it still says what we rely on.
//   node tools/check-sources.mjs            all of them
//   node tools/check-sources.mjs who dancer  only those
import { inflateSync } from 'node:zlib';
import { SOURCES } from '../src/sources.js';

const headers = { 'user-agent': 'Mozilla/5.0 (compatible; source-check/1.0)', accept: 'text/html,application/json,*/*', 'accept-language': 'en' };
const entities = { amp: '&', quot: '"', '#39': "'", '#x27': "'", rsquo: "'", nbsp: ' ' };
const plain = (html) => html
  .replace(/<(script|style|svg)\b[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&([#\w]+);/g, (all, name) => entities[name] ?? ' ')
  .replace(/[‘’]/g, "'")
  .replace(/\s+/g, ' ');

// The words of a PDF: whatever is between brackets in its streams, once they are unpacked.
const words = (pdf) => [...pdf.toString('latin1').matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)].map(([, body]) => {
  let page = '';
  try { page = inflateSync(Buffer.from(body, 'latin1')).toString('latin1'); } catch { /* a picture */ }
  return [...page.matchAll(/\(((?:\\.|[^\\()])*)\)|(T[*dDm])/g)].map(([, text, move]) => (move ? ' ' : text)).join('');
}).join(' ').replace(/\s+/g, ' ');

async function read({ url, pmid, from: page = url }) {
  const from = pmid ? `https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=EXT_ID:${pmid}%20AND%20SRC:MED&resultType=core&format=json` : page;
  for (let attempt = 1; ; attempt++) {
    try {
      const answer = await fetch(from, { headers, signal: AbortSignal.timeout(25000) });
      if (!answer.ok) throw new Error(`HTTP ${answer.status}`);
      if (answer.headers.get('content-type')?.includes('pdf')) return words(Buffer.from(await answer.arrayBuffer()));
      return plain(pmid ? (await answer.json()).resultList.result[0]?.abstractText ?? '' : await answer.text());
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((resolve) => { setTimeout(resolve, 3000 * attempt); });
    }
  }
}

const results = await Promise.all(Object.entries(SOURCES).filter(([id]) => process.argv.length < 3 || process.argv.includes(id)).map(async ([id, source]) => {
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

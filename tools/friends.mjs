// Counts the lines that people send after trying it: node tools/friends.mjs lines.txt
import { readFileSync } from 'node:fs';
import { read } from '../src/friends.js';

const people = read(readFileSync(process.argv[2], 'utf8'));
const count = (test) => `${people.filter(test).length} of ${people.length}`;
const tally = (key) => Object.entries(Object.groupBy(people, (p) => p[key] ?? '-')).map(([k, list]) => `${k} ${list.length}`).join(', ');
const way = (list) => `${list.length}, out (3 of 10 or fewer): ${list.filter((p) => p.after <= 3).length}, higher: ${list.filter((p) => Number(p.after) < Number(p.before)).length}`;
console.log(`people: ${people.length} (${tally('lang')}; versions ${tally('v')})`);
console.log(`fell (more than half of the last ten misleading): ${count((p) => p.last > 5)}`);
console.log(`said "not interested" before being told: ${count((p) => p.refused > 0)}`);
console.log(`climbed: ${way(people.filter((p) => p.after && !p.lent))}`);
console.log(`did not fall, and helped somebody else out: ${way(people.filter((p) => p.lent))}`);
console.log(`what chose the videos: ${tally('chose')}`);
console.log(`used "not interested" before today: ${tally('knew')}`);
console.log(`would pass it on: ${tally('share')}`);

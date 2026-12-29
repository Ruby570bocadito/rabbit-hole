// What does a rock get in a real questionnaire, if a die answers for it?
//
// GAD-7: seven questions about anxiety, four answers each, worth 0 to 3. From 10 points up it is called moderate
// anxiety, and from 15, severe (https://www.hiv.uw.edu/page/mental-health-screening/gad-7).
// There are 4^7 = 16,384 ways to fill it in. This counts them all, so there is no luck in the result.
//
//   npm run rock

const QUESTIONS = 7;
const ANSWERS = [0, 1, 2, 3];
export const BANDS = [['minimal', 0, 4], ['mild', 5, 9], ['moderate', 10, 14], ['severe', 15, 21]];

// How many ways there are to get each score.
export function everyWay() {
  let ways = new Map([[0, 1]]);
  for (let q = 0; q < QUESTIONS; q++) {
    const next = new Map();
    for (const [score, n] of ways) for (const a of ANSWERS) next.set(score + a, (next.get(score + a) ?? 0) + n);
    ways = next;
  }
  return ways;
}

// Part of all the ways that end between `low` and `high`.
export function part(low, high = 21, ways = everyWay()) {
  let [inside, all] = [0, 0];
  for (const [score, n] of ways) { all += n; if (score >= low && score <= high) inside += n; }
  return { inside, all, share: inside / all };
}

if (process.argv[1]?.endsWith('rock.mjs')) {
  const say = (x) => `${(100 * x).toFixed(1)} %`.padStart(7);
  console.log(`${part(0).all.toLocaleString('en')} ways to fill in the GAD-7`);
  for (const [name, low, high] of BANDS) console.log(`  ${name.padEnd(9)} ${String(low).padStart(2)}-${String(high).padEnd(2)} ${say(part(low, high).share)}`);
  const { inside, share } = part(10);
  console.log(`A rock with a die gets 10 or more in ${inside.toLocaleString('en')} of them: ${say(share).trim()}`);
}

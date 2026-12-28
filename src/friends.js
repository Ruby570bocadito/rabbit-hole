// For trying it with real people: open it with #friends=1. After the last page
// come three questions and one line of text to copy. Nothing is sent from
// here, and the line has no name, no date and no words of theirs.
// `node tools/friends.mjs lines.txt` counts them.

export const VERSION = '0.4.0';

// One visit in one line: "rabbit-hole v=0.4.0 lang=es screen=390x844 …"
export const line = (facts) => `rabbit-hole ${Object.entries(facts).map(([key, value]) => `${key}=${value}`).join(' ')}`;
export const read = (text) => [...text.matchAll(/rabbit-hole (v=\S+(?: \w+=\S+)*)/g)].map(([, pairs]) => Object.fromEntries(pairs.split(' ').map((p) => p.split('='))));

// What the visit was like. `climbed` is missing for those who did not fall, or is on somebody else's feed.
export function visitFacts({ session, info, climbed, lang, screen }) {
  const seen = climbed && !climbed.lent ? climbed.from : session.path.length;
  return {
    v: VERSION, lang, screen, posts: seen,
    random: info.misleadingAtRandom, last: info.misleadingLast, stop: info.pivot.seconds.toFixed(1),
    refused: session.path.slice(0, seen).filter((s) => s.weight > 1).length,
    ...(climbed && { before: climbed.before, after: climbed.after, caught: `${climbed.caught}/${climbed.misleading}`, climb: climbed.posts, ...(climbed.lent && { lent: 1 }) }),
  };
}

export async function askFriends({ panel, copy, facts }) {
  const { friends } = copy;
  const said = {};
  for (const [key, question, answers] of friends.questions) said[key] = await panel.ask(`<h2>${question}</h2>`, answers);
  const text = line({ ...facts, ...said });
  await panel.step(`<h2>${friends.title}</h2><p>${friends.note}</p><p class="truth line">${text}</p>`, friends.copy);
  const copied = await navigator.clipboard?.writeText(text).then(() => true, () => false);
  await panel.step(`<h2>${copied ? friends.done : friends.byHand}</h2><p class="truth line">${text}</p>`, copy.end.again);
}

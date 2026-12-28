// The way out: where it was, using it, and doing the same on a real feed.

import { Burrow } from './burrow.js';
import { OUT, climb, outcome, tomorrow } from './climb.js';
import { cite, lessons, notes, openPanel } from './panel.js';
import { misleads } from './posts.js';
import { Phone, shout } from './phone.js';
import { postcard, showCard } from './postcard.js';
import { explain, forecast } from './session.js';
import { sound } from './sound.js';
import { Well, depthOf } from './well.js';
import { HOME, newPlace } from './world.js';

const pause = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const ARROW = '<svg viewBox="0 0 60 40" aria-hidden="true"><path d="M4 21Q26 15 52 20M37 6Q45 15 54 20Q44 25 38 35"/></svg>';

// `world` and `panel` are the ones already on screen. `lend` gives the visit of
// somebody who fell, and `lastly` may add pages after the last one.
export async function wayOut({ stage, session, copy, step: at, info, world, panel, lend, lastly }) {
  at('out');
  const card = postcard(world, info, copy); // while the burrow is still there
  const stuck = info.deep || tomorrow(session) > OUT;
  const known = session.path.some((s) => s.weight > 1);
  if (stuck) {
    const bottom = world.downstairs();
    world.gazeAt(-0.5, 0.6);
    panel.view((free) => world.look({ ...bottom, ay: (1 - free) / 2 }, 12));
  } else meadow(world, panel, 1144);
  const answer = await panel.step(`<h2>${known ? copy.out.known : copy.out.title}</h2><p>${copy.out.note}</p>
    <p><strong>${stuck ? copy.out.how : copy.out.notNeeded}</strong>${stuck ? ` ${copy.out.above}` : ''}</p>`, stuck ? copy.out.button : copy.next, !stuck && lend && { text: copy.out.lend });

  // Whoever did not fall learns where the way out is, and may use it for somebody else
  const lent = answer === 'other' && lend();
  if (lent) {
    const { title, note, button } = copy.out.theirs;
    await panel.step(`<h2>${title}</h2><p>${note(lent.path.length, explain(lent).misleadingLast)}</p><p><strong>${copy.out.how}</strong></p>`, button);
  }
  let climbed;
  if (stuck || lent) {
    panel.close();
    const climber = lent || session;
    ({ climbed, world } = await climbOut({ stage, session: climber, copy, at, world }));
    climbed.lent = Boolean(lent);
    const words = lent ? { ...copy.outside, ...copy.outside.theirs } : copy.outside;
    panel = openPanel(world, copy);
    world.onRoom = (p) => sound.play('room', { depth: p.y / world.from, lies: p.lies });
    at('outside');
    panel.view((free) => world.whole({ free }));
    const { before, after, caught, misleading, why } = climbed;
    const how = outcome(before, after);
    const lines = [misleading && words.score(caught, misleading), how === 'free' ? !lent && favourite(session, info, copy) : words[why]];
    const lies = climber.path.slice(climbed.from).filter((s) => misleads(s.post));
    await panel.step(`<h2>${words[how]}</h2>
      <p class="change"><b role="img" aria-label="${words.from(before, after)}"><i>${before}</i>${ARROW}<i${how === 'free' ? ' class="good"' : ''}>${after}</i></b> ${words.change}${how === 'free' ? ` ${words.chance(OUT)}` : ''}</p>
      ${lines.filter(Boolean).map((n) => `<p>${n}</p>`).join('')}`, words.button, lies.length > 0 && { text: copy.lies.all(lies.length), act: () => panel.read(lessons(lies, copy)) });
    if (world.rooms) world.rooms.hidden = true;
    if (world.out) meadow(world, panel, HOME.x);
    else panel.view((free) => world.look({ x: HOME.x, y: world.you.y - 22, w: 230, ay: (1 - free) / 2 }, 14));
  }

  at('real');
  await panel.step(`<h2>${copy.real.title}</h2>
    <ul class="apps">${copy.real.apps.map(([app, way]) => `<li><b>${app}</b><span>${way}</span></li>`).join('')}</ul>
    <p><strong>${copy.real.choose}</strong> ${copy.real.again} ${copy.real.report}</p>`, copy.next, { text: copy.real.works.button, act: () => panel.read(notes(copy.real.works, copy)) });

  at('end');
  if (climbed && !world.out) {
    sound.play('rise');
    const both = world.behind();
    panel.view((free) => world.look({ ...both, ay: (1 - free) / 2 }, 14));
  }
  // The question that takes apart the trick that works best with them
  const trick = info.beliefs.map((x) => x.feature.replace('hook:', '')).find((x) => copy.asks[x]) ?? 'promise';
  await panel.step(`<h2>${copy.end.title}</h2><p>${copy.end.ask(copy.tricks[trick], copy.asks[trick])}</p>
    <p class="study">${copy.end.study} ${copy.end.scope}${cite(['griffiths'], copy)}</p><p>${copy.end.help}</p>`, lastly ? copy.next : copy.end.again, { text: copy.card.button, act: async () => showCard(stage, await card, copy), first: !lastly });
  if (lastly) {
    at('ask');
    await lastly(panel, climbed);
  }
  panel.close();
  world.destroy();
}

// Back into the phone, up the feed, and out again, on top of everything you buried.
async function climbOut({ stage, session, copy, at, world }) {
  const { still } = world;
  at('climb');
  world.gaze = null;
  world.rabbit.lookUp(false);
  const up = climb({ stage, session, copy });
  const inside = new Phone(world, up.root, 1);
  await pause(450);
  sound.play('shrink');
  await inside.enter();
  world.destroy();
  stage.classList.remove('open');
  sound.bed('cave', 0.25);
  const climbed = await up.begin();

  const { from, before, after } = climbed;
  const how = outcome(before, after);
  const deep = 100 * Math.max(4, before);
  const well = new Well(newPlace(stage), { steps: session.path.slice(from), from: deep, to: how === 'free' ? 0 : Math.max(120, depthOf(after, before, OUT)) }, copy, { still });
  const { rabbit } = well;
  well.dark.set(1);
  well.light.set(34);
  const phone = new Phone(well, up.root);
  phone.inside();
  stage.classList.add('open');
  up.root.classList.add('turning');
  const veil = document.createElement('div');
  veil.className = 'caught';
  veil.innerHTML = '<h2 aria-live="assertive"></h2>';
  up.root.append(veil);
  shout(veil.firstChild, copy.out.done[how]);
  sound.play('speak', { text: copy.out.done[how] });
  await Promise.all([well.build(), pause(1900)]);

  at('up');
  await phone.leave({ x: HOME.x, y: deep - 34, w: 150, ay: 0.5 }, 1200);
  // This time it looks up on its own
  rabbit.lookUp(true);
  well.dark.target = 0;
  well.look({ x: HOME.x, y: deep - 60, w: 300, ay: 0.55 }, 10);
  await pause(1100);
  const cap = Object.assign(document.createElement('div'), { className: 'cap', innerHTML: `<h2 aria-live="polite">${copy.out.filling[how]}</h2><p>${copy.out.earth}</p>` });
  well.host.append(cap);
  void cap.offsetWidth;
  cap.classList.add('in');
  const { steps } = well;
  well.onFill = (p) => sound.play(p.weight > 1 ? 'shovel' : 'up', { good: p.lies, depth: p.top / deep });
  await well.fill(Math.min(560, 4200 / steps.length));
  sound.bed('cave', well.out ? 0 : 0.6);
  sound.bed('meadow', well.out ? 1 : 0.2, 1);
  sound.play(well.out ? 'out' : 'stuck');
  await pause(well.out ? 900 : 500);
  cap.classList.remove('in');
  return { climbed, world: well };
}

// The two of them on the grass, side by side.
function meadow(world, panel, x) {
  const view = world.outside(x);
  panel.view((free) => world.look({ ...view, ay: (1 - free) * 0.58 }, 14));
}

// Straight to the last page of the burrow, already dug: for testing and filming.
export async function openWorld({ stage, session, info, copy }) {
  const world = new Burrow(newPlace(stage), session.path, copy, { still: matchMedia('(prefers-reduced-motion: reduce)').matches });
  await world.build(info.pivot.at);
  world.dugAlready();
  world.dawn.set(1);
  world.mole.n.eyes.set(1);
  world.rabbit.lookUp(true);
  stage.classList.add('open');
  return world;
}

// The topic this person liked most, if it is still in tomorrow's feed.
function favourite(session, info, copy) {
  const topic = info.beliefs.find((x) => x.feature.startsWith('topic:') && x.seconds > 0.5)?.feature;
  const n = topic ? Math.round(10 * forecast(session).share((p) => `topic:${p.topic}` === topic)) : 0;
  return n >= 2 && copy.outside.kept(copy.features[topic], n);
}

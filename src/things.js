// Down again. The hall is half dark, one thing at a time has the light on it, and each of them is hiding another test:
// the jar of fireflies, the picture on the wall, a letter… The rock takes the ones that a rock can take.

import { stopwatch } from './breath.js';
import { Spring, fill, line } from './ink.js';
import { own } from './pages.js';
import { cite } from './paper.js';
import { ASIDE, BELOW } from './plot.js';
import { ROCKS } from './rules.js';
import { sound } from './sound.js';

// Where the light goes (x, y, how wide), where the rabbit goes to look, where the camera looks, and how wide the game is
// before you go into it
const SPOTS = {
  letter: { at: [272, 500, 62], you: ASIDE, view: 250, w: 26 },
  flies: { at: [-48, 438, 54], you: 14, view: 34, w: 17 },
  colours: { at: [420, 398, 54], you: 380, view: 366, w: 30 },
  yawn: { at: [324, 478, 78], you: 172, view: 256, w: 40 },
  find: { at: [null, 364, 50], you: 190, view: 290, w: 30 }, // the chart hangs further to the right when there is room
  fingers: { at: [-12, 480, 48], you: 44, view: 34, w: 10 },
  breath: { at: [236, 523, 52], you: ASIDE, view: 250 }, // only the rock takes this one
  own: { at: [236, 523, 52], you: ASIDE, view: 250, w: 40 },
};

export function things({ place, words, stage, copy, step, still, tale }) {
  const { world, patient } = place;
  const { rabbit, mole } = world;
  const { hall, story: t, tests } = copy;
  const left = [...hall.order]; // the ones you have not done
  const lamp = { x: new Spring(236, 70, 15), y: new Spring(500, 70, 15) };
  world.until((ms) => { for (const s of Object.values(lamp)) if (still) s.set(s.target); else s.step(ms / 1000); return !world.host.isConnected; }, 1e9);
  const where = (id) => { const [x, y, r] = SPOTS[id].at; return [x ?? world.hall.chartX, y, r]; };
  const spot = { get x() { return lamp.x.value; }, get y() { return lamp.y.value; } };
  const envelope = (ctx) => {
    fill(ctx, '#d9ccb0', 'M-30 -18H32V24H-30Z');
    fill(ctx, '#fffaf0', 'M-32 -21H30V21H-32Z');
    line(ctx, '#cdb98c', 2.4, 'M-31 -20L-1 3L29 -20M-31 20L-8 -2M29 20L6 -2');
    fill(ctx, '#d17ab8', 'M-1 9C-14 0 -8 -9 -1 -3C6 -9 12 0 -1 9Z');
  };

  return { has: (id) => id === 'hall' || (id in SPOTS && id !== 'breath'), visit };

  // Everything down there, until you go up. `from`: the game that somebody sent you, or 'own', or 'hall'. Gives how many
  // papers have talked about you
  async function visit(from) {
    let papers = 0;
    if (from in tests) {
      const done = await place.play(from, { first: true });
      Object.assign(patient, { here: true, x: 0, y: 0, turn: 0, papers: [] });
      world.den.rise.set(1);
      world.den.rise.target = 1;
      await place.fall();
      await place.moveOver();
      world.spot = spot;
      await over(from, done);
      left.splice(left.indexOf(from), 1);
      papers += 1;
    } else if (from) {
      place.indoors();
      mole.pose('wave');
      if (from === 'own') await mine();
    }
    world.spot = spot;
    while (left.length) {
      const id = left[0];
      const chosen = await offer(id, left.length > 1 ? [hall.other] : []);
      if (chosen === null || chosen > (left.length > 1 ? 1 : 0)) return finish(papers);
      left.shift();
      if (chosen) { left.push(id); continue; }
      const [x, y] = where(id);
      words.hush();
      words.hide();
      Object.assign(world.dark, { target: 0 });
      const done = id === 'breath' ? { text: tale.stones(id), hers: tale.stones(id) } : await place.play(id, { spot: { x, y, w: SPOTS[id].w } });
      words.hide(false);
      await over(id, done);
      papers += 1;
    }
    // No games left. The rock is still there for whatever they send you
    if (papers) await tale.says(hall.last, { pose: 'open' });
    if (await offer('own', []) === 0) await mine();
    return finish(papers);
  }

  function finish(papers) {
    mole.holding = null;
    world.dark.target = 0;
    world.light.target = 200;
    world.spot = null;
    return papers;
  }

  // One thing with the light on it. Which button
  async function offer(id, others) {
    const { you, view } = SPOTS[id];
    const [x, y, r] = where(id);
    step(`thing-${id}`);
    Object.assign(lamp.x, { target: x });
    Object.assign(lamp.y, { target: y });
    world.dark.target = 0.62;
    world.light.target = r;
    world.look({ ...BELOW, x: view, beside: { ...BELOW.beside, x: view + 6 } }, 12);
    mole.holding = { letter: envelope, breath: stopwatch }[id] ?? null;
    world.showPhone = false;
    words.hush();
    rabbit.feel('curious');
    const going = place.hop(you);
    await place.pace.wait(700); // first you see it
    tale.says(hall.things[id][0], { pose: { letter: 'give', breath: 'show', yawn: 'rest', own: 'pat' }[id] ?? 'point', tail: Math.max(0.12, Math.min(0.88, 0.5 + (324 - view) / BELOW.w)) });
    going.then(() => { rabbit.n.turn.target = Math.max(-1, Math.min(1, (x - world.you.x) / 70)); });
    const chosen = await words.answers([hall.things[id][1], ...others], { links: [t.up] });
    await going;
    return chosen;
  }

  // Back in the hall with a paper: what the rock got, or what the mole thinks about it, and then the other side
  async function over(id, { did, text, hers }) {
    const test = place.whole(id);
    step('hall');
    mole.holding = null;
    world.dark.target = 0;
    world.light.target = 200;
    rabbit.n.turn.target = 0.8;
    rabbit.act('doubt');
    await test.after?.({ ...place, stage, step, still, spot: { x: where(id)[0], y: where(id)[1], w: SPOTS[id].w } }, test, did);
    await place.moveOver();
    world.look(BELOW, 14);
    if (ROCKS.includes(id)) {
      patient.papers = [];
      const said = tale.says(hall.stone, { pose: 'point' });
      await place.pace.wait(900);
      await tale.stick(hers);
      rabbit.act('gasp');
      await said;
    } else await tale.says(test.remark, { pose: 'shrug' });
    await words.answers([t.turn]);
    await tale.read({ text, button: t.eat, html: `<h2>${test.lesson}</h2><p>${test.rule(did)}</p><p>${test.truth}</p><details><summary>${copy.why(test.sources.length)}</summary>${test.why.map((p) => `<p>${p}</p>`).join('')}${cite(test.sources, copy)}</details>` });
  }

  // Any test you find out there
  async function mine() {
    step('own');
    words.hush();
    const mark = await own({ stage, copy });
    if (!mark) return;
    place.indoors();
    world.dark.target = 0;
    patient.papers = [];
    await tale.stick(mark);
    rabbit.act('laugh');
    await place.pace.wait(900);
  }
}

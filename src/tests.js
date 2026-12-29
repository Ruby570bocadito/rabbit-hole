// The tests everybody shares, one by one: what you do, what the mole holds up for the stone, and what there is
// to touch afterwards. The words are in copy.en.js, and what each result means, in rules.js.

import { Breath, stopwatch } from './breath.js';
import { $, choice, page, tapped, wait } from './dom.js';
import { Dots, band, holds, miniDots } from './dots.js';
import { Paw, paw } from './fingers.js';
import { at } from './ink.js';
import { Phone, shout } from './phone.js';
import { BELOW, DEN, SEAT } from './plot.js';
import { sound } from './sound.js';
import { wheel, wheels } from './wheels.js';
import { YAWN, Yawner } from './yawn.js';

const LONG = 15; // seconds of dots
const MORE = 8; // and some more for whoever has not seen anything yet

// `play` says what you did, and nothing else: the slip of paper comes out of the rule. `holding` draws what the mole
// holds up. The words of each test are added to these, so no name here can be a name there.
export const TESTS = {
  dots: {
    // This one needs some instructions
    page: (test, still) => page(`<div class="by first"></div>
      <h1 class="first">${test.title}<small>${test.sub}</small></h1>
      <div class="foot first"><ol class="how">${test.how.map((x) => `<li>${x}</li>`).join('')}</ol>${still ? `<p class="moves">${test.moves}</p>` : ''}<button class="go" type="button">${test.start}</button>${still ? `<button class="skip" type="button">${test.skip}</button>` : ''}</div>
      <p class="run">${test.hold}</p><div class="bar"><i></i></div>
      <div class="count"><h2>${test.count}</h2><div>${[0, 1, 2, 3].map((n) => `<button type="button" value="${n}">${n}</button>`).join('')}</div></div>
      <h2 class="big" aria-live="assertive"></h2><div class="slip"></div>`, 'start'),
    async play(root, test, { step }) {
      const dots = new Dots($(root, 'canvas'));
      this.off = () => dots.destroy();
      const skip = await new Promise((resolve) => {
        $(root, '.go').addEventListener('click', () => resolve(false));
        root.querySelector('.skip')?.addEventListener('click', () => resolve(true));
      });
      if (skip) return { gone: null };
      sound.wake();
      step('run');
      const seen = await watch(root, dots, test);
      step('count');
      return { gone: await howMany(root), ...seen };
    },
    aloud: (test, { gone }) => (gone === null ? test.skipped : test.said[gone]),
    holding: miniDots,
    answer: (room, test) => silence(room, test, ['0', '1', '2', '3']),
    after: (place, test, did) => (did.gone === null ? null : proof(place, test.proof, did)),
  },
  picture: {
    async play(screen, test) {
      const draw = () => wheels($(screen, 'canvas'), { top: 0.255, bottom: 0.7 });
      draw();
      const redraw = new ResizeObserver(draw);
      redraw.observe(screen);
      const answer = await choice(screen);
      redraw.disconnect();
      sound.play('tap');
      return { moves: answer };
    },
    holding(ctx) {
      ctx.fillStyle = '#fffaf0';
      ctx.fillRect(-36, -36, 72, 72);
      wheel(ctx, 0, 0, 31, 1, { rings: 4, units: 8 });
    },
    answer: silence,
    // The same picture, with its colours in another order
    show: (test) => `<div class="show"><canvas aria-hidden="true"></canvas><button class="trick" type="button">${test.trick.split('|')[0]}</button></div>`,
    wire(panel, test) {
      const [canvas, button] = [$(panel, '.show canvas'), $(panel, '.trick')];
      const texts = test.trick.split('|');
      let trick = true;
      const draw = () => { wheels(canvas, { columns: 3, trick }); button.textContent = texts[trick ? 0 : 1]; };
      button.addEventListener('click', () => { trick = !trick; draw(); sound.play('tap'); });
      draw();
    },
  },
  breath: {
    async play(screen, test) {
      const [foot, big] = [$(screen, '.foot'), $(screen, '.big')];
      foot.prepend(Object.assign(document.createElement('p'), { textContent: test.first }));
      const lungs = new Breath($(screen, 'canvas'), { above: $(screen, 'h1'), below: foot });
      const redraw = new ResizeObserver(() => lungs.fit());
      redraw.observe(screen);
      await choice(screen); // you, or let the rabbit do it
      sound.play('sniff');
      // In a class only the rabbit does it, and it never lets go. The second half of a double tap doesn't let go either
      foot.innerHTML = test.answers.length > 1 ? `<div class="answers"><button type="button">${test.stop}</button></div>` : '';
      const stop = $(foot, 'button');
      stop?.addEventListener('click', () => { if (lungs.seconds > 0.7) lungs.stop?.(); });
      stop?.focus({ preventScroll: true });
      const held = await lungs.hold(() => sound.play('tap'));
      foot.replaceChildren();
      screen.classList.add('over');
      sound.play('sniff');
      shout(big, held < 10 ? test.short : test.out);
      await wait(900);
      big.classList.remove('in');
      redraw.disconnect();
      return { held };
    },
    holding: stopwatch,
    // Somebody very patient. You say when it breathes, and somebody always does: never the stone
    async during({ host, pace, world, say, yours }, test) {
      const clock = Object.assign(document.createElement('p'), { className: 'years' });
      if (yours) yours.box.querySelector('.line').after(clock); else host.append(clock);
      let heard = 0;
      yours?.show(test.holds, [test.breathed], () => {
        const who = heard++ % test.oops.length;
        if (who === 0) world.mole.n.mouth.speed = 9;
        if (who === 1) world.rabbit.kick({ lt: -300, rt: 300, squash: 1.4 });
        say(test.oops[who]);
      });
      for (const text of test.years) {
        clock.classList.toggle('long', text.length > 12);
        shout(clock, text);
        sound.play('tap');
        await pace.wait(text === test.years.at(-1) ? 1500 : yours ? 680 : 230);
      }
      yours?.hide();
      return () => clock.remove();
    },
  },
  yawn: {
    async play(screen, test, { still, ready }) {
      const film = new Yawner($(screen, 'canvas'), { above: $(screen, 'h1'), below: $(screen, '.foot'), still });
      await ready;
      await wait(500);
      sound.play('yawn');
      await film.yawn();
      screen.classList.add('asked');
      const answer = choice(screen);
      // Once more, for whoever is thinking about it
      wait(1300).then(() => { if (!film.done) { sound.play('yawn', { again: true }); film.yawn(); } });
      const caught = await answer;
      film.end();
      sound.play('tap');
      return { caught: Boolean(caught) };
    },
    answer: silence,
    // Now in person. Somebody catches it, and it is not the stone
    async during({ pace, world, patient, still, say }) {
      const { mole, rabbit, den } = world;
      const { left, right, lean, mouth, noseX } = mole.n;
      Object.assign(left, { target: 0.75 });
      Object.assign(right, { target: 0.75 });
      lean.target = mouth.target = noseX.target = 0;
      den.rise.target = 1.13; // up, so that everybody can see it
      world.light.target = 250;
      say.hush();
      world.look({ x: DEN.x + 5, y: DEN.y - 16, w: 164, ay: 0.46, beside: { w: 158 } }, 16);
      sound.play('yawn');
      let blown = false;
      await world.tween(YAWN, (t) => {
        mole.yawning = still ? 0.63 : t;
        if (blown || t < 0.6) return;
        blown = true;
        // It has not brushed its teeth since the Jurassic
        patient.wobble.speed = 210;
        rabbit.kick({ lt: -340, rt: 200, squash: 1.4 });
        world.burst(DEN.x + 10, DEN.y + 2, 9, { size: 1.8, push: 80, up: 20 });
      });
      if (still) await pace.wait(1400);
      mole.yawning = 0;
      den.rise.target = 1;
      world.light.target = 200;
      left.target = right.target = 0;
      world.look({ x: DEN.x - 8, y: DEN.y + 34, w: 118, ay: 0.5 }, 26);
      await pace.wait(420);
      sound.play('yawn', { small: true });
      await world.tween(1700, (t) => { rabbit.yawning = still ? 0.63 : t; });
      if (still) await pace.wait(900);
      rabbit.yawning = 0;
      world.look({ x: SEAT.x + 2, y: SEAT.y - 34, w: 104, ay: 0.5 }, 30);
      await pace.wait(1500); // and the stone
      world.look(BELOW, 26);
    },
  },
  fingers: {
    async play(screen, test, { still }) {
      const hand = new Paw($(screen, 'canvas'), still);
      const [said, title] = [$(screen, '.line'), $(screen, 'h1')];
      // On wide screens the title takes two lines
      said.style.top = `${Math.max(said.offsetTop, title.offsetTop + title.offsetHeight + 12)}px`;
      let down = 0;
      folded = 0;
      for (const line of test.lines) {
        shout(said, line);
        if (await choice(screen)) {
          hand.fold(down++);
          sound.play('effect', { name: 'snap' });
          navigator.vibrate?.(15);
          await wait(260);
        } else sound.play('tap');
      }
      await wait(500);
      hand.end();
      return { down };
    },
    holding(ctx) {
      ctx.fillStyle = '#f7c62f';
      ctx.fillRect(-32, -40, 64, 80);
      at(ctx, 0, 40, 0, 0.235, 0.235, () => paw(ctx, [0, 1, 2, 3, 4].map((i) => Number(i < folded))));
    },
    // The same five, about the stone. All of them fit it
    itself: true, // it asks everything on its own
    alone(beat) { folded = Math.min(5, beat); }, // on the cover nobody asks: they go down one by one
    async answer({ say, yours, pace }, test) {
      let [doubts, quiet] = [0, false];
      yours.box.classList.add('asks'); // on a phone the sentence goes up, where the mole talks
      for (const [i, line] of test.hers.entries()) {
        say.hush();
        if (i === 2) quiet = true; // by now you know how it ends
        let said = null;
        if (quiet) yours.show(line, [], () => {});
        while (!quiet && (said = await yours.ask(test.verdicts, line, 9000)) === 0) {
          await say(test.oops[doubts++ % test.oops.length]);
          say.hush();
        }
        quiet ||= said === null;
        folded = i + 1;
        sound.play('effect', { name: 'snap' });
        await pace.wait(quiet ? 620 : 140);
      }
      yours.hide();
    },
  },
};

let folded = 0; // fingers of the stone, on the mole's card

// The mole asks and the stone doesn't say a word. Whatever you say for it that isn't nothing, was somebody else.
async function silence({ say, yours }, test, answers = test.answers) {
  say(test.exam[1]);
  for (let i = 0; await yours.ask(answers); i++) await say(test.oops[i % test.oops.length]);
}

/* ---- The dots ---- */

// Fifteen seconds with your eyes on the middle.
async function watch(root, dots, test) {
  root.dataset.now = 'run';
  sound.bed('scratch', 0.16, 4); // somebody is busy under there
  dots.turning = true;
  const over = new AbortController();
  const held = holds(root, over.signal);
  const bar = $(root, '.bar i');
  await new Promise((done) => {
    (function check() {
      const s = held.now();
      const long = held.gaps.length ? LONG : LONG + MORE;
      bar.style.transform = `scaleX(${Math.min(1, s / LONG)})`;
      if (s > LONG && !held.gaps.length && !held.down) $(root, '.run').textContent = test.wait;
      // Whoever is still holding has a moment to let go
      if (held.down ? s > LONG + 4 : s > long) done(); else requestAnimationFrame(check);
    })();
  });
  held.end();
  const seen = { gaps: held.gaps, total: held.now() };
  over.abort();
  dots.turning = false;
  return seen;
}

async function howMany(root) {
  root.dataset.now = 'count';
  sound.bed('scratch', 0, 0.4);
  sound.play('page');
  const born = performance.now();
  // The finger that was holding is not an answer
  return new Promise((resolve) => root.querySelectorAll('.count button').forEach((b) => b.addEventListener('click', () => { if (performance.now() - born > 320) { sound.play('tap'); resolve(Number(b.value)); } })));
}

// What was on the screen all the time: the same dots, looked at one by one.
async function proof({ world, pace, stage, step, copy }, p, { gone: count, gaps, total }) {
  step('proof');
  const long = gaps.reduce((sum, [a, b]) => sum + b - a, 0);
  const text = gaps.length && count ? p.times(gaps.length, copy.number(long)) : p.said(count);
  const again = page(`<h2 class="look" aria-live="polite"></h2>
    <div class="bands">${gaps.length && count ? `<p>${p.yours}${band(gaps, total)}</p>` : ''}<p>${p.real}${band([], 1)}</p><p>${text}</p><button class="go" type="button">${copy.next}</button></div>`, 'proof');
  stage.append(again);
  const inside = new Phone(world, again, 1);
  again.style.visibility = 'hidden';
  const real = new Dots($(again, 'canvas'), { centre: 0.425, size: 0.86 });
  real.turning = true;
  await inside.enter();
  const h = $(again, '.look');
  shout(h, p.look);
  await pace.wait(4600);
  shout(h, p.stays);
  sound.play('seeing');
  const bands = $(again, '.bands');
  bands.classList.add('in');
  await tapped($(bands, '.go'));
  step('back');
  // The lamps go on
  world.dark.target = 0;
  world.warm.target = 1;
  bands.classList.remove('in');
  await inside.leave({ x: DEN.x + 4, y: DEN.y + 14, w: 240, ay: 0.3 }, 1100);
  real.destroy();
}

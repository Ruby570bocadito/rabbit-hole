// The tests everybody shares, hidden in little games, one by one: what you do, what the mole holds up for the rock, and
// what there is to touch afterwards. The words are in copy.en.js, and what each result means, in rules.js.

import { Breath, stopwatch } from './breath.js';
import { $, choice, page, tapped, wait } from './dom.js';
import { Colours } from './colours.js';
import { Dots, band, holds } from './dots.js';
import { boards, miniBoard } from './find.js';
import { Paw, paw } from './fingers.js';
import { Flies } from './flies.js';
import { bunch } from './garden.js';
import { at } from './ink.js';
import { Phone, shout } from './phone.js';
import { BELOW, HOST, SEAT } from './plot.js';
import { draw } from './picks.js';
import { sound } from './sound.js';
import { YAWN, Yawner } from './yawn.js';

const LONG = 15; // seconds of dots
const MORE = 8; // and some more for whoever has not seen anything yet
const FOOT = '<h2 class="big" aria-live="assertive"></h2><div class="slip"></div>'; // where every game ends
const buttons = (answers) => `<div class="answers">${answers.map((x, i) => `<button type="button" value="${i}">${x}</button>`).join('')}</div>`;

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
      ${FOOT}`, 'start'),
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
    after: (place, test, did) => (did.gone === null ? null : proof(place, test.proof, did)),
  },
  // The one in the meadow. Down here you can take the yellow away as many times as you like
  flowers: {
    show: (test) => `<div class="show"><canvas aria-hidden="true"></canvas><button class="switch" type="button">${test.toggle.split('|')[0]}</button></div>`,
    wire(panel, test) {
      const [canvas, button] = [$(panel, '.show canvas'), $(panel, '.switch')];
      const texts = test.toggle.split('|');
      let trick = true;
      const draw = () => { bunch(canvas, trick); button.textContent = texts[trick ? 0 : 1]; };
      button.addEventListener('click', () => { trick = !trick; draw(); sound.play('tap'); });
      draw();
    },
  },
  letter: {
    page: (test) => page(`<h1>${test.title}<small>${test.sub}</small></h1><h2 class="line" aria-live="polite"></h2>
      <div class="note"><p class="to">${test.to}</p><i class="flap"></i>${test.lines.map((x) => `<p>${x}</p>`).join('')}<p class="sign">${test.sign}</p></div>
      <div class="foot">${buttons(['', ''])}</div>${FOOT}`, 'ask'),
    async play(screen, test, { ready }) {
      const [said, foot, note] = ['.line', '.foot', '.note'].map((x) => $(screen, x));
      await ready;
      for (const [i, pair] of test.picks.entries()) {
        shout(said, test.pick);
        foot.innerHTML = buttons(pair.map((x) => `<canvas width="336" height="336" aria-hidden="true"></canvas>${x}`));
        foot.firstElementChild.classList.add('cards');
        draw(foot, i);
        await choice(screen);
        sound.play('tap');
      }
      foot.replaceChildren();
      shout(said, test.writing);
      for (let i = 0; i < 3; i++) { sound.play('claw'); await wait(330); }
      said.classList.remove('in');
      screen.classList.add('written');
      sound.play('page');
      for (const line of [...note.children].slice(2)) { line.classList.add('in'); await wait(720); }
      foot.innerHTML = `<h2>${test.ask}</h2>${buttons([1, 2, 3, 4, 5])}<p class="ends"><span>${test.ends[0]}</span><span>${test.ends[1]}</span></p>`;
      const fits = 1 + await choice(screen);
      sound.play('tap');
      foot.replaceChildren();
      await wait(260);
      // The part that was folded
      screen.classList.add('open-flap');
      sound.play('page');
      await wait(700);
      sound.play('seeing');
      navigator.vibrate?.([20, 40, 20]);
      foot.innerHTML = `<h2>${test.turned}</h2><button class="go" type="button">${test.what}</button>`;
      await tapped($(foot, '.go'));
      return { fits };
    },
  },
  flies: {
    page: (test, still) => page(`<h1>${test.title}<small>${test.sub}</small></h1><div class="foot"><h2>${test.ask}</h2>${buttons(test.answers)}</div>${FOOT}`, 'ask'),
    async play(screen, test, { still }) {
      const ball = new Flies($(screen, 'canvas'), { still });
      this.off = () => ball.end();
      const side = await choice(screen);
      sound.play('tap');
      return { right: side === 1 };
    },
    // The same lights, both ways
    async after({ world, pace, stage, step, still }, test) {
      step('proof');
      const again = page(`<h2 class="look" aria-live="polite"></h2><div class="bands"><p>${test.lines}</p><div class="pair"><button class="switch" type="button">${test.flip}</button><button class="go" type="button">${test.next}</button></div></div>`, 'proof');
      again.classList.add('flies');
      stage.append(again);
      again.style.visibility = 'hidden';
      const inside = new Phone(world, again, 1);
      const ball = new Flies($(again, 'canvas'), { still, centre: 0.42, lines: 0.13 });
      await inside.enter();
      shout($(again, '.look'), test.both);
      $(again, '.bands').classList.add('in');
      const flip = $(again, '.switch');
      flip.addEventListener('click', () => { ball.flip(); sound.play('sniff'); });
      await pace.wait(700);
      ball.flip();
      await tapped($(again, '.go'));
      await inside.leave(BELOW, 1000);
      ball.end();
    },
  },
  colours: {
    page: (test) => page(`<h1>${test.title}<small>${test.sub}</small></h1><div class="foot">${buttons(test.answers)}</div>${FOOT}`, 'ask'),
    async play(screen, test, { still }) {
      const picture = new Colours($(screen, 'canvas'), { above: $(screen, 'h1'), below: $(screen, '.foot'), still });
      this.off = () => picture.end();
      const seen = await choice(screen);
      sound.play('tap');
      return { seen };
    },
    // Closer and closer, until the yellow is not there
    async after({ world, pace, stage, step, still }, test) {
      step('proof');
      const again = page(`<h2 class="look" aria-live="polite"></h2><div class="bands"><button class="go" type="button">${test.closer[0]}</button></div>`, 'proof');
      again.classList.add('colours');
      stage.append(again);
      again.style.visibility = 'hidden';
      const inside = new Phone(world, again, 1);
      const picture = new Colours($(again, 'canvas'), { still });
      await inside.enter();
      const [look, bands] = [$(again, '.look'), $(again, '.bands')];
      for (const [i, text] of test.look.entries()) {
        shout(look, text);
        bands.innerHTML = `<button class="go" type="button">${test.closer[i]}</button>`;
        bands.classList.add('in');
        await tapped($(bands, '.go'));
        bands.classList.remove('in');
        if (i > 1) break;
        look.classList.remove('in');
        sound.play('sniff');
        await picture.go(i + 1);
        if (i) sound.play('seeing');
        await pace.wait(150);
      }
      await inside.leave(BELOW, 1000);
      picture.end();
    },
  },
  find: {
    page: (test) => page(`<h1>${test.boards[0]}</h1><div class="grid"></div><div class="foot">${buttons(test.answers)}</div>${FOOT}`, 'ask'),
    play: async (screen, test, { ready }) => { const n = boards(screen, test, { sound, shout }); await ready; return { found: await n }; },
    holding: miniBoard,
    answer: silence,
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
    async during({ host, pace, world, say, turn }, test) {
      const clock = Object.assign(document.createElement('p'), { className: 'years' });
      if (turn) turn.box.querySelector('.line').after(clock); else host.append(clock);
      let heard = 0;
      turn?.show(test.holds, [test.breathed], () => {
        const who = heard++ % test.oops.length;
        if (who === 0) world.mole.n.mouth.speed = 9;
        if (who === 1) world.rabbit.kick({ lt: -300, rt: 300, squash: 1.4 });
        say(test.oops[who]);
      });
      for (const text of test.years) {
        clock.classList.toggle('long', text.length > 12);
        shout(clock, text);
        sound.play('tap');
        await pace.wait(text === test.years.at(-1) ? 1500 : turn ? 680 : 230);
      }
      turn?.hide();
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
    // Now in person. Somebody catches it, and it is not the rock
    async during({ pace, world, patient, still, say }) {
      const { mole, rabbit } = world;
      mole.pose('rest');
      say.hush();
      world.look({ x: HOST.x - 34, y: HOST.y - 62, w: 190, ay: 0.52, beside: { x: HOST.x - 34, w: 170, ay: 0.6 } }, 16);
      sound.play('yawn');
      let blown = false;
      await world.tween(YAWN, (t) => {
        mole.yawning = still ? 0.63 : t;
        if (blown || t < 0.6) return;
        blown = true;
        // It has not brushed its teeth since the Jurassic
        patient.wobble.speed = 210;
        rabbit.kick({ lt: -340, rt: 200, squash: 1.4 });
        world.burst(HOST.x - 60, HOST.y - 70, 9, { size: 1.8, push: 80, up: 20 });
      });
      if (still) await pace.wait(1400);
      mole.yawning = 0;
      world.look({ x: world.you.x + 20, y: SEAT.y - 48, w: 150, ay: 0.52, beside: { x: world.you.x + 20, w: 140, ay: 0.6 } }, 26);
      await pace.wait(420);
      sound.play('yawn', { small: true });
      await world.tween(1700, (t) => { rabbit.yawning = still ? 0.63 : t; });
      if (still) await pace.wait(900);
      rabbit.yawning = 0;
      world.look({ x: SEAT.x + 24, y: SEAT.y - 40, w: 240, ay: 0.58, beside: { x: SEAT.x + 24, w: 180, ay: 0.64 } }, 30);
      await pace.wait(1500); // and the rock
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
    // The same five, about the rock. You say three, and the mole runs through the rest: it is a rock
    async answer({ say, turn, pace, patient, world }, test) {
      let doubts = 0;
      folded = 0;
      for (const [i, line] of test.hers.entries()) {
        Object.assign(patient, { about: i });
        Object.assign(patient.idea, { value: 0.3, target: 1 });
        say(line, i ? null : 'show');
        let said = 0;
        while (i < 3 && (said = await turn.ask(test.verdicts, test.truths)) === 1) {
          await say(test.oops[doubts++ % test.oops.length], 'shrug');
          say(line, 'show');
        }
        if (i > 2) await pace.wait(860);
        folded = i + 1;
        patient.idea.target = 0;
        patient.wobble.speed = 60 * (i % 2 ? 1 : -1);
        world.rabbit.act('nod');
        sound.play('effect', { name: 'snap' });
        await pace.wait(said === null ? 900 : 260);
      }
      say.hush();
    },
  },
};

let folded = 0; // fingers of the stone, on the mole's card

// The mole asks and the rock doesn't say a word. Whatever you say for it that isn't nothing, was somebody else.
async function silence({ say, turn }, test) {
  say(test.exam[1], 'think');
  for (let i = 0; await turn.ask(test.nothing); i++) await say(test.oops[i % test.oops.length], 'shrug');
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
  bands.classList.remove('in');
  await inside.leave(BELOW, 1100);
  real.destroy();
}

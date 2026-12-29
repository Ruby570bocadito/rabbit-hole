// The tests everybody shares, hidden in little games, one by one: what you do, what the mole holds up for the rock, and
// what there is to touch afterwards. The words are in copy.en.js, and what each result means, in rules.js.

import { Breath, stopwatch } from './breath.js';
import { $, choice, page, tapped, wait } from './dom.js';
import { Colours } from './colours.js';
import { boards } from './find.js';
import { Paw } from './fingers.js';
import { Flies } from './flies.js';
import { Phone, shout } from './phone.js';
import { BELOW, HOST, SEAT } from './plot.js';
import { draw } from './picks.js';
import { sound } from './sound.js';
import { YAWN, Yawner } from './yawn.js';

const FOOT = '<h2 class="big" aria-live="assertive"></h2><div class="slip"></div>'; // where every game ends
const buttons = (answers) => `<div class="answers">${answers.map((x, i) => `<button type="button" value="${i}">${x}</button>`).join('')}</div>`;

// `play` says what you did, and nothing else: the slip of paper comes out of the rule. `holding` draws what the mole
// holds up. The words of each test are added to these, so no name here can be a name there.
export const TESTS = {
  dots: {}, // these two have a scene of their own: the dark, and the meadow
  flowers: {},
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
      const ball = new Flies($(screen, 'canvas'), { above: $(screen, 'h1'), below: $(screen, '.foot'), still });
      this.off = () => ball.end();
      const side = await choice(screen);
      sound.play('tap');
      return { right: side === 1 };
    },
    // The same lights, both ways
    async after({ world, pace, stage, step, still, spot }, test) {
      step('proof');
      const again = page(`<h2 class="look" aria-live="polite"></h2><div class="bands"><p>${test.lines}</p><div class="pair"><button class="switch" type="button">${test.flip}</button><button class="go" type="button">${test.next}</button></div></div>`, 'proof');
      again.classList.add('flies');
      stage.append(again);
      again.style.visibility = 'hidden';
      const inside = new Phone(world, again, { turned: 1, spot });
      const ball = new Flies($(again, 'canvas'), { above: $(again, '.look'), below: $(again, '.bands'), still, centre: 0.42, lines: 0.13 });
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
    async after({ world, pace, stage, step, still, spot }, test) {
      step('proof');
      const again = page(`<h2 class="look" aria-live="polite"></h2><div class="bands"><button class="go" type="button">${test.closer[0]}</button></div>`, 'proof');
      again.classList.add('colours');
      stage.append(again);
      again.style.visibility = 'hidden';
      const inside = new Phone(world, again, { turned: 1, spot });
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
    // Somebody very patient
    async during({ host, pace }, test) {
      const clock = Object.assign(document.createElement('p'), { className: 'years' });
      host.append(clock);
      for (const text of test.years) {
        clock.classList.toggle('long', text.length > 12);
        shout(clock, text);
        sound.play('tap');
        await pace.wait(text === test.years.at(-1) ? 1500 : 230);
      }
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
      await pace.wait(1000); // and the rock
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
  },
};

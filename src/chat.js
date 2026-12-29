// A friend writes. A video has told Alex something, and Alex half believes it. You have just learnt a good joke about a
// rock, and you know that the test is fake. Neither of them is what Alex needs: a person gets a question. And then some
// help to say it: a paper with three gaps, which is the one you can write for yourself too.

import { at } from './ink.js';
import { Paper } from './paper.js';
import { slip, stone } from './slip.js';
import { sound } from './sound.js';
import { ink } from './yours.js';

// Somebody with spines, and you can tell how they are. The face is in the styles, by `data-mood`
const SPINES = Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2; const r = i % 2 ? 19 : 27; return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join('L');
const ALEX = `<svg class="alex" viewBox="-30 -30 60 60" aria-hidden="true"><circle r="30" fill="#8dbb3a"/><path class="spines" fill="#6f4627" d="M${SPINES}Z"/>
<ellipse cy="5" rx="17" ry="15" fill="#ffe6c4"/><g class="eyes" fill="#1a1d2b"><ellipse cx="-7" cy="2" rx="2.7" ry="3.500"/><ellipse cx="7" cy="2" rx="2.7" ry="3.500"/></g>
<g fill="none" stroke="#1a1d2b" stroke-width="2" stroke-linecap="round"><path class="brow left" d="M-11 -5H-4"/><path class="brow right" d="M4 -5H11"/><path class="mouth down" d="M-5 15Q0 11 5 15"/><path class="mouth up" d="M-6 12Q0 18 6 12"/></g><ellipse cy="8.500" rx="3" ry="2.2" fill="#1a1d2b"/></svg>`;
// The fingers go down one by one, for ever
const FINGERS = [[54, 14], [66, 7], [78, 5], [90, 9]].map(([x, y], i) => `<g style="--n:${i}"><rect x="${x}" y="${y}" width="10.500" height="44" rx="5.250" fill="#ffd9b0"/><path d="M${x + 3} ${y + 4.5}Q${x + 5.25} ${y + 2.2} ${x + 7.5} ${y + 4.5}" fill="none" stroke="#fff3e2" stroke-width="2" stroke-linecap="round"/></g>`).join('');
const VIDEO = `<svg viewBox="0 0 150 68" aria-hidden="true"><path fill="#ff5a3d" d="M0 0H150V68H0Z"/>${FINGERS}<path fill="#ffd9b0" d="M53 41Q53 36 58 36H96Q101 36 101 41V68H57Q53 60 53 52ZM56 62Q43 55 38 44C36 38 43 35 46 40L58 52Z"/><path fill="none" stroke="#e2a878" stroke-width="1.700" stroke-linecap="round" d="M65.250 40V46M77.250 40V46M89.250 40V46"/></svg>`;

export function chat({ place, words, stage, copy, step, still }) {
  const { world, pace } = place;
  const { rabbit } = world;
  const { chat: c } = copy;

  // Gives how many answers it took
  return async function talk() {
    step('chat');
    words.say(c.who);
    // It buzzes in somebody's paws
    world.showPhone = true;
    rabbit.lookUp(false);
    for (let i = 0; i < 2; i++) {
      sound.play('effect', { name: 'buzz' });
      navigator.vibrate?.(130);
      rabbit.kick({ squash: 1.6, lt: 120, rt: -120 });
      await pace.wait(300);
    }
    rabbit.feel('curious');
    world.dark.target = 0.55;
    world.light.target = 60;
    const paper = new Paper(stage, world, copy);
    const { x, y, w } = world.phone;
    await paper.show({ title: `${ALEX}<span>${c.name}<small></small></span>`, kind: 'chat', html: `<div class="talk" role="log"><div class="bubble them in"><div><p><span class="film">${VIDEO}<b>${c.film}</b></span></p></div></div></div>` }, { x, y, w });
    const { leaf } = paper;
    const [face, now, talked] = ['.alex', 'h3 small', '.talk'].map((one) => leaf.querySelector(one));
    const feels = (mood) => { face.dataset.mood = mood; };

    // Each one pushes the others up
    const bubble = (who, html) => {
      const one = Object.assign(document.createElement('div'), { className: `bubble ${who}`, innerHTML: `<div><p>${html}</p></div>` });
      talked.append(one);
      void one.offsetWidth;
      one.classList.add('in');
      sound.play('effect', { name: who === 'me' ? 'sent' : 'pop' });
      return one;
    };
    // Somebody is writing, and you see it
    const writes = async (ms) => {
      const dots = bubble('them', '<i></i><i></i><i></i>');
      dots.classList.add('typing');
      now.textContent = c.writing;
      await pace.wait(ms, true);
      now.textContent = '';
      dots.remove();
    };
    const says = async (text, ms = 750) => { await writes(ms); bubble('them', text); };

    feels('worried');
    await says(c.asks, 900);
    const said = await words.ask(c.what, c.answers, { tall: true });
    const asked = said === 2;
    if (!asked) {
      // The joke is good, and the other one is true. And then somebody starts to write, and doesn't
      words.hush();
      if (said) bubble('me', c.answers[1]);
      else {
        bubble('me', `<canvas width="330" height="222" role="img" aria-label="${c.alt}"></canvas>${c.answers[0]}`);
        const ctx = talked.querySelector('canvas').getContext('2d');
        at(ctx, 165, 164, 0, 5.6, 5.6, () => { stone(ctx); at(ctx, 1, -12, -5, 0.3, 0.3, () => slip(ctx, c.paper)); });
      }
      await pace.wait(700);
      await says(c.fine[said], 900);
      feels('sad');
      rabbit.act('doubt');
      await pace.wait(500);
      await writes(1500);
      await pace.wait(450);
      sound.play('sniff');
      await words.ask(c.gone, [c.instead], { small: c.rule[said] });
    }
    words.hush();
    bubble('me', asked ? c.answers[2] : c.sorry);
    await pace.wait(400);
    feels('');
    await says(c.told, 950);
    await pace.wait(300);
    await says(c.stuck, 900);
    await words.ask(c.lost, [c.help]);
    words.hush();
    // You give the gaps, and Alex the words. The first one you already know: you asked
    const own = bubble('me', `<span class="own"><b>${c.own}</b><span class="lines">${c.three.map(([line]) => `<span>${line.replace('…', '<i></i>')}</span>`).join('')}</span></span>`);
    await pace.wait(650);
    for (const [i, gap] of own.querySelectorAll('i').entries()) {
      if (i) { now.textContent = c.writing; await pace.wait(420); }
      await ink(world, gap, c.three[i][1]);
    }
    now.textContent = '';
    await pace.wait(450);
    await says(c.thanks, 900);
    feels('glad');
    sound.play('seeing');
    rabbit.feel('happy');
    await pace.wait(still ? 3000 : 2200);
    world.dark.target = 0;
    world.light.target = 200;
    await paper.back(world.phone);
    world.showPhone = false;
    return asked ? 1 : 2;
  };
}

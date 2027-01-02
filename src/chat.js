// Alex sent you the flowers, and now writes again: they move, and it says a lot of stress. You have just learnt the trick and
// you can't wait to tell. You are right, and it isn't what Alex needs: a person gets a question. And then, company to tell
// somebody else.

import { bunch } from './garden.js';
import { Paper } from './paper.js';
import { sound } from './sound.js';

// Somebody with spines, and you can tell how they are. The face is in the styles, by `data-mood`
const SPINES = Array.from({ length: 30 }, (_, i) => { const a = (i / 30) * Math.PI * 2; const r = i % 2 ? 19 : 27; return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join('L');
export const ALEX = `<svg class="alex" viewBox="-30 -30 60 60" aria-hidden="true"><circle r="30" fill="#8dbb3a"/><path class="spines" fill="#6f4627" d="M${SPINES}Z"/>
<ellipse cy="5" rx="17" ry="15" fill="#ffe6c4"/><g class="eyes" fill="#1a1d2b"><ellipse cx="-7" cy="2" rx="2.7" ry="3.500"/><ellipse cx="7" cy="2" rx="2.7" ry="3.500"/></g>
<g fill="none" stroke="#1a1d2b" stroke-width="2" stroke-linecap="round"><path class="brow left" d="M-11 -5H-4"/><path class="brow right" d="M4 -5H11"/><path class="mouth down" d="M-5 15Q0 11 5 15"/><path class="mouth up" d="M-6 12Q0 18 6 12"/></g><ellipse cy="8.500" rx="3" ry="2.2" fill="#1a1d2b"/></svg>`;

const EYES = 25; // from the grass to just under its nose
const PEEK = 142; // how much of the meadow fits across a phone while it reads

export function chat({ place, words, stage, copy, step }) {
  const { world, pace } = place;
  const { rabbit } = world;
  const { chat: c } = copy;

  // `moves`: 1 if the flowers moved for you, and 0 if they didn't
  return async function talk(moves) {
    step('chat');
    words.hush();
    // It buzzes in somebody's paws
    world.showPhone = true;
    rabbit.lookUp(false);
    sound.play('effect', { name: 'buzz' });
    navigator.vibrate?.([130, 90, 130]);
    rabbit.kick({ squash: 1.6, lt: 120, rt: -120 });
    await pace.wait(450);
    rabbit.feel('curious');
    const paper = new Paper(stage, world, copy);
    const { x, y, w } = world.phone;
    const shown = paper.show({ title: `${ALEX}<span>${c.name}<small></small></span>`, kind: 'chat', html: `<div class="talk" role="log"><div class="bubble them in"><div><p><span class="film"><canvas></canvas><b>${c.look}</b></span></p></div></div></div>` }, { x, y, w });
    bunch(paper.leaf.querySelector('canvas'), true); // the same flowers, with their yellow
    // On a phone somebody holds it up, and reads over the edge
    if (!world.split) {
      paper.root.classList.add('held');
      world.look(() => ({ x: world.you.x - 11, y: world.you.y - EYES, w: Math.max(PEEK, (world.size.wide * PEEK) / 390), ay: (paper.root.offsetTop + paper.leaf.offsetTop) / world.size.high }), 26);
    }
    await shown;
    const { leaf } = paper;
    const [face, now, talked] = ['.alex', 'h3 small', '.talk'].map((one) => leaf.querySelector(one));
    // What Alex feels, whoever reads feels too: look at those ears
    const feels = (mood, mine) => { face.dataset.mood = mood; rabbit.feel(mine); };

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
    const dots = () => {
      const three = bubble('them', '<i></i><i></i><i></i>');
      three.classList.add('typing');
      now.textContent = c.writing;
      return () => { now.textContent = ''; three.remove(); };
    };
    const writes = async (ms) => { const stops = dots(); await pace.wait(ms, true); stops(); };
    const says = async (text, ms = 750) => { await writes(ms); bubble('them', text); rabbit.reading(620 + text.length * 14); };

    feels('worried', 'curious');
    await says(c.asks, 700);
    const answers = [c.joke[moves], c.fact[moves], c.question];
    const said = await words.ask(c.what, answers, { tall: true });
    const asked = said === 2;
    words.hush();
    bubble('me', answers[said]);
    if (!asked) {
      // The joke is good, and the other one is true. And then somebody starts to write, and doesn't
      await pace.wait(450);
      await says(c.fine[said], 700);
      await pace.wait(350);
      await writes(1200);
      feels('sad', 'worried'); // it was going to say something, and it's gone
      rabbit.kick({ lt: -260, rt: 260, squash: 1.4 });
      await pace.wait(400);
      sound.play('sniff');
      await words.ask(c.gone, [c.instead], { small: c.rule[said] });
      words.hush();
      bubble('me', c.sorry);
    }
    await pace.wait(350);
    feels('', 'curious');
    await says(c.told, 900);
    rabbit.feel('worried');
    await words.answers([c.together]);
    words.hush();
    bubble('me', c.together);
    await pace.wait(420);
    await says(c.thanks[0], 800);
    feels('glad', 'happy');
    sound.play('seeing');
    rabbit.kick({ squash: 3.2, lt: 220, rt: -220 });
    await pace.wait(2400); // it is good news, and there is time to read it and be glad
    // There is something else. And right then somebody calls the next one, and there goes the phone
    dots();
    rabbit.reading(850);
    await pace.wait(850, true);
    paper.drops();
  };
}

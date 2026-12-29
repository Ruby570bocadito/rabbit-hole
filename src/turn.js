// Your turn. The rock never says a word, so you answer for it, and the mole asks you a couple of things too. Nobody has
// to: if you don't say anything either, the mole takes that for an answer.

import { sound } from './sound.js';

export class Turn {
  constructor(host, label) {
    this.label = label;
    this.box = Object.assign(document.createElement('div'), { className: 'turn', innerHTML: '<p class="line" aria-live="polite"></p><div class="answers"></div>' });
    for (const type of ['pointerdown', 'keydown']) this.box.addEventListener(type, (e) => e.stopPropagation()); // these touches hurry nobody
    host.append(this.box);
  }

  show(line, answers, pressed) {
    const born = performance.now();
    const [said, buttons] = ['.line', '.answers'].map((x) => this.box.querySelector(x));
    said.textContent = line;
    said.hidden = !line;
    buttons.replaceChildren(...answers.map((text, i) => {
      const button = Object.assign(document.createElement('button'), { type: 'button', textContent: text });
      button.addEventListener('click', () => {
        if (performance.now() - born < 260) return; // the finger that was already there
        sound.play('tap');
        pressed(i);
      });
      return button;
    }));
    this.box.classList.remove('many');
    this.box.classList.add('in');
  }

  // Which button, or null if nobody touches any
  ask(answers, line = this.label, patience = 14000) {
    return new Promise((resolve) => {
      const done = (i) => { clearTimeout(timer); this.hide(); resolve(i); };
      // With nobody looking, it waits
      const over = () => { if (document.hidden) document.addEventListener('visibilitychange', over, { once: true }); else done(null); };
      const timer = setTimeout(over, patience);
      this.show(line, answers, done);
    });
  }

  // All of them on the screen, and all of them to be pressed, in any order. `pressed` gets which one and how many so
  // far. If nobody goes on, they go on by themselves
  all(answers, pressed, line = '', patience = 7000) {
    return new Promise((resolve) => {
      let [many, timer] = [0, 0];
      const left = () => [...this.box.querySelectorAll('.answers button:not(:disabled)')];
      const rest = () => { if (document.hidden) document.addEventListener('visibilitychange', rest, { once: true }); else left()[0]?.click(); };
      this.show(line, answers, (i) => {
        const button = this.box.querySelectorAll('.answers button')[i];
        button.disabled = true;
        pressed(i, ++many);
        clearTimeout(timer);
        if (left().length) timer = setTimeout(rest, many > 1 && patience < 7000 ? 700 : 3200);
        else setTimeout(() => { this.hide(); resolve(); }, 520);
      });
      this.box.classList.add('many');
      timer = setTimeout(() => { patience = 0; rest(); }, patience);
    });
  }

  hide() { this.box.classList.remove('in'); }

  end() { this.box.remove(); }
}

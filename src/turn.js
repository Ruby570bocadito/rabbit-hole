// Your turn again, and this time the patient is the rock. It never says a word, so you answer for it, with the same
// buttons you had. Nobody has to: if you don't say anything either, the mole takes that for an answer.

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
    this.box.classList.add('in');
  }

  // Which button, or null if nobody touches any
  ask(answers, line = this.label, patience = 12000) {
    return new Promise((resolve) => {
      const done = (i) => { clearTimeout(timer); this.hide(); resolve(i); };
      // With nobody looking, it waits
      const over = () => { if (document.hidden) document.addEventListener('visibilitychange', over, { once: true }); else done(null); };
      const timer = setTimeout(over, patience);
      this.show(line, answers, done);
    });
  }

  hide() { this.box.classList.remove('in'); }

  end() { this.box.remove(); }
}

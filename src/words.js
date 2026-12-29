// The words of the story, always in the same place: under everybody's feet, and right above what there is to press.
// What the mole says goes in a bubble, the story speaks plainly, and the buttons are what you say.

import { $ } from './dom.js';
import { sound } from './sound.js';

// Sentences with their own line are balanced one by one, so that no word ends up alone
function lines(box, text) {
  const all = text.split('\n');
  if (all[1]) box.replaceChildren(...all.flatMap((one) => [Object.assign(document.createElement('span'), { textContent: one }), ' ']));
  else box.textContent = text;
}

export class Words {
  constructor(stage, title = '') {
    this.page = Object.assign(document.createElement('section'), { className: 'words', innerHTML: `<div class="says">${title}<div class="said none" aria-live="polite"><h2></h2><p></p><small></small></div><div class="answers"></div></div>` });
    this.box = $(this.page, '.says');
    this.held = false; // there is a page open on top: nobody is in a hurry
    for (const type of ['pointerdown', 'keydown']) {
      this.box.addEventListener(type, (e) => { this.keys = type === 'keydown'; if (e.target.closest('button, a')) e.stopPropagation(); }); // these touches hurry nobody
    }
    stage.append(this.page);
    new ResizeObserver(() => this.#fit()).observe(this.page); // the phone turns, and the bubble too
  }

  // `mole`: he says it. `small`: a second line. `help`: who to call, with links. `tail`: where he is, from 0 to 1.
  // `flat`: it doesn't move at all
  say(text, { mole = false, small = '', help = '', tail = 0.72, flat = false } = {}) {
    const { box } = this;
    const said = $(box, '.said');
    box.classList.remove('in');
    void box.offsetWidth;
    said.classList.toggle('mole', mole);
    said.classList.toggle('none', !text);
    said.style.setProperty('--tail', `${Math.round(tail * 100)}%`);
    const h2 = $(box, 'h2');
    lines(h2, text || '');
    lines($(box, 'p'), small);
    $(box, 'small').innerHTML = help;
    said.querySelector('.unseen')?.remove();
    $(box, '.answers').replaceChildren();
    this.#fit();
    if (!flat) box.classList.add('in');
  }

  // The bubble is as wide as its words, also when they take two lines
  #fit() {
    const [said, h2] = ['.said', 'h2'].map((one) => $(this.box, one));
    h2.style.width = '';
    if (!said.classList.contains('mole') || !said.offsetWidth) return;
    const range = document.createRange();
    range.selectNodeContents(h2);
    const grown = said.getBoundingClientRect().width / said.offsetWidth; // it may be coming in
    h2.style.width = `${Math.ceil(range.getBoundingClientRect().width / grown) + 1}px`;
  }

  // Which one, or null if nobody touches any and there is no more patience. The links go below, and count on from there.
  // `tall`: one under the other. `pairs`: two by two
  answers(list, { patience, links = [], tall = false, pairs = false } = {}) {
    const row = $(this.box, '.answers');
    row.classList.toggle('tall', tall);
    row.classList.toggle('pairs', pairs);
    return new Promise((resolve) => {
      const born = performance.now();
      let timer;
      const done = (i) => { clearTimeout(timer); for (const b of row.children) b.disabled = true; resolve(i); };
      const make = (className) => (text, i) => {
        const button = Object.assign(document.createElement('button'), { type: 'button', className, textContent: text });
        button.addEventListener('click', () => {
          if (performance.now() - born < 260) return; // the finger that was already there
          sound.play('tap');
          done(className ? list.length + i : i);
        });
        return button;
      };
      row.replaceChildren(...list.map(make('')), ...links.map(make('less')));
      if (this.keys) row.firstElementChild?.focus({ preventScroll: true });
      if (!patience) return;
      const over = () => { if (document.hidden || this.held) timer = setTimeout(over, 1500); else done(null); };
      timer = setTimeout(over, patience);
    });
  }

  ask(text, list, how = {}) { this.say(text, how); return this.answers(list, how); }

  // What can be seen in the picture, for whoever listens to it
  tell(text) { $(this.box, '.said').append(Object.assign(document.createElement('span'), { className: 'unseen', textContent: text })); }

  // Something has just happened: the second line says it
  note(text) { $(this.box, 'p').textContent = text; }

  hush() { this.say('', { flat: true }); }

  // Out of the way, and back
  hide(on = true) { this.page.classList.toggle('gone', on); }

  end() { this.page.remove(); }
}

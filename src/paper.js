// A paper out of somebody's hands, big enough to read, and it turns over: at the front, what the test says about you; on
// the back, what is true.

import { slipSvg } from './slip.js';
import { SOURCES } from './sources.js';
import { sound } from './sound.js';

// Who says so, to open and read.
export function cite(ids, copy) {
  // The dot stays with the name before it when the line breaks
  const one = (id, i) => `<span><a href="${SOURCES[id].url}" target="_blank" rel="noopener">${copy.detail.by(SOURCES[id].by)}</a>${i < ids.length - 1 ? ' ·' : ''}</span>`;
  return ids.length ? `<cite>${copy.detail.source} ${ids.map(one).join(' ')}</cite>` : '';
}

export class Paper {
  constructor(stage, world, copy) {
    Object.assign(this, { world, copy });
    this.root = Object.assign(document.createElement('section'), { className: 'paper', innerHTML: '<div class="leaf" tabindex="-1"></div>' });
    this.leaf = this.root.firstChild;
    stage.append(this.root);
  }

  #move(frames, duration, easing) {
    if (this.world.still) return Promise.resolve();
    return this.leaf.animate(frames, { duration, easing, fill: 'none' }).finished;
  }

  // Where it is in somebody's hands: { x, y, w }, in the world
  #there({ x, y, w }) {
    const { world, leaf, root } = this;
    const [box, page] = [leaf.getBoundingClientRect(), root.getBoundingClientRect()];
    const to = world.toScreen(x, y);
    return `translate(${to.x - (box.left - page.left + box.width / 2)}px, ${to.y - (box.top - page.top + box.height / 2)}px) scale(${(w * to.z) / box.width}) rotate(-7deg)`;
  }

  // What the test says, or a side to read
  async show(what, from) {
    if (Array.isArray(what)) {
      this.leaf.className = 'leaf front';
      this.leaf.innerHTML = slipSvg(what, this.copy.result);
    } else this.#write(what);
    sound.play('page');
    this.root.classList.add('in');
    await this.#move([{ transform: this.#there(from) }, { transform: 'none' }], 560, 'cubic-bezier(.2, 1.15, .3, 1)');
  }

  // A side to read. `kind`: the truth, or the paper that you write
  #write({ title, html, kind }) {
    this.root.classList.toggle('high', kind !== 'truth'); // the questions go right under it
    this.leaf.className = `leaf back ${kind}`;
    this.leaf.innerHTML = `<h3>${title}</h3><div class="body">${html.replace(/(\d) %/g, '$1&nbsp;%')}</div>`;
  }

  // The other side
  async turn(side) {
    const at = (deg) => ({ transform: `perspective(1200px) rotateY(${deg}deg)` });
    sound.play('page');
    await this.#move([at(0), at(90)], 200, 'ease-in');
    this.#write(side);
    sound.play('seeing');
    await this.#move([at(-90), at(0)], 300, 'cubic-bezier(.2, 1.3, .4, 1)');
    this.leaf.focus({ preventScroll: true });
  }

  async back(to) {
    await this.#move([{ transform: 'none' }, { transform: this.#there(to) }], 330, 'cubic-bezier(.5, 0, .8, .4)');
    this.end();
  }

  // It slips out of somebody's hands, and down it goes
  async drops() {
    this.root.classList.add('free');
    await this.#move([{ transform: 'none' }, { transform: 'translateY(-34px) rotate(-6deg)', easing: 'cubic-bezier(.5, 0, .95, .7)', offset: 0.24 }, { transform: `translateY(${this.root.clientHeight}px) rotate(19deg)` }], 640, 'cubic-bezier(.2, .8, .4, 1)');
    this.end();
  }

  end() { this.root.remove(); }
}

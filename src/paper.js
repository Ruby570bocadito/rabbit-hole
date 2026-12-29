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

  async show(text, from) {
    this.leaf.className = 'leaf front';
    this.leaf.innerHTML = slipSvg(text, this.copy.result);
    sound.play('page');
    this.root.classList.add('in');
    await this.#move([{ transform: this.#there(from) }, { transform: 'none' }], 560, 'cubic-bezier(.2, 1.15, .3, 1)');
  }

  // The other side
  async turn(html) {
    const side = (deg) => `perspective(1200px) rotateY(${deg}deg)`;
    sound.play('page');
    await this.#move([{ transform: side(0) }, { transform: side(90) }], 200, 'ease-in');
    this.leaf.className = 'leaf back';
    this.leaf.innerHTML = `<h3>${this.copy.story.truth}</h3><div class="body">${html.replace(/(\d) %/g, '$1&nbsp;%')}</div>`;
    sound.play('seeing');
    await this.#move([{ transform: side(-90) }, { transform: side(0) }], 300, 'cubic-bezier(.2, 1.3, .4, 1)');
    this.leaf.focus({ preventScroll: true });
  }

  async back(to) {
    await this.#move([{ transform: 'none' }, { transform: this.#there(to) }], 330, 'cubic-bezier(.5, 0, .8, .4)');
    this.end();
  }

  end() { this.root.remove(); }
}

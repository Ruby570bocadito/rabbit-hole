// On a computer there is room around the feed, and the ground goes on there. Every stop pushes up a
// molehill: the longer you stay the bigger it gets, and each one comes up nearer to you. Nobody says
// why. Later, on the way out, the same ground is above you with a little sky, and refusing well brings
// it down.

const STEPS = 8; // molehills on each side, from the edge of the window to the phone

export const molehill = (name) => `<svg class="${name}" viewBox="0 0 60 26" aria-hidden="true"><path d="M0 27C5 14 14 3 27 2C32 0 38 2 41 6C49 10 56 18 60 27z" fill="#154138"/><path d="M0 27C5 14 14 3 27 2L31 2C24 9 21 17 22 27z" fill="#23664f"/><path d="M42 13l6 3-3 3zM33 8l4-1-1 4z" fill="#0f302c"/></svg>`;

export class Lawn {
  constructor({ path = [], up = false } = {}) {
    this.hills = 0;
    this.root = document.createElement('div');
    this.root.className = up ? 'lawn up' : 'lawn';
    this.root.setAttribute('aria-hidden', 'true');
    this.root.innerHTML = '<div></div><div></div>';
    document.body.prepend(this.root);
    for (const { seconds } of path) this.push(seconds);
  }

  // Somebody starts to push from below, and only stops when the video leaves.
  push(seconds = 0) {
    this.hill?.classList.add('done');
    const n = this.hills++;
    const pair = n >> 1; // left and right take turns, and so do the row in front and the one behind
    this.hill = document.createElement('i');
    this.hill.className = pair % 2 ? 'far' : '';
    this.hill.style.cssText = `left:${4 + 92 * Math.min(1, pair / STEPS)}%;animation-delay:${-seconds}s`;
    this.hill.innerHTML = molehill('heap');
    this.root.children[n % 2].append(this.hill);
  }

  // On the way out: 1 is the bottom, with just a line of sky, and 0 is almost there.
  deep(k) {
    this.root.style.setProperty('--deep', Math.max(0, Math.min(1, k)));
  }

  leave() {
    this.root.classList.add('gone');
    setTimeout(() => this.root.remove(), 700);
  }
}

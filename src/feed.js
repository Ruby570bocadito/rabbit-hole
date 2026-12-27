// The feed on screen: one post at a time, swipe up for the next.
// It measures one thing, how long each post stays still.

import { COLOURS, drawing, stickers } from './scenes.js';

const BEATS = [0, 1500, 3300]; // when each line of a post appears, in ms
const LOOP = 7200;
const SLIDE = 280;

const HEART = '<svg viewBox="0 0 32 32"><path d="M16 28S3 20 3 11a7 7 0 0 1 13-3.600a7 7 0 0 1 13 3.600c0 9-13 17-13 17z"/></svg>';
const TALK = '<svg viewBox="0 0 32 32"><path d="M16 4c7.700 0 13 4.800 13 11s-5.300 11-13 11c-1.400 0-2.800-.2-4-.5L5 29l1.600-6A10.300 10.300 0 0 1 3 15C3 8.800 8.300 4 16 4z"/></svg>';
const SHARE = '<svg viewBox="0 0 32 32"><path d="M18 5l12 10.500L18 26v-6.500C10 19.500 5.500 22 2 27c.7-8 5.500-14.500 16-15.500z"/></svg>';

// Invented numbers, always the same for the same post.
const fakeCount = (id, scale) => {
  let h = 7;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 9973;
  const n = 120 + (h * scale) % 48000;
  return n < 1000 ? `${n}` : `${(n / 1000).toFixed(1).replace('.', ',')} k`;
};

export function postCard(post) {
  const [bg, shade, text] = COLOURS[post.topic];
  const el = document.createElement('article');
  el.className = 'post';
  el.style.cssText = `--bg:${bg};--shade:${shade};--on:${text}`;
  el.innerHTML = `
    <div class="blob"></div>
    <div class="scene">${drawing(post.scene)}${stickers(post.hooks)}</div>
    <h2 class="hook"><span>${post.beats[0]}</span></h2>
    <p class="line" aria-live="off"><span></span></p>
    <div class="rail">
      <button class="like" type="button" aria-label="Me gusta" aria-pressed="false">${HEART}</button><b>${fakeCount(post.id, 37)}</b>
      <i>${TALK}</i><b>${fakeCount(post.id, 3)}</b>
      <i>${SHARE}</i>
    </div>
    <footer><span class="face">${post.name[0]}</span><span class="who">${post.name}</span><em>inventado</em></footer>
    <div class="bar"><i></i></div>`;
  return el;
}

// Right after a swipe, Chrome swallows the next click. Buttons next to the feed
// answer to the finger itself; keyboards and screen readers still send clicks.
export function press(button, fn) {
  let last = -Infinity;
  const go = (e) => { last = e.timeStamp; fn(); };
  button.addEventListener('pointerup', (e) => {
    const box = button.getBoundingClientRect();
    const inside = e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
    if (inside && e.button === 0) go(e);
  });
  button.addEventListener('click', (e) => { if (e.detail === 0 || e.timeStamp - last > 700) go(e); });
}

export class Feed {
  constructor(root, session, { onMove = () => {} } = {}) {
    this.root = root;
    this.session = session;
    this.onMove = onMove;
    this.likes = new Set();
    this.timers = [];
    this.hidden = 0;
    this.locked = true;
    this.stop = new AbortController();
  }

  start() {
    const { signal } = this.stop;
    const on = (target, type, fn, options = {}) => target.addEventListener(type, fn, { signal, ...options });
    on(this.root, 'pointerdown', (e) => this.#down(e));
    on(this.root, 'pointermove', (e) => this.#drag(e));
    on(this.root, 'pointerup', (e) => this.#release(e));
    on(this.root, 'pointercancel', (e) => this.#release(e));
    on(this.root, 'wheel', (e) => this.#wheel(e), { passive: false });
    on(window, 'keydown', (e) => {
      if (e.key === ' ' && e.target.closest?.('button')) return;
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); this.next(); }
    });
    on(document, 'visibilitychange', () => {
      if (document.hidden) this.hiddenSince = performance.now();
      else if (this.hiddenSince) { this.hidden += performance.now() - this.hiddenSince; this.hiddenSince = null; }
    });
    this.card = this.#place(this.session.current);
    this.#settle();
  }

  // Seconds this post has been standing still in front of the person.
  dwell() {
    const now = this.hiddenSince ?? performance.now();
    return Math.max(0, (now - this.since - this.hidden) / 1000);
  }

  next() {
    if (this.locked || this.grab) return false;
    this.locked = true;
    this.#prepare();
    this.#slide();
    return true;
  }

  freeze() {
    this.locked = true;
    this.grab = null;
    this.stop.abort();
    this.timers.forEach(clearTimeout);
    this.upcoming?.el.remove();
    this.card.style.transition = '';
    this.card.style.transform = '';
    return this.card;
  }

  #place(post) {
    const el = postCard(post);
    const like = el.querySelector('.like');
    press(like, () => {
      const on = like.getAttribute('aria-pressed') !== 'true';
      like.setAttribute('aria-pressed', on);
      this.likes[on ? 'add' : 'delete'](post.id);
    });
    this.root.append(el);
    return el;
  }

  #settle() {
    this.since = performance.now();
    this.hidden = 0;
    this.locked = false;
    this.card.classList.add('live');
    this.#playBeats();
  }

  #playBeats() {
    this.timers.forEach(clearTimeout);
    const line = this.card.querySelector('.line span');
    const say = (text) => {
      line.textContent = text;
      line.classList.remove('in');
      void line.offsetWidth;
      if (text) line.classList.add('in');
    };
    const beats = this.session.current.beats;
    const round = () => {
      say('');
      this.timers = [
        setTimeout(() => say(beats[1]), BEATS[1]),
        setTimeout(() => say(beats[2]), BEATS[2]),
        setTimeout(round, LOOP),
      ];
    };
    round();
  }

  // The next post is chosen when the finger starts to leave, using the time
  // spent so far. If the finger changes its mind, the choice is thrown away.
  #prepare() {
    const seconds = this.dwell();
    const post = this.session.propose(seconds);
    const el = this.#place(post);
    el.style.transform = 'translateY(100%)';
    this.upcoming = { post, el, seconds };
  }

  #slide() {
    const { post, el, seconds } = this.upcoming;
    const old = this.card;
    for (const card of [old, el]) card.style.transition = `transform ${SLIDE}ms cubic-bezier(.2,.8,.3,1)`;
    void el.offsetWidth;
    old.style.transform = 'translateY(-100%)';
    el.style.transform = 'translateY(0)';
    this.session.commit(seconds, post);
    this.upcoming = null;
    this.card = el;
    setTimeout(() => {
      old.remove();
      el.style.transition = '';
      if (!this.stop.signal.aborted) this.#settle();
      this.onMove();
    }, SLIDE + 20);
  }

  // A trackpad keeps sending events after the fingers lift: one push, one post.
  #wheel(e) {
    e.preventDefault();
    const now = performance.now();
    if (now - (this.lastWheel ?? -1e4) > 160) this.pushed = false;
    this.lastWheel = now;
    if (!this.pushed && e.deltaY > 4) this.pushed = this.next();
  }

  #down(e) {
    if (this.locked || e.target.closest('.like')) return;
    this.grab = { id: e.pointerId, y: e.clientY, at: performance.now(), dy: 0 };
    this.root.setPointerCapture?.(e.pointerId);
  }

  #drag(e) {
    const g = this.grab;
    if (!g || e.pointerId !== g.id) return;
    g.dy = e.clientY - g.y;
    if (g.dy < -6 && !this.upcoming) this.#prepare();
    const shown = g.dy < 0 ? g.dy : g.dy * 0.22;
    this.card.style.transform = `translateY(${shown}px)`;
    if (this.upcoming) this.upcoming.el.style.transform = `translateY(calc(100% + ${Math.min(0, g.dy)}px))`;
  }

  #release(e) {
    const g = this.grab;
    if (!g || e.pointerId !== g.id) return;
    this.grab = null;
    const speed = g.dy / Math.max(1, performance.now() - g.at);
    if (this.upcoming && (g.dy < -this.root.clientHeight * 0.14 || (speed < -0.3 && g.dy < -36))) {
      this.locked = true;
      this.#slide();
      return;
    }
    const cards = [this.card, this.upcoming?.el].filter(Boolean);
    cards.forEach((c) => (c.style.transition = 'transform 200ms ease-out'));
    this.card.style.transform = 'translateY(0)';
    if (this.upcoming) this.upcoming.el.style.transform = 'translateY(100%)';
    const leaving = this.upcoming?.el;
    this.upcoming = null;
    setTimeout(() => { leaving?.remove(); this.card.style.transition = ''; }, 210);
  }
}

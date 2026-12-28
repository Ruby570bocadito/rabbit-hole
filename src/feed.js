// The feed on screen: one post at a time, swipe up for the next.
// It measures how long each post stays still. And like every real feed, it has
// a way to say "not interested", hidden behind a long press and an arrow.

import { molehill } from './lawn.js';
import { sound } from './sound.js';
import { trap } from './trap.js';
import { colours, film } from './videos.js';

const BEATS = [0, 1500, 3300]; // when each beat of a video starts, in ms
const LOOP = 7200;
const SLIDE = 280;
const HOLD = 480; // ms with the finger still

const HEART = '<svg viewBox="0 0 32 32"><path d="M16 28S3 20 3 11a7 7 0 0 1 13-3.600a7 7 0 0 1 13 3.600c0 9-13 17-13 17z"/></svg>';
const TALK = '<svg viewBox="0 0 32 32"><path d="M16 4c7.700 0 13 4.800 13 11s-5.300 11-13 11c-1.400 0-2.800-.2-4-.5L5 29l1.600-6A10.300 10.300 0 0 1 3 15C3 8.800 8.300 4 16 4z"/></svg>';
const SHARE = '<svg viewBox="0 0 32 32"><path d="M18 5l12 10.500L18 26v-6.500C10 19.500 5.500 22 2 27c.7-8 5.500-14.500 16-15.500z"/></svg>';

const BROKEN = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M15 28S3 20 3 11a7 7 0 0 1 12-4.500L11 13l6 5-3 5z"/><path d="M18 28s11-8 11-17A7 7 0 0 0 18 6l-3 7 6 5-4 5z"/></svg>';

// Invented likes and comments, always the same for the same post.
const fakeCounts = (id, copy) => {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const likes = 200 * 10 ** ((h % 997) / 380);
  return [likes, likes * (0.01 + ((h >>> 12) % 97) / 900)].map((n) => (n < 1000 ? `${Math.round(n)}` : `${copy.number(n / 1000)} k`));
};

// Somebody digs under the video while you stay. It is easy to miss.
const HEAP = molehill('heap');

// A title goes big when it fits in two short lines.
const short = (title) => {
  const words = title.split(' ');
  return words.some((_, i) => words.slice(0, i).join(' ').length <= 12 && words.slice(i).join(' ').length <= 12);
};

export function postCard(post, copy) {
  const { wall, on } = colours(post);
  const [likes, comments] = fakeCounts(post.id, copy);
  const el = document.createElement('article');
  el.className = 'post';
  el.dataset.beat = 1;
  el.style.cssText = `--bg:${wall};--on:${on}`;
  el.innerHTML = `
    ${film(post)}
    <h2 class="hook${short(post.beats[0]) ? ' big' : ''}"><span>${post.beats[0]}</span></h2>
    <p class="line" aria-live="off"><span></span></p>
    <div class="rail">
      <button class="like" type="button" aria-label="${copy.like}" aria-pressed="false">${HEART}</button><b>${likes}</b>
      <i>${TALK}</i><b>${comments}</b>
      <button class="more" type="button" aria-label="${copy.more}" aria-haspopup="dialog">${SHARE}</button>
    </div>
    <footer>${HEAP}<span class="face">${post.name[0]}</span><span class="who">${post.name}<small>${copy.invented}</small></span></footer>`;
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
  // `onRefuse(card, post)` may answer with a promise: the next post waits for it.
  constructor(root, session, { copy, onMove = () => {}, onRefuse = () => {} }) {
    this.root = root;
    this.session = session;
    this.copy = copy;
    this.onMove = onMove;
    this.onRefuse = onRefuse;
    this.likes = new Set();
    this.timers = [];
    this.hidden = 0;
    this.locked = true;
    this.stop = new AbortController();
  }

  // The first video, still paused.
  show() {
    this.card ??= this.#place(this.session.current);
  }

  start() {
    const { signal } = this.stop;
    const on = (target, type, fn, options = {}) => target.addEventListener(type, fn, { signal, ...options });
    on(this.root, 'pointerdown', (e) => this.#down(e));
    on(this.root, 'pointermove', (e) => this.#drag(e));
    on(this.root, 'pointerup', (e) => this.#release(e));
    on(this.root, 'pointercancel', (e) => this.#release(e));
    on(window, 'wheel', (e) => this.#wheel(e), { passive: false }); // on a computer the mouse may be beside the phone
    on(this.root, 'contextmenu', (e) => { e.preventDefault(); this.menu(); });
    on(window, 'keydown', (e) => {
      if (this.sheet) { if (e.key === 'Escape') this.#shut(); return; }
      if (e.key === ' ' && e.target.closest?.('button')) return;
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); this.#onward(); }
    });
    on(document, 'visibilitychange', () => {
      if (document.hidden) this.hiddenSince = performance.now();
      else if (this.hiddenSince) { this.hidden += performance.now() - this.hiddenSince; this.hiddenSince = null; }
    });
    this.show();
    this.#settle();
  }

  // Something is moving or open: this is not a stop.
  get busy() {
    return Boolean(this.locked || this.grab || this.sheet);
  }

  // Seconds this post has been standing still in front of the person.
  dwell() {
    const now = this.hiddenSince ?? performance.now();
    return Math.max(0, (now - this.since - this.hidden) / 1000);
  }

  // Somebody wants to go on: to the next video, or past what they are reading.
  #onward() {
    if (!this.hurry) return this.next();
    this.hurry();
    return true;
  }

  next() {
    if (this.busy) return false;
    this.locked = true;
    this.#prepare();
    this.#slide();
    return true;
  }

  // What every feed keeps behind a long press.
  menu() {
    if (this.locked || this.sheet) return;
    this.#unhold();
    this.#letGo();
    navigator.vibrate?.(12);
    sound.play('menu');
    const sheet = document.createElement('div');
    sheet.className = 'sheet';
    sheet.setAttribute('aria-label', this.copy.more);
    sheet.innerHTML = `<div><button class="no" type="button">${BROKEN}${this.copy.notInterested}</button><button class="cancel" type="button">${this.copy.cancel}</button></div>`;
    this.sheet = sheet;
    this.shutSheet = trap(sheet, () => this.#shut());
    this.root.after(sheet);
    press(sheet.querySelector('.no'), () => { this.#shut(); this.#refuse(); });
    press(sheet.querySelector('.cancel'), () => this.#shut());
    sheet.addEventListener('pointerdown', (e) => { if (e.target === sheet) this.#shut(); });
    sheet.querySelector('.no').focus({ preventScroll: true });
  }

  #shut() {
    if (this.sheet) this.shutSheet();
    this.sheet = null;
  }

  async #refuse() {
    if (this.locked) return;
    this.locked = true;
    sound.play('refuse');
    const { card, session } = this;
    const refused = session.current;
    const post = session.refuse();
    const el = this.#place(post);
    el.style.transform = 'translateY(100%)';
    this.upcoming = { post, el };
    await this.#read(this.onRefuse(card, refused));
    if (!this.stop.signal.aborted) this.#slide();
  }

  // The answer stays until it is read, or until they are done with it.
  async #read(answer) {
    let soon;
    const done = new Promise((go) => { soon = setTimeout(() => { this.hurry = go; }, 600); }); // not with the same tap
    await Promise.race([answer, done]);
    clearTimeout(soon);
    this.hurry = null;
  }

  freeze() {
    this.locked = true;
    this.grab = null;
    this.#unhold();
    this.#shut();
    this.stop.abort();
    document.body.style.removeProperty('--around');
    this.timers.forEach(clearTimeout);
    this.upcoming?.el.remove();
    this.card.style.transition = '';
    this.card.style.transform = '';
    return this.card;
  }

  #place(post) {
    const el = postCard(post, this.copy);
    const like = el.querySelector('.like');
    press(like, () => {
      const on = like.getAttribute('aria-pressed') !== 'true';
      like.setAttribute('aria-pressed', on);
      if (on) sound.play('like');
      this.likes[on ? 'add' : 'delete'](post.id);
    });
    press(el.querySelector('.more'), () => this.menu());
    this.root.append(el);
    return el;
  }

  #settle() {
    this.since = performance.now();
    this.hidden = 0;
    this.locked = false;
    document.body.style.setProperty('--around', colours(this.session.current).wall); // on a computer there is room around the phone
    this.card.classList.add('live');
    this.#playBeats();
  }

  // A video has three beats. The drawing changes with the words, and then it loops.
  #playBeats() {
    this.timers.forEach(clearTimeout);
    const { card } = this;
    const line = card.querySelector('.line span');
    const { beats, topic } = this.session.current;
    let loop = false;
    const beat = (n) => {
      sound.play('beat', { n, topic, loop });
      card.dataset.beat = n;
      line.textContent = n > 1 ? beats[n - 1] : '';
      line.classList.remove('in');
      void line.offsetWidth;
      if (n > 1) line.classList.add('in');
    };
    const round = () => {
      beat(1);
      this.timers = [setTimeout(beat, BEATS[1], 2), setTimeout(beat, BEATS[2], 3), setTimeout(() => { loop = true; round(); }, LOOP)];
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
    sound.play('swipe');
    for (const card of [old, el]) card.style.transition = `transform ${SLIDE}ms cubic-bezier(.2,.8,.3,1)`;
    void el.offsetWidth;
    old.style.transform = 'translateY(-100%)';
    el.style.transform = 'translateY(0)';
    if (seconds !== undefined) this.session.commit(seconds, post); // a refusal is already written down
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
    if (e.ctrlKey) return; // that is zoom
    e.preventDefault();
    const now = performance.now();
    if (now - (this.lastWheel ?? -1e4) > 160) this.pushed = false;
    this.lastWheel = now;
    if (!this.pushed && e.deltaY > 4) this.pushed = this.#onward();
  }

  #down(e) {
    if (this.hurry) { this.hurry(); return; }
    if (this.busy || e.target.closest('button')) return;
    this.grab = { id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now(), dy: 0 };
    if (e.button === 0) { // every feed has this
      this.holding = setTimeout(() => this.menu(), HOLD);
      this.knocking = setTimeout(() => sound.play('hold'), HOLD / 4);
    }
    this.root.setPointerCapture?.(e.pointerId);
  }

  #drag(e) {
    const g = this.grab;
    if (!g || e.pointerId !== g.id) return;
    g.dy = e.clientY - g.y;
    if (Math.hypot(g.dy, e.clientX - g.x) > 9) this.#unhold();
    if (g.dy < -6 && !this.upcoming) this.#prepare();
    const shown = g.dy < 0 ? g.dy : g.dy * 0.22;
    this.card.style.transform = `translateY(${shown}px)`;
    if (this.upcoming) this.upcoming.el.style.transform = `translateY(calc(100% + ${Math.min(0, g.dy)}px))`;
  }

  #release(e) {
    const g = this.grab;
    if (!g || e.pointerId !== g.id) return;
    this.grab = null;
    this.#unhold();
    const speed = g.dy / Math.max(1, performance.now() - g.at);
    if (this.upcoming && (g.dy < -this.root.clientHeight * 0.14 || (speed < -0.3 && g.dy < -36))) {
      this.locked = true;
      this.#slide();
      return;
    }
    this.#letGo();
  }

  #unhold() {
    clearTimeout(this.holding);
    clearTimeout(this.knocking);
  }

  // The finger changed its mind: everything goes back to its place.
  #letGo() {
    this.grab = null;
    const cards = [this.card, this.upcoming?.el].filter(Boolean);
    cards.forEach((c) => (c.style.transition = 'transform 200ms ease-out'));
    this.card.style.transform = 'translateY(0)';
    if (this.upcoming) this.upcoming.el.style.transform = 'translateY(100%)';
    const leaving = this.upcoming?.el;
    this.upcoming = null;
    setTimeout(() => { leaving?.remove(); this.card.style.transition = ''; }, 210);
  }
}

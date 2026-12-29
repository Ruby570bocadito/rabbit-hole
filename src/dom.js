// Small things every screen needs.

export const $ = (root, selector) => root.querySelector(selector);
// A click, and not the second half of a double one that was for the page before.
export const tapped = (button) => new Promise((resolve) => {
  const born = performance.now();
  button.addEventListener('click', () => { if (performance.now() - born > 300) resolve(); });
});
// The menu was closed, or it was already open
export const calledOff = (error) => ['AbortError', 'InvalidStateError'].includes(error?.name);

// A black page with the dots, ready to go in a phone.
export function page(inner, now) {
  const root = Object.assign(document.createElement('section'), { className: 'dots', tabIndex: -1, innerHTML: `<canvas aria-hidden="true"></canvas>${inner}` });
  root.dataset.now = now;
  return root;
}

// Who sends the test around. Nobody you know.
export function sender(copy, avatar) {
  const face = Object.assign(document.createElement('span'), { className: 'face' });
  avatar.then((picture) => {
    const own = Object.assign(document.createElement('canvas'), { width: picture.width, height: picture.height });
    own.getContext('2d').drawImage(picture, 0, 0);
    face.append(own);
  });
  return [face, Object.assign(document.createElement('p'), { innerHTML: copy.sender + (copy.invented ? `<small>${copy.invented}</small>` : '') })];
}

// The card on the cover grows until it is the whole screen.
export function opened(screen) {
  screen.classList.add('opening');
  return Promise.race([wait(600), new Promise((resolve) => { screen.addEventListener('animationend', resolve, { once: true }); })]).then(() => screen.classList.remove('opening'));
}

// One answer, and not the finger that was already there.
export function choice(screen) {
  const born = performance.now();
  const over = new AbortController();
  return new Promise((resolve) => screen.querySelectorAll('.answers button').forEach((b) => b.addEventListener('click', () => {
    if (performance.now() - born < 260) return;
    over.abort();
    resolve(Number(b.value));
  }, { signal: over.signal })));
}

export const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

// The answer to whoever sent you a test. True if it had to be copied.
export async function send(message) {
  const url = location.href.split(/[?#]/)[0];
  try {
    await navigator.share({ text: message, url });
    return false;
  } catch (error) { if (calledOff(error)) return false; }
  const text = `${message} ${url}`;
  try { await navigator.clipboard.writeText(text); } catch { byHand(text); }
  return true;
}

// Where the page may not touch the clipboard, the old way.
export function byHand(text) {
  const box = Object.assign(document.createElement('textarea'), { value: text, style: 'position:fixed;opacity:0' });
  document.body.append(box);
  box.select();
  document.execCommand('copy');
  box.remove();
}

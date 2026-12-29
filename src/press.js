// Right after a swipe, Chrome swallows the next click. This button answers to the
// finger itself; keyboards and screen readers still send clicks.
export function press(button, fn) {
  let last = -Infinity;
  const go = (e) => { last = e.timeStamp; fn(e); };
  button.addEventListener('pointerup', (e) => {
    const box = button.getBoundingClientRect();
    const inside = e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
    if (inside && e.button === 0) go(e);
  });
  button.addEventListener('click', (e) => { if (e.detail === 0 || e.timeStamp - last > 700) go(e); });
}

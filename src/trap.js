// A dialog on top of everything: Tab goes round inside it, Escape closes it, and
// on closing the focus goes back to where it was.

export function trap(box, close) {
  const before = document.activeElement;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    if (e.key !== 'Tab') return;
    e.preventDefault();
    const all = [...box.querySelectorAll('a[href], button')];
    all.at((all.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1)) % all.length).focus();
  });
  return () => { box.remove(); if (before?.isConnected) before.focus({ preventScroll: true }); };
}

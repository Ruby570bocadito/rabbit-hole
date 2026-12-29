// Waiting, with the right to be impatient. A tap never skips the story: it
// only hurries the line on screen.

export class Pace {
  constructor(stage, world) {
    this.world = world;
    this.stop = new AbortController();
    this.hurry = () => {};
    const on = (target, type, fn) => target.addEventListener(type, fn, { signal: this.stop.signal });
    const faster = () => { if (world.poked) return; this.hurry(); world.speed = 2.6; };
    const calm = () => { world.speed = 1; };
    on(stage, 'pointerdown', faster);
    on(stage, 'pointerup', calm);
    on(stage, 'pointercancel', calm);
    on(window, 'keydown', (e) => { if ([' ', 'Enter', 'ArrowDown', 'ArrowRight'].includes(e.key)) { world.poked = false; faster(); setTimeout(calm, 500); } });
  }

  // `firm`: this one can't be hurried
  wait(ms, firm = false) {
    return new Promise((resolve) => {
      // With nobody looking, or with a page open on top, the story waits
      const over = () => {
        if (document.hidden) document.addEventListener('visibilitychange', over, { once: true });
        else if (this.held) setTimeout(over, 300);
        else resolve();
      };
      const timer = setTimeout(over, ms);
      this.hurry = firm ? () => {} : () => { clearTimeout(timer); resolve(); };
    });
  }

  // From here on, everything waits for a button.
  end() {
    this.stop.abort();
    this.world.speed = 1;
  }
}

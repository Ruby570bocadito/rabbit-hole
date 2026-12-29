// "How many colours do you see?" Thirty-nine stripes, and a screen that only has three. Come closer and there they are.

import { clamp, ease, mix } from './ink.js';

export const STRIPES = 39;

// From violet to brown, the long way round
const at = [[118, 60, 190], [70, 70, 205], [40, 120, 220], [40, 175, 215], [40, 180, 140], [90, 185, 60], [190, 210, 40], [250, 215, 30], [246, 160, 36], [235, 105, 40], [214, 52, 52], [170, 40, 80], [120, 60, 50]];
export const stripe = (i) => {
  const t = (i / (STRIPES - 1)) * (at.length - 1);
  const k = Math.min(at.length - 2, Math.floor(t));
  return at[k].map((v, c) => Math.round(mix(v, at[k + 1][c], t - k)));
};
const css = ([r, g, b]) => `rgb(${r} ${g} ${b})`;
const YELLOW = 21; // the one we go to
const WIDE = 6; // dots of the screen in each stripe

export class Colours {
  // Between `above` and `below`, or in the middle of the page
  constructor(canvas, { above, below, still } = {}) {
    Object.assign(this, { canvas, above, below, still, closer: 0 });
    this.sized = new ResizeObserver(() => this.draw());
    this.sized.observe(canvas);
  }

  end() { this.sized.disconnect(); }

  // 0, the whole picture; 1, the dots of the screen; 2, what each dot is made of
  go(to, ms = 1500) {
    const from = this.closer;
    if (this.still) { this.closer = to; this.draw(); return Promise.resolve(); }
    return new Promise((resolve) => {
      const start = performance.now();
      const step = (now) => {
        const t = clamp((now - start) / ms, 0, 1);
        this.closer = mix(from, to, ease(t));
        this.draw();
        if (t < 1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  draw() {
    const { canvas, above, below, closer } = this;
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const dpr = Math.min(3, devicePixelRatio || 1);
    Object.assign(canvas, { width: Math.round(w * dpr), height: Math.round(h * dpr) });
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const top = above ? above.offsetTop + above.offsetHeight + 18 : h * 0.2;
    const bottom = below ? below.offsetTop - 18 : h * 0.68;
    const pad = w * 0.07;
    const box = { x: pad, y: top, w: w - 2 * pad, h: Math.max(60, bottom - top) };
    ctx.beginPath();
    ctx.roundRect(box.x, box.y, box.w, box.h, 22);
    ctx.clip();
    // One dot of the screen measures `s`: from a hair to a brick
    const small = box.w / (STRIPES * WIDE);
    const s = small * (box.w / 4.6 / small) ** (closer / 2);
    const middle = { x: (YELLOW + 0.5) * WIDE, y: 40.5 };
    const near = clamp(closer * 1.6, 0, 1); // the yellow goes to the middle
    const cx = box.x + box.w * mix((YELLOW + 0.5) / STRIPES, 0.5, near);
    const cy = box.y + box.h / 2;
    if (s < 5) {
      for (let i = 0; i < STRIPES; i++) { ctx.fillStyle = css(stripe(i)); ctx.fillRect(cx + (i * WIDE - middle.x) * s, box.y, WIDE * s + 0.7, box.h); }
      return;
    }
    const gap = clamp((s - 5) / 12, 0, 1) * 0.08 * s;
    const apart = clamp((s - 16) / 26, 0, 1); // each dot opens into its three lights
    ctx.fillStyle = '#05060a';
    ctx.fillRect(box.x, box.y, box.w, box.h);
    const [x0, x1] = [Math.floor(middle.x - (cx - box.x) / s), Math.ceil(middle.x + (box.x + box.w - cx) / s)];
    const [y0, y1] = [Math.floor(middle.y - (cy - box.y) / s), Math.ceil(middle.y + (box.y + box.h - cy) / s)];
    for (let x = x0; x <= x1; x++) {
      const rgb = stripe(clamp(Math.floor(x / WIDE), 0, STRIPES - 1));
      for (let y = y0; y <= y1; y++) {
        const [px, py, d] = [cx + (x - middle.x) * s + gap / 2, cy + (y - middle.y) * s + gap / 2, s - gap];
        if (apart < 1) { ctx.globalAlpha = 1 - apart; ctx.fillStyle = css(rgb); ctx.fillRect(px, py, d, d); }
        if (!apart) continue;
        ctx.globalAlpha = apart;
        rgb.forEach((v, c) => {
          ctx.fillStyle = css([0, 1, 2].map((k) => (k === c ? Math.round(26 + v * 0.9) : 14)));
          ctx.beginPath();
          ctx.roundRect(px + (c * d) / 3 + d * 0.035, py, d / 3 - d * 0.07, d, d * 0.1);
          ctx.fill();
        });
      }
    }
    ctx.globalAlpha = 1;
  }
}

// A picture that is still, and does not look it. Four shades one after another, always in the same order:
// black, blue, white, yellow. Most people see the wheels turn that way (Conway and others, 2005).
// It is drawn once. In any other order that reads the same from both sides, nobody sees anything move.

const SHADES = ['#05060a', '#2a4fd0', '#ffffff', '#f2dc2a'];
const PLAIN = ['#05060a', '#2a4fd0', '#ffffff', '#2a4fd0'];
const PART = [0.16, 0.34, 0.16, 0.34]; // the dark and the white ones are thin
const TURN = Math.PI * 2;

export function wheel(ctx, x, y, r, dir = 1, { rings = 5, units = 12, trick = true } = {}) {
  const shades = trick ? SHADES : PLAIN;
  for (let ring = 0; ring < rings; ring++) {
    const [out, inn] = [r * 0.79 ** ring, r * 0.79 ** (ring + 1)];
    const unit = TURN / units;
    let a = ring % 2 ? unit / 2 : 0;
    for (let u = 0; u < units; u++) for (let k = 0; k < 4; k++) {
      const b = a + unit * PART[k];
      ctx.fillStyle = shades[k];
      ctx.beginPath();
      ctx.arc(x, y, out, dir * a, dir * (b + 0.004), dir < 0);
      ctx.arc(x, y, inn, dir * (b + 0.004), dir * a, dir > 0);
      ctx.fill();
      a = b;
    }
  }
  ctx.fillStyle = SHADES[0];
  ctx.beginPath();
  ctx.arc(x, y, r * 0.79 ** rings, 0, TURN);
  ctx.fill();
}

// As many as fit, touching, each one the other way round from its neighbours.
export function wheels(canvas, { top = 0, bottom = 1, columns = 2, trick = true, rings, units } = {}) {
  const { clientWidth: w, clientHeight: h } = canvas;
  if (!w || !h) return;
  const dpr = Math.min(3, devicePixelRatio || 1);
  Object.assign(canvas, { width: Math.round(w * dpr), height: Math.round(h * dpr) });
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const room = (bottom - top) * h;
  const rows = Math.max(1, Math.round((room / w) * columns));
  const d = Math.min(w / columns, room / rows);
  const [x0, y0] = [(w - d * columns) / 2, top * h + (room - d * rows) / 2];
  for (let i = 0; i < columns; i++) for (let j = 0; j < rows; j++) wheel(ctx, x0 + d * (i + 0.5), y0 + d * (j + 0.5), d * 0.485, (i + j) % 2 ? -1 : 1, { trick, rings, units });
}

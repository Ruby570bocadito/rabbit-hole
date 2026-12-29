// A picture that is still, and does not look it. Four shades one after another, always in the same order: black, a
// dark colour, white, yellow. Most people see the wheels turn that way (Conway and others, 2005).
// It works best with the dark one as bright as a fifth of the white, and the yellow, three fifths (Atala-Gérard and Bach, 2017).
// It is drawn once. Without the yellow it reads the same from both sides, and nobody sees anything move.

const BLACK = '#000000';
const BLUE = '#3f73ff';
const YELLOW = '#e8ce1f';
const PART = [0.16, 0.34, 0.16, 0.34]; // the dark and the white ones are thin
const TURN = Math.PI * 2;

export function wheel(ctx, x, y, r, dir = 1, { rings = 5, units = 12, trick = true, colour = BLUE } = {}) {
  const shades = [BLACK, colour, '#ffffff', trick ? YELLOW : colour];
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
  ctx.fillStyle = BLACK;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.79 ** rings, 0, TURN);
  ctx.fill();
}

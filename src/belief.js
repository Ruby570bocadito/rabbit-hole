// A small Bayesian linear model that learns one thing: how many seconds
// this person will stay on a post. It starts knowing nothing about them and
// is updated after every swipe, inside the browser.
//
// Its memory fades: each new post makes every older stop count 3% less.
// Without that, the feed would never let go of an old taste. The number comes
// from repeating a published audit of TikTok inside this feed (sim/audit.mjs).

export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function gaussian(random) {
  let u = 0;
  while (u === 0) u = random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
}

export const dot = (a, b) => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
};

// Inverse of a small symmetric positive definite matrix.
function invert(matrix) {
  const n = matrix.length;
  const rows = matrix.map((row, i) => [...row, ...row.map((_, j) => Number(i === j))]);
  for (let i = 0; i < n; i++) {
    const pivot = rows[i][i];
    for (let j = i; j < 2 * n; j++) rows[i][j] /= pivot;
    for (let r = 0; r < n; r++) {
      const factor = rows[r][i];
      if (r === i || factor === 0) continue;
      for (let j = i; j < 2 * n; j++) rows[r][j] -= factor * rows[i][j];
    }
  }
  return rows.map((row) => Float64Array.from(row.slice(n)));
}

// Cholesky: the triangular L with L times its own transpose equal to the matrix.
function lowerRoot(matrix) {
  const L = matrix.map(() => new Float64Array(matrix.length));
  for (let i = 0; i < matrix.length; i++) {
    for (let j = 0; j <= i; j++) {
      let sum = matrix[i][j];
      for (let k = 0; k < j; k++) sum -= L[i][k] * L[j][k];
      L[i][j] = i === j ? Math.sqrt(Math.max(sum, 1e-9)) : sum / L[j][j];
    }
  }
  return L;
}

export class Belief {
  constructor({ size, baseSeconds = 3, baseSpread = 1.5, spread = 1.2, noise = 1.5, memory = 0.97 }) {
    this.size = size;
    this.noise = noise;
    this.memory = memory;
    this.prior = Float64Array.from({ length: size }, (_, i) => (i === 0 ? baseSeconds : 0));
    this.trust = Float64Array.from({ length: size }, (_, i) => 1 / (i === 0 ? baseSpread : spread) ** 2);
    // What the stops have said so far. Recent ones are louder.
    this.evidence = Array.from({ length: size }, () => new Float64Array(size));
    this.pull = new Float64Array(size);
    this.#settle();
  }

  clone() {
    const copy = new Belief({ size: this.size, noise: this.noise, memory: this.memory });
    copy.prior = this.prior;
    copy.trust = this.trust;
    copy.evidence = this.evidence.map((row) => Float64Array.from(row));
    copy.pull = Float64Array.from(this.pull);
    copy.#settle();
    return copy;
  }

  predict(x) {
    return dot(this.mean, x);
  }

  // One observation: this person stayed `seconds` on the post described by x.
  // `weight` is how many ordinary stops it counts as.
  learn(x, seconds, weight = 1) {
    const { evidence, pull, size, memory } = this;
    const strength = weight / this.noise ** 2;
    const surprise = strength * (seconds - dot(this.prior, x));
    for (let i = 0; i < size; i++) {
      pull[i] = memory * pull[i] + surprise * x[i];
      for (let j = 0; j < size; j++) evidence[i][j] = memory * evidence[i][j] + strength * x[i] * x[j];
    }
    this.#settle();
  }

  // Joins what was assumed at the start with what the stops have said.
  #settle() {
    this.cov = invert(this.evidence.map((row, i) => row.map((v, j) => v + (i === j ? this.trust[i] : 0))));
    this.mean = this.prior.map((m, i) => m + dot(this.cov[i], this.pull));
    this.lower = null;
  }

  // One plausible version of the person, drawn from what is known so far.
  // Little evidence gives very different draws, so the feed explores.
  // More evidence gives similar draws, so the feed insists.
  // `curiosity` scales how far a draw may stray from the best guess.
  sample(random, curiosity = 1) {
    const { mean, size } = this;
    const L = (this.lower ??= lowerRoot(this.cov)); // the same until it learns again
    const z = Array.from({ length: size }, () => gaussian(random));
    return mean.map((m, i) => {
      let stray = 0;
      for (let k = 0; k <= i; k++) stray += L[i][k] * z[k];
      return m + curiosity * stray;
    });
  }

  // How much one past stop moved each weight, `age` posts later. Adding this up
  // over every stop gives exactly mean - prior: the explanation is the model.
  influence(x, seconds, { age = 0, weight = 1 } = {}) {
    const surprise = (weight * this.memory ** age * (seconds - dot(this.prior, x))) / this.noise ** 2;
    return this.cov.map((row) => dot(row, x) * surprise);
  }
}

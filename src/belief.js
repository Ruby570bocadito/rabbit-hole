// A small Bayesian linear model that learns one thing: how many seconds
// this person will stay on a post. It starts knowing nothing about them and
// is updated after every swipe, inside the browser.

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

export class Belief {
  constructor({ size, baseSeconds = 3, baseSpread = 1.5, spread = 1.2, noise = 1.5 }) {
    this.size = size;
    this.noise = noise;
    this.prior = new Float64Array(size);
    this.prior[0] = baseSeconds;
    this.mean = Float64Array.from(this.prior);
    this.cov = Array.from({ length: size }, (_, i) => {
      const row = new Float64Array(size);
      row[i] = (i === 0 ? baseSpread : spread) ** 2;
      return row;
    });
  }

  clone() {
    const copy = Object.create(Belief.prototype);
    copy.size = this.size;
    copy.noise = this.noise;
    copy.prior = this.prior;
    copy.mean = Float64Array.from(this.mean);
    copy.cov = this.cov.map((row) => Float64Array.from(row));
    return copy;
  }

  predict(x) {
    return dot(this.mean, x);
  }

  // One observation: this person stayed `seconds` on the post described by x.
  learn(x, seconds) {
    const { cov, mean, size, noise } = this;
    const gain = cov.map((row) => dot(row, x));
    const variance = noise ** 2 + dot(gain, x);
    const surprise = seconds - dot(mean, x);
    for (let i = 0; i < size; i++) mean[i] += (gain[i] * surprise) / variance;
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) cov[i][j] -= (gain[i] * gain[j]) / variance;
    }
  }

  // One plausible version of the person, drawn from what is known so far.
  // Little evidence gives very different draws, so the feed explores.
  // More evidence gives similar draws, so the feed insists.
  // `curiosity` scales how far a draw may stray from the best guess.
  sample(random, curiosity = 1) {
    const { cov, mean, size } = this;
    const L = cov.map(() => new Float64Array(size));
    for (let i = 0; i < size; i++) {
      for (let j = 0; j <= i; j++) {
        let sum = cov[i][j];
        for (let k = 0; k < j; k++) sum -= L[i][k] * L[j][k];
        L[i][j] = i === j ? Math.sqrt(Math.max(sum, 1e-9)) : sum / L[j][j];
      }
    }
    const z = Array.from({ length: size }, () => gaussian(random));
    return mean.map((m, i) => {
      let stray = 0;
      for (let k = 0; k <= i; k++) stray += L[i][k] * z[k];
      return m + curiosity * stray;
    });
  }

  // How much one past stop moved each weight. Adding this up over every stop
  // gives exactly mean - prior, so the explanation is the model, not a story.
  influence(x, seconds) {
    const surprise = (seconds - dot(this.prior, x)) / this.noise ** 2;
    return this.cov.map((row) => dot(row, x) * surprise);
  }
}

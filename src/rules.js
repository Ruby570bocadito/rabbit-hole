// What each of these tests says, as a function. You and the stone go through the same one. All we decide is what a
// stone does, and it is always nothing.

export const RULES = {
  // The video: with only one or two dots gone, it may be ADHD. None at all is our reading
  dots: ({ gone }) => (gone < 3 ? 'maybe' : 'free'),
  // The message: more than ten seconds without coughing, and the lungs are fine
  breath: ({ held }) => (held >= 10 ? 'fine' : 'bad'),
  // The challenge: several fingers down, and it may be ADHD
  fingers: ({ down }) => (down >= 3 ? 'maybe' : 'free'),
  // The articles: you yawn, they don't, and they are a psychopath
  yawn: ({ caught }) => (caught ? 'fine' : 'maybe'),
  // The message: if it moves, you are stressed
  picture: ({ moves }) => ['none', 'some', 'much'][moves],
};

// No dot vanishes, it never breathes, it never yawns, nothing moves.
// The five sentences are things you don't do, and it doesn't.
export const STONE = { gone: 0, held: Infinity, down: 5, caught: false, moves: 0 };

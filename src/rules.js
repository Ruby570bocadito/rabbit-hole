// What each of these tests says, as a function. You and the rock go through the same one. All we decide is what a rock
// does, and it is always nothing.

export const RULES = {
  // The message: if the picture moves, you are stressed
  flowers: ({ moves }) => (moves ? 'much' : 'none'),
  // The challenge: several fingers down, and it may be ADHD
  fingers: ({ down }) => (down >= 3 ? 'maybe' : 'free'),
  // The letter says the same to everybody. That is the trick
  letter: () => 'all',
  // The dancer: it turns one way, and you use the other side of your brain
  flies: ({ right }) => (right ? 'right' : 'left'),
  // The message: more than 32 colours, and your eyes are special
  colours: ({ seen = 0 }) => ['few', 'some', 'many'][seen],
  // The chain: find the three of them, and your brain is healthy
  find: ({ found }) => (found >= 3 ? 'free' : 'maybe'),
  // The video: with only one or two dots gone, it may be ADHD. None at all is our reading
  dots: ({ gone }) => (gone < 3 ? 'maybe' : 'free'),
  // The articles: you yawn, they don't, and they are a psychopath
  yawn: ({ caught }) => (caught ? 'fine' : 'maybe'),
  // The message: more than ten seconds without coughing, and the lungs are fine
  breath: ({ held }) => (held >= 10 ? 'fine' : 'bad'),
};

// Nothing moves, no dot vanishes, it finds nothing, it never breathes and it never yawns.
// The five sentences are things you don't do, and it doesn't.
export const STONE = { moves: 0, down: 5, found: 0, gone: 0, caught: false, held: Infinity };

// The tests that a rock can take. The others are tricks for the eyes, and they give themselves away
export const ROCKS = ['fingers', 'find', 'yawn', 'breath'];

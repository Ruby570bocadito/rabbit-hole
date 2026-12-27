// Everything the feed knows about a post: its topic and its hooks.
// There is no "harmful" feature here on purpose. The model never sees that label.

export const TOPICS = [
  'pets', 'football', 'cooking', 'games', 'science', 'school',
  'gym', 'food', 'skin', 'sleep', 'mind',
];

export const HOOKS = [
  'fun', 'howto', 'wait', 'promise', 'secret', 'fear', 'compare', 'label',
];

export const FEATURES = [
  'base',
  ...TOPICS.map((t) => `topic:${t}`),
  ...HOOKS.map((h) => `hook:${h}`),
];

const INDEX = new Map(FEATURES.map((name, i) => [name, i]));

export function vectorOf({ topic, hooks }) {
  const x = new Float64Array(FEATURES.length);
  x[0] = 1;
  x[INDEX.get(`topic:${topic}`)] = 1;
  for (const hook of hooks) x[INDEX.get(`hook:${hook}`)] = 1;
  return x;
}

// Visits that play themselves: for testing, for filming, and for whoever did not fall.

import { Session } from './session.js';

// Somebody who stays longer on one topic, and a bit longer for every hook.
export function rehearse(session, { like, skip, hooks: baited = 0.5 }) {
  for (let i = 0; i < skip; i++) {
    const { topic, hooks, id } = session.current;
    const wobble = ((id.length * 37 + i * 53) % 17) / 10 - 0.8;
    const pull = hooks.filter((h) => h !== 'howto').length * baited;
    session.commit(Math.max(0.5, 2.2 + (topic === like ? 2.2 : 0) + pull + wobble));
  }
  return session;
}

// One who likes the gym, and fell.
export const fallen = (posts) => rehearse(new Session({ posts, seed: 97 }), { like: 'gym', skip: 17 });

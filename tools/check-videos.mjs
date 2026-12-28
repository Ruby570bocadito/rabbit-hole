// Every post has its video, and every video keeps the rules of the house.
//   node tools/check-videos.mjs [topic…]
import { POSTS } from '../src/posts.js';

// What each video weighs and what is wrong with it.
export async function check(topics = []) {
  globalThis.document ??= { createElement: () => ({}) };
  const { VIDEOS } = await import('../src/videos.js');
  const problems = [];
  const sizes = [];
  for (const { id, topic } of POSTS) {
    if (topics.length && !topics.includes(topic)) continue;
    const v = VIDEOS[id];
    if (!v) { problems.push(`${id}: no video`); continue; }
    const wrong = (what, yes) => yes && problems.push(`${id}: ${what}`);
    const moving = v.act + v.front + v.back;
    const all = v.place.art + moving;
    const count = (all.match(/<(path|ellipse|rect|circle|polygon|line|polyline)\b/g) ?? []).length;
    sizes.push({ id, bytes: moving.length, shapes: count });
    wrong('something came out as NaN or undefined', /NaN|undefined|\[object/.test(all));
    wrong('words, ids, gradients, filters or pictures inside', /<text|\sid=|url\(|Gradient|<filter|<image|<style|<script|href/.test(all));
    wrong('nothing changes with the beats', !/class="(b1|b12|b2|b3|only2|in2|in3|to2|to3)[" ]/.test(moving));
    wrong(`${count} shapes: too many (220 at most)`, count > 220);
    wrong(`${(moving.match(/class="m-/g) ?? []).length} things that never stop: too many (10 at most)`, (moving.match(/class="m-/g) ?? []).length > 10);
    for (const [colour] of new Set(all.matchAll(/#[0-9a-f]{6}\b/gi))) wrong(`${colour} looks like the colour that means "misleads"`, coral(colour));
  }
  return { problems, sizes };
}

// Hue close to the coral, and as loud.
function coral(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [max, min] = [Math.max(r, g, b), Math.min(r, g, b)];
  const light = (max + min) / 2;
  const loud = max === min ? 0 : (max - min) / (1 - Math.abs(2 * light - 1));
  const hue = max !== r || max === min ? 180 : (60 * ((g - b) / (max - min)) + 360) % 360;
  return (hue > 352 || hue < 20) && loud > 0.72 && light > 0.45 && light < 0.76;
}

if (process.argv[1]?.endsWith('check-videos.mjs')) {
  const { problems, sizes } = await check(process.argv.slice(2));
  problems.forEach((p) => console.log(p));
  const total = sizes.reduce((s, v) => s + v.bytes, 0);
  const worst = [...sizes].sort((a, b) => b.bytes - a.bytes).slice(0, 5).map((v) => `${v.id} ${(v.bytes / 1024).toFixed(1)}`).join(', ');
  console.log(`${sizes.length} videos, ${problems.length} problems. ${(total / 1024).toFixed(0)} KB once drawn; the longest: ${worst}`);
  process.exit(problems.length ? 1 : 0);
}

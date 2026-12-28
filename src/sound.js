// Rabbit Hole, out loud, with no recordings. The feed sounds lovely and somebody digs underneath: each
// video is three notes, so a visit is a tune you write with your stops. Later the mole digs, and those
// stops come back as a path: deeper is lower, and longer is longer.

let ctx, volume, places; // nothing exists before the first touch
let where, t; // of the sound being made
let muted = false;

const now = () => ctx.currentTime;
const rnd = (a, b) => a + Math.random() * (b - a);
const about = (x, by = .05) => x * rnd(1 - by, 1 + by); // nothing sounds the same twice
const maybe = (odds, line) => (rnd(0, 1) < odds ? `, ${line}` : '');

// A, B, C#, E, F#: A major on the grass, F# minor down there
const hz = (step) => 440 * 2 ** (Math.floor(step * 2.4) / 12);
const under = (depth) => 4 - Math.round(depth * 10);

const node = (kind, options, ...to) => {
  const n = new window[`${kind}Node`](ctx, options);
  to.forEach((next) => n.connect(next));
  return n;
};
const gain = (level, ...to) => node('Gain', { gain: level }, ...to);
const aim = (param, value, at, speed) => param.setTargetAtTime(value, at, speed);

const WHO = {
  // Struck: times the note, loudness, seconds. High parts die first; how fast tells wood from glass
  wood: '1 1 1.6, 2 .3 .9, 4 .25 .4',
  clay: '1 1 .5, 2.71 .4 .22',
  toy: '1 .7 .9, 2.76 .25 .4',
  glass: '1 .8 2.4, 2.32 .1 1.1',
  comb: '1 .8 1.9',
  felt: '1 .7 2, 2 .2 1.2',
  bowl: '1 .5 3, 1.009 .4 3, 2.7 .1 1.6',
  knock: '1 1 .07, 2.42 .6 .05',
  string: '1 .5 2, 2 .38 1.2, 3 .27 .8, 4 .15 .5',
  drum: { parts: '1 1 .4, 1.98 .5 .24, 2.95 .3 .16', bend: 1.4 },
  // Blown: first the breath, and then the note, a little flat
  flute: { parts: '1 .5 99, 3 .05 99', breath: .5, attack: .03, hold: .17, bend: .96 },
  bottle: { parts: '1 .7 99', breath: .6, attack: .06, hold: .2, bend: .96 },
  choir: { parts: '1 .7 999, 3 .1 999', attack: .6, release: 1.6 },
  bird: { parts: '1 1 99', attack: .02, release: .08 },
  // Noise through an opening that moves
  air: { Q: .8, attack: .02 },
  nose: { of: 'air', Q: 1, attack: .07, release: .05 },
  gust: { of: 'air', Q: 1, attack: .5, hold: .5, release: 1.2 },
  claw: { of: 'grit', Q: .7, attack: .004, release: .06 },
  crumbs: { of: 'grit', skip: 1.1, Q: .5, attack: .02, release: .6 },
};

// Plays lines of score: who, notes, how loud, how long, when and how far apart. A small number is a
// step of the scale and a big one is hertz; a>b slides, and a+b+c go in a row
const score = (text) => text.split(', ').forEach((line) => {
  const [who, notes, loud, long, after = 0, gap = .08] = line.split(' ');
  const { of = who, Q, breath, skip = 0, bend = 1, attack = .002, hold = 3, release = .18 } = WHO[who];
  notes.split('+').forEach((one, i) => {
    const [a, b = a] = one.split('>').map((x) => (Math.abs(x) < 20 ? hz(x) : +x));
    const at = t + +after + (i + rnd(0, .3)) * gap;
    const close = at + attack + +(long ?? hold);
    const g = gain(0, where);
    aim(g.gain, about(loud), at, attack / 3);
    aim(g.gain, 0, close, release / 6);
    const mouth = Q && node('BiquadFilter', { type: 'bandpass', Q }, g);
    const source = node('AudioBufferSource', { buffer: make(of), loop: attack > .002 }, mouth ?? g);
    const [pitch, unit] = Q ? [mouth.frequency, 1] : [source.playbackRate, 440];
    pitch.value = a * bend / unit;
    aim(pitch, about(b, Q ? .15 : .003) / unit, at, a === b ? .025 : (close - at) / 2);
    source.start(at, skip + rnd(0, Q ? .4 : 0));
    source.stop(close + release);
    source.onended = () => g.disconnect();
    if (breath) score(`air ${a * 1.5} ${loud * breath} ${close - at} ${at - t}`);
  });
});

// Little buffers, made when needed
const RATE = 22050;
const made = {};
function make(name) {
  if (made[name]) return made[name];
  const buffer = made[name] = ctx.createBuffer(1, 3 * RATE, RATE);
  const wave = buffer.getChannelData(0);
  // What rings is a wheel that turns and slows down
  const ring = (from, times, loud, seconds) => {
    const turn = 2 * Math.PI * 440 * times / RATE;
    const fade = .001 ** (1 / seconds / RATE);
    const k = 2 * fade * Math.cos(turn);
    let [a, b] = [0, loud * Math.sin(turn)];
    for (let i = Math.round(from * RATE), end = i + seconds * RATE; i < end && i < wave.length; i++) {
      wave[i] += a;
      const c = k * b - fade * fade * a;
      a = b;
      b = c;
    }
  };
  if (name === 'air') wave.forEach((_, i) => { wave[i] = rnd(-1, 1); });
  // Soil is a handful of tiny knocks: thick at first, single grains at the end
  else if (name === 'grit') for (let s = 0; s < 3; s += rnd(0, 2) / (2600 * Math.exp(-2 * s) + 6)) {
    ring(s, 1.1 * 2 ** rnd(0, 3.2), .9 * rnd(0, 1) ** 3, rnd(.002, .009));
  }
  // A throat is one knock after another, and no two are the same
  else if (name === 'throat') for (let s = 0; s < 3; s += about(1 / 110, .012)) ring(s, .95, about(.9, .1), .006);
  // Whatever you hit, first you hear the finger
  else (WHO[name].parts ?? `${WHO[name]}, 6.3 .25 .04, 11 .2 .03`).split(', ').forEach((part) => ring(0, ...part.split(' ')));
  return buffer;
}

// Who plays each topic, and its three notes
const TOPICS = {
  pets: 'string 0 2 1', // on tiptoe
  football: 'drum -4 -4 -2', // a ball is a drum
  cooking: 'clay 0 -1 2', // wooden spoon, clay pot
  games: 'toy 5 6 8',
  science: 'glass 5 9 8',
  school: 'flute 3 2 4', // the recorder we all had to learn
  gym: 'string -4 -2 -5', // a double bass doing press-ups
  food: 'bottle -5 -4 -2',
  skin: 'felt 2 1 0', // a piano wrapped in felt
  sleep: 'comb 7 6 5', // a music box
  mind: 'bowl 1 0 1', // round and round
};
let verse = 7;

function beat({ n = 1, topic, loop }) {
  const [who, ...tune] = (TOPICS[topic] ?? TOPICS.pets).split(' ');
  // The left hand goes round four old chords, one per video
  if (n === 1 && !loop) score(`wood ${[-5, -6, -4, -2][++verse % 4]} .25 .7`);
  const step = [2, 0, 1, 3, 0, 2, 4, 1][verse % 8] + +tune[n - 1];
  const loud = [.5, .42, .6][n - 1] * (loop ? .4 : 1);
  if (n === 3) {
    // A punchline: a little run-up, the note, a knuckle on the box
    score(`${who} ${step - 1} ${loud * .4} .03, knock 620 ${loud * .7} 0 .19`);
    t += .075;
    beds.scratch.next = t + .6; // you stayed, and somebody noticed
  }
  score(`${who} ${step} ${loud}`);
}

// Four claws that never arrive together, and what they loosen
const stroke = (f, loud) => `claw ${f}+${f}+${f}+${f} ${loud} .01 0 .024, crumbs ${f} ${loud * rnd(.2, .8)} .1 .09`;

// What stays: what happens now, and maybe how long until the next time
const BEDS = {
  // One hand, the other, and a rest to listen. From far away the ground swallows the high part
  scratch(level) {
    for (let i = rnd(3, 4 + 3 * level); i > 1; i--) {
      score(stroke(800 * 4 ** level * (i % 2 > 1 ? 1.14 : .86), rnd(.5, 1.1)));
      t += about(.21 - .04 * level, .12);
    }
    if (rnd(.6, 1.6) < level) score('nose 900>2000+900>2000 .25 0 .4 .2');
    return rnd(.5, 1) * (4 - 3 * level);
  },
  // A bird with one idea, and a cricket
  meadow: () => score(`gust 900 .16${maybe(.16, 'bird 2500>2000+2500>2750+2500>2000 .09 .05 0 .15')}${maybe(.15, 'bird 3500+3500+3500 .03 0 .5 .03')}`),
  // A drop goes up, not down: it is a bubble closing
  cave: () => score(`gust 400 .2${maybe(.2, `bird ${rnd(300, 600)}>900 .15 .01`)}`),
  wind: () => score(`gust ${rnd(300, 700)}>${rnd(500, 1100)} .5`),
};
const beds = {};

function tick() {
  for (const [name, b] of Object.entries(beds)) {
    if (!b.level || muted || b.next > now()) continue;
    [t, where] = [now(), b.g];
    b.next = (BEDS[name](b.level) ?? rnd(.4, .9)) + t;
  }
}

// The mole: half bassoon, half gentleman with a blocked nose. He reads letter by letter, and each one
// leaves his mouth like this: how open, how much nose, two hollows, and a puff of air
const MOUTH = `aá 1 .5 700 1250, eé .9 .5 480 1700, iíy .8 .5 330 2000, oó 1 .5 500 880, uúü .9 .5 350 760, mnñ .04 .9 280 950,
bdglrvw .18 .45 380 1300, ptkqc 0 .04 400 1400 1500, sfzjx .03 .06 350 1600 2900, .?!… 0 0 450 1200`.split(/,\s/).map((line) => line.split(' '));
let voice;

// He says how many seconds it takes him
function speak(text) {
  const from = t;
  if (voice) aim(voice.gain, 0, t, .02); // he never talks over himself
  const mine = voice = gain(3, places.field, gain(.4, where));
  const [lips, nose] = [gain(0, mine), gain(0, mine)];
  const hollows = [[lips, .8, 450, 5], [lips, -1.6, 1100, 7], [lips, 1.6, 2500, 8], [nose, .8, 280, 3], [nose, .5, 1080, 6]]
    .map(([to, level, frequency, Q]) => node('BiquadFilter', { type: 'bandpass', frequency, Q }, gain(level, to)));
  const throat = node('AudioBufferSource', { buffer: make('throat'), loop: true }, ...hollows);
  throat.start(t);
  const words = `${text.toLowerCase().replace(/\d/g, 'vei')}.`;
  [...words].forEach((letter, i) => {
    const [, open, hum, f1, f2, puff] = MOUTH.find((line) => line[0].includes(letter)) ?? [];
    if (!f1) return t += .03;
    // The tune of a sentence: strong syllables up and louder, a little lower each time, and home
    const rest = words.slice(i + 1);
    const end = /^[ns]?[.?!…]/.test(rest);
    const strong = /^\w?[^aeiou\s]+[aeiou]+[ns]?\b/.test(rest);
    const step = end ? (/^\w?\?/.test(rest) ? -6 : -10) : strong ? -6 - 2 * i / words.length : -9;
    aim(throat.playbackRate, about(hz(step), .012) / 110, t, .04);
    for (const [param, value] of [[lips.gain, strong ? open : open * .7], [nose.gain, hum], [hollows[0].frequency, f1], [hollows[1].frequency, f2]]) aim(param, about(value), t, .02);
    if (puff) score(`air ${puff} .15 0`);
    t += end ? .14 : +hum ? .07 : .3;
  });
  throat.stop(t);
  throat.onended = () => mine.disconnect();
  return t - from;
}

let trail = []; // the tune of your burrow, to be played again with eyes
let last = 0; // and its last note

function chamber({ depth = 0, seconds = 4, lies }) {
  last = under(depth) + (under(depth) === last); // never the same note twice in a row
  score(`wood ${last} ${.34 + .02 * seconds} ${.08 + seconds * .2}${maybe(lies, 'knock 1250+1500 .3 0 .05 .035')}`); // liars have teeth
}

// Every sound, and where it happens
const SOUNDS = {
  feed: {
    beat,
    swipe() { score('air 1000>2400 .3 .02, claw 2600 .3 .06 .02'); beds.scratch.next = t + 1; }, // you leave: he stops to listen
    like: 'drum 0+3 .3 0',
    hold: 'knock 420+520+650+800 .4 0 0 .1',
    menu: 'wood -2+0 .25 .06, air 900>2100 .3 .05',
    refuse: 'wood 0+-2 .3 .04',
    tap: 'knock 700 .5 0',
    page: 'air 2000>2600 .3 0',
  },
  field: {
    caught() {
      aim(places.feed.gain, 0, t, .006);
      aim(places.feed.gain, 1, t + 3, .05);
      score('string -5+-2+0 .5 .1 0 .01, knock 350 .6 0 .14');
      trail = [];
    },
    shrink: 'choir 440>220+440>330+440>554+440>880 .16 .4, air 1500>500 .4 1.5',
    you: 'string 1+4 .6 .15',
    claw: `${stroke(2100, 1.5)}, string 220+310+270 .9 0`,
    out: 'wood -5+-2+0+2+3+5 .32 3, choir 0+3+5 .09 .7',
  },
  cave: {
    open: 'claw 1600>380 1.9 1, string 220+310+270+390 .8 0, drum 190 1 0 .03, crumbs 1300 .8 .5 .5',
    land: 'drum 210+340 1.5 0 0 .01, air 700>300 2 .04, drum 340 .8 0 .19, string -1 .5 .12 .23',
    sniff: 'nose 900>2000+900>2000+900>2000 1 0 0 .2',
    rise: 'claw 400>700 1 .25, crumbs 900 .5 0 .2',
    speak: ({ text = '' }) => speak(text),
    dig(detail) { chamber(detail); trail.push(last); score('claw 900>500 .35 .06'); },
    here: () => score(`wood ${last} .4, choir ${last}+${last + 3} .2 1.5`),
    whole: 'wood 4+3+2+1+0+-1+-2+-3+-4+-5 .5 .1, wood -6+-1 .4 3 1.5 0, choir -6+-3+-1 .15 1.5 .9',
    room(detail) { last = 99; chamber(detail); },
    eyes: 'knock 900+900 .3 0 0 .16, glass 0+2+3+5+7 .3 3 .42',
    seeing: () => score(`glass ${(trail.shift() ?? 4) + 5} .4 .5`),
    shovel: ({ good }) => score(`${stroke(1900, 1.2)}, drum 200 1.2 0 .2, air 420>200 1.2 .03 .2, crumbs 1500 1 .1 .22${maybe(good, 'wood -3+0 .36 .5 .24')}`),
    missed: () => speak('m.'),
    elsewhere() { speak('m m?'); score(stroke(2100, .6)); },
    up: ({ depth = 0 }) => score(`wood ${under(depth) - 1}+${under(depth)} .35 .5`),
    stuck() { score('wood -2+-1 .36 .5 0 .2'); t += .4; speak('m m?'); },
  },
};

export const sound = {
  // Inside the first touch: browsers keep us quiet until then
  wake() {
    if (ctx || !window.AudioContext) return ctx?.resume();
    ctx = new AudioContext();
    ctx.resume();
    volume = gain(+!muted, ctx.destination);
    // Whatever happens, nothing goes over half
    const field = gain(.3, node('DynamicsCompressor', { threshold: -14, knee: 0, ratio: 20, attack: 0, release: .1 }, gain(.7, volume)));
    // An echo is noise that gets darker as it dies
    const buffer = ctx.createBuffer(2, 1.2 * ctx.sampleRate, ctx.sampleRate);
    for (const side of [0, 1]) {
      const wave = buffer.getChannelData(side);
      for (let i = 0, low = 0; i < wave.length; i++) {
        const left = (1 - i / wave.length) ** 2;
        low += (rnd(-1, 1) - low) * (.03 + .4 * left);
        wave[i] = low * left;
      }
    }
    places = { field, feed: gain(1, field), cave: gain(1, field, node('Convolver', { buffer }, gain(.4, field))) };
    for (const name in BEDS) beds[name] = { next: 0, g: gain(0, places[name] ?? field) };
    setInterval(tick, 90);
    document.addEventListener('visibilitychange', () => ctx[document.hidden ? 'suspend' : 'resume']());
  },
  mute(on) {
    muted = !!on;
    if (ctx) aim(volume.gain, +!muted, now(), .03);
  },
  get muted() { return muted; },
  play(name, detail = {}) {
    // If a phone call stops the clock, nothing piles up
    if (!ctx || muted || (now() && ctx.state !== 'running')) return;
    let lasts;
    for (const place in SOUNDS) {
      const what = SOUNDS[place][name];
      [t, where] = [now() + rnd(.005, .015), places[place]];
      if (what?.split) score(what); else lasts = what?.(detail) ?? lasts;
    }
    return lasts;
  },
  bed(name, level, seconds = .6) {
    const b = beds[name];
    if (b) aim(b.g.gain, 1.3 * (b.level = level > 0 && level) ** .7, now(), seconds / 3);
  },
  rest() { for (const name in beds) sound.bed(name, 0); },
};

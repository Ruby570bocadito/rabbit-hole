// The gym and the bathroom. In this order: iron, patience, feathers, and a bottle that smiles

import { CREAM, INK, PAPER, arrow, at as pin, bags, box, brows, eye, eyes, fill, floor, g, limb, line, mouth, oval, place, shadow, shut, spikes, star, talk, video } from './art.js';

// Drawings in shorthand: a colour (a letter of somebody's paints, or a #hex), a shape; and the next one.
// M… is a flat piece, 4M… a line, 4:9M… a dot every 9, (x y rx ry turn) an oval, [x y w h r] a box, [y h] a band.
// Two colours are light and shade: of an arm (40M…), or of left side|corner|right side|edge of the light
const paints = (list) => list.split(' ').map((c) => `#${c}`);
const USUAL = { C: CREAM, I: INK, W: PAPER, Y: '#ffd65c' };
const SHAPE = /([a-z]|#[\da-f]{6})([a-z]|#[\da-f]{6})?([\d.]*)(?::([\d.]+))?([M[(])([^;]+)(?:;\s*|$)/gi;
const pen = (kit) => (text, ...art) => text.map((t, i) => t.replace(SHAPE, (_, c, dark, width, gap, kind, rest) => {
  const [colour, shade] = [c, dark].map((k) => k && (USUAL[k] ?? kit[k.charCodeAt() - 97] ?? k));
  const [left, corner, right, edge] = rest.split('|');
  if (edge) return fill(colour, `M${left}${right}`) + fill(shade, `M${corner}${right}${edge}`);
  if (gap) return line(colour, width, `M${rest}" stroke-dasharray="0 ${gap}`);
  if (kind === 'M') return dark ? limb(colour, shade, width, `M${rest}`) : width ? line(colour, width, `M${rest}`) : fill(colour, `M${rest}`);
  const [x, y, ...more] = rest.match(/-?[\d.]+/g).map(Number);
  return kind === '(' ? oval(colour, x, y, ...more) : more[0] ? box(colour, x, y, ...more) : box(colour,-90, x,430, y);
}) + (art[i] ?? '')).join('');
const ink = pen(paints('6f7a96 444e6b 8b98b5 5b6685 e6ebf5 a6b3cd e2a93a c8952a e0679c b04577 4aa08c 1f7a70 5c8fd6 3a66b0 a8344e 6f1f38 c98d5a 94744f fdf5e6 d9cfe0 4d3120 8fd0ea 414c78 313a5e f2c14e cf9a2c'));
const SWEETS = paints('e0679c f2c14e 4aa08c 5c8fd6');

const at = (x, y, art, s = 1, r = 0, sx = s) => pin(x, y, art, { r, sx, sy: s });
const room = (wall, art, on = INK) => place(wall, on, art);
const film = (where, act, punch, still, front) => video(where, act.call ? act() : act, { punch, still, front });

// When it shows, how it moves. "x9 r10 t.5 o120,200": 9 to the right, 10 degrees around that point, in
// half a second. f and e: where a walk starts and ends. d: a head start
const CSS = { x: '--x:#px', y: '--y:#px', r: '--r:#deg', s: '--s:#', t: '--t:#s', f: '--from:#px', e: '--to:#px', d: 'animation-delay:#s' };
const how = (words = '') => words.replace(/([a-z])([-\d.]+)(?:,([-\d.]+))? ?/g, (_, k, v, w) => `${w ? `--o:${v}px ${w}px` : CSS[k].replace('#', v)};`);
const [b1, b12, b2, b3, on2, in2, in3, to2, to3, move, across, shake] = 'b1 b12 b2 b3 only2 in2 in3 to2 to3 m-move m-across m-shake'.split(' ').map((name) => (art, words) => g(name, art, how(words)));

// All of it in one colour: a hole with your shape
const ghost = (art, colour) => art.replace(/#[\da-f]{3,8}/gi, colour).replace(/ class="m-[\w-]+"/g, '');
// Hands, and other things to hold up
const part = (art) => (x, y, turn = 0, s = 1) => at(x, y, art, s, turn);
// Two tired eyes that blink. Shut, they laugh; with up at 1, they hold on
const gaze = ({ lid, look = 0, shuts }, usual, a, b, y, r, skin, lash, up = -1, tired) =>
  bags(a, b, y + r * 1.25, r * .75, tired) + (shuts ? shut(a, b, y + 2, r * .9, up) : at(look,0, eyes(a, b, y, r, lid ?? usual, skin, lash)));
const many = (count, fn) => [...Array(count)].map((_, i) => fn(i)).join('');
const burst = (x, y, r, colour, rays = 12, cls = 'm-spin-slow') => `<polygon class="${cls}" points="${spikes(rays, r * .62, r, x, y)}" fill="${colour}"/>`;

/* Places */

const ground = (far, near, y) => floor(far, y) + fill(near, 'M-90 262q150-12 420-2V520H-90z');
const tiles = (a, b, y = 8, rows = 6) => many(rows * 5, (i) => box(i % 2 ? a : b,-84 + (i % 5) * 72, y + ((i / 5) | 0) * 44,68,40,4));
const plate = (x, y, r, kit = '5b6685 444e6b') => at(x, y, pen(paints(kit))`b(0 0 50);a(-4 -3.5 45);b(-1.5 -1.5 31);a(-3 -2.5 27);b(0 0 8)`, r / 50);

// The bull never leaves the building
const BLUE = '#b9c4da';
const sheen = ink`#c6d0e3M-90-230H36L-24 236H-90zm168 0h42L54 236H20z`;
const FAR = '6b7797 515c7c';
const rack = (y, ...p) => box('#a6b3cd',-90, y,430,12) + p.map(([x, r, kit]) => plate(x, y - r + 1, r, kit)).join('');
const GREY = ground('#8593b3', '#7583a4');
const IRON = room(BLUE, sheen + rack(58, [-4,24], [38,18, FAR], [214,25], [258,18, FAR]) + rack(154, [8,28, FAR], [238,26]) + GREY);
const MAT = room(BLUE, ink`${sheen}f[128 120];c4M-20 128V230M66 128V230m86-102V230m86-102V230;#c6d0e3[122 8];
${GREY}rM-40 234H280l32 46H-72z;#d3ab77M-40 228H280l26 38H-66z;r4M40 230 22 264m98-34v34m80-34 18 34`);
const HALL = room(BLUE, ink`#cdd6e8(120 112 150 104)${GREY}a[196 40];c[190 10]`);
const GALLERY = room(BLUE, sheen + plate(-34,60,46, 'aab6d0 a1aecb') + plate(268,150,54, 'aab6d0 a1aecb') + GREY);
const PANTRY = room(BLUE, tiles('#c3cde1', '#afbbd5',60,3) + rack(48, [10,21], [52,16, FAR], [226,24]) + ink`e[200 14]`);

// The quiet corner, by the window
const CALM = '#bcd3d8';
const WINDOW = room(CALM, ink`#a5c0c8[22 8 212 162 6];#dff1f2[30 14 196 148 3];#c9e6daM30 122q40-26 82-10T226 98v64H30z;#a9d3baM30 142q60-24 110-8t86-6v34H30z;
#fff6cf(188 44 15);#a5c0c8[124 14 8 148];#8fadb7[14 168 228 9 3]${floor('#93b3a8',206)}#7fa196M-90 238q150-12 420-2V520H-90z;
qM242 178h40l-6 36H248z;#5b9a68M262 180c-34-14-42-48-32-74 22 14 34 40 32 74z`);
const LIVING = room(CALM, ink`#d3e4e2(226 74 74 66);#8fadb76M236 60V230;#ffe9a8M216 24h36l12 40H204z;#a5c0c8[-14 6 88 60 4];#dff1f2[-8 12 76 48 2];#a9d3baM-8 50q32-26 50-8t26-4V60H-8z;
${floor('#93b3a8',214)}#7fa196(120 268 170 34)`);
const BARS = room(CALM, ink`${many(5, (i) => box('#d8b98c',-90,24 + i * 34,430,8))}${many(4, (i) => box('#b9966a', i * 104 - 30,8,12,202))}${ground('#93b3a8', '#7fa196',206)}`);
const LEAFY = room(CALM, ink`#cbdfe1(120 128 168 120)${floor('#93b3a8',232)}`);
const PARK = room('#bfe0dc', ink`#a5d1b8M-90 132q80-48 160-6T330 96V520H-90z;#86bb92M-90 172q150-40 270-6t150-8V520H-90z${many(4, (i) => at(i * 84 - 30,132, ink`#6d8f6f7M0 18V44;#5f9f78(0 0 21 26);#79b88a(-4 -5 15 19)`))}${ground('#e6d2a4', '#d3bb88',204)}`);

const BUTTER = '#f5dd9b';
const LOBBY = room(BUTTER, ink`#eccb7c[132 110];#fbeec6[126 8];#fbeec6(44 64 34);#d9a95c7M26 64H62M22 54V74M66 54V74${ground('#d8a65f', '#c48f49')}`);
const MOMS = room(BUTTER, ink`${tiles('#f9e7b4', '#efd083',62,4)}q[44 9];k[-6 14 26 30 4];#cf7f9b[26 20 24 24 4];m[196 12 28 32 4]`);
const SOFT = room(BUTTER, ink`#fbeec6(120 150 156 130)${ground('#d8a65f', '#c48f49',214)}`);
const STUDIO = room('#f4c58d', ink`${many(4, (i) => box('#f9d6a9', i * 96 - 74,8,48,208))}#dba566[200 10]${ground('#c98d5a', '#b67a49',206)}`);
const PINK = ground('#b9a3b4', '#a38da2');
const STREET = room('#ecc3b4', PINK);
const HALVES = room('#ecc3b4', ink`#c9bccb[-90 8 210 232];#ffe0a6[120 8 220 232]${PINK}`);

// The rooster, in the dark, with a light on him
const NIGHT = '#3a2a58';
const SPOT = room(NIGHT, ink`#4a3770(120 130 152 122);#2b2144M-90 236q150-14 420-2V520H-90z;#5a4682(120 248 150 13)`, CREAM);
const DAWN = room(NIGHT, ink`#563d78(120 216 240 150);#7d5490(120 216 180 98);#b87a9c(120 216 126 54)`, CREAM);
const HILLS = ink`#2b2144M-90 214q110-28 210-8t210-10V520H-90z;#221a38M-90 254q150-14 420-2V520H-90z`;
const GLAM = room(NIGHT, ink`#5a4682[4 8 232 320 18];#6d5796[18 22 204 320 10];#8570b0M18 156 156 22h46L18 202z;#ffe9a814:42M11 26V260M229 26V260`, CREAM);
const ABOVE = room(NIGHT, ink`#33254e[-6 526];l(120 132 124);k(120 132 112);#5cb8a6(120 132 96);C7:52.36M120 32A100 100 0 1 1 119.9 32`, CREAM);
const CHAT = room('#2b2144', ink`#33284e[-8 528]`, CREAM);
const FRIDGE = room('#dcebf2', ink`#c5dbe6[-6 526];#f4fafc[-2 9 244 267 12];#a897c6[8 18 224 254 8];#b8a9d2[26 34 60 86 4]`);
const CLINIC = room('#d9cdea', ink`#e6def2(150 114 130 104);W[14 8 46 46 8];k13M37 19V43M25 31H49${floor('#b3a3cc',222)}`);
const LOCKERS = room('#eab4c4', ink`#c9879f[10 232]${many(5, (i) => at(i * 80 - 82,0, ink`#dd9db3[0 16 74 222 4];#c9879f4M20 34H54M20 45H54M20 56H54m8 66v18`))}${floor('#a76a88',240)}`);

// Skin: mostly water
const AQUA = '#bfe3dc';
const BATH = room(AQUA, tiles('#d3ede8', '#aed9d0') + floor('#8fc2ba',256));
const SEA = room(AQUA, ink`#fff6cf(206 34 24);#8fcfd0[120 400];#a9dcda[120 12]`);
const BEACH = room('#bfe6ee', ink`#fff3c4(48 34 26);#7cc4d6[128 60];#a5dbe4[128 9]${ground('#f0dba8', '#e3c98e',176)}`);

/* Zona fuerte: a bull, mostly shoulders */

const BULL = paints('a0674c 7c4a37 bd8264 643a2b f2b233 d18f1f ffd272 e8d3a4 c9ab74 4a3532 2f2120 5d382c d9a58c efc6ae 8a5546 c8952a b97a70');
const bull = pen(BULL);
const hoof = part(bull`kjM0-30c12 0 25 4 24 24S12 22 0 22|0 22|C-13 22-22 12-23-8-24-26-10-30 0-30|c6 0 11 1 14 3C4-14 2 4 6 21q-3 1-6 1;k3.4M-3-29Q0-14-4-2`);

const bullHead = ({ tilt = 4, mute, ...mood } = {}) => bull`
hiM88 42L84 62C58 64 38 46 40 16|40 16|C50 32 64 40 88 42|l-2 8C62 50 46 38 40 16;
#d6bb86#b4945fM152 42l4 20c26 2 46-16 44-46|200 16|c-10 16-24 24-48 26|l2 10c26 2 42-14 46-36;
aM80 72C58 62 44 68 36 82c14 12 32 12 46 6z;#d99a8cM74 76c-12-5-22-2-28 6 10 6 20 6 30 3z;
bM160 72c22-10 36-4 44 10-14 12-32 12-46 6z;qM166 76c12-5 22-2 28 6-10 6-20 6-30 3z;
abM156 136c-6 22-66 22-72 0-4-18-14-40-10-70 2-28 90-28 92 0|166 66|c4 30-6 52-10 70|c-4 16-22 19-36 17 28-15 32-73 14-107 18 2 31 8 32 20;
lM94 54q-2-24 12-16 4-16 16-4 12-10 16 6 12-2 8 16-26 12-52-2z;
${gaze(mood,.36,99,141,88,11, BULL[0], BULL[11])}${brows(98,142,72, tilt,12, BULL[11])}
m(121 133 40 26);n(116 130 35 22);
o(105 125 5 6.4 14);o(134 125 5 6.4 -14);
p5.4M109 133a11 11 0 1 0 22 0;Y3M108.5 134a11 11 0 0 0 5 8;
${mute ? mouth('M103 151q17 7 35-3') : talk(119,150,13,13)}`;

const bullBody = bull`
abM264 520H-24V330C-30 226 0 176 72 160h96|168 160|c72 16 102 66 96 170V520|H176c30-100 28-270-26-360;
cM-14 262c6-48 34-76 72-86-28 24-44 50-52 92z;
efM200 520H40V262c2-38 22-58 32-96 20 40 76 40 96 0|168 166|c10 38 30 58 32 96V520|H150c22-120 22-250 4-332q10-8 14-22;
g6M66 194c8 30-16 46-16 74`;

// He films himself: this arm leaves the picture
const selfie = bull`ab50M0 236q-34 54-84 94`;
const nod = (inner) => move(inner, 'y2.5 t1.7');

const bullProfile = (lid = .4) => bull`
bM150 72c20-12 40-8 50 8-16 14-36 14-50 8z;qM160 76c12-6 24-4 30 5-10 6-22 7-30 3z;
abM156 62c-14-22-48-24-64-6C78 74 64 88 50 94c-16 8-18 32-4 42 16 10 36 6 52 2|98 138|c18 12 48 14 66-2 14-22 8-54-8-74|c-10-14-24-20-36-20 20 16 28 46 20 70-8 20-24 28-42 26;
mM72 84c-24 6-44 18-44 38 2 20 30 28 56 20 14-10 10-42-12-58z;nM70 86c-22 6-40 18-40 34 2 14 24 20 46 14 12-10 10-34-6-48z;
o(45 108 6 4.4 -40);p5.4M34 114a10 10 0 1 0 14 14${mouth('M50 134q18 0 30-12')}
hiM126 34L100 54C82 44 72 22 80 0|80 0|c10 20 26 30 46 34|L114 44C96 36 84 20 80 0;lM98 52q-2-18 12-14 6-14 18-4 14-6 18 10 12 2 8 18-30-6-56-10z;
${bags(94,94,86,8)}${eye(94,74,10.5, lid, BULL[0], BULL[11])}l5M80 58l24 4`;

const bullBack = bull`
abM264 520H-24V330C-34 220 4 168 84 152h72|156 152|c80 16 118 68 108 178V520|H150c46-100 56-290 6-368;
efM196 520H44V292c16-30 52-56 56-140h40|140 152|c4 84 40 110 56 140V520|H140c16-120 10-250-14-320V152;
b5M60 186q22 18 18 50M34 208q18 18 14 44;l5M180 186q-22 18-18 50m44-28q-18 18-14 44`;

// All of him. The head is that size
const bullWhole = (o) => bull`
aM80 196h34l-2 28H84z;bM128 196h32l-4 28H130z;jM80 220h34l4 16H76z;kM127 220h33l4 16H123z;
abM200 118c2-26-36-42-80-42S38 92 40 118c4 28 26 42 36 68h88|164 186|c10-26 32-40 36-68|c2-26-36-42-64-41 32 13 40 43 28 69-8 18-12 30-14 40;
efM164 182H76c-2-42 2-72 6-104 4 22 72 22 76 0|158 78|c4 32 8 62 6 104|H138c8-32 10-62 6-90q10-4 14-14;
#414c78#313a5eM120 198l-6 14H68l6-36h92|166 176|l6 36H126l-6-14|l20-22;
${at(48,-8, bullHead(o),.6)}`;
const standing = (o) => shadow(120,242,92,9) + at(18,47, bullWhole(o),.84);

// Whoever is always around
const BIRD = paints('59b6cf 3487a6');
const CHICK = paints('ffd95e dfa936');
const chick = (c = CHICK, { lid = .25, band, shuts } = {}) => pen(c)`#cf8d1c4M-7 18V29M7 18V29m-19 1h9m6 0h9;b(1 0 23 22);a(-2 -2 19);bM12-2C24-2 28 6 26 14c-8 2-16-2-18-8z;
${shuts ? shut(-8,7,-4,4) : eye(-8,-4,4.6, lid, c[0]) + eye(7,-4,4.4, lid, c[0])}#f7b83dM-6 2Q0-3 5 2 3 9-1 10-5 8-6 2z${band ? line(band,5, 'M-19-12q19-8 38 2') : ''}`;
// The same, seen from the row behind
const nape = (x, y, c, band) => at(x, y, pen(c)`b(-20 8 7 12 20);b(22 8 7 12 -20);b(1 0 23 22);a(-2 -2 19)` + line(band,5, 'M-21-8Q0-2 22-8M3-4-3 7M3-4 11 6'));

/* Fuerza sin prisa: a tortoise, of course */

const TORT = paints('a3c76d 7fa450 c3de92 6a8c3f 7d5230 a87443 c9b26a f0dfa0 64863c 3f7fd0 e3c9a0 a65e7f c47a9a 8a4a68 6ea6ea');
const tort = pen(TORT);
const snail = tort`kM-24 12C-22 2-8 4 6 2c8-2 8-16 14-18 6 0 6 10 4 20-2 8-14 10-28 10z;
k3M20-14 17-26m6 12 4-11;I(17 -27 2.4);I(27.5 -26 2.4);
l(-4 -6 17 16);m(-6 -8 13.5 12.5);n3.4M-6-7q5-5 6 1T-9 0-17-9-4-18;
j4M15-13q5 4 11 1`;

const tortoise = ({ smile = 'M106 92q14 8 28-1', ...mood } = {}) => ({
  shell: tort`e(122 142 76 72);f(117 138 69 65);
e5M62 116 84 96M56 152l26-2M72 186l20-14m86-56-18-18m26 54-26-2m10 38-20-14`,
  chest: tort`g(121 154 52 54);h(117 151 46 49);g3.6M76 136q42 10 84-1M73 160q45 11 89-1M84 184q34 9 68-1m-34-79v96`,
  head: tort`aM98 84h48v38q-24 12-48 0z;bM132 84h14v38q-8 4-16 5-4-19 2-43z;b3M102 104q12 6 24 2m-24 8q12 6 24 2;
aM78 62c0-26 20-38 43-38 25 0 43 14 43 38 0 26-18 40-43 40S78 88 78 62z;bM164 62c0-24-18-38-40-38 18 8 26 22 24 42s-14 32-30 36c28 1 46-14 46-40z;
j9M84 46q36-16 74-2;o3M86 44q24-10 46-8;
${gaze(mood,.5,102,140,64,10, TORT[0], TORT[8],-1, '#86a95a')}i3M115 78l-1 3m12-3 1 3;
${mouth(smile,4)}`,
});
const happy = tortoise({ shuts: true, smile: 'M108 88q13 13 26 0' });

const dome = tort`eM24 196c-2-60 42-96 92-96 54 0 96 38 96 96z;fM24 190c0-54 42-90 88-90 34 2 64 24 70 60-22 20-92 32-158 30z;gM18 188H218q6 12-6 20H26q-14-6-8-20z;hM18 188H190q6 10-6 18H26q-14-4-8-18z;
e5M70 118l18 28-18 34m18-34h48l-18-44m18 44 22 34m-22-34 30-24M88 146 52 136`;

/* Élite joven: a young rooster, up before you */

const COCK = paints('fdf5e6 cdbfd8 ffffff a994b8 c5304a 94203a e0607c 2fae9e 1f8579 7fdccb 347a88 24566b f7b83d cf8d1c 5a3550 f3dcbb d2b08a');
const cocky = pen(COCK);

const roosterHead = ({ mute, brow = 5, ...mood } = {}) => cocky`
efM160 66L82 62C70 44 68 22 80 14c8 8 14 16 19 22-1-18 3-34 15-42 8 10 12 22 14 34|128 28|c6-16 16-28 32-30 2 14-2 26-6 36 10-8 22-10 34-6-2 18-12 30-28 38|L126 54;
g4M81 25q-1 11 5 21M112 6q-5 10-4 22;
abM162 194l-16-11-14 16-14-14-14 14-13-15-14 10-7-18-20-12c14-20 19-46 18-72 0-36 23-52 53-52s53 16 52 52|173 92|c0 26 5 52 17 72l-18 12-10 18|l1-26c-3-20-4-40-2-68 2-26-5-48-27-60 17 0 40 16 39 52;
${gaze(mood,.42,98,143,85,12, COCK[0], COCK[3])}${line('#5a3550',6.4, `M83 ${72 - brow}Q98 ${63 - brow} 111 71M133 69Q146 58 159 67`)}
eM113 118c-14 4-20 26-8 36 13 2 17-16 15-32z;fM124 122c-2 16 2 34 15 32 12-10 6-32-8-36z;g3.4M104 133q-3 7 2 13;
${mute ? '' : g('m-talk', cocky`IM106 108h30l-5 19q-10 11-19 0z;nM110 122q11 6 22 0l-2 7q-9 10-17 0z`)}
mnM121 126c-8-3-17-10-21-23 5-13 36-13 42 0|142 103|c-4 13-13 20-21 23|c9-11 11-24 7-33 7 1 12 4 14 10;#a86d102.8M113 101v3m12-3v3`;

const roosterBody = cocky`lM176 260c48-46 62-100 46-164 40 24 52 104-2 184z;kM186 260c36-40 66-70 72-128 30 44 12 118-44 158z;
abM256 520H-16V330C-24 230 2 176 56 158H184|184 158|c54 18 80 72 72 172V520|H180c26-100 22-270-14-350;
hiM202 520H40V268c4-36 18-62 24-98H178|178 170|c6 36 20 62 24 98V520|H154c18-120 20-250 6-350;
j6M60 204c6 26-12 42-12 68;b3.4M57 168q5 9 12 12`;
const rooster = (o) => roosterBody + roosterHead(o);

// A wing that thinks it is an arm
const FLEX = cocky`bM172 200l96-4c8 24-4 46-20 40-2 20-22 28-34 14-8 16-30 14-34-4-12-10-12-32-8-46z;abM268 204c-6 18-18 24-32 18-6 12-22 14-30 4-10 10-26 4-28-6-4-4-6-8-6-12 2-38 26-64 48-50 8 4 10 14 8 20 2-14-2-30-8-42l26-8|246 128|c12 22 22 48 22 76|c-3 10-8 16-14 19 4-33-4-67-16-93;
b3.6M206 176q10-6 18 2m-34 26q14 10 30 2;
${at(232,122, cocky`aM-18 10C-26-8-14-24 2-24 14-24 18-10 15 2s-27 18-33 8z;bM2-24C20-24 26-8 20 8 16 16 4 18-6 16c18-6 22-26 8-40z;b3.4M-8-22Q-2-10-8 0M4-22Q9-11 4-1`,1,10)}`;
const flex = at(240,0, FLEX,1,0,-1);
const quill = part(cocky`baM-7-16C-8-32-6-46 3-46c9 1 8 16 6 30 4-12 10-20 17-15 6 7-4 29-12 41Q0 18-15 10|-15 10|C-26-4-27-26-18-30c8-2 10 8 11 14|C-8-32-6-46 1-46c4 6 2 22 2 32 5-6 11-16 17-17 2 9-6 29-14 43q-12 3-21-2`);

// All of him, like on the roof of a church
const cock = (lid = .4) => cocky`
lM84 168c-44-8-70-48-60-102 14 30 36 50 68 60z;kM88 160C50 142 34 96 58 56c4 36 20 56 46 66z;lM84 176c-30 8-62-8-78-42 28 16 52 18 82 12z;
n8M112 196l-6 36m30-38 6 38;n6M92 234l14-4 16 4m6 0 14-4 18 4;
abM116 200c-26-4-44-28-38-58 14-20 30-38 34-68 2-26 20-36 36-34 20 2 28 18 26 38|174 78|c2 26 10 52 2 84-8 30-36 42-60 38|c-16-3-28-12-34-26 38 12 68-2 76-34 6-28 2-50 6-78q8 4 10 16;
hiM174 168c-24 16-62 12-84-8 0-22 8-40 14-52 20 14 52 14 73 4|177 112|c5 22 3 40-3 56|c-14 10-36 12-54 7 30-11 42-35 40-57q10-2 17-6;
eM118 50c-10-10-12-26-4-32 8 6 12 10 15 14 0-14 5-24 13-28 6 8 9 16 10 24 6-10 14-16 24-16 0 14-4 26-12 34q-24-10-46 4z;fM152 28c6-10 14-16 24-16 0 14-4 26-12 34l-16-5zm16 62c-8 6-8 20 0 24 10-2 10-16 6-24z;
mnM170 84V66c16 2 26 10 30 18|200 84|c-10 4-22 4-30 0|l2-6;
${eyes(148,166,68,7.5, lid, COCK[0], COCK[3])}o4.4M138 58q9-6 17 0m7-1q6-3 11 1`;

// You, according to him
const egg = ({ half, ...mood } = {}) => cocky`${half ? '' : cocky`n5M-9 24V42M9 24V42m-25 1H-4m8 0H16`}
qpM0-36C20-36 30-8 30 6 30 24 16 32 0 32S-30 24-30 6|-30 6|C-30-8-20-36 0-36|C10-36 18-24 20-6 22 16 8 30-8 31-20 30-30 22-30 6;
${gaze(mood,.3,-10,11,1,6.5, COCK[15], '#b08d66')}I3M-3 16h7`;

/* Primer día: a penguin. It is all too big for him */

const PENG = paints('43528a 2b3661 6474b0 fdf8ec d3d8e8 e0679c b04577 f3a3c4 f7b83d cf8d1c');
const peng = pen(PENG);

const flipper = part(peng`bM-14 0c0-14 28-14 31 2 7 32 1 64-15 80C-12 70-18 32-14 0z;aM-14 0C-14-14 8-14 9 2c5 30 1 58-10 76C-13 66-18 32-14 0z`);
const foot = peng`ijM25 10H-25C-29-4-13-10 3-9|3-9|C19-8 27 0 25 10|H15C17 0 13-6 3-9;j3M-9 0v8M4 0v8`;

const penguin = ({ band = 9, half, ...mood } = {}) => peng`
abM174 82c0-34-20-60-54-60S68 48 68 82c0 22-10 36-16 60-8 34-4 72 28 86h80|160 228|c34-14 38-52 30-86-6-24-16-38-16-60|c0-34-20-60-42-60 22 14 28 38 26 66 2 36 20 72-2 140;
eM120 110c-30 0-52 28-52 62s22 52 52 52 54-18 54-52-24-62-54-62z;dM116 110c-28 2-48 28-48 62 0 32 20 50 46 51 28-3 44-23 44-53 0-32-16-58-42-60z;
edM80 80c0 26 20 38 41 38s42-12 42-38c0-32-33-34-42-18|121 62|c-9-16-41-14-41 18|c0 26 20 38 39 38 19-2 35-14 35-36 0-20-20-36-33-20;
#f4b9c0(91 100 8 5);#e3a0b4(150 100 7 5);
${gaze(mood,.2,102,141,80,11.5, PENG[3], '#8d9ac4',1)}
ijM121 109c-6-1-12-6-15-15 5-8 26-8 31 0|137 94|c-3 9-10 14-16 15|c6-7 8-14 6-21q7 2 10 6;
${band === null ? '' : line(PENG[6],15, `M70 ${58 - band}Q122 40 172 ${56 + band}`) + line(PENG[5],11, `M69 ${57 - band}Q121 38 170 ${54 + band}`) + line(PENG[7],3, `M74 ${53 - band}Q104 ${41 - band / 2} 126 ${43 - band / 4}`)}
${half ? '' : at(88,230, foot) + at(154,230, foot)}`;

/* Un año después: a pigeon, and a lot of air */

const DOVE = paints('7f8db6 5b6790 a9b6d8 c3cde4 96a3c6 e3e9f5 8a62a8 4aa389 c97f8c');
const dove = pen(DOVE);

const pigeonHead = ({ lid = .35, look = 0, mute, tuft } = {}) => dove`
${tuft ? dove`bM96 40c-8-8-12-20-8-30 8 6 16 14 20 24zm14-6c-4-14 0-26 8-34 4 12 6 22 4 32zm18-2c4-12 12-18 24-20-2 12-6 22-14 28z` : ''}
abM170 116H72c6-16 10-32 10-50 0-30 17-44 39-44 23 0 39 14 39 44|160 66|c0 18 4 34 10 50|H156c-2-12-4-26-2-44 2-22-8-38-28-50 18 0 34 14 34 44;
#f2a43a(103 62 14 14.5);#d98a24(139 62 13 13.5)${at(look,0, eyes(103,139,62,9.5, lid, DOVE[0], '#48537a'))}
${mute ? '' : talk(121,88,7,12)}#4d5268#34384cM121 100c-5-2-10-10-12-20 4-5 20-5 24 0|133 80|c-2 10-7 18-12 20|c5-9 6-16 5-23q5 0 7 3;
#fdf5e6(114 76 8 6 -18);#d8d3e0(128 76 7 5.6 18)`;

// Before and after
const CHEST = dove`i7M104 214v26m34-26v26m-46 2h22m12 0h24;
eM34 136c-24 24-14 68 22 90l26-12-16-64zm174 0c24 24 14 68-22 90l-26-12 16-64z;deM176 106c-14-8-26-18-55-20-29 2-41 12-55 20-26 10-40 26-38 48 6 38 50 72 93 74|121 228|c43-2 87-36 93-74 2-22-12-38-38-48|c-14-8-26-18-38-19 26 17 42 37 38 67-6 34-30 60-55 74;
gM76 96c-8 14-18 24-32 34 18 22 52 32 77 32s59-10 77-32c-14-10-24-20-32-34z;h#357c6bM164 92H78c-6 12-14 20-24 26 16 18 44 26 67 26s51-8 67-26|188 118|c-10-6-18-14-24-26|H154c4 16 4 32-4 48 14-4 28-10 38-22;
f6M44 156c4 20 16 36 30 46;e4M121 172v28m-17-16q8 6 17 6t17-6`;
const pigeon = (air, o) => (air ? CHEST : at(56,10, CHEST,.96,0,.54)) + at(0, air ? -12 : 6, pigeonHead({ tuft: !air, ...o }));

/* Titán lab: a crocodile, very nice */

const CROC = paints('57a267 37734e 86c587 dfe6a6 b9c47c efe3cf c4b0bd 8d7892 ffcf45 dd9b22 fff0b3 f5b5c2');
const croc = pen(CROC);

// From the side, because of the nose
const crocHead = ({ lid = .35, look = 0, says } = {}) => croc`
bM176 74l22-8-6 22 20 4-16 16 16 14-22 8z;
${g(says ? 'm-move' : '', croc`deM172 118L20 122|20 122|c4 20 40 28 80 32s70-4 72-36|c-22 22-62 28-98 24-26-4-46-10-54-20`, how('r-5 t.32 o170,120'))}
b(162 52 22 23);a(160 53 20 21);
abM148 40c-28-2-46 4-54 20C84 78 66 86 44 84 38 70 14 70 8 88c-6 16-2 30 12 34 40 8 90 8 130 2 10-2 18-10 22-20|172 104|l4 36c12-6 20-20 20-40 0-34-20-56-48-60|c22 16 32 40 24 64;
a(116 50 25 25);
cM92 72C82 86 64 92 44 91c-10-9-26-9-32 3 12 6 48 10 84 4 16-4 22-16 16-24z;
W9M44 127v3m34 1v3m34-3v3m30-7v3${mouth('M14 119c36 10 96 12 132 6 14-3 24-11 30-23',5)}
b(26 90 5.4 3.6 -16)${at(look,0, eyes(114,157,51,12.5, lid, CROC[0], '#2a5a3d'))}
b4M140 82l6 4m8 6 6-2m-32 2 5 3;#e7a2a8(158 108 8 5 -14)`;

const crocBody = croc`
fgM258 520H-16V330c-6-94 26-140 74-160H184|184 170|c48 20 78 66 74 160V520|H186c22-100 16-260-26-340;
bM112 130h82c-4 20-2 40 2 62H104z;dM110 134c6 24 2 44-10 60h50c8-20 8-36 6-54z;gfM121 200c43-4 69-20 79-40 14 36-24 62-79 62-53 0-87-18-77-50|44 172|c20 8 34 24 77 28|c25-2 45-10 59-20 2 20-22 36-59 38-45 0-83-16-77-46;
h5M92 218v34m54-34v28;h(92 256 4.5 6);h(146 250 4.5 6)`;
const paw = part(croc`b13M-10-4-14-24M0-6V-28M10-4l5-19;b(1 2 17 15);a(-2 0 15 13);a9M-11-4-15-23M-1-6V-27M8-4l5-18`);

// Everybody likes it. That is its job
const tub = part(croc`
#5b3a8c#7d55b4M-24-46H24q4 0 4 4v12H-28|-28-30|V-42q0-4 4-4|H10v16;
ijM28 44H-28q-10 0-10-10V-12c0-8 4-14 12-18H26|26-30|c8 4 12 10 12 18V34q0 10-10 10|H16q8 0 8-10V-12c0-8-2-14-10-18;k5M-30-10V12;
#fff6da(0 8 29 24);I(-11 3 4.6 6);I(11 3 4.6 6);W(-12.5 1 1.8);W(9.5 1 1.8)${mouth('M-9 13Q0 23 9 13',3.6)}l(-20 12 4.5 3);l(20 12 4.5 3)`);

/* Mi abuelo y yo: ostriches. The slow one is me */

const LEG = paints('e2b0a4 bb867f');
const stride = (d, x, y, turn, c, shoe, r) => move(line(c,11, d) + at(x, y, fill(shoe, 'M-12-8H4C10-4 22-2 24 8H-14z') + line(PAPER,4, 'M-13 9H23'),1, turn), `r${r} t.17 o108,146`);
const ostrich = ({ c = paints('434863 2b2f45'), shoes = '#e7a92f', old, lid = .3 } = {}) => ink`
${stride('M112 146l22 30-22 30',110,214,24, LEG[1], shoes,38)}
tM70 112C44 86 22 88 8 104c16 0 18 8 8 20 16-6 24 2 20 16 14-6 26-6 40 0z;sM70 110c-24-22-46-22-60-8 18-2 22 6 14 16 16-6 24 0 22 12q14-4 28 0z;
${pen(c)`b(110 124 54 38);a(104 118 47 31)`}stM74 134c-8 0-14-4-14-8 12-18 40-20 62-8|122 118|c-14 24-38 28-56 24 6-4 8-6 8-8|c12 4 30-2 48-16;
${stride('M104 146 88 178l-30 8',50,184,74, LEG[0], shoes,-42)}
${limb(LEG[0], LEG[1],17, 'M146 110c26-18 4-44 16-72')}
${old ? ink`#dcd6e6M150 36c-8 22 6 48 24 52 14-14 18-34 12-52z;WM150 36c-6 20 4 40 18 46 10-14 12-30 10-46z` : ''}
#efb95ahM172 40l2-22c20-4 38 6 44 16|218 34|c-12 8-28 8-46 6|l1-7q23 3 45 1;
${oval(LEG[1],164,24,22,18)}${oval(LEG[0],161,22,19,16)}${eyes(156,175,20,8.5, lid, LEG[0], '#8d5f5c')}
${old ? ink`W6M146 10q8-6 17-1m6 0q8-5 15 1` : fill(c[0], 'M150 8c-2-12 2-22 8-26 2 8 4 14 5 22zm12-3c4-13 12-19 20-19-2 10-6 18-11 23z')}`;

/* Skin: a hippo in her bath, a leopard with a spot too many… */

const HIPPO = paints('a992c0 7f6899 c9b7da 6a5484 d99fb2 efc3cb 7d5470 c98ba3');
const hip = pen(HIPPO);
const hippo = ({ cap = true, ...mood } = {}) => hip`
a(78 46 14 15 -20);#e2aebb(78 47 7 8 -20);b(166 46 14 15 20);#b98a9f(165 47 7 8 20);
abM166 60c-2-22-20-34-45-34S80 38 78 60c0 24-10 40-16 60H182|182 120|c-8-20-16-36-16-60|c-2-22-20-34-36-34 16 14 20 36 18 58l8 36;
eM121 88c-45-2-79 16-79 46s36 44 79 44 79-14 79-44-34-48-79-46z;fM116 88c-42 0-74 16-74 46 0 26 30 38 66 40 42-4 70-22 72-44 0-26-22-42-64-42z;
e(94 108 15 11 -12);h(148 108 15 11 12);g(94 107 8 5.4 -12);g(148 107 8 5.4 12);
WM88 148c0-10 14-10 14 3zm54 3c0-13 14-13 14-4z${mouth('M64 138q28 16 57 16t57-18',5)}
${gaze(mood,.4,98,145,66,11, HIPPO[0], HIPPO[3])}
${cap ? hip`#fdf5f2#e9d3ddM172 54Q122 34 72 54C60 40 66 18 84 14 94-4 122-8 134 2|134 2|c22-4 40 12 36 26 10 8 10 20 2 26|q-12-8-28-13c6-17 2-33-10-39;#d9708f7M70 55q51-21 103 0;#eda9bd10M92 24v.1M116 12v.1M118 32v.1M143 16v.1M156 36v.1` : ''}`;

const LEO = paints('f3b94e cc882b ffdb91 e5cdb8');
const leo = pen(LEO);
const leopard = leo`
a(76 46 19);#f0cfc0(76 48 10);b(168 46 19);#c99a86(167 48 10);
abM182 92c0-34-22-62-61-62S60 58 60 92c0 36 28 60 61 60|121 152|c33 0 61-24 61-60|c0-34-22-62-52-62 26 12 36 36 34 64s-18 50-43 58;
#fdf1daM121 104c-21-10-39 0-39 18s20 26 39 26 39-8 39-26-18-28-39-18z;dM160 122c0-18-18-26-28-22 12 12 14 30 2 47 16-1 26-11 26-25z;
${gaze({},.35,98,145,86,12, LEO[0], '#a86c1e')}
#d8748cM109 107c4-5 20-5 24 0-2 7-8 11-12 12-4-1-10-5-12-12z${mouth('M121 118v8m-21 2q21 14 42-2',4.4)}
d2.6M84 122l-26-4m26 10-24 4m98-10 26-4m-26 10 24 4;
${['#7b4a2a', LEO[0]].map((c, i) => line(c,13 - i * 8, 'M103 51l2-1m32 0 2 1M121 40h.1M121 62h.1M72 75v2m100 0v2m2 23v3')).join('')}`;

const FUR = paints('fbfaf5 ccd3e4');
const pup = (c = FUR, face = '') => pen(c)`
abM184 92c0-32-20-62-63-62S58 60 58 92c0 34 26 54 63 54|121 146|c37 0 63-20 63-54|c0-32-20-62-52-61 26 13 36 37 34 63-2 28-20 48-45 52;
${face || eyes(94,148,88,17,.12, c[0], '#aab4cc') + ink`W(99 96 2.6);W(152 95 2.4);#c3b0a0(98 62 5 3.4);#b09c90(146 62 5 3.4)`}
#e9ebf0(108 116 16 12);#d5dae6(134 116 16 12);#33323fM111 106c3-5 17-5 20 0-1 6-6 9-10 10-4-1-9-4-10-10z;
${mouth('M108 122q7 6 13 0 6 6 13 0',4)}#9aa3b83.6M99 116h.1m6.9 3h.1m29.9 0h.1m6.9-3h.1`;

// c: his three colours today
const LEAF = paints('8dbb5a 648f3e b4d67f');
const chameleon = (c = LEAF, look = [0,0], lid = .3, smile = 'M62 122c18 16 40 20 59 20 21 0 43-6 59-22') => pen(c)`
abM121 156c-35 0-63-18-63-52-2-26 18-42 34-60 10-18 20-32 36-34|128 10|c12 4 18 18 24 34 16 18 36 34 34 60 0 34-30 52-65 52|c45-22 47-60 35-82-14-20-22-40-28-64;
c5M96 48c10-16 18-26 30-30;b4M121 34V44m-9 6v8m18-6v8;
${[88,156].map((x, i) => oval(c[1], x + 2,90,30) + oval(c[i ? 0 : 2], x,88,27) + oval(c[0], x + 2,90,21) + at(look[i],0, g('m-blink', oval(c[1], x,88,14) + eye(x,88,9.5, lid, c[0], c[1])))).join('')}
${mouth(smile,5)}b(114 112 2.4);b(130 112 2.4)`;

const CRAB = paints('b13850 7d2439 d4697f');
const crabby = pen(CRAB);
const claw = part(crabby`baM4-14C6-26 14-38 26-42c12 22 6 56-14 66H-10|-10 24|c-24-10-28-46-4-66C-10-28-4-18 4-14|c2-12 8-20 14-23 6 21 2 47-14 61;c4M-22-20Q-26-6-20 6`);
const crab = crabby`
b9M54 176 18 190 8 216m58-26-30 18-4 24m156-56 36 14 10 26m-58-26 30 18 4 24;
b11M96 108 90 70m56 38 6-38;
abM206 154c2-32-26-58-85-58s-87 26-85 58c4 34 44 50 85 50|121 204|c41 0 81-16 85-50|c2-32-26-58-70-57 36 9 50 31 46 57-6 30-34 46-61 50;
c6M52 144c2-18 18-28 36-32;b7M74 176h.1M88 184h.1m71.9 0h.1;
${eyes(90,152,58,15,.4, CRAB[0], CRAB[1])}
${mouth('M94 152q26 18 54-2',5)}#e08a9c(78 146 9 5);#a8405a(166 146 9 5)`;
const SHADES = crabby`IM64 44h52c4 22-8 36-26 36S62 66 64 44zm62 0h52c2 22-8 36-26 36s-28-14-26-36z;I6M112 48h18;#5b6a8f5M76 52 70 62m68-10-6 10`;

/* Things */

const DIGITS = { 2: 'M-9-8q2-9 10-8Q11-14 8-4 4 4-9 15H10',3: 'M-8-13q8-6 14 0Q10-4-2-1 12 1 8 10 2 18-9 11',4: 'M5 16V-15L-10 7H11',7: 'M-9-15H9Q0 0-3 16',9: 'M8-8Q4-18-4-15-13-9-6-1 4 3 8-8 9 6-3 16' };
const digit = (d, x, y, s = 1, c = INK, w = 5) => at(x, y, line(c, w, DIGITS[d]), s);
const phone = (x, y, r, s, art = '') => at(x, y, ink`I[-25 -43 50 86 9];#dff1f2[-20 -37 40 74 5]` + art, s, r);
const zzz = (x, y, c = CREAM) => at(x, y, g('m-float', line(c,4, 'M0 0H10L0 12H10m6-32h8L16-10h8')));
const effort = (a, b, y, c = SWEETS[3]) => line(c,5, `M${a} ${y}l-13 -8M${a - 6} ${y + 22}l-15 -2M${b} ${y}l13 -8M${b + 6} ${y + 22}l15 -2`);

const clock = part(ink`#8a5a1e(2 2 32);g(0 0 31);W(-1 -1 25);I3.6M0-16V0L11 5;f3:10.47M0 -20A20 20 0 1 1 -.1 -20`);

// Everything they asked for on Monday
const pack = ink`#e6b13cM-34-44l6-30 26 6-4 28z;WM-4-40 2-82l24 4-6 38z;mM12-40 30-70 48-58 38-34z;
kM-46-34c2-24 90-24 92 0l8 74C54 56 40 60 0 60s-54-4-54-20z;lM28-47q17 3 18 13l8 74C54 56 40 60 0 60q34 0 34-20zM-38 8H36V46q-2 8-36 8t-38-8z;#46bcabM-38 8H22V44q-2 8-30 8-26 0-30-8z;
l4M-40-18H34;Y5M-6 8V18;l6M-14-52Q0-72 14-52`;

// A coach who knows when to close
const FAN = 'M-60 6c-16-16-18-36-8-48-4-16 12-30 24-28 6-14 24-20 34-14 10-8 24-6 30 2 14-6 30 6 30 16 14 2 24 18 18 28C78-26 72-8 60 6z';
const RIBS = 'M-2-4-44-32M-2-4-28-58M-2-4V-68M-2-4 26-58M-2-4 42-32';
const clam = (open) => (open ? fill('#9b618c', FAN) + at(-2,0, fill('#f7dbe6', FAN),.86) + line('#e2b2ca',4, RIBS) + ink`#d97f9f(0 -8 34 25);#eb9fb8(-3 -11 29 21)` + eyes(-14,12,-13,8.5,.35, '#eb9fb8', '#b05d7f')
  : fill('#cf8fb4', FAN) + line('#9b618c',5, RIBS)) + at(0, open ? -30 : -78, ink`#4a5790M-22 0c0-26 44-26 44 0z;xM8-19c8 3 14 9 14 19H40q2 6-6 6H-22V0H10z`)
  + ink`#cf8fb4#9b618cM0 44C-32 44-62 34-64 4q16 12 32 2Q-16 16 0 7q16 9 32-1|32 6|Q48 16 64 4C62 34 32 44 0 44|C22 40 32 26 32 6;#9b618c4M-40 18-28 34m16-14 3 18M14 20 11 38;Y3.4M-34 14Q-20 60 4 56;gM0 50H22v6H14A9 9 0 1 1 0 58z`;

// What is under it? Come tomorrow
const cloche = ink`#d3dbe9M-76 0C-76-96 76-96 76 0z;cM24-68C52-60 76-38 76 0H46q0-44-22-68z;#dfe6f1M-22-18c2-20-4-36 2-44 6 2 8 18 9 26C-9-46-7-62 0-62c5 8-2 24 0 44z;#ffffff6M-60-18q4-30 26-42;
a[-84 -4 168 9 4];c(0 -78 9);e(-2 -80 6)`;

const aid = part(ink`#f1cda6[-20 -8 40 16 8];#dfae80[-7 -8 14 16];#dfae803M-14-3v.1M-14 3v.1M14-3v.1M14 3v.1`);
const cone = part(ink`#f3a53aM-5-40H5L16 0H-16z;#cf8424M1-40H5L16 0H6z;W[-11 -20 22 8];#cf8424[-22 0 44 6 2]`);
const treadmill = part(ink`c7M60-4 76-92H54;w[44 -108 34 20 6];w[-84 -6 156 16 7];a[-84 -6 156 6 3]`);
const butterfly = (x, y, c) => at(x, y, g('m-tilt', pen(paints(c))`b(7 -8 7 9 30);b(6 4 5 6 -30);a(-7 -8 7 9 -30);a(-6 4 5 6 30);I3M0-8V7M0-8-4-15M0-8l4-7`));
const cup = ink`j5M4-30 14-60;sM-20-26H20L14 34H-14z;tM6-26H20L14 34H2z;i[-24 -34 48 11 5];j5M-7-6q0-10 8-9 9 3 0 11V1M1 15v.1${star(30,-40,12, '#ffd65c')}`;
const glasses = ink`Y4.6M-36 0A15 13 0 1 0-6 0 15 13 0 1 0-36 0M6 0A15 13 0 1 0 36 0 15 13 0 1 0 6 0M-6-2Q0-6 6-2`;
const tube = ink`yM-16-34H16L12 22H-12z;zM6-34H16L12 22H4z;W[-12 20 24 12 3];W(0 -8 8)`;
const duck = ink`zM-18-4-32-14-26 6z;y(0 2 22 15);y(12 -16 13 12);z(-3 3 12 7);#f0a03aM23-20l15 5-15 4z;I(16 -19 2.4)`;
const bath = ink`#d58aa6[196 330];#b96f8dM204 196H340V520H150q56-140 54-324z;#f0b6c8[190 17]` + many(9, (i) => oval(PAPER, i * 34 - 16,188 - (i % 3) * 6,25,18));

/* The videos */

export const GYM = {
  // Somebody up there does do it
  'gym-10': film(IRON, ink`
c[-7 8]${move(ink`a7M120 11V34;b11M-40 52Q-20 36 6 36H234q26 0 46 16;
${bull`ab46M22 216Q-30 150 8 62;bd46M218 216q52-66 14-154`}${hoof(8,44,10,.95)}${hoof(232,44,-10,.95)}`, 'y16 t1.5')}
${bullBack}${at(12,14, bullProfile())}
${b1(at(120,226, chick(BIRD, { shuts: true })) + zzz(146,200, '#fff3d6'))}${on2(at(120,226, chick(BIRD, { lid: .6 })))}
${b3(ink`${move(ink`#8a5a344M88 190h64;#59b6cf7M104 214l-8-20;#3487a67M138 214l6-20`, 'y12 t.5')}${at(120,226, chick(BIRD, { lid: .1, band: CREAM }))}${move(arrow(52,210,8,.72), 'x-7 t.4')}`)}`,3,3),

  // Everybody skips it, some of them quite high
  'gym-12': film(IRON, ink`
${b12(at(62,-2, bullBody + nod(bullHead({ look: -3 })) + bull`ab50M216 300q46-50 0-104` + hoof(206,184,-34,1.05),.75)
      + at(-2,26, ink`d[232 400];a[232 7];b11M26 236V136M10 236H196m-14 0V108H104;e4M182 112H108v38;b[156 126 52 102 4];d[156 126 38 102 4];x3M156 143h52m-52 17h52m-52 17h52m-52 17h52m-52 17h52;
${at(30,176, ink`o[-12 -58 24 66 10];#cf5573[-12 -58 15 66 8]`,1,-10)}o[24 182 74 20 9];#cf5573[24 182 70 12 6];b9M96 192l20 30${at(114,214, ink`o[-9 -20 18 40 8]`,1,-28)}`,.94))}
${on2(many(3, (i) => across(move(at(0,220, chick(CHICK, { band: SWEETS[i] })), `y-124 t.82 d-${i * .4 + .1}`), `f-10 e250 t1.64 d-${i * .4 + .1}`)))}
${b3(ink`${bullBody}${bullHead({ lid: .3, look: -2, mute: 1 })}${at(120,88, glasses)}
${bull`ab52M-10 300q-10-64 44-86`}${phone(62,200,-8,1, ink`i(-10 -24 5);y(-10 -2 5);k(-10 20 5);c4M0-24H14M0-2H10M0 20H12`)}${hoof(44,224,40,.9)}`)}`),

  // Homework always wins
  'gym-13': film(MAT, `
${at(10,21, `${b12(standing({ lid: .3, mute: 1 }))}
${b1(at(120,206, pack,.62) + bull`ab27M58 142q-10 44 26 58;bd27M182 142q10 44-26 58` + hoof(88,204,100,.6) + hoof(152,204,-100,.6))}
${on2(g('m-shake-soft', at(120,31, pack,.55,3) + bull`ab28M58 144Q12 98 76 50;bd28M182 144q46-46-18-94` + hoof(80,48,50,.6) + hoof(160,48,-50,.6)) + effort(34,206,84, PAPER))}`,.92)}
${b3(shadow(120,246,122,10) + at(120,129, pack,1.42,-3) + bull`ab30M76 222L14 234;bd30M170 222l44 14` + hoof(2,232,-84,.72) + move(hoof(222,230,70,.72), 'r-24 t.4 o206,240') + at(44,134, bullHead({ lid: .3 }),.64))}`,3,2),

  // Part one of nothing
  'gym-14': film(IRON, `${bullBody}${selfie}${nod(to2(bullHead(), 'x-7 y5 r-7 o120,160'))}
${b1(bull`ab54M222 262q52 0 24-54-10-28-32-50` + oval(BULL[2],236,212,15,21,-24) + hoof(208,150,-24,1.02))}
${on2(bull`ab50M226 320q24-94-40-148` + hoof(174,160,-58,1.05))}
${b3(bull`ab52M232 250q-36 50-100 0` + hoof(120,238,-126,1.05) + move(arrow(66,222,142,.82), 'x-5 y5 t.4'))}`,2,1, at(-22,250, plate(0,0,40, '4a5472 343d58'))),

  // The front row was full in part one
  'gym-15': film(HALL, ink`
a7M34 120 16 208m88-88 18 88M69 120v84;e[12 22 118 122 5];W[12 22 108 116 4];a[6 16 130 11 5];
${b12(ink`I6M106 108c-12-14-32-16-42-4L62 84c8-4 8-20-4-22L42 64c-8 4-8 16 0 22l-6 28c4 12 20 14 68 10;I(52 74 16 13);W2.4M51 64q3 6 0 11;n7M82 50q2-12 13-10 10 4 2 14-6 4-5 9m0 15v.1`)}
${b3(ink`h9M44 96a14 14 0 1 0-1-1m13-9h50M96 86v14m10-14V98` + digit(3,90,56,1, '#3a66b0',6) + star(36,54,9, '#ffd65c'))}
${at(104,56, bullWhole({ look: -3 }),.62)}${move(bull`ab18M134 124q-12-20-6-40` + hoof(128,78,-30,.42), 'r-5 t.7 o134,124')}${bull`bd18M224 126q20 24 2 42`}${hoof(222,170,60,.42)}`,0,3,
    `${many(6, (i) => at(i * 58 - 46,210, ink`w[0 0 50 90 12];#5b6a9c[0 0 36 90 12]`))}
${b1(many(6, (i) => g(i % 2 ? 'm-move' : '', nape(i * 58 - 22,192, i === 2 ? BIRD : CHICK, SWEETS[i % 4]), how('y3 t.7'))))}
${on2(at(94,194, chick(BIRD, { lid: .45, band: SWEETS[2] })))}${b3(nape(94,192, BIRD, SWEETS[2]))}`),

  // He did say profile
  'gym-16': film(GALLERY, `
${b1(at(-74,-17, bullHead({ lid: .3 }),1.6) + bull`ab70M-40 330q0-70 54-104` + hoof(28,206,40,1.7))}
${on2(at(-74,-17, bullHead({ lid: 0, tilt: -4, mute: 1 }),1.6) + move(bull`ab70M-10 330q10-50 50-80` + hoof(52,226,8,1.7), 'y-10 t.4'))}
${b3(ink`#dbe3f1M88 8h64l80 242H8z;h[20 14 202 184 6];g[20 14 194 176 6];Y[28 21 180 5 2];#4d5f8f[36 30 166 148 3];#6377a9(116 98 66 60);
#a0674c#7c4a37M196 178H64c10-28 32-36 40-52h52|156 126|c4 20 28 28 40 52|H142c-2-14-10-28-10-52${at(16,32, bullProfile(.55),.86)}
g[90 204 60 14 3];h3M102 211h36${nape(46,236, BIRD, CREAM)}`)}`,0,3),

  // Put a coin in, and he shuts
  'gym-19': film(IRON, ink`${at(34,-4, `${bullBody}
${b12(nod(bullHead({ look: -3 })))}${b3(move(at(-22,28, bullHead({ lid: .2, tilt: -3 }),1.08,-8), 'y3 t1.2'))}`,.95)}
${b12(bull`ab50M250 300q16-64-54-78` + hoof(176,216,-84,.95))}${b3(bull`ab52M250 300q12-80-38-128` + hoof(198,156,-40,1.05))}
x[-40 246 230 18 8];w[-40 244 230 12 6];b10M10 262v68m140-68v68;
${b1(at(74,202, clam(1)))}${b2(at(74,202, clam()))}${on2(move(ink`h(76 96 15);Y(74 94 13);h4M74 87v14`, 'y22 t.5'))}`,2),

  // Lost time has to roll somewhere
  'gym-21': film(MAT, ink`
${b12(standing({ mute: 1, look: 2 }))}
${b1(move(ink`a8M0 128H240${clock(22,128)}${clock(218,128)}${bull`ab27M58 142q-12 34 20-8;bd27M182 142q12 34-20-8`}${hoof(78,128,0,.62)}${hoof(162,128,0,.62)}`, 'y-26 t1.2'))}
${on2(ink`${at(120,128, ink`a8M-124 0H124` + clock(-98,0),1,-14)}${bull`ab27M58 142q-8 46 20 4;bd27M182 142q12 18-20-20`}${hoof(78,138,-8,.62)}${hoof(162,118,-8,.62)}
${across(at(0,222, g('m-spin', clock(0,0))), 'f196 e-60 t1.9')}`)}
${b3(at(-26,-9, bullBody + bullHead({ lid: .15, tilt: -5 }),1.2))}`,3,1,
    b3(bull`ab44M-60 330q10-60 54-90` + hoof(10,224,60,1.5) + bull`bd44M300 330q-10-150-54-178` + hoof(230,138,-60,1.5))),

  // Under the lid there is a lid
  'gym-23': film(PANTRY, ink`
${at(-14,-7, bullBody + b12(nod(bullHead({ look: 1, lid: .45 }))) + b3(nod(bullHead({ lid: .2, tilt: -4 }))))}
${b2(burst(108,208,92, '#ffe48a') + burst(108,208,62, '#fff6d2',9, ''))}#8593b3[242 288];e[236 14];
${in3(at(108,236, cloche,.6) + digit(2,110,214,1, '#3a66b0',7))}${to2(at(108,236, cloche,.94), 'r56 o188,236')}
${bull`ab46M-40 312q-14-74 44-88`}${hoof(18,224,66,.95)}${b1(bull`ab44M262 330q6-124-126-170` + hoof(122,160,-70,.95))}${b2(bull`ab44M262 310q14-98-40-162` + hoof(212,138,-30,.95))}`),

  // Slower than anybody, and doing it right
  'gym-2': film(WINDOW, (t = tortoise()) => ink`${across(at(0,206, snail), 'f-60 e300')}${shadow(121,236,84,9)}
${tort`b30M88 206v20;a23M85 206v19;b30M154 206v20;a20M150 206v19;aM62 236q0-14 20-14 22 0 22 14z;bM138 236q0-14 20-14 22 0 22 14z`}
${move(tort`${t.shell}${t.chest}${t.head}ab24M70 148q-36-2-28-36;bd24M172 148q36-2 28-36;
${ink`a7M-18 106H258;#cfd7e62.6M-14 104.5H254;b[-21 85 18 42 6];d[-21 85 11 42 5];b[243 85 18 42 6];d[243 85 11 42 5]`}a(42 106 14 12);b(200 106 14 12);b2.6M37 99v13m8-13v13;d2.6M196 99v13m8-13v13;
${in2(butterfly(172,96, 'f2c14e d99a2b'))}${in3(butterfly(108,27, 'e58fb0 c76a90'))}`, 'y19 t3.6')}`),

  // Closed for repairs
  'gym-3': film(LIVING, (t = tortoise({ lid: .6 }),
    rest = tort`ab28M64 140q-36-6-62-36;bd28M178 140q36-6 62-36`, feet = tort`b(89 216 20 23);a(87 214 17 20);d(155 216 20 23);b(153 214 17 20)`) => ink`
${shadow(120,236,150,10)}#c4738f[-12 82 264 132 26];#97506d[204 82 48 132 24];#d98ea85M12 94H120;#97506d[0 176 240 48 14];#c4738f[0 172 214 40 14];#d07f9b[-40 136 46 94 20];#97506d[234 136 46 94 20];
${at(17,4, ink`${b1(rest + ink`I[-14 74 14 34 5]` + t.shell + t.chest + feet + t.head)}
${on2(ink`${shake(ink`${t.shell}${t.chest}u(121 100 26 13);u(66 150 10 15);u(178 150 10 15);c9M122 100V62;f9M108 40V52q14 14 28 0V40`)}Y5M84 70 70 56m26-2-6-18m70 34 14-14m-24-2 6-18${cone(40,224)}${cone(206,224)}`)}
${b3(rest + happy.shell + happy.chest + happy.head + ink`mM62 160q58-16 118 0l10 46q-70 14-136 0z;nM156 156l24 4 10 46q-18 4-40 6z;C5M60 182q60-16 126 0` + feet)}`,.86)}
${in3(at(196,72, snail) + zzz(214,34, PAPER))}`,0,3),

  // The year, for somebody who eats leaves
  'gym-5': film(LEAFY, (her = (o) => at(-22,158, tortoise().shell + tortoise(o).head), tick = (y) => line('#1f7a70',6, `M67 ${y}l5 7l11 -15M138 ${y}l5 7l11 -15`)) => ink`
${many(12, (i) => oval(TORT[i < 6 ? 1 : 0],120 + Math.sin(i * .52 + .3) * 100,96 - Math.cos(i * .52 + .3) * 62,26))}${tort`b(126 96 96 64);a(112 96 88 66);c5M120 14V178m0-108L78 38m42 32 46-32m-46 96-54-34m54 34 58-34`}
W7M84 13V27m72-14V27;#e6f6c819:23.5M50 62H192M50 96H192M50 130H192${b2(in2(tick(62)))}${in3(tick(96) + tick(130))}${b3(ink`#cbdfe164M2 136v.1M44 178v.1M90 192v.1M240 70v.1M232 114v.1`)}
${b12(tort`ab26M44 264q-48-8-26-56;a(18 204 15 13)` + at(24,192, ink`#3f7fd0[-6 -30 13 40 4];n[-4 -38 9 10 3]`,1,14) + her({ look: 2 }))}
${b3(move(her({ shuts: true, smile: 'M108 90q13-6 26 0' }) + tort`a(112 244 9 6);b(82 248 5 4)`, 'y4 t.28'))}`,0,2),

  'gym-7': film(PARK, (w = tortoise({ lid: .3, smile: 'M107 92h27' }), shades = ink`I5M90 62h62;I(102 66 13 10);I(140 66 12 10)`,
    leg = (x, r, far) => move(at(x,0, far ? tort`bd26M0 186v36` : tort`ab26M0 186v36`), `r${r} t.45 o${x},190`),
    rock = ink`${burst(196,64,50, '#ffe9a0',14)}#fff6cf(196 64 28);#9fb0adM4 232c6-42 46-64 96-62 60-10 126 10 136 62z;#7b8f8cM160 168c40 6 70 28 76 64H150c26-16 30-42 10-64z`) => ink`
${b1(rock + at(20,38, tort`ab24M60 196q-12 10-20 30;bd24M176 196q14 12 20 28` + dome,.72) + tort`ab24M160 170q20 2 32-4` + at(130,106, happy.head + shades,.62))}
${on2(ink`${shadow(110,240,110,8)}W6M-30 140H14m-34 24H4m-38 24H8${move(at(4,44, leg(70,24,1) + leg(166,-24,1) + dome + leg(48,-24) + leg(188,24),.88) + tort`ab28M176 190q24-10 24-40`
      + at(126,70, w.head + ink`#3f7fd07M86 46q-24-6-38 2m38 0Q66 52 54 62`,.62), 'y-4 t.22')}${across(at(0,250, snail,1.2), 'f-40 e300 t2 d-.5')}`)}
${b3(rock + at(140,158, snail + ink`I4M14-27H30;I(17 -26 5 4);I(27.5 -25 5 4)`,1.5) + at(-46,150, w.shell + w.head + ink`v5M82 50 72 42m6 22H66`,.92))}`),

  // The doctor sees the patient: the ball
  'gym-9': film(BARS, (t = tortoise({ lid: .55 }), ouch = tortoise({ lid: .1, look: -3, smile: 'M110 92q10-6 21 1' }),
    sit = (h) => at(41,0, tort`ab24M70 150q-24 16-22 44;bd24M172 150q24 16 22 44` + t.shell + t.chest + h,.66)) => ink`
${shadow(120,242,96,9)}z(120 186 61 56);y(114 183 55 52);#ffe39a6M76 172q6-20 22-28;z3.6M66 204q54 18 108 0M64 170q56 14 112 0;
${in3(aid(150,196,40,1.1) + aid(150,196,-50,1.1))}${b1(move(sit(t.head), 'y-9 t.5'))}${on2(sit(ouch.head) + burst(70,182,24, PAPER,9, '') + ink`q[2 210 48 36 5];r[34 210 16 36 5];kl32M26 208V152;kl15M34 204q28 2 28-24;C2.6M9 156l-8-3m7 23H0m10 18-8 3m24-63v-8m16 14 5-6m15 36v-7m10 15 7-3m-8 17 7 2${eyes(18,34,164,6.5,.4, '#4aa08c', '#1f7a70')}I3M23 178h7`)}${b3(sit(t.head))}
${in3(at(38,222, snail,1.4) + ink`I4M76 190q28 24 40 4;c(120 190 8);e(118 188 5);e(70 200 8);c(70 200 3)`)}`,0,3),

  // Grandpa took the short way out
  'gym-4': film(STUDIO, (run = (o, x, y, s) => at(x, y, ostrich(o), s), old = (c, ...p) => ghost(run({ old: true }, ...p), c)) => ink`
${b3(ink`${old('#b87a42',57,7,.88)}${old('#8fd3ea',62,12,.84)}W(140 122 17 8);W(156 117 16 12);W(171 124 12 6);#b87a424M88 92 72 82 70 68m64 6-8-20m80 58 22 10;qM226 176l14-6 4 12-12 6zM40 170l12 4-4 12-14-4zm164 36 12-4 6 10-12 6z`)}
${treadmill(152,204)}${b12(to2(run({ old: true },62,12,.84), 'r7 o150,200'))}
${on2(at(150,116, ink`W[-22 -17 44 34 5]` + digit(7,-9,0,.8) + digit(4,9,0,.8),1,5) + ink`W5M40 90H66M30 112H62M44 134H64`)}
${b3(g('m-steam', ink`#fff6e6(96 186 15);#fff6e6(126 176 19);#fff6e6(160 184 14)`))}
${treadmill(48,246,0,.66)}${run({ c: paints('b8946e 8c6a4c'), shoes: '#4aa08c', lid: .1 },-14,118,.56)}${b3(ink`IM82 139l22-1q-2 16-20 11z;hM84 145q12 2 19-3-4 11-18 7z;v5M96 104l8-8m-2 20 12-3`)}`,3,2),

  // It sells biscuits. Nobody told him
  'gym-1': film(LOBBY, ink`
${shadow(122,243,130,9)}w[112 8 126 234 10];x[208 8 30 234 10];I[120 15 84 31 6];#dff1f2[120 52 84 104 5];e[213 60 18 26 3];I[126 174 72 40 8];
${many(9, (i) => box(SWEETS[(i * 2 + ((i / 3) | 0)) % 3],126 + (i % 3) * 26,60 + ((i / 3) | 0) * 34,20,24,4))}c4M122 86h80m-80 34h80m-80 34h80;
${g('m-blink', ink`v6M146 23v7m32-7v7`)}${b12(ink`v4M153 38h18`)}${b3(ink`v4M150 35q12 9 24 0`)}
${b1(at(-36,84, flipper(62,140,20) + penguin({ look: 3 }) + flipper(180,140,-70),.66))}
${on2(peng`${move(peng`j8M146 186l-8-26${at(134,154, foot,1,-160)}`, 'r-16 t.25 o150,196')}${move(peng`j8M176 186l10-26${at(190,154, foot,1,170)}`, 'r16 t.3 o172,196')}b(162 200 37 27);a(157 197 31 22);aM146 184l16-18 10 18z;W5M120 168l-16-10m102 10 16-10M118 190H100`)}
${b3(at(112,52, penguin({ lid: .55, look: -3, half: 1 }),.42) + ink`c4.5M124 146q10-18 20 0t20 0 20 0 20 0;W6M128 66V92`)}`,3,3),

  // Months of training, for one lid
  'gym-6': film(MOMS, (lid = ink`o[-43 -62 86 23 6];p[16 -62 27 23 6]`, fish = ink`m(0 0 14 8);mM-10 0-22-8V8z;I(7 -1 2)`,
    jar = ink`#cfe8ea[-40 -44 80 100 16];#a9cfd4[16 -44 24 100 16]${at(-12,-14, fish)}${at(10,12, fish,1,0,-1)}${at(-10,36, fish)}W6M-31-26V24`,
    him = (o) => penguin({ half: 1, ...o }) + at(120,186, jar + lid) + flipper(38,170,-122,.72) + flipper(202,170,122,.72)) => ink`
${b1(him({ look: 1 }))}${on2(shake(him({ shuts: true })) + effort(50,190,60))}
${b3(at(36,-17, penguin({ band: null, lid: .5, look: -3, half: 1 }),1.16) + ink`iM144 138l-2 24h66l-2-24h14l16 112H116l14-112z;j4M150 186h54v26H150z` + phone(232,80,14,.8) + flipper(252,184,156,1.1)
      + at(-58,84, penguin({ lid: .7, band: -7, look: 4, half: 1 }),.76) + at(100,180, move(at(4,-62, fish,1,-60), 'y-9 t.5') + jar,.86) + flipper(140,128,30,.8))}
#fbeec6[238 9];#e3b768[246 274]`,0,3),

  // They have never met
  'gym-8': film(SOFT, (sole = peng`j(2 2 33 38);i(-20 -28 11 13);i(0 -34 11 13);i(20 -28 11 13);i(-1 0 30 35)`,
    sit = (y, o, s) => at(6, y, penguin({ half: 1, ...o }),.95) + flipper(70, y + 106,-8, s) + flipper(170, y + 106,8, s)) => ink`
${shadow(120,252,116,9)}${b1(sit(12, {},.46))}${on2(shake(sit(20, { shuts: true },.52)) + effort(50,190,60))}${b12(at(78,224, sole) + at(162,224, sole))}
${b3(at(-52,6, penguin({ lid: .05, band: 14, half: 1 }),1.44) + at(214,206, sole,1.6,-90,-1.6) + shake(at(-6,232, flipper(0,0),1.6,-103,-1.6)) + ink`m5M128 180V167m-13 17-9-9m35 9 9-9`)}`,3),

  // The door was the other one
  'gym-11': film(STREET, (mark = 'M-8-44Q0-54 8-44l8 20Q46-52 76-46L66-30l8 12-16 8L62 4H40Q30 20 20 26l6 20H-26l6-20Q-30 20-40 4H-62l4-14-16-8 8-12-10-16q30-6 60 22z',
    print = (x, y, r) => at(x, y, fill('#f4fbfb', mark),.52, r), splat = (c, lid) => fill(c, mark) + at(-60,-76, pigeonHead({ lid, look: 2 }),.5)) => ink`
w[-40 10 192 222 4];#a9d3da[-28 22 168 202];#c3e4e8M-28 22H52L-28 134zm132 0h36L20 224H-20z;w[152 10 100 222 4];#7a5470[162 22 80 210];
${b12(ink`#a9d3da[162 22 80 210];#c3e4e8M162 68l46-46h26L162 122z;I5M176 104v42`)}${arrow(202,54,90,.62, '#4aa08c')}#b9a3b4[232 10];
${b1(at(-16,76, pigeon(1, { look: 3 }),.68))}${b2(in2(print(6,60,-20) + print(98,54,14) + print(110,178,-10) + print(4,170,24)))}
${on2(shake(at(56,116, splat(DOVE[1],0),1.16)))}${b3(at(58,176, splat(DOVE[0],.7),1.05,8) + across(at(0,218, snail,1.3), 'f120 e236 t3.6 d-2'))}`,2,2),

  // Before, and before breathing out
  'gym-18': film(HALVES, ink`${at(-20,86, pigeon(0, { lid: .6, mute: 1, look: 3 }),.64)}
${b1(ink`#a38da2[120 8 220 232];C15M156 82q4-28 30-26 28 4 20 32-6 16-24 28v16;C(182 158 10)`)}W6M120 11V240;
${b2(burst(184,120,92, '#fff0c9',14) + g('m-twinkle', star(140,30,9, '#e2a93a') + star(232,44,11, '#e2a93a')))}${on2(at(96,68, pigeon(1, { mute: 1 }),.72))}
${b3(shake(at(88,54, pigeon(1, { lid: 0, mute: 1 }),.8)) + effort(150,222,62))}`,2,2),

  // Three beats of head start
  'gym-17': film(DAWN, ink`${HILLS}C3M116 206-60 330M118 206 60 330m62-124 58 124M124 206 300 330;
${at(276,20, cock(.3),.98,0,-.98)}C9M-90 258H330;
${b1(across(many(3, (i) => move(at(i * -38,238, chick(CHICK, { band: SWEETS[i] }),.7), `y-9 t.22 d-.${i}`)), 'f-30 e360 t1.5 d-.75'))}
${b12(at(46,212, egg({ look: 2 }),1.12))}${on2(effort(14,78,186))}
${b3(at(46,212, egg({ lid: 0, look: 3 }),1.12) + at(98,162, cup,1.1,-6) + quill(122,200,-42,1))}`,0,3),

  'gym-20': film(GLAM, ink`${at(-30,22, rooster({ look: 2, brow: 9 }))}${at(-26,34, to2(to3(FLEX, 's1.26 r-3 o190,226'), 's1.24 r-3 o190,226'),.92)}
${b2(shake(ink`W5M120 190l22-18m-8 34 24-14m-46-20 16-20`))}
${move(at(86,224, ink`i12M-2 14-12 50;iM10-16l40-6V20L10 16z;j[44 -24 9 46 3];i(0 0 25 23);j(-2 0 11 10)`,1,-38) + quill(74,262,20,1.1), 'y3 t.16')}`,3,3),

  // Somebody has to pull it up
  'gym-22': film(DAWN, (rope = (y) => line('#e3c9a0',4, `M190 28V${y}`)) => ink`${b1(rope(180))}${on2(rope(130))}${b3(rope(80))}
${to2(to3(burst(190,196,62, '#f6b944',14) + oval('#ffe39a',190,196,40), 'y-54 t1.1'), 'y-60 t1.1')}
${HILLS}#e3c9a04M176 28l-18 96;a11M100 20H250;c(183 28 17);b(183 28 8)${move(at(-22,50, cock(.1),.94), 'r-5 t.9 o80,250')}
${b3(at(172,224, egg({ shuts: true, half: 1 })) + ink`m[138 228 68 32 12];n[178 228 28 32 12];C5M140 241h64` + zzz(198,180))}`,0,3),

  // Seen from the yoghurt
  'gym-24': film(FRIDGE, ink`${at(4,14, rooster({ look: -2, mute: 1, brow: 9 }))}
${on2(at(52,132, ink`qM-34 30V-4c-16-8-10-32 14-32H20C44-36 50-12 34-4V30z;#f1d8a4M-27 24V-8c-13-6-7-22 9-22H18c16 0 22 16 9 22V24z`,1,-12) + quill(46,176,10,1.2))}`,0,3,
    ink`#f4fafc[172 9];#a9c8d6[181 4];#f4fafc[250 9];#a9c8d6[259 4];
W[176 118 36 54 4];c[200 118 12 54 4];WM176 118l10-14h18l8 14z;m[176 134 24 18];o(222 156 16);p(228 158 9 13);k6M222 140q2-8 8-10;
${many(4, (i) => (i === 1 ? at(56,226, egg({ half: 1, look: 1 }),.62) : oval('#f3dcbb', i * 40 + 16,228,17,21)))}m[-14 232 154 20 5];
${b3(ink`tM18 84H86V340H18Z;W[12 80 66 260]` + many(13, (i) => line('#8b98b5',5, `M22 ${98 + i * 16}h${[34,44,26][i % 3]}`)) + quill(40,94,168,1.1))}`),

  'gym-25': film(ABOVE, ink`${to2(to3(at(120,132, cocky`n8M-14 50-26 92M14 50 26 92${quill(-44,0,-74,1.3)}${quill(44,0,74,1.3)}a(0 20 42 44);b(14 24 28 40);h(0 32 36 34)${at(-60,-88, roosterHead({ lid: .62, brow: -2 }),.5)}`), 'r240 t1.4 o120,132'), 'r120 t1 o120,132')}
${b2(in2([[34,60,40], [206,84,-30], [60,212,80]].map(([x, y, r]) => at(x, y, cocky`a(0 0 6 15);b1.6M0-12V20`,1, r)).join('')))}${b12(at(26,226, egg({ lid: .1, look: 3 })))}${b3(at(28,238, egg({ lid: .6 }),1,-82))}`),

  // Typing…
  'gym-27': film(CHAT, (face = (x, y, art, s) => oval('#6d5796', x,180,36) + at(x - 121 * s,180 - y * s, art, s)) => ink`
${to2(ink`#5a4682[2 8 230 206 22];k[12 18 210 186 14];#7fdccbM12 156 142 18h60L12 206z${at(10,26, roosterHead({ look: 2, mute: 1 }),.88)}${at(14,38, FLEX,.84)}`, 's.5 o2,8')}
${b1(ink`#5a4682[14 224 84 38 19]` + many(3, (i) => g('m-pulse', oval(CREAM,36 + i * 20,243,6), `animation-delay:-${i * .3}s`)))}
${b2(in2(ink`m[146 28 92 76 18];mM222 92l26 18-36-6z` + at(192,72, egg({ half: 1, lid: .1, look: -3 }))))}
${on2(in2(ink`#5a4682[2 118 236 142 22]${face(46,94, bullHead({ mute: 1 }),.36)}${face(120,90, crocHead(),.32)}${face(194,78, pigeonHead({ mute: 1 }),.56)}f5M28 238H62m40 0h36m36 0h40`))}
${b3(in3(ink`y[2 118 236 142 22]`) + tub(126,178) + ink`i[80 200 92 52 6];j[144 200 28 52 6];Y12M122 202v48${at(130,130, ink`i[-52 -12 104 20 5];Y11M-6-12V8;Y6M-6-12Q-32-32-16-36-5-34-6-12-4-34 7-36 22-32-6-12`,1,-9)}` + move(arrow(42,206,0,.74), 'x7 t.4') + star(206,160,12, PAPER))}`,0,3),

  // A vest with somebody inside
  'gym-31': film(CLINIC, ink`${at(100,40, rooster({ look: -3, mute: 1 }),.84)}${on2(move(tub(178,204,-8,.62), 'y-6 t.5') + ink`#2fae9eM150 214q30 8 56-2v50H150z`)}
WtM124 520H-70q6-342 70-350H66|66 170|q50 12 58 350|H90q4-300-24-350${at(-38,46, hippo({ cap: false, look: 4 }),.76)}I4M14 178q16 48 40 34t28-36;c(54 218 10);e(52 216 6);
${b12(at(100,40, flex,.84) + ink`mnM148 234q-16 8-31 0 7-30-1-60 16-12 32 2|148 176|q7 28 0 58|l-11 4q6-34-2-71;W(132 203 13);I4M132 203l5-7`)}
${b3(burst(116,168,50, '#ffd65c') + at(92,14, flex,1.1) + ink`mM104 106 91 84l18-12 14 22z;nM150 218l24 10-8 18-25-12z;c4M134 84l9 6-12 6 10 6-12 7;W(138 70 14);I4M138 70l8-5`)}`,3,3),

  // Nothing hurts, says the bandage
  'gym-32': film(SPOT, ink`${at(22,38, ink`${rooster()}${FLEX}${flex}W15M66 66q54-22 110 4;t3M70 74q50-20 102 3${aid(120,14,24)}
${b2(ink`W15M44 196l152 66M36 236l174-26m-20 14 72-24M50 224-22 200;t3M44 206l146 64M36 245l174-26m-18 15 66-24`)}
${b3(ink`W18M66 104 176 84M64 122l114 6M74 142l96-24M70 160l106-2m36-8 50 10M28 150-22 160m82 18H190M44 232l156 8;t3M66 114l54-10M64 132l114 6M74 152l96-22M70 170l106-2${eye(143,85,12,.5, COCK[0], COCK[3])}`)}`,.82)}
${b3(g('m-twinkle', star(34,40,9, '#ffd65c') + star(214,34,11, '#ffd65c')))}`,3,2),

  // The locker recommends it
  'gym-26': film(LOCKERS, ink`x[72 14 168 226 4];I[82 24 148 216];#f0bccbM74 14 26 8V256l48-16z${b12(ghost(at(70,10, crocBody + crocHead(),.8), '#30334a') + ink`x[230 14 10 226]`)}
${b1(eyes(161,196,51,10,.35, '#30334a', CROC[2]))}${on2(at(70,10, crocHead({ look: -2 }),.8))}
${b12(croc`fg46M286 330Q200 230 122 206` + paw(112,198,-50,1.2) + move(tub(80,178,0,1.05), 'y-5 t.6'))}${on2(paw(92,120,24,.86))}
${b3(burst(118,142,121, '#ffe48a',16) + burst(118,142,88, '#fff6d2',16, '') + move(tub(112,142,0,1.8), 'y-7 r4 t.36 o112,220') + burst(198,62,36, '#7d55b4',12, '') + digit(9,200,62,1.5, CREAM))}`,3,3),

  // If you must shake, shake something
  'gym-28': film(LOCKERS, (maraca = (x, c, r) => at(x,126, ink`q8M0 0V36${oval(c,0,-12,19,22)}W5M-15-12H15`,1, r)) => ink`${shadow(118,246,90,9)}
${b1(ghost(at(102,156, egg({ half: 1 }),1.9) + at(134,156, egg({ half: 1 }),1.9), '#f1c4cf') + effort(38,206,124, PAPER))}
${b3(tub(46,186,-12,.9) + at(136,6, crocHead({ lid: .1 }),.52))}${b2(g('m-float', ink`I5M36 66V40l18-5V60m50-4V30l18-5V50;I(31 67 7 5);I(49 61 7 5);I(99 57 7 5);I(117 51 7 5)`))}
${shake(at(124,160, egg({ lid: 0 }),1.9) + b2(ink`#d2b08a8M74 176 54 150m120 26 20-26${maraca(50, SWEETS[2],-20)}${maraca(198, SWEETS[0],20)}`))}`,3,3),

  // It is only the battery
  'gym-29': film(LOCKERS, ink`
${b3(at(-78,6, crocHead({ look: 3, lid: 0 }) + at(136,51, glasses,1.2),.72) + at(112,21, crocHead({ look: -3, lid: 0 }) + ink`uM86 26q54 14 116 0L186 12q-6-28-44-24-34-2-38 24z`,.72))}
${on2(burst(206,54,40, '#ffe48a') + ink`Y(206 54 18);c[198 70 16 12 3];I4M206 82q26 74-30 90t-52 50`)}
${at(4,26, crocBody + crocHead({ lid: .45, look: 1 }))}${b3(croc`fg44M-20 300q-4-80 46-116` + paw(40,168,24,1.2))}
${at(122,238, g('m-throb', cocky`fM2 26C-46-4-36-44-12-44Q0-42 2-30 4-42 18-44C42-42 48-4 2 26z;eM0 22C-44-6-34-42-12-42Q0-40 0-28 2-40 14-42C28-40 36-8 0 22z;g5M-22-26q2-8 8-9`))}
${b12(effort(64,180,214, PAPER))}`,0,3),

  // Twelve left, all smiling
  'gym-30': film(LOCKERS, (flap = ink`uM74 144Q-26 160-70 520H78z;#75503aM68 158Q-16 172-60 520H70z`, him = (o) => at(24,14, crocHead(o),.8),
    mini = croc`#7d55b4[-13 -20 26 9 3];i[-16 -12 32 32 7];k(0 4 12 10);I4M-4 2v.1M5 2v.1;I2M-4 8q4 4 9 0`) => ink`${at(24,14, crocBody,.8)}
${b1(ink`u#75503aM122 196L74 146Q-10 160-34 520H276|276 520|Q252 160 170 146l-48 50|l68 324;I8M108 232v.1m4 43.9v.1` + g('m-look', him({ lid: .05 })))}
${b2(flap + at(242,0, flap,1,0,-1) + in2(many(12, (i) => at([10,44,198,232][i % 4],182 + ((i / 4) | 0) * 38, mini))) + him({ lid: .4, look: -2, says: 1 }))}${b3(phone(122,228,-6,1.1, ink`l6M-10-16H8M-10-2H10M-10 12H2`) + paw(124,268,0,1.1))}`,2,2),

  // The duck supervises
  'skin-1': film(BATH, ink`${to2(to3(at(0,86, hippo({ lid: .5 })), 'y190 t.7'), 'y-62 t.9')}
${in3(at(116,160, duck,2) + ink`W4M66 100a9 9 0 1 0 .1 0M90 70a6 6 0 1 0 .1 0M68 46a4 4 0 1 0 .1 0`)}${bath}
${b2(in2(at(30,172, ink`i[-22 -14 44 26 9];j[-22 4 44 8 4];W5M-10-5H10`,1,-8) + at(208,152, tube,1,6)))}`,0,2),

  // More. More. That is it
  'skin-3': film(SEA, (her = (art) => at(0,56, art), stare = (skin) => eyes(98,145,66,11,.4, skin, HIPPO[3])) => ink`
${b12(her(hippo({ cap: false, look: -2 })) + at(212,214, duck,1.2))}${b1(her(ink`W(104 86 15 9 -12);W(110 79 8 7)`))}
${on2(her(ink`W(78 46 15 16 -20);WM134 25C96 25 79 38 77 60c0 24-11 34-19 43-28 19-24 76 76 76z${stare(PAPER)}`) + move(ink`c7M150 112h50v48;o11M200 162v52;W[130 74 24 120 10];t[146 74 8 120 4]`, 'y12 t.5'))}
${b3(her(ghost(hippo({ cap: false }), PAPER) + stare(PAPER) + mouth('M64 138q28 16 57 16t57-18',5) + ink`t(94 107 8 5);t(148 107 8 5)`) + at(212,214, ghost(duck, PAPER) + oval(INK,16,-19,2.4),1.2))}
#9fd8d8M-90 232q150-14 420 0V520H-90z;W4M30 246H76m84 6h40`,0,2),

  // Look closer. No, closer
  'skin-4': film(BATH, (her = (o) => hippo({ cap: false, ...o }) + hip`h3.4M58 128v.1M70 118v.1M76 131v.1M121 120v.1M110 134v.1m23 .9v.1m35-9.1v.1m12-9.1v.1M112 166v.1m22 1.9v.1;b3.2M96 42v.1M108 35v.1M122 47v.1M134 38v.1M148 48v.1;g1.6M60 112l-6-8m130 4 6-9M116 30l-3-9`) => ink`
${b12(at(-92,14, her({ look: 2 }),1.76))}
${on2(move(at(150,142, ink`I[-56 -86 112 172 16];#f7dfe8[-48 -78 96 156 9]${at(-66,-60, hippo({ lid: 0 }),.54)}${box('#ffffff77',-48,-78,96,156,9)}${star(-26,46,11, PAPER)}${star(28,-58,13, PAPER)}`,1,6), 'y-4 t1'))}
${b3(at(-60,-14, her({ shuts: true }),1.5) + at(124,200, ink`I[-34 -12 68 68 12];#f7dfe8[-26 -12 52 60 6]${star(4,38,11, PAPER)}`,1,7) + ink`#efc3cbM84 180h80v32q-43 12-80 1z;I7.5M87 213q17 4 34 4t35-4;WM93 216l2 17h15l-1-15zm39 2v17h15l1-18z;I2.4M104 236l6 8-4 8m32-14-5 7 7 7;I(78 250 4 3);I(168 246 5 3)`)}`,0,2),

  // Say cheese, Ramón
  'skin-2': film(room('#9fc0e6', ink`#b4cfee(120 110 150 130)`), ink`${to3(ink`
nwM252 520H-10Q0 188 74 172h94|168 172|q74 16 84 348|H200q6-300-32-348;WM84 168l37 28 37-28 12 22-49 24-49-24z;oM121 200 92 184v32zm0 0 29-16v32z;p(121 200 8);
${at(0,14, leopard)}#7b4a2a(150 78 12 11);#a86a3c(148 76 9 8)`, 's4.2 x-30 y86 t.8 o150,78')}
${on2(ink`o5M129 78a21 21 0 1 0 42 0 21 21 0 1 0-42 0` + move(arrow(206,46,146,.8), 'x-6 y5 t.4'))}
${in3(at(118,162, ink`${eyes(-15,15,-6,9.5,.2, '#a86a3c', '#7b4a2a')}${mouth('M-13 12Q0 24 13 12')}#7b4a2a7M-46 4-74-20M50 2 80-26;#e8a6bc(-28 8 6 4);#e8a6bc(26 8 6 4)`))}`,3,3),

  // Wax included
  'skin-5': film(BATH, (brush = (x, c, cls) => box('#8b98b5', x - 5,12,10,242) + g(cls, many(8, (k) => oval(c, x,28 + k * 28,34 - (k % 2) * 7,17)))) => ink`${b12(tiles('#a9c8e8', '#8fb3dc'))}
${b3(ink`#4b3a72[-8 528]${g('m-spin-slow', many(16, (i) => oval([...SWEETS, '#7fdccb'][i % 5],120 + Math.cos(i * 2.4) * (50 + i * 3.4),134 + Math.sin(i * 2.4) * (50 + i * 3.4),6 + i % 3 * 2)))}W12M-20 247H70;#7fdccb5M-20 244H40${star(24,240,9, PAPER)}`)}
${shadow(120,246,104,9)}${at(112,204, snail.replace('#3f7fd0', SWEETS[0]),3.5)}${b12(brush(-6, SWEETS[2], 'm-shake-soft') + brush(250, SWEETS[3], 'm-shake'))}
${on2(many(8, (i) => oval(i % 3 ? PAPER : '#dff1f2',46 + i * 14.5,176 - Math.sin(i * .45) * 48,20 + i % 3 * 5)) + ink`W(98 158 44 32);W3M150 96a9 9 0 1 0 .1 0M34 104a7 7 0 1 0 .1 0M66 74a5 5 0 1 0 .1 0`)}
${b3(ink`c(98 183 61 58);e(91 176 51 47);a3M40 190H156M46 158H148M56 218h86M98 125V241m0-116q-44 59 0 116m0-116q44 59 0 116${star(68,146,18, PAPER)}${star(134,208,12, PAPER)}`)}`,3,3),

  'skin-6': film(BATH, ink`q[72 9];r[81 5]${b12(many(11, (i) => at(14 + i * 21,72, [ink`i[-9 -18 18 18 4];W[-10 -24 20 8 3]`, ink`yM-8-30H8L6-4H-6z;W[-6 -5 12 5 1]`, ink`k[-8 -22 16 22 3];l[-4 -30 8 9 2]`][i % 3])))}
${on2(at(92,66, pup([BLUE, '#93a1bf'], ink`k(94 88 17 15);k(148 88 17 15);#a8d8b0(94 88 13 11);#a8d8b0(148 88 13 11);WtM182 64Q121 36 60 64C46 28 84-4 124-2|124-2|c40-2 70 32 58 66|q-14-10-34-14c10-18-2-42-24-52;t4M92 14Q80 28 84 46M118 8q-8 16-4 32`),.96,8))}
${b12(at(-40,82, pup(),1.04))}${b3(at(-6,92, pup(),1.04) + many(5, (i) => at(120,134 - i * 20, ink`${oval([...SWEETS, PAPER][i],0,0,66 - i * 12,20 - i * 2,-5)}${oval('#ffffff66', i * 2 - 20, i - 8,24 - i * 4,4 - i / 2,-8)}`)) + at(122,38, duck,.8) + ink`i9M64 138v30m114-34v18`)}${at(0,50, bath)}`,0,3),

  // He was doing so well
  'skin-7': film(room(LEAF[0], ''), (he = (c, ...o) => pen(c)`b13M160 232q76 8 70-56-10-44-40-28-18 16 0 32 14 4 16-10;abM158 170H84q-12 40-6 92h88|166 262|q6-52-8-92|H140q10 46-4 92${at(-20,24, chameleon(c, ...o),1.16)}#8a5a3414M-90 262H330;#a8744a7M-90 258H330;a13M84 262V252m16 10V252m44 10V252m16 10V252`) => ink`
${b1(he(paints('8dbb5a 83b04f 99c768'), [0,0],.3))}${b2(he(paints('c2506e 8f2f4d e58aa2'), [4,-4],0, 'M84 134q18-10 37-2t39-2'))}${on2(effort(40,196,60, PAPER))}
${b3(ink`#3f7a45#5b9a58M96 108q54 22 50 68-10 70-126 60|20 236|Q-6 128 96 108|q14 62-76 128;#2f5f384M96 108q-6 82-76 128L4 262`)}`,2,2),

  // One year without. Hardly shows
  'skin-8': film(BEACH, ink`${shadow(121,264,92,8)}${at(0,50, crab)}${b12(at(0,50, SHADES) + claw(216,174,14,1.05))}
${b1(at(30,112, tube,1,8) + claw(26,172,-14,1.05))}${on2(claw(26,180,-60,1.05) + at(24,242, tube,1,96) + ink`W4M4 214-2 204m46 10 6-10m-26 4V196`)}
${b3(at(0,14, SHADES,1,-4) + ink`#f0c9cf(90 108 21 20);#f0c9cf(152 108 21 20)${eyes(90,152,108,15,.1, CRAB[0], CRAB[1])}${claw(28,120,34,1.05)}${claw(214,116,-34,1.05)}#e9a3b0M60 180q24-20 48-4-8 20-38 24z;#f6d5daM60 180q24-20 48-4l-10-6q-18-6-38 10zm90 40q18-14 34-4l-8 12z;#e9a3b0M150 220q18-14 34-4-14-2-34 4z`)}`,0,3),
};

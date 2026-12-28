// The kitchen: cooking videos and videos about food. Fifteen
// kinds of animals eat here, and all of them eat well.

import { CREAM, INK, PAPER, SHADE, arrow, at, bags, box, brows, eye, eyes, fill, g, limb, line, mouth, oval, place, shadow, shut, star, talk, video } from './art.js';

const { sin, cos } = Math;
const short = (v) => v.toFixed(1);
const DIM = '#2b124a30';
const GOLD = ['#f2c14e', '#c8902f'];
// Short hand: one shape after another, with a | between them. First the colour (a number is one of `C`) and then
// where: a path, or a letter with its numbers: o is an oval, b a box, B a ball (light,dark). With /6, a line that wide
const POTS = { c: CREAM, i: INK, p: PAPER, s: SHADE, d: DIM, g: GOLD[0], G: GOLD[1], t: '#e07a94', k: '#33324a', r: '#d9798b' };
const pen = (shapes, C = []) => shapes.split('|').map((s) => {
 const [, light, dark, width, kind, d] = s.match(/^([^ /,]+),?([^ /]*)(?:\/(\S+))? ([obB]?)(.*)$/);
 const [c, k] = [light, dark].map((v) => C[v] ?? POTS[v] ?? v);
 const n = kind && d.match(/-?[\d.]+/g).map(Number);
 if (kind === 'B') return ball(c,...n.slice(0,4), k || DIM,...n.slice(4));
 if (kind) return (kind === 'o' ? oval : box)(c,...n);
 return width ? line(c, +width, d) : fill(c, d);
}).join('');
// A round thing with its dark side on the right. `k`: how far to the right
const ball = (c, x, y, rx, ry = rx, d = DIM, r = 0, k = 1) => {
 const [a, b, t] = [`${rx * .16} ${-ry * .985}`, `${-rx * .08} ${ry * .995}`, rx * k];
 return at(x, y, (d === DIM ? oval(c,0,0, rx, ry) : fill(c, `M${b}A${rx} ${ry} 0 0 1 ${a}C${t * .84} ${-ry * .5} ${t * .58} ${ry * .8} ${b}Z`)) + fill(d, `M${a}A${rx} ${ry} 0 0 1 ${b}C${t * .5} ${ry * .8} ${t * .76} ${-ry * .5} ${a}Z`), { r });
};
// A colour is a pair: in the light, in the shade. Two paths, one of each
const duo = (C, light, dark) => fill(C[0], light) + fill(C[1], dark);
const arm = (C, width, d, far) => (far ? limb(C[1], C[3], width, d) : limb(C[0], C[1], width, d));
// One in the light and its twin in the shade
const twin = (art, a, b) => art(...a) + at(240,0, art(...b), { sx: -1, sy: 1 });
// Anything woolly: bumps from one point to the next, clockwise
const puff = (c, points) => fill(c, `${points.map(([x, y], i) => { const [a, b] = points.at(i - 1); const r = short(Math.hypot(x - a, y - b) * .56); return `${i ? '' : `M${short(a)} ${short(b)}`}A${r} ${r} 0 0 1 ${short(x)} ${short(y)}`; }).join('')}Z`);
const cloud = (c, x, y, rx, ry, n = 9, k = 0) => puff(c, Array.from({ length: n }, (_, i) => [x + rx * sin((i + k) * 6.283 / n), y - ry * cos((i + k) * 6.283 / n)]));
const fluff = (C, x, y, rx, ry, n) => cloud(C[1], x + rx * .08, y + ry * .08, rx * 1.06, ry * 1.06, n) + cloud(C[0], x, y, rx, ry, n);
// Little sticks in no order: rice, crumbs, salt
const grains = (c, x, y, r, count, width = 4, flat = 1) => line(c, width, each(count, (i) => { const [a, d] = [i * 2.4, r * Math.sqrt((i + .5) / count)]; return `M${short(x + d * cos(a))} ${short(y + d * sin(a) * flat)}l${short(4 * cos(a * 3))} ${short(4 * sin(a * 3))}`; }));

const say = {
 smile: (x, y, w) => mouth(`M${x - w} ${y}q${w} ${w * .66} ${w * 2} 0`),
 sad: (x, y, w) => mouth(`M${x - w * .8} ${y + 7}q${w * .8} ${-w * .7} ${w * 1.6} 0`),
 o: (x, y, w) => oval(INK, x, y + w * .4, w * .48, w * .6) + oval('#e07a94', x, y + w * .7, w * .28, w * .24),
 talk: (x, y, w) => talk(x, y, w, w * 1.05),
};

// The same thing in many places, or so many times
const each = (places, art) => (places.map ? places : [...Array(places | 0).keys()]).map((p) => art(...[p].flat())).join('');
// A thing you can put anywhere, drawn or in short hand
const prop = (art) => (x, y, s = 1, r = 0) => at(x, y, art[0] === '<' ? art : pen(art), { s, r });
// When it is there: only on that beat, from that beat on, or popping in
const [b1, b12, b2, b3, only2, in2, in3] = ['b1', 'b12', 'b2', 'b3', 'only2', 'in2', 'in3'].map((beat) => (art) => g(beat, art));
// Three moods, one for each beat. And somebody who breathes
const mood = (one, two, three) => b1(one) + only2(two) + b3(three);
const alive = (art) => g('m-breathe', art);
const cut = (...three) => alive(mood(...three));
// Moves on a beat (to2, to3) or all the time (m-move). It says every number, because they are inherited
const go = (cls, art, x = 0, y = 0, r = 0, o = '120 120', s = 1, t = .42) => g(cls, art, `--x:${x}px;--y:${y}px;--r:${r}deg;--s:${s};--t:${t}s;--o:${o.replace(' ', 'px ')}px`);
// There and back, without stopping
const sway = (art, x = 0, y = 0, t = .8, r = 0, o = '0 0') => go('m-move', art, x, y, r, o,1, t);
// A dotted line. Dots of 0 with round ends are spots; long ones, lines of small print
const dashes = (c, width, d, pattern, cap = 'round') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${width}" stroke-linecap="${cap}" stroke-dasharray="${pattern}"/>`;
// Everybody here looks at you the same way: tired. C[3] is the edge of the lid
const gaze = (o, x1, x2, y, r, C, edge = C[3]) => bags(x1, x2, y + r + 2, r * .75) + at(o.look ?? 0, o.up ?? 0, eyes(x1, x2, y, r, o.lid ?? .42, C[0], edge));
const lips = (o, x, y, w, shut = say.smile(x, y, w)) => (o.m ? say[o.m](x, y, w) : shut);
const torso = (C) => duo(C, 'M48 420c-8-120 2-218 42-274h62c38 56 48 154 40 274Z', 'M152 146c38 56 48 154 40 274H154c18-100 12-200-20-272Z');
// One video. The number: the beat that looks best when it is small
const clip = (where, act, still = 1, more) => video(where, act, { still,...more });
// Round glasses
const specs = (x, y, c, w = 4) => at(x, y, line(c, w, 'M0 0A17 17 0 1034 0 17 17 0 100 0M49 0A17 17 0 1083 0 17 17 0 1049 0M34-2q8-5 15 0'));

// Kitchens
const tiles=(a,b)=>each(30,(k)=>{const i=Math.floor(k/5); return box((k+i)%2?b:a,-84+i*70,-14+(k%5)*46,66,42,5);});
const counter=(front,dark,y=236,top='#fffaf0')=>box(front,-90,y,430,340)+box(top,-90,y-4,430,12)+line(dark,4,`M-90 ${y+54}H60M96 ${y+54}H330M-90 ${y+116}H190M230 ${y+116}H330`);

const KITCHEN=place('#f3d08e',INK,`${tiles('#f7dba6','#efc77d')}
 ${pen('#b9793f b-90 38 430 11|#94592b b-90 49 430 6')}
 ${at(8,38,pen('#4aa08c b-17-34 34 34 6|#3a8372 b6-34 11 34 5|c b-19-42 38 10 4'))}
 ${at(230,38,pen('#e9eef2 b-15-40 30 40 5|#cbd5de b5-40 10 40 4|#56618a b-17-48 34 10 4'))}
 ${counter('#c98d52','#b5783f',196,'#e3aa6c')}`);

// Things to eat, and what they come in
const pan=prop('#6b3f36/14 M-58 4-108 20|#94594a/5 M-66 3-104 15|#343850 M-62-2C-56 28 56 28 62-2Z|#5b6285 o0-3 62 16|#424866 o1-1 55 12.5');
const tortilla=prop('#f3c04b M-46-4V8c4 17 88 17 92 0V-4Z|#d99a32 M46-4V8C44 17 26 21 8 21Q22 12 22-4Z|#eeb03e o0-5 46 14|#ffd673 o-5-7 36 9|#e0982f o-18-7 9 3|#e0982f o10-4 12 3.4|#e0982f o6-11 6 2');
const egg=prop('#dcd6e6 M-30 4c-6-14 8-30 24-28C6-34 28-26 30-10 40 0 34 18 18 20 8 30-14 28-20 20-30 20-36 12-30 4Z|#fffdf6 M-31 2c-6-14 8-29 24-27 11-8 30-2 33 14 8 11 2 25-12 27-10 9-30 7-35 0-9 0-15-6-10-14Z|#ffb822,#ee951c B-2-4 13 13|#ffe49a o-7-9 4 3-30');
const tomato=prop('#d03c43,#a82a3c B0 0 20 17.5|#e59a9c o-9-7 4.4 2.6-35|#4f9a4c M0-12-12-17l8-2 3-7 5 7 9 1-9 6L3-7Z');
const garlic=prop('#cfc4d8 M-3-24H4C4-12 20-8 18 6 16 18-16 18-18 6-20-8-4-12-3-24Z|#fffaf0 M-3-24H3C2-12 10-8 9 5 8 14-15 17-18 6-20-8-4-12-3-24Z|#cfc4d8/2.6 M-3-10Q-10 0-6 12M2-10Q5 0 3 13');
const leaf=prop('#3f8a4a M0 0C-16-8-18-26-4-34 12-28 14-10 0 0Z|#5fae5e M0 0C-16-8-18-26-4-34 2-22 2-10 0 0Z');
const carrot=prop('#4f9a4c M-22-2Q-40-14-44-6q8 4 2 12 10 6 20-2Z|#f0932b M-24-9Q28-10 40 2 24 12-24 10-30 0-24-9Z|#c9701c M40 2Q24 12-24 10q-3-4-3-8Q14 6 40 2Z|#c9701c/2.6 M-10-8v6M4-7v5M18-5v4');
const broccoli=prop(pen('#a9c96a M-9 4H9L6 26H-6Z|#86a94c M2 4H9L6 26H0Z')+cloud('#3b8246',2,-4,21,15,8)+cloud('#57a75a',-2,-7,18,12,8));
const potato=prop('#c98a2b M-22 6c2-20 36-24 46-10C22 12-8 20-22 6Z|#f6cf63 M-22 4c4-16 32-20 44-9C8-6-10 0-22 4Z|#e6ad3e M-22 4C-10 0 8-6 22-5 18 8-8 14-22 4Z');
const pepper=prop('#5b8f3a/6 M0-18q2-8 8-9|#ffcf3d,#dba01f B0 0 20 19|#dba01f/3 M-6-14Q-10 0-5 13|#fff0b8 o-11-6 3.4 7 14');
const donut=prop(pen('#b9743a o1 3 29 15|#e2a45c o0 1 28 14|r o0-2 27 13|#f3a9bb o-1-4 25 11|#a8622f o0-4 8 3.4')+grains('#fff',-1,-4,21,9,3,.4)+grains(GOLD[0],1,-3,19,7,3,.4));
const apple=prop(pen('#6b4630/4 M1-14q1-8 6-12|#c43d4b,#982c43 B0 0 19 17|#eb949c o-9-6 3.4 6 24')+leaf(6,-14,.5,62));
const cheese=prop('#ffe08a M-30 0 20-20Q32-14 30 0Z|#f7c23e M-30 0H30V17H-30Z|#d99a24 o-12 9 5 4|#d99a24 o12 6 6 4|#e8b53a o12-8 6 3');
const toast=prop('#a9682f M-24-14c-14-22 62-22 48 0l2 36Q0 28-26 22Z|#f0cf92 M-21-13c-11-18 53-18 41 0l1 31Q0 23-22 18Z');
const banana=prop('#d9a728 M-34-14c8 36 48 44 70 10l-6-6C14 8-10 6-24-18Z|#ffdc52 M-34-14c8 28 46 34 68 7l-4-3C14 8-10 6-24-18Z|#6b4630 M-36-14l13-5-1-7-8 2ZM36-4l-6-6 5-4 5 6Z');
const bocata=prop(pen('#a9682f M-46 6H46C46 22 34 24 0 24-34 24-46 22-46 6Z|#f7c23e M-44 4H46L36 13 24 5 10 14-6 5-22 13Z|#d03c43/6 M-40 2H40')+cloud('#7fc05a',0,-1,45,4,12)+pen('#d9924a M-46-2c0-24 18-28 46-28 28 0 46 4 46 28Z|#b9743a M46-2C46-26 28-30 6-30 26-22 30-12 28-2Z|#f3cf96/5 M-32-14l8-9m10 9 8-11M4-14l8-11'));
const water=prop('#fff9 M-15-24H15L12 24H-12Z|#6fbfe6 M-13.5-10h27L11 21H-11Z|#4a9dcc M5-10h8.5L11 21H4Z|#a9def5 o0-10 13.5 3|#fff/3 M-9-16-8 8');
const heart=prop('r M0 18C-24 2-20-16-8-16Q0-14 0-6 2-16 12-16C22-14 22 4 0 18Z|#b9566f M12-16C22-14 22 4 0 18Q14 0 12-16Z');
const ask=prop(line(INK,9,'M-11-14q1-14 13-14 12 1 11 14Q12-5 1 0V6M1 20v1'));
const tomaca=prop(toast(0,0)+fill('#cf4a4a','M-17-12c-9-15 43-15 33 1 6 11-2 17 1 25Q6 19-4 15q-10 4-13-3 5-12 0-24Z')+grains('#f3c65a',0,-2,15,7,3)+oval('#e59a9c',-8,-12,5,2.4,-20));
const croquette=prop(ball('#d9953f',0,0,15,9,'#b06f27')+grains('#f0c47c',-2,-1,10,6,2.6,.5));
const crown=prop('g M-22 0-24-23-10-12 0-30 10-12 25-22 22 2Q0-9-22 0Z|G M22 2l3-24-12 9q5 6 3 12Z|t o0-12 3.6');
const plate=(x,y,rx=26,ry=7)=>oval(SHADE,x+1,y+3,rx,ry)+oval(PAPER,x,y,rx,ry);
const tache=prop(fill('#5d4146','M0 0C-18-12-52-4-64 28c22-8 46-2 64-10 18 8 42 2 64 10C52-4 18-12 0 0Z'));

// La sartén de Ana: a frog who cooks very well and drops everything
const FROG=['#6dbb62','#459150','#9bd67f','#2f7040'];
// Fingers with round tips: everything sticks to them, except the pan
const pads=(x,y,r=0,s=1,c=FROG[0],d=FROG[1])=>at(x,y,line(d,7.6,'M1 1-13-13M1 1-1-18M1 1 12-14')+oval(d,2,4,11,10)+line(c,6,'M0 0-14-14M0 0-2-19M0 0 11-15')+each([[-14,-14],[-2,-20],[12,-15]],(a,b)=>oval(c,a,b,5.6))+oval(c,-1,2,9.6,8.6),{r,s});
const frogHead=(o)=>`
 ${pen('0 o82 64 27|0,1 B159 65 26 26|0 M46 108c0-28 36-40 74-40 38 0 74 12 74 40 0 32-38 46-74 46-36 0-74-14-74-46Z|1 M194 108c0 32-38 46-76 46 38-8 56-24 56-46 0-14-6-24-14-32 20 6 34 16 34 32Z',FROG)}
 ${o.full?ball('#e9f0b4',120,156,58,36,'#c3d688'):''}${pen('#e9f0b4 M52 114q68 28 136 0c-6 28-36 40-68 40-32 0-62-12-68-40Z|#c3d688 M188 114c-6 28-36 40-70 40 30-5 48-16 54-34Z|#e58a9c o59 109 9 6|#c76f86 o181 109 8 6|3/3 M112 95l-2 3m17-3 2 3',FROG)}${gaze(o,82,158,64,16,FROG)}
 ${o.m==='talk'?talk(120,122,40,28):lips(o,120,122,26,'')}${mouth('M50 111q6 3 10 6 60 23 120 0 4-3 10-6')}`;
const frog=(o,inner='')=>`${torso(FROG)}${pen('#e0a92c/6 M96 150l-8 40m56-40 8 40|#ffcf4a M84 186q36 10 72 0l4 40q24 10 30 194H50q6-184 30-194Z|#e0a92c M156 186l4 40q24 10 30 194H154c10-90 4-170-12-231Z|c/8.4 M98 214h0m26-8h0m-12 38h0m26-8h0M78 262h0')}${frogHead(o)}${inner}`;
const anaArm=(d,x,y,r,right,s)=>(right?arm(FROG,19,d,1)+pads(x,y,r,s,FROG[1],FROG[3]):arm(FROG,19,d)+pads(x,y,r,s));

const worktop=(y)=>counter('#ead7b0','#d3ba8a',y,CREAM);
const COOK=place('#d9cbf0',INK,`${tiles('#e4daf6','#d0c0ea')}
 ${pen('#8d7bb0/6 M-90 6H330|#6f7a96/5 M-12 6V34M26 6V26M222 6V30|#5b6285 o-12 56 25|#424866 o-12 56 18|#f2b233 o26 40 13 17|#c98d52 b214 28 16 44 6')}
 ${worktop(196)}`);

const fly=prop(`${pen('#f4fbff o-8-8 10 5.6 40|#d6e6f2 o8-8 10 5.6-40|#4a4a62,k B0 0 8 7|#fff o-3-1 2.4|#fff o3-1 2.4')}`);
const pasta=(y)=>`${shadow(122,y+24,96,14)}${fill('#d5dde6',`M28 ${y-8}C34 ${y+40} 208 ${y+40} 214 ${y-8}Z`)}${fill('#fffdf6',`M28 ${y-8}C34 ${y+40} 150 ${y+44} 168 ${y-8}Z`)}${line('#4f7fc0',5,`M36 ${y+8}Q118 ${y+42} 206 ${y+8}`)}
 ${oval('#d5dde6',121,y-8,93,22)}${oval('#d99a32',121,y-12,80,20)}${oval('#f3c65a',118,y-20,70,24)}
 ${at(0,y,pen('#ffe19a/5 M56-14q28-30 62-18t60 16M66-4q34-22 66-10t52 4M86-36q38-16 72 4|#d99a32/4 M60-24q36-24 76-14M52-6q36-24 72-14t58-2|#a82a3c M84-34c8-18 64-20 74 0 6 12-12 14-20 8-8 12-26 12-32 2-10 6-26 2-22-10Z|#d03c43 M86-36c8-16 56-18 64-2 0 10-10 10-16 6-8 10-22 10-28 2-8 6-22 4-20-6Z|#a4623a B108-44 11 10|#a4623a B134-42 11 10')+leaf(121,-44,.8,14))}`;
const paella=`${pen('#8c2f45/13 M8 96q-30 24 0 48M232 96q30 24 0 48|#2f3348 o122 124 118|#4f5678 o119 120 114|#33384f o120 121 105|#f2b62f,#dc9a20 B120 121 99 99')}
 ${grains('#ffdc78',112,116,88,70)}${grains('#d18d1c',124,126,90,50)}
 ${pen('#b9303f/9 M70 70q18-10 34-4m46 110q18-4 30-18M58 150q6 16 20 24|#4f9a4c/8 M150 66q16 8 22 22M92 178q14 6 28 2|#7fc05a/10 M96 100h0m46 12h0m-24 32h0M76 122h0m84 12h0M128 88h0m-28 72h0')}
 ${each([[50,96,-60],[184,116,60],[130,196,170]],(x,y,r)=>at(x,y,pen('k M0-20C16-10 16 10 0 16-16 10-16-10 0-20Z|#f2a03a M0-12C9-6 9 6 0 10-9 6-9-6 0-12Z'),{r}))}
 ${each([[120,58,0],[70,196,140],[190,72,-120]],(x,y,r)=>at(x,y,pen('#d9845a/13 M-15 6Q-8-12 12-8|#f2ac80/9 M-16 4Q-9-13 11-9'),{r}))}`;
const zed=(x,y,s,delay=0)=>`<g class="m-zed" style="animation-delay:${delay}s">${at(x,y,line(INK,6,'M-8-9H8L-8 9H8'),{s})}</g>`;

// Nutri sin drama: a capybara. Nothing upsets her
const CAPY=['#b9855a','#92633f','#cf9f73','#6b4630'];
const orange=(x,y,s=1)=>at(x,y,pen('#f7a531,#d98517 B0 0 19 17.5|#ffd07a o-7-7 4 2.6-35|#5b9a4c M0-15C4-28 16-31 25-27 22-17 11-11 0-15Z|#6b4630/3 M0-14-2-20'),{s});
const capyHead=(o)=>`
 ${pen('1 o104 42 12 15-14|1 o170 52 14 16 28|3 o169 55 7 9 28|0 M66 66c22-20 50-32 80-27 34 7 48 39 45 77-3 38-27 56-67 56-26 0-50 0-68-4-20-4-28-18-28-42 0-24 4-42 20-50 6-3 12-5 18-10Z|1 M146 39c34 7 48 39 45 77-3 38-27 56-67 56 32-10 46-30 46-64 0-28-10-52-32-70ZM28 122c0-24 6-42 24-47 16-3 26 5 24 19-2 14-18 18-30 24-8 4-14 8-18 4Z|2 M66 66c12-11 26-19 40-23-6 15-20 25-34 31-6 0-10-2-14-2Z|3 o42 98 4.6 7.4 28|3 o62 91 4.4 6 40',CAPY)}
 ${lips(o,58,138,13,mouth('M36 138q16 12 32 7t22-13'))}${gaze({lid:.5,...o},88,138,82,11.5,CAPY)}`;
const capy=(o)=>duo(CAPY,'M28 420C16 300 32 200 84 156h76c54 40 66 144 54 264Z','M160 156c54 40 66 144 54 264H168c22-100 22-184-18-228q-46 12-80-20l14-16Z')+capyHead(o);
const paw=(C,x,y,r=0,s=1)=>at(x,y,oval(C[1],1,1,15,13)+oval(C[0],-1,-1,14,12)+line(C[1],3,'M-6 3v8M2 4v8'),{r,s});
const capyArm=(d,x,y,r,right)=>(right?arm(CAPY,32,d,1)+paw([CAPY[1],CAPY[3]],x,y,r,1.2):arm(CAPY,32,d)+paw(CAPY,x,y,r,1.2));

// The whole of her, like a loaf
const capySit=pen('0 M84 150C36 180 20 250 40 280c20 18 156 18 172 0 20-30 4-100-52-130Z|1 M160 150c56 30 72 100 52 130-6 8-32 12-62 13 36-33 34-93-4-125Z|0,1 B78 288 26 12|0,1 B172 288 26 12',CAPY);
const table=counter('#ead9b4','#d3bd90');
const SAGE=place('#d3e2ae',INK,`${pen('#b9cd8e o214 58 56|#f4f8e2 o212 56 47|#a3c47a M168 74q22-16 44-4t44 2a47 47 0 01-88 2Z|#b98a55 b-60 84 104 9 3|#c96f8a M-14 52H24L18 84H-8Z|#a9546f M12 52H24L18 84H8Z')}${leaf(4,54,1.1,-34)}${leaf(8,54,1.4,6)}${leaf(10,54,1.1,44)}
 ${table}`);
const ROLL='M110 218c0 80 78 110 108 30 20-60 10-150-30-210C168 4 118-2 58 18-2 38-22 18-82 8';

// Vida limpia: a llama with beads, plants and very good light
const LLAMA=['#fbf0dc','#dfc9a9','#c9a77e','#8a6a4f'];
const BEADS=['#3fa796','#f2b233','#9b4f7c','#4f7fc0'];
const FACE=['#f0d9b6','#dfc9a9'];
// Her ears can also come down, when there is something she would rather not see
const llamaEars=(r)=>twin((c,d)=>at(94,48,fill(c,'M-12 4c-10-22-12-48 2-64C6-46 14-22 12 2Z')+fill(d,'M-6 0c-8-16-10-34-3-46C2-34 7-16 6-2Z'),{r:-6-r}),[LLAMA[0],'#e3a9a0'],[LLAMA[1],'#c98c84']);
const llamaHead=(o)=>`${o.down?'':llamaEars(o.ears??0)}
 ${fluff(LLAMA,116,90,44,44,11)}
 ${duo(FACE,'M84 82c0-22 16-28 36-28 20 0 36 6 36 28 0 18-6 30-10 40-6 16-46 16-52 0-4-10-10-22-10-40Z','M156 82c0 18-6 30-10 40-4 10-16 13-28 12 20-8 30-30 32-52-1-14-8-22-16-27 14 1 22 9 22 27Z')}
 ${fluff(LLAMA,119,47,28,16,8)}
 ${pen('0 o119 114 23 18|3/4 M111 104q8 8 16 0m-8 6v7',LLAMA)}${gaze(o,100,141,82,11,FACE,LLAMA[3])}
 ${line(LLAMA[3],3,'M88 82l-8-4m9 9-7-1m70-4 8-4m-9 9 7-1')}${lips(o,119,119,9)}${o.down?llamaEars(176):''}`;
// Her fleece, down to the floor. The left side is the same for the light and for the shade
const fleece=(c,right)=>puff(c,[...right,[58,224],[66,192],[72,164],[74,136],[80,110]]);
const beads=(y=190)=>each(9,(i)=>{const t=(i-4)/4; return ball(BEADS[i%4],120+t*52,y+(1-t*t)*26,9.5);});
const neck=fleece(LLAMA[1],[[160,110],[166,136],[168,164],[174,192],[182,224],[120,250]])+fleece(LLAMA[0],[[138,110],[142,136],[142,164],[146,192],[150,224],[108,250]])+beads();
const llama=(o)=>fluff(LLAMA,112,344,98,126,15)+neck+llamaHead(o);
const hoof=prop('#6b4f3c M-14-10H14l3 24Q9 20 1 14q-9 6-18 0Z|#8a6a4f M-14-10H7L8 15q-4 2-7-1-9 6-18 0Z|#5a4030/3 M1 2V13');
const llamaArm=(d,x,y,r,right)=>(right?limb(LLAMA[1],LLAMA[2],30,d):arm(LLAMA,30,d))+hoof(x,y,1,r);
const plant=(x,y,s=1)=>at(x,y,[-62,-34,40,66,4].map((r,i)=>leaf(0,0,2.6+(i%2)*.5,r)).join('')+duo(['#c98d5a','#a56e42'],'M-22-6H22L16 34H-16Z','M8-6H22L16 34H4Z'),{s});
const CLAY=place('#e6c09c',INK,`${pen('#f3d9bb M-16 26L96 6V148L-16 176Z|#e6c09c/8 M36 0V190m-66-86L110 76|#cf9f78 b178 96 120 8 3')}${plant(226,62,.62)}
 ${counter('#f0dfc8','#d9c0a2')}`);
// Something, but in squares: so that you ask
const mosaic=prop([...'..deed..'+'.dbaace.'+'dbaabccf'+'ebacdcbf'+'.fbccbf.'+'..ffff..'].map((c,i)=>(c==='.'?'':box({a:'#ffe08a',b:'#f0b93e',c:'#c9783f',d:'#8cb65a',e:'#5f9a4c',f:'#96502f'}[c],(i%8)*11-44,Math.floor(i/8)*11-33,11.4,11.4))).join(''));
const pack=(x,y,c,s)=>at(x,y,box(c,-28,-80,56,80,5)+pen('d b13-80 15 80 4|p B-4-32 19 19')+line(c,4,'M-12-30q8 10 17 0')+line(INK,5,'M-9-38h0M1-38H1'),{s});

// Té Aurora: a snake with a velvet voice, and her teapot
const SNAKE=['#4fb3a0','#2f8279','#8fdcc2','#1f5f5c'];
const tube=(d,w=38)=>`${line(SNAKE[1],w,d)}${at(-w*.09,-w*.07,line(SNAKE[0],w*.78,d)+dashes(GOLD[0],w*.24,d,`0 ${w*.62}`))}`;
const CHINA=[CREAM,'#d9c8c0'];
const lid=at(122,45,pen('G b-6-30 12 10|g B0-30 7 7|0 M-34 2c2-22 20-26 34-26 14 0 32 4 34 26Q0 12-34 2Z|1 M34 2C32-20 14-24 4-24 16-16 18-4 14 6Q26 5 34 2Z|g/4 M-34 2Q0 12 34 2',CHINA),{r:7});
const snakeHead=(o)=>`${pen('0,1 B120 83 50 41 0 1.3|#e4efbd M76 98q42 20 86 2c-8 14-24 24-42 24-18 0-36-10-44-26Z|#b9cf97 M162 100c-8 14-24 24-44 24 14-6 24-12 30-19Z',SNAKE)}
 ${gaze({lid:.5,...o},96,144,76,12,SNAKE)}${line(SNAKE[3],3,'M84 72 74 68M84 78l-9-1m82-5 10-4M156 78l9-1M114 88l-1 2m14-2 1 2')}
 ${lips(o,118,104,11,g('m-lick',line('#e07a94',4,'M110 110v16l-6 8m6-8 7 7'))+mouth('M88 101q30 12 46 4t18-7'))}`;
const pot=(inner)=>`${pen('G/15 M196 204c44-14 50 58-8 66|g/9 M194 202c42-12 46 56-8 64|1 M62 262c-32 0-28-48-56-56l16-14c32 6 30 34 54 38Z|c M58 256c-26-2-22-44-50-52l10-8c28 6 30 32 54 36Z|1 o122 246 80 60|c o116 243 72 55|#1b1536 o121 196 42 11',CHINA)}${inner}
 ${pen('c M76 194q44 28 90 0l4 12q-50 28-96 0Z|g/5 M78 197q42 23 86 0|g M84 298h76l6 12H78Z|G M140 298h20l6 12H142Z|#7fd1b9 M66 252c14-16 30 10 46-6 16-16 34 12 56-6-4 22-22 36-52 36-26 0-44-8-50-24Z|#8c6fc0 M66 258c16-10 30 12 46-2 16-12 34 8 52-4-6 16-22 26-48 26-24 0-42-6-50-20Z')}`;
const snake=(o,d='M122 198c-52-14-46-44-4-52 38-8 34-34 4-46')=>pot(tube(d)+snakeHead(o)+lid);
const NIGHT=place('#2b2450',CREAM,`${pen('#3c4f86 M-90 60C-20-10 40 90 120 30S260 60 330 0V150c-90-60-150 20-230-40S-30 150-90 170Z|#3f8f8a M-90 90c70-70 130 20 210-34S260 90 330 40v70c-90-50-150 20-230-26S-30 120-90 140Z')}${grains(CREAM,120,70,210,30,3,.5)}
 ${counter('#4a3a78','#3a2c64',290,'#8d7bb0')}`);
const teaBox=prop(pen('#7fd1b9 M-26-34H26V34H-26Z|#4f9c8c M12-34H26V34H12Z|c o-6-2 15')+leaf(-4,10,.7,-20)+box(GOLD[0],-26,-34,52,9));

// El reto: a flock. They do everything at once, and one of them looks at you
const WOOL=['#fffaf0','#dcd3e2'];
const TAN=['#c9a184','#a47b62','#b98f73','#6b4a3c'];
const sheepHead=({lid=.5,look=0,m,blink}={})=>`
 ${pen('0 o-29-6 14 7.5-16|1 o29-6 14 7.5 16|0 M-23-12c0-18 46-18 46 0 1 22-7 44-23 44-16 0-24-22-23-44Z|1 M23-12c1 22-7 44-24 44C10 24 18 6 19-14c-1-6-3-8-6-10 6 2 10 5 10 12Z',TAN)}
 ${fluff(WOOL,-2,-24,23,11,7)}${line(TAN[3],3,'M-5 13q5 4 10 0')}${m?say[m](0,18,7):mouth('M-6 20q6 4 12 0',3.4)}
 ${at(look,0,blink?eyes(-11,11,0,7,lid,TAN[0],TAN[3]):eye(-11,0,7,lid,TAN[0],TAN[3])+eye(11,0,6.6,lid,TAN[0],TAN[3]))}`;
const sheep=(x,y,s=1,o={})=>at(x,y,(o.sit?'':line(TAN[3],9,'M-18 40V72M18 40V72'))+fluff(WOOL,-3,23,38,27,11)+at(0,-14,sheepHead(o),{r:o.r??0}),{s});
// From behind, and not telling you a thing
const behind=(x,y,s=1,r=0)=>at(x,y,pen('0 o-27-14 15 7-14|1 o27-14 15 7 14',TAN)+cloud(WOOL[1],0,-22,26,20,8)+line(TAN[3],9,'M-20 40V74M20 40V74')+fluff(WOOL,-3,18,41,31,11)+fill(WOOL[1],'M-8 16q9-8 18 0L7 38Q1 46-5 38Z'),{r,s});
const FIELD=place('#9fd0f2',INK,`${cloud('#d8eefb',40,40,60,16,8)}${cloud('#d8eefb',226,76,50,14,8)}${pen('#8cc06c M-90 168q150-58 290-18t130-10V520H-90Z|#74ad58 M-90 226q150-36 420 10V520H-90Z')}`);
const spoon=prop('#c9cfdd/6 M0 8V44|#e6eaf2,#b9c1d3 B0-2 10 14');

// Papá explica: a walrus with a moustache and a lot to explain
const WALRUS=['#b08a86','#8a6664','#c9a6a0','#5d4146'];
const IVORY=[CREAM,'#d9c8b0'];
const walrusHead=(o)=>`
 ${pen('0 M50 192c-2-32 2-60 12-88 12-42 32-62 60-62 30 0 50 20 62 62 10 30 14 58 12 88q-74 40-146 0Z|1 M184 104c10 30 14 58 12 88q-32 18-64 20c28-32 40-62 34-102-6-40-20-58-40-68 28 0 46 20 58 62Z|1/3.4 M98 58q14-8 30-4M102 66q12-6 24-3',WALRUS)}${gaze(o,94,150,83,10.5,WALRUS)}${brows(93,151,66,o.tilt??0,11,WALRUS[3])}
 ${duo(IVORY,'M88 132h20c2 32-4 58-11 68-9-14-13-40-9-68Z','M136 132h20c4 28 0 54-9 68-7-10-13-36-11-68Z')}${lips(o,122,146,13,'')}
 ${pen('2,0 B98 122 32 24|2,1 B146 122 31 24',WALRUS)}
 ${tache(122,112)}${pen('#7d5a5c/3 M80 120q-6 6-10 12m26-16q-6 8-8 14m60-14q6 8 8 14m8-10q6 6 10 12|3 o122 104 13 9|#8a666b o118 101 5 2.6-14',WALRUS)}`;
const VEST=['#3f8f96','#2c6b76','','#1f515c'];
const flipper=(x,y,r=0,s=1,C=WALRUS)=>at(x,y,fill(C[1],'M-15-12c-7 26 3 46 21 46 16-2 16-26 9-46Z')+fill(C[0],'M-15-12c-7 26 3 46 17 45C12 26 12 6 8-12Z')+line(C[1],3,'M-6 16-4 28M4 16V28'),{r,s});
const walrus=(o)=>`${duo(VEST,'M8 420C2 300 14 214 58 180q64 34 132 0c44 34 54 120 46 240Z','M190 180c44 34 54 120 46 240H176c24-100 24-180-16-228Z')}
 ${walrusHead(o)}${duo(IVORY,'M46 180q32 28 74 32L88 246q-36-20-50-48Z','M200 180q-34 28-76 32l32 34q38-20 52-48Z')}`;
const HOME=place('#f0c274',INK,`${pen('#e2ab58 M-90 150H330V520H-90Z|#d79c49 b-90 146 430 8|#b9793f b150-4 110 310 6|#94592b b160 8 90 298 4|#a86a35 b160 8 74 298 4|g o172 150 7')}`);
const melon=prop('#b9cb6c,#90a74a B0 0 58 46|#e3ebb2/4 M-50-20Q0 0 50-20M-57 6Q0 28 57 6M-32-37q16 37 0 74M0-45Q12 0 0 45M32-37Q46 0 30 38|#7d8f3e/7 M0-45V-57m-10 0H10');
const cap=prop('#4f7fc0 M-40 4c0-38 80-38 80 0Z|#3b629c M40 4C40-20 24-26 8-25 22-16 24-6 22 4Z|#33507f/9 M-62 5Q-20-4 40 5');
// The rest of the family, in a few strokes
const kin=(x,y,s,C=WALRUS)=>at(x,y,pen('0 M-27 40C-30-8-20-30 0-30 20-30 30-8 27 40Z|1 M0-30C20-30 30-8 27 40H12C20 6 14-18 0-30Z|c/6 M-6 12v14M6 12v14|i/7 M-10-7v1M10-7v1|3 M0 3C-8-2-24 2-28 16-16 12-6 14 0 9c6 5 16 3 28 7C24 2 8-2 0 3Z',C),{s});
const cloth=counter('#f3e2c4','#dcc6a0',226);

// Compra bien: a squirrel. Whatever she buys, she keeps in her cheeks
const FUR=['#c9783f','#9c5530','#e39d62','#6b3a26'];
const tail=pen('1 M140 340c96 0 144-60 132-140-8-48-34-66-28-102 4-22 22-30 38-18 0-40-44-64-76-36-30 28-12 78-4 120 8 50-16 86-62 98Z|0 M140 326c74 0 122-56 114-122-6-46-34-68-28-110 4-24 20-38 36-36-16-22-44-18-56 0-18 28 0 68 6 108 6 58-26 94-72 106Z|2 M224 60c-22 14-10 56-2 90 10 46 4 90-26 118 20-42 16-82 8-118-8-34-12-76 20-90Z',FUR);
const squirrelHead=({full:f=0,...o})=>`
 ${pen('3/4.6 M82 30 74 8M84 28V4m4 24L95 9m63 21 8-22M156 28V4m-4 24-7-19|0 M66 72c-4-26 4-46 18-48 16 2 26 18 28 36Z|1 M174 72c4-26-4-46-18-48-16 2-26 18-28 36Z|#e9b98a M76 62c-2-16 2-26 9-27 9 2 14 11 15 21Z|0,1 B120 102 58 54 0 1.25',FUR)}${ball('#f7e2c0',84-f*7,122,25+f*12,21+f*8,'#e0c096')}${ball('#f7e2c0',156+f*7,122,25+f*12,21+f*8,'#d3ac80')}${oval('#f7e2c0',119,122,20)}
 ${o.m==='talk'?say.talk(119,126,11):line(FUR[3],3.6,'M106 122q7 7 13 1 7 6 14-1')}${pen('#fffdf6 M111 126h8v12q-8 2-8-4Z|#e6e2dc M120 126h8v8q0 6-8 4Z|3 o119 113 7.4 5.4',FUR)}${gaze(o,94,146,87,13,FUR)}`;
const squirrelBody=torso(FUR)+fill('#f7e2c0','M86 420c-8-120 2-210 26-244q8-6 16 0c24 34 32 124 26 244Z');
const squirrel=(o)=>tail+squirrelBody+squirrelHead(o);
const ICE=place('#c3e0f4',INK,`${pen('#b0d3ec b-90 1 430 6|#e9f1f6 b150 9 130 405 12|#c5d6e2 b252 9 30 405|#a9bdcc b150 116 130 7|#7d8ea6/8 M168 60V92m0 48v50')}`);
const bench=counter('#dfe9f0','#c2d2de',262);
const fridge=(...C)=>pen('1 b-20-14 280 560 18|0 b-4 2 248 300 8|1 b-4 88 248 8|1 b-4 170 248 8|1 b-4 252 248 8',C);
const acorn=prop('#c98a4b B0 4 9 11|#6b4630 M-11 0q1-10 11-10Q10-10 11 0Z');
const jar=prop(box('#a8d4e8',-24,-56,48,56,9)+acorn(-9,-14)+acorn(10,-16)+acorn(0,-32)+box('#5b8f94',-25,-64,50,13,4));
const tom=(x,y,m,open)=>at(x,y,line(INK,5,'M-9 20V40h-5M9 20V40H4')+tomato(0,0,1.5)+(open?pen('#f0b0a4 o-1 1 23 20|#d03c43 o-1 1 5')+dashes(CREAM,5,'M-15 1A14 12 0 1013 1 14 12 0 10-15 1','0 11'):'')+eye(-9,-2,6.5,open?0:.5,'#d03c43')+eye(9,-2,6,open?0:.5,'#d03c43')+say[m](0,9,6));

// Probando cosas: a goat who has never disliked anything
const GOAT=['#fbf6ec','#d8d0dc','#c9a57a','#5d4a4a','#96734f'];
const goatHead=(o)=>`
 ${pen('4/17 M100 50C92 24 74 12 50 16m92 34c8-26 26-38 50-34|2/12 M98 48C90 24 73 11 50 14|#7a5c3e/3 M84 32l8-10M70 22l4-11m84 21-8-10m22 0-4-11',GOAT)}
 ${twin((c,d)=>fill(c,'M80 74C62 62 38 64 24 80C38 98 64 98 82 90Z')+fill(d,'M72 76c-12-6-26-4-36 4 12 8 26 8 38 5Z'),[GOAT[0],'#e9b3b0'],[GOAT[1],'#c9919a'])}
 ${pen('1 M100 146h42c0 24-12 42-20 54-10-12-22-30-22-54Z|0 M100 146h28c0 24-4 38-8 48-10-10-20-26-20-48Z|0 M76 72c2-24 22-34 45-34 23 0 43 10 45 34 2 28-8 44-12 60-4 20-18 30-33 30-15 0-29-10-33-30-4-16-14-32-12-60Z|1 M166 72c2 28-8 44-12 60-4 20-18 30-35 30 23-12 27-34 35-56 10-22 6-48-10-63 12 5 21 15 22 29Z|2 M104 40c0 18 6 34 17 44 11-10 17-26 17-44q-17-6-34 0Z',GOAT)}${gaze(o,97,146,82,12,GOAT)}
 ${o.full?pen('0 B92 132 18 15|1 B150 132 17 15',GOAT):''}${pen('#efc6bd o121 128 24 15|3/4 M110 122q11 10 22 0m-11 7v7',GOAT)}${lips(o,121,139,10)}`;
const goat=(o)=>torso(GOAT)+goatHead(o);
const PINK=place('#efc6da',INK,pen('#e4b0ca o120 84 124 112|#d99abb b-90 206 430 8'));
const desk=counter('#f0dde6','#d9bccb');
const shake=prop(pen('#fffa M-22-40H22L16 38H-16Z|#8cc063 M-20-26H20L15 35H-15Z|#6aa04a M8-26H20L15 35H5Z')+line('#c9566e',7,'M4-20 16-72'));
// A lawn: blades from one point to another
const lawn=(c,y,h,x=-90,end=330,step=13)=>line(c,8,each((end-x)/step,(i)=>`M${x+i*step} ${y}q${(i%3)*5-4} ${-h*.6} ${(i%5)*5-12} ${-h-(i*7)%11}`));

// Mi día perfecto: a swan. Above the table, perfect
const SWAN=['#fff','#d5dde6','#f2a03a','#8a93a8','#c97a24'];
const swanHead=(o)=>`
 ${duo(SWAN,'M85 66a41 34 0 0182 0A41 34 0 0185 66Z','M136 33c22 3 31 17 31 33 0 20-19 34-43 34 22-8 36-20 36-36 0-14-12-24-24-31Z')}
 ${o.m?fill(SWAN[4],'M92 96c-12 14-26 22-44 22 14-12 26-22 36-34Z'):''}${pen('2 M98 62c6 12 8 22 2 30-18 10-40 14-60 10C50 88 72 72 98 62Z|4 M106 86c-2 4-4 6-6 6-18 10-40 14-60 10q34-4 66-16Z|i M100 52c10 10 12 28 2 42-10-2-18-12-20-22 4-6 12-10 8-16 2-4 6-6 10-4Z',SWAN)}${gaze({lid:.5,...o},116,146,64,10.5,SWAN)}${line(SWAN[3],3,'M157 60l9-5m-9 11 10-2')}
 ${crown(128,39)}`;
// Her neck goes wherever the phone is. Her feet never stop
const foot=(x,y,c='#f2a03a')=>line(c,8,`M${x} ${y-34}V${y-4}`)+fill(c,`M${x-20} ${y}L${x} ${y-13}L${x+12} ${y}Z`);
const swanBody=(d)=>line(SWAN[1],40,d)+at(-4,-2,line(SWAN[0],31,d))+sway(foot(112,262),0,-13,.15)+sway(foot(156,249,SWAN[4]),0,13,.15)+duo(SWAN,'M60 182c-2 54 50 58 90 54 44-4 66-36 74-80-24 16-44 10-64 4H90c-20 0-30 10-30 22Z','M224 156c-8 44-30 76-74 80-20 2-44 1-62-9 62-1 98-21 108-59q14-2 28-12Z');
const swan=(o,d='M144 68c38 32 10 60-14 104')=>swanBody(d)+at(0,-16,swanHead(o));
const wing=prop(pen('1 M-22 8C-26-30 0-62 40-66c-4 10-8 16-12 20 8 0 14 0 20 2-6 10-12 14-18 18 6 1 10 2 14 5C32 0 10 22-22 8Z|0 M-22 6C-26-30 0-62 36-64c-4 10-8 16-14 20 8 0 14 0 20 2-6 8-12 14-20 18 6 0 10 1 14 4C24-2 6 16-22 6Z',SWAN));
const SALON=place('#f6d3dc',INK,pen('#fbe6d2 o36 66 56|#ffd98a o36 82 26|#f6d3dc b-40 98 160 50|#e7b3c2/7 M36 10V98m-58 0H94|#c98ba0 M-90 156H330V520H-90Z|#b57389 M-90 258H330V520H-90Z'));
const phone=prop('k b-13-22 26 44 5|#a9def5 b-9-16 18 30 2');
const linen=pen('p b-90 150 430 14|#e3c3cd b-90 164 430 5');
const dome=prop('#dfe4ee M-50 0C-50-62 50-62 50 0Z|#b3bccf M50 0C50-40 24-47 6-46 30-36 32-14 30 0Z|#fff/6 M-36-10q2-20 18-27|g B0-51 8 8|#c3cbdb o0 2 60 9');

// Tarta torcida: a koala
const KOALA=['#a8aec4','#7e85a1','#cdd2e2','#4a4a62'];
const koalaHead=(o)=>`
 ${fluff(KOALA,57,74,30,29)}${oval('#f0d3dc',60,80,19,18)}${cloud(KOALA[1],182,76,32,31)}${pen('#cfa3b4 o180 80 18|0,1 B121 100 57 54 0 1.3|2 o119 136 30 16',KOALA)}${gaze(o,92,150,95,12,KOALA)}
 ${pen('3 B121 108 14.5 20|#7a7a98 o116 97 4 6 14',KOALA)}${lips(o,120,136,12)}`;
const koala=(o)=>torso(KOALA)+fill(KOALA[2],'M80 420c-6-120 6-200 36-244 30 44 38 124 32 244Z')+koalaHead(o);
const tier=(x,y,s)=>at(x,y,pen('#e0ab6c b-54-36 108 36 6|#bb8145 b28-36 26 36 5|#fff6ec M-57-42Q0-54 57-42v14q-9 14-19 2T18-23-4-22-26-26-44-22q-12 4-13-6Z|#e4d3dc M57-42v14q-9 14-19 2-6-4-8-21Z'),{s});
const cake=(x,y,s,lean,r)=>at(x,y,tier(0,0,1)+tier(lean,-40,.8)+tier(lean*2.4,-72,.6)+apple(lean*3,-106,.8),{s,r});

// Pan de las seis: a fennec. She hears the bread before you do
const SAND=['#f0cd97','#cfa063','#fff0d2','#7d5a3c'];
const bigEar=(c,d)=>fill(c,'M-8 10C-44-4-90-50-98-118-50-108 0-70 12-16Z')+fill(d,'M-16-2C-42-16-74-52-84-98-48-84-16-56-4-20Z');
const fennecHead=(o)=>`
 ${at(136,74,bigEar(SAND[1],'#c4837f'),{r:-(o.ears??0),sx:-1,sy:1})}${at(104,74,bigEar(SAND[0],'#e9a9a0'),{r:o.near??o.ears??0})}
 ${pen('0 M62 92c6-28 30-38 58-38 28 0 52 10 58 38-2 30-34 62-58 64-24-2-56-34-58-64Z|1 M178 92c-2 30-34 62-60 64 24-20 42-40 48-64-2-18-12-30-26-36 20 4 34 16 38 36Z|2 M66 102c18 2 38 4 54 20 16-16 36-18 54-20-10 28-36 52-54 54-18-2-44-26-54-54Z|#e4cda6 M174 102c-10 28-36 52-56 54 24-18 36-34 42-53Z',SAND)}
 ${gaze(o,92,148,91,13,SAND)}${pen('i o120 128 8 6|#5b5f78 o117 126 2.4 1.6')}${lips(o,120,138,10)}`;
const loaf=prop(pen('#d9924a,#a9622a B0 0 92 46|#f7d9a4/11 M-54-12-34-34m14 20L2-40M18-12 40-36')+grains('#fff3d6',-10,-14,60,16,3,.4));
const crumb=(x,y,r,sx)=>at(x,y,pen('#d9924a,#a9622a B-10 0 66 44|#c47d3a o34 2 24 41|#ffeec9 o36 2 19 35|#e9cf9a/6 M32-14h1M42-2h1M31 14h1m10 6h0'),{r,sx,sy:1});

// Merienda club: three of them, and none fits in the picture
const DUCK=['#ffd84a','#e3ae2c','#f29a34','#a87716','#cb7722'];
const duckHead=(o)=>`
 ${pen('1/8 M4-48Q8-66 24-68|0/8 M0-48Q-2-68 8-80M-4-48Q-16-62-28-62|0,1 B0 0 52 50 0 1.35|#f5b8a0 o-34 14 9 6',DUCK)}${o.sour?line(INK,5,'M-32-16-13-8-32 0M36-16 18-8 36 0'):gaze(o,-20,24,-7,12,DUCK)}
 ${o.m?pen('#8f3f52 M-24 20Q0 58 28 20Z|t o2 32 10 5'):''}${pen('2 M-30 18C-22 4-10 2 2 8 14 2 26 4 34 18 20 30-16 30-30 18Z|4 M34 18C20 30-4 29-12 26 8 26 18 18 20 5q10 5 14 13Z|4/3 M-4 12v2M8 12v2',DUCK)}`;
const little=(o)=>pen('0,1 B0 66 32 36|p M-24 34H24l6 42H-30Z|0 o-34 70 14 9 24|1 o34 70 14 9-24',DUCK)+duckHead(o);
const HAM=['#e6a65e','#c07f3c','#fff1dc','#7a4c2c'];
const hamsterHead=({full:f=0,...o})=>`
 ${pen('0 o-34-38 15|#f0b9b0 o-34-36 8|1 o36-38 15|#cc8f86 o35-36 8|0,1 B0 0 54 50 0 1.35',HAM)}
 ${ball(HAM[2],-28-f*14,22,27+f*20,22+f*14,'#ecd3b4')}${ball(HAM[2],28+f*14,22,27+f*20,22+f*14,'#dcbd98')}${gaze(o,-22,24,-11,12,HAM)}${oval('#d9798b',1,8,6,4.4)}${lips(o,1,18,9)}`;
const BADGER=['#f4f0e8','#cfcad8','#6d6a86','#514e6b'];
const badgerHead=(o)=>`
 ${pen('3 o-40-36 14|0 o-40-34 7|3 o42-36 14|1 o41-34 7|0,1 B1 2 55 54 0 1.4|2 M-34-46c14-6 22-2 24 10 4 22 2 46-6 64-18-2-32-16-36-34 0-20 8-32 18-40Zm70 0c-14-6-22-2-24 10-4 22-2 46 6 64C36 26 50 12 54-6c0-20-8-32-18-40Z',BADGER)}
 ${gaze(o,-28,30,-9,12,[BADGER[2]],INK)}${pen('i o1 28 11 8|#5b5f78 o-3 25 3 2')}${lips(o,1,40,9)}`;
const CLUB=place('#93d7cf',INK,pen('#7fcac1 b-90-10 430 260|#fff3d6/3 M-90-4Q15 40 120 12T330-4|#f2b233 M-34 8-8 14-26 36ZM150 7l26-1-10 26Z|r M22 20l26 3L32 46ZM204 4l26-2-10 26Z|#8d7bb0 M78 22l26-5L94 44Z'));
const snack=counter('#f5dfb8','#dcc190',226);
const lemon=prop('#ffd93b M-30 0c6-2 8-18 30-18C22-18 24-2 30 0 24 2 22 18 0 18-22 18-24 2-30 0Z|#e2b01f M30 0C24 2 22 18 0 18c-6 0-10-1-14-3C6 14 18 4 16-13 22-8 25-1 30 0Z');
// The three of them, from behind or from above
const napes=[
 pen('1/9 M4-44Q8-64 22-68|0/9 M-2-44Q-4-66 6-78M-6-44Q-18-58-30-58|0,1 B0 0 50 48',DUCK),
 pen('0 o-32-36 15|1 o34-36 15|0,1 B0 0 52 48',HAM),
 pen('3 o-36-34 14|3 o38-34 14|2,3 B0 0 52 50|0 M-13-48q13-4 26 0 5 48-3 97-10 2-20 0-8-49-3-97Z',BADGER),
];
// A table seen from the lamp
const meal=each([[62,74,0],[178,76,1],[60,206,2],[168,214,3]],(x,y,i)=>at(x,y,plate(0,0,42,41)+oval('#ece6f0',0,0,31)+[egg(0,0,.95),each([[-13,-9],[13,-4],[-2,12]],(a,b)=>croquette(a,b)),bocata(0,2,.66,20),tomaca(0,0,.95,-14)][i]));

// Queso infinito: a mouse with one plan
const MOUSE=['#a9a3bb','#837c99','#cdc8da'];
const mouse=`
 ${pen('1 o78 70 32|#e9a9b5 o74 72 21|1 o164 70 31|#cf8c9c o164 74 20|0 M76 194c-6-44 12-62 44-62 34 0 50 18 44 62Z|1 M164 194c6-44-10-62-36-62 20 14 20 40 14 62Z|0 M70 110c-2-30 22-46 51-46 29 0 53 16 51 46-2 28-26 40-51 42-25-2-49-14-51-42Z|1 M172 110c2-30-22-46-46-46 20 10 30 28 26 50-4 20-18 32-36 37 30 0 54-13 56-41Z',MOUSE)}
 ${bags(98,144,118)}${eyes(98,144,104,12.5,.34,MOUSE[0],'#625c78')}
 ${pen('#d9d3e4 o120 132 21 14|#e58a9c o120 124 7 5.4|1/2.6 M102 130l-32-6m32 11-30 5m66-10 32-6m-32 11 30 5',MOUSE)}`;

const strand=(d,w=11)=>line('#e09d1c',w+5,d)+line('#ffd04d',w,d)+line('#ffeaa0',w*.28,d);
const slice=`${pen('#c47a35 M-34-22Q0-38 34-22L30-10Q0-24-30-10Z|#ffd04d M-30-12Q0-26 30-12L4 42q-4 6-8 0Z|#e0a72a M30-12 4 42q-3 5-6 3Q12 14 14-18q10 2 16 6Z|#c4475d o-9-5 6.4 5.4|#c4475d o9 2 5.4 5|#c4475d o-1 18 5 5')}`;
const eating=mouse+at(120,168,slice,{r:180,s:.9})+arm(MOUSE,19,'M80 170q6-14 18-10')+limb(MOUSE[1],'#6a6482',19,'M162 170q-6-14-18-10');

export const FOOD={
 'cooking-1': clip(COOK,`
 ${go('to3',alive(b12(frog({m:'talk',lid:.3}))+b3(frog({lid:0,up:-4}))),0,104)}${worktop(208)}
 ${b12(anaArm('M180 196q42 4 28-36',206,154,16,1)+arm(FROG,19,'M62 196q-40 10-22 44'))}${b3(pads(34,212)+pads(206,212,0,1,FROG[1],FROG[3]))}
 ${go('to2',pan(122,226,1.1)+b12(pads(44,246,40,.9)),0,6,-6,'60 230')}
 ${go('to2',go('to3',go('to2',tortilla(122,212,1.05),0,0,-28,'122 212'),2,126,20,'122 212'),0,-206)}`),
 // Whatever there is, at a frog's: the last ingredient was just flying by
 'cooking-3': clip(COOK,`
 ${alive(b12(frog({m:'talk'}))+b3(frog({lid:0,look:5,up:-4})))}${worktop(208)}${pasta(236)}
 ${only2(in2(tomato(52,172,1.2,-14)+garlic(188,174,1.2,14)))}
 ${b12(sway(g('m-shake',fly(192,20,1.7)),-130,6,1.1))}
 ${b3(pen('#c2607c/15 M122 128q28-32 82-94|#e88aa2/10 M121 126q28-32 82-94|#e88aa2 o206 32 14 11-40')+g('m-shake',fly(210,26,1.7)))}`,1,{punch:3}),
 // Rice wants what everybody wants
 'cooking-5': clip(place('#a9cdea',INK,pen('#9cc0de M-90-20H330V520H-90Z|#b9d9f0/7 M-90 30H330M-90 210H330M-90 390H330M-20-20V520M260-20V520')),`
 ${shadow(128,134,122,120)}${paella}
 ${b1(pen('#a87038/14 M176 262L150 150|#c98d4b o146 132 17 24-14')+anaArm('M240 420q-4-90-56-132',180,276,-10,1,1.5))}
 ${only2(g('m-orbit',pen('#a87038/14 M196 250l-36-90|#c98d4b o154 142 17 24-22')+anaArm('M250 390q-10-60-44-102',200,272,-10,1,1.5)+grains('#ffdc78',100,60,60,16,5),'animation-duration:.7s'))}
 ${b3(shut(92,150,104,13,-1)+mouth('M108 122q13 10 26 0')+in3(pen('#fffdf6 M6 150q114-28 230 0c8 60-40 112-116 112C44 262-4 210 6 150Z|r/6 M20 176q100-26 202 0M22 206q98-24 198 0M38 234q82-20 166 0M60 142v98m44-106V258m46-124V256m42-114v90|s M4 146q116-30 234 0l2 18Q120 136 2 164Z'))+zed(176,70,1)+zed(206,40,1.4,.7))}`),
 // Two eggs that stick to nothing. Well, to one thing
 'cooking-7': clip(COOK,`
 ${at(-54,-30,alive(b12(frog({lid:.3,up:5}))+b3(frog({lid:1}))),{s:1.45})}${worktop(262)}
 ${go('to2',pan(128,246,1.6)+only2(line('#ffe49a',5,'M84 246q8-6 16 0m56 4q8-6 16 0m-54-18q8-6 16 0')),0,4,-5,'60 230')}
 ${go('to3',go('to2',egg(88,232,1.35),-20,-44,-24,'88 232'),0,-122)}${go('to3',go('to2',egg(166,238,1.3,20),20,-70,30,'166 238'),-8,-100)}`,3),
 // Seen by the vegetables
 'food-7': clip(place('#3d2536',CREAM,pen('#d9cbf0 b0-10 240 170|#c9b7e6 b0 40 240 4|#c9b7e6 b0 100 240 4')),`
 ${at(0,-8,cut(frog({lid:.3,up:5}),frog({lid:.1,up:7,m:'o'}),frogHead({lid:.7,full:1})+carrot(182,136,1.2,24)))}
 ${pen('#ff9d3c1f b0-10 240 170|#3d2536/60 M-26-34H266V180H-26Z|#5a3850/5 M4-4H236V150H4Z|#3d2536 b-90 176 430 340|#ffb84d/8 M-60 170H300|#8a90a8 M-30 194H270l34 146H-64Z|#5b6285 M-14 204H254l26 124H-40Z')}
 ${b12(broccoli(40,218,1.9)+carrot(120,226,1.8,-10)+pepper(202,222,1.8)+potato(28,284,1.9,10)+broccoli(108,280,2)+carrot(188,286,1.8,8))}
 ${only2(sway(fill('#ffd23f','M150 160c8 24 18 36 4 50-14-12-8-24-4-50Zm-76 8c8 20 14 32 2 44-12-12-6-22-2-44Z')+grains('#fff',120,200,110,30,5,.3),0,18,.4))}
 ${b3(potato(76,262,1.6)+grains('#ffdc78',150,264,100,14,6,.4))}`),

 // It leaves by one side and comes back by the other
 'cooking-6': clip(KITCHEN,`
 ${only2(strand('M96 200q64 40 194-68',12)+strand('M128 202q62 30 168-60',9))}
 ${b3(strand('M96 200q64 46 204-50',9)+strand('M128 202q62 36 172-42',7)+strand('M-60 150q60 46 164 8',10))}
 ${b1(sway(eating,0,-7,.9))}${in3(eating)}
 ${pen('#0b102033 o120 236 98 15|#b56a2c o118 222 98 27|#e0a045 o116 216 95 25|#ffd04d o114 213 82 19')}
 ${each([[62,210,11],[96,221,10],[140,220,11],[170,209,10],[118,205,8]],(x,y,r)=>oval('#a83a50',x+1,y+1,r,r*.56)+oval('#c4475d',x,y,r*.9,r*.48))}
 ${b1(pen('#ffd04d M90 220c14-10 17-20 15-33h9c-2 13 0 21 7 30 6-9 6-17 5-30h10c-2 13 4 23 18 32Z|#ffeaa0/3 M100 214q9-10 9-22m21 0q0 12 8 22'))}`),

 // She eats from the bottom, and nothing falls
 'food-2': clip(SAGE,`
 ${at(0,74,alive(b12(capy({lid:.5}))+b3(capy({lid:1,m:'smile'}))))}${table}${paw(CAPY,62,238,0,1.3)}${paw(CAPY,178,240,0,1.3)}
 ${b12(donut(138,104,1.2))}${b3(donut(52,214,1.2,-8))}
 ${go('to3',b2(sway(apple(138,74,1)+cheese(140,46,1.1,-4)+broccoli(136,18,1.1,6),0,0,.9,3,'138 104')),0,24)}`,2),
 // The small print, unrolled
 'food-4': clip(SAGE,`
 ${alive(capy({lid:.4,look:-4})+specs(71,82,'#4a4a62'))}${table}
 ${b3(at(3,3,line('#d9c8b0',72,ROLL))+line(PAPER,70,ROLL)+dashes('#a89dbd',46,ROLL,'5 15','butt'))}
 ${pen('#c98a2b M62 176h96q12 14 10 38v72q-2 14-18 14H70q-16 0-18-14V214q-2-24 10-38Z|#a0661c M136 176h22q12 14 10 38v72q-2 14-18 14H128q18-60 8-124Z|#5b8f94 b58 154 104 24 7|#45717a b134 154 28 24 7|p b64 200 92 80 8|#a89dbd/5 M74 232h62M74 246h52M74 260h38|i/7 M74 215h70')}${capyArm('M46 206q-32 34 4 56',52,256,70)}${b12(capyArm('M196 206q26 44-18 56',168,256,-70,1))}${only2(in2(pen('#ffd23f b26 184 168 56 14|i/24 M54 212H166')))}`),
 // She has seen nothing strange today
 'food-5': clip(place('#cfe3f0',INK,pen('#b7d3a0 M-90 170q120-36 230-8t190-18V520H-90Z|#a3c47a M-90 214q180-26 420 0V520H-90Z|#ead9b4 M-90 266q190-26 420-4V520H-90Z|#fff8e6/5 M-90 312q190-22 420-4')),`
 ${shadow(90,300,86,9)}${at(-14,44,alive(pen('#4f7fc0 M150 112c74-14 90 128 44 146H140Z|#3b629c M190 114c36 16 42 126 4 144H168q36-68 22-144Z')+capySit+capyHead({lid:.55})+pen('#f3f7ff/12 M92 40q36 18 94 34|#4f7fc0/4 M92 41q36 18 94 34')+arm(CAPY,24,'M168 150q8 40-12 50',1)),{s:.86})}
 ${pen('p B186 288 24 24|i/13 M182 284h1m-17 12h0m34 4h0m-4-30h0')}${b2(sway(in2(water(30,34,1.5)+banana(104,30,1.2)),0,6,1.2))}${only2(in2(bocata(192,34,1.05)))}
 ${b3(fill('#fff6b488','M182 14h32l26 240q-44 14-88 0Z')+sway(bocata(198,120,.9,-10),0,-40,1.6,14,'198 120')+sway(pen('#a9def5 M172-2c0-38 54-38 54 0Z|#8d7bb0 o199 8 62 16|#c3b3e0 o197 4 58 12|#ffd84a/8 M156 8h0m28 3h0m28 0h0m28-3h0'),0,5,.8,3,'199 0'))}`,3),
 // The end
 'food-9': clip(place('#b9dedd',INK,`${cloud('#d9efec',30,30,90,30,9)}${cloud('#d9efec',230,60,80,26,9)}${pen('#7fb39a M-90 120Q0 60 90 116T330 90V240H-90Z|#8c93a8,#717890 B-10 180 70 50|#8c93a8,#717890 B250 172 64 56')}`),`
 ${go('to3',at(30,60,cut(capyHead({look:-4}),capyHead({lid:.8,m:'o'}),capyHead({lid:.6}))+orange(138,24,1.2)),0,58)}
 ${pen('#5fb4c6 M-90 214q30-10 60 0t60 0 60 0 60 0 60 0 60 0 60 0V520H-90Z|#9fdbe4/5 M20 256H66m84 6h64M60 306H96m90 12h40')}
 ${orange(206,234,.9)}${orange(120,286,.8)}${b12(sway(water(28,206,1.7,-4)+only2(line('#fff8e6',7,'M30 220l10-60 44 40')),0,5,1))}
 ${b3(water(30,226,1.5,74)+g('m-steam',line('#e6f7fa',13,'M84 206h0m20-10h0M92 184h0')))}${g('m-steam',cloud('#fffa',200,110,24,11,6))}`,1,{front:at(-26,336,leaf(0,0,3.6,2)+leaf(0,0,3,40))}),
 // The orange was growing, too
 'food-11': clip(SAGE,`
 ${at(18,116,capySit+cut(capyHead({}),capyHead({lid:.3,look:3}),capyHead({lid:1,m:'smile'})),{s:.86})}
 ${b1(orange(136,134)+line(INK,4.6,'M26 262q-8 8 0 16M16 256q-14 14 0 28'))}
 ${in2(line('#6b4630',13,'M136 150q-6-40 2-66m-2 28-24-24m25 14 23-24')+in3(cloud('#3f8a4a',140,62,92,50,13)+cloud('#5fae5e',132,56,82,42,12)+each([[84,52],[128,34],[176,48],[108,84],[154,84],[204,74]],(x,y)=>orange(x,y,.72))))}${only2(leaf(112,90,1,-34)+leaf(138,86,1.2,6)+leaf(160,80,1,44))}
 ${b3(orange(66,268,1.3)+paw(CAPY,84,282,0,1.2))}`,3),

 // She would tell you, but there is a part 2
 'food-20': clip(CLAY,`
 ${cut(llama({m:'talk'}),at(0,10,llama({lid:.15,ears:12,m:'talk'})),llama({lid:.55,look:4,ears:-4}))}
 ${b12(go('to2',llamaArm('M34 310q6-40 28-60',66,244,40)+llamaArm('M206 310q-6-40-28-60',176,244,-40,1)+pen('s o121 240 62 13|p o119 237 60 11')+mosaic(120,208),0,0,0,'120 240',1.16))}
 ${b3(llamaArm('M34 310q6-30 32-48',74,258,50)+sway(arrow(170,210,0,1.05),9,0,.4))}`,
 1,{punch:2,front:at(-34,330,leaf(0,0,3.4,-4)+leaf(0,0,3,44))}),
 // The food got scared as well
 'food-21': clip(CLAY,`
 ${at(-16,74,fluff(LLAMA,114,208,84,42,13)+neck+cut(llamaHead({m:'talk'}),llamaHead({lid:.7,m:'talk'}),llamaHead({lid:.1,look:6,ears:14})),{s:.8})}
 ${shadow(190,298,34,7)}${pen('#cf9f78 M164 226h52l-6 70H170Z|#ad7c56 M200 226h16l-6 70H196Z|#f0d3b3 o190 226 28 8')}
 ${go('to3',b12(g('m-shake',line(INK,5,'M181 206v18m18-18v18')+mosaic(190,178,.86)))+b3(g('m-hop',line(INK,5,'M181 206l-13 12m31-12 13 10')+mosaic(190,178,.86,10)+pen('#a56e42 b204 196 26 18 4|#6b4f3c/4 M212 196v-6h10v6'),'animation-duration:.4s')),44,-8)}
 ${only2(line(INK,5,'M136 158l-12-6m18-12-9-10m23-2-3-13'))}${b3(line('#fffaf0',7,'M128 164h46m-34 22h44m-60 22h52'))}`),
 // They all have it. So does she
 'food-23': clip(place('#e6c09c',INK,pen('#cf9f78 b-90 96 430 12|#b3835c b-90 108 430 6|#cf9f78 b-90 254 430 14|#b3835c b-90 268 430 7|#d9ad86 b-90 275 430 240')),`
 ${pack(-6,96,'#d9a3b8',.7)}${pack(36,96,'#8cb65a',.55)}${pack(208,96,'#7fb7b2',.6)}${pack(250,96,'#e8b04a',.75)}${at(20,66,cut(llamaHead({look:-4}),llamaHead({m:'talk'}),llamaHead({lid:0,look:5,m:'o'})),{s:.84})}${box('#e6c09c',60,168,120,20)}
 ${each([[2,'#7fb7b2',1],[62,'#e8b04a',1.1],[122,'#d9a3b8',.95],[180,'#8d7bb0',1.05],[240,'#8cb65a',1.1]],(x,c,s)=>pack(x,254,c,s)+in2(at(x,254,dashes(BEADS[0],13,'M-27-66Q0-46 27-66','0 29.500')+dashes(BEADS[1],13,'M-14-58q14 4 28 0','0 28'),{s})))}
 ${b3(line('#e6c09c',30,'M140 62l44 8-42 18 54 16')+grains('#d9798b',176,128,40,10,5,.4)+sway(at(196,92,pen('#f3a9bb M-44-24H32L44 24H-32Z|r M32-24 44 24H16L4-24Z|#4f7fc0 M-10-24H32L44 24H2Z|#3b629c M12-24H32L44 24H24Z'),{r:-24}),-26,-12,.22,-10,'196 92'))}`,2),
 // So good that there is none left
 'food-24': clip(CLAY,`
 ${cut(llama({lid:.2,ears:6}),llama({m:'talk'}),llama({lid:.6}))}
 ${b12(g('m-throb',dashes('#f2b233',18,'M190 162a78 78 0 014 84M50 162a78 78 0 00-4 84','9 32','butt')))}
 ${pen('#cf9f78 M70 244H170l-12 56H82Z|#ad7c56 M142 244h28l-12 56H136Z|#f0d3b3 o120 244 54 11')}
 ${go('to3',fill('#bfe3e2e8','M74 242c-4-66 16-82 46-82 30 0 50 16 46 82q-46 12-92 0Z')+b12(pen('#fff0b0 o120 220 32|#ffb822 B120 226 14 14'))+pen('#fff/6 M88 222c-2-28 4-40 14-46|g B120 156 8 8'),82,-10,32,'166 244')}
 ${only2(in2(at(34,150,pen('#5b8f94/7 M0 22V40|#5b8f94 o0 0 22 25|#dff1f2 o-1-1 16 19|#fff/4 M-8 0 2-12'))+fill('#8d7bb0','M212 116a26 26 0 1018 40 22 22 0 01-18-40Z')+at(196,34,pen('#ffd23f B0 0 20 20|i/4 M-8 4Q0 12 8 4|i o-7-4 2.6|i o6-4 2.6'))))}
 ${b3(llamaArm('M34 310Q30 200 98 142',104,136,30))}`),
 // The horror
 'food-25': clip(CLAY,`
 ${at(0,-8,cut(llama({m:'talk'}),llama({down:1,m:'sad'}),llama({lid:0,ears:10,m:'o'})))}
 ${pen('#4d8a90 b-90 210 430 60|#7d8399 b-90 262 430 26 8|#5b6285 b-90 276 430 12')}${each([-20,40,100,160,220],(x)=>oval('#c9cfdd',x,275,8))}
 ${b12(g('m-drift',each([20,96,172,248],(x)=>ball('#f7e8cc',x,242,30,22,'#e3cba4')+shut(x-9,x+9,242,5,-1))))}
 ${b3(g('m-drift',g('m-hop',[20,96,172,248].map((x,i)=>ball('#e2a45c',x,236,34,27,'#b9743a')+line('#f7dba6',5,`M${x-16} 222l8 -9M${x-3} 220l7 -9`)+oval(INK,x-9,236,3.4)+oval(INK,x+9,236,3.4)+mouth(`M${x-6} 243q6 6 12 0`,3.4)+fill(BEADS[i],`M${x} 262l-15 -8v14zM${x} 262l15 -8v14z`)).join(''))))}`,3),

 // From the inside, she said
 'food-22': clip(NIGHT,`
 ${cut(snake({m:'talk'}),pot(tube('M122 200c-26-30 38-40 8-70',24))+tube('M52 222c-12-22-20-26-38-32',24)+at(-44,116,snakeHead({lid:.1,m:'talk'}),{s:.62}),snake({lid:.7})+star(70,226,20)+star(176,262,16,CREAM,'')+star(200,180,14,CREAM,''))}
 ${only2(g('m-float',each([[-4,214,12],[26,232,8],[70,128,13],[92,112,8],[62,108,6]],(x,y,r)=>oval('#fff8',x,y,r)+oval('#fff',x-r/3,y-r/3,r/4))))}${b3(sway(arrow(44,160,112,.9),0,9,.4))}`),
 // Seven days later: somebody else, clearly
 'food-27': clip(NIGHT,`
 ${b1(g('m-sway',tube('M158 82A84 84 0 1174 82',40)+pen('1 M124 74l44-36v80Z|0 M124 72l38-34q-4 34 1 68Z',SNAKE)+at(-34,14,snakeHead({m:'talk',lid:.3}),{s:.9})))}
 ${b2(line('#8fdcc255',38,'M20 250c-40-80 90-50 40-120')+dashes('#c9f0de',5,'M20 250c-40-80 90-50 40-120','2 13')+at(8,54,pen('#8fdcc288 o60 60 32 26|#c9f0de/4 M40 60q8-6 14 0m12 0q8-6 14 0'))+tube('M190 330c-110-30 40-100-26-180',44)+at(44,32,snakeHead({lid:.3,m:'smile'})+in3(tache(120,97,.72)+specs(79,76,GOLD[0],5))))}`,3),
 // Like the sign of every pharmacy, but with tea
 'food-29': clip(NIGHT,`
 ${pen('#2f7a68 M84 4h72V68h66v70H156v72H84V138H18V68H84Z|#6fd0ac/5 M84 4h72V68h66v70H156v72H84V138H18V68H84Z')}
 ${tube('M150 262c-80 0-70-48-24-56',30)}${pen('G M106 180h28l6 110h32v14H68V290h32Z|g M106 180h16l2 110h16v14H68V290h32Z')}${tube('M126 238c64-12 50-58-6-50-60 6-68-38-44-72',30)}
 ${only2(go('m-move',heart(150,40,1,-14)+line('#2f7a68',5,'M152 22l-8 12 10 8-7 12'),4,60,50,'150 40',.8,.9))}${in3(heart(146,66,1.7,10)+star(186,26,14)+star(104,92,10))}
 ${pen('g M62 118H178c0 50-22 72-58 72-36 0-58-22-58-72Z|G M178 118c0 50-22 72-62 72 30-12 38-40 36-72Z|#7fd1b9 o120 118 58 11')}
 ${at(-28,-14,cut(snakeHead({lid:.6}),snakeHead({m:'talk',look:4}),snakeHead({lid:.2})),{s:.86})}
 ${in3(teaBox(48,268,.95,-4)+teaBox(184,272,.95,5))}`),
 // The bow is hers
 'food-31': clip(NIGHT,`
 ${b1(tube('M60 330c-80-60 0-130 70-116s102-44 50-94',40)+at(120,236,pen('#c98a2b M-46-40q0-22 24-26V-84H22v18q24 4 24 26V56H-46Z|#96601c M18-84h4v18q24 4 24 26V56H18Z|k b-27-108 54 28 5|#5b4f7c B0-128 16 28|c b-46-34 92 60')+leaf(-2,18,1.3,-26)+leaf(4,18,1.3,30))+tube('M30 250q60 36 160 12',34)+at(66,-6,snakeHead({m:'talk'})+lid,{s:.96}))}
 ${only2(pen('G b0-8 242 236 10|g b0-8 234 228 10|#5c4a92 b14 8 206 196')+each([[-26,74,.62],[84,70,.62],[22,14,.8]],(x,y,s)=>at(x,y,tube('M120 220c-50-40 50-50 2-110')+snakeHead({lid:.4})+lid,{s}))+tube('M20 194q46-34 94-4t100-6',22))}
 ${b3(in3(pen('#d9a56a M18 176l104-18 100 18V304H18Z|#b57f45 M150 164l72 12V304H150Z|#ecc48c M18 176l104-18 100 18-72 20Z'))+tube('M70 306V190M18 246H222',22)+tube('M96 186c-56 4-56-56-4-30 38 20 48-36 30-66',24)+at(26,4,snakeHead({m:'smile'}),{s:.82}))}`,3),

 // A spoon on your nose: everybody is doing it. There is a seat for you
 'food-28': clip(place('#24304f',CREAM,''),`
 ${b1(pen('#9fd0f2 b-20-6 280 290 14|#8cc06c M-20 226q140-46 280 0v64H-20Z')+sway(sheep(120,128,2.5,{blink:1,lid:.3,sit:1})+spoon(120,96,1.5),0,-9,.5))}
 ${b2(each([[-14,-6,'#9fd0f2'],[78,-6,'#f3c65a'],[170,-6,'#c3a5dc'],[-14,92,'#f3a9bb'],[78,92,'#3d4b73'],[170,92,'#8fd0c0'],[-14,190,'#a9cf7a'],[78,190,'#e8b98a'],[170,190,'#9fd0f2']],(x,y,c)=>box(c,x,y,86,92,10))
+sway(each([[29,38],[121,38],[213,38],[29,136],[213,136],[29,234],[121,234],[213,234]],(x,y)=>sheep(x,y,.8,{sit:1})+spoon(x,y-8,.55)),0,-7,.5))}
 ${box('#24304f',-90,282,430,240)}${b3(g('m-throb',line(CREAM,10,'M121 118v40m-20-20h40'))+sway(arrow(66,196,-62,1),6,-9,.4))}`),
 // One meter of fence in the middle of a field, and they all jump it
 'food-30': clip(FIELD,`
 ${b12(go('to2',sheep(120,104,1.5,{lid:.2,m:'sad'}),0,-44,-10,'120 120',.92)+pen('#a56e42/20 M-90 186H330M-90 240H330|#c98d5a/20 M20 140V300M212 140V300M-60 140V300M290 140V300'))}
 ${b3(pen('#a56e42/9 M92 176h64M92 198h64|#c98d5a/10 M98 158v62m52-62v62')+each([[8,156],[206,142],[254,156]],(x,y)=>sheep(x,y,.8))+sway(sheep(90,98,.8,{r:-14}),70,0,1.1,24,'90 98')+sway(sheep(66,236,1.05,{lid:.3}),80,10,1.6))}`),
 // First from outside. Then you are in, and they all look at you
 'food-32': clip(FIELD,`
 ${b12(each([[82,92,8],[160,92,-8]],(x,y,r)=>sheep(x,y,1,{lid:1,r,m:'talk'}))+behind(24,150,1.1,10)+behind(216,150,1.1,-10))}${b1(behind(120,180,1.4))}
 ${only2(in2(sheep(120,180,1.4,{blink:1,lid:.45,look:1})))}
 ${b3(box('#9fd0f2',-90,9,430,520)+cloud('#d8eefb',124,172,36,15,8)+each(7,(i)=>at(120+100*sin(i*.8976),170+100*cos(i*.8976),sheep(0,0,1.18,{sit:1,lid:.3}),{r:-i*51.4})))}`,2),

 'food-6': clip(HOME,`
 ${b1(walrus({m:'talk'})+cap(122,46,1.2)+line('#a56e42',6,'M76 230q20-72 44 0')+pen('#f7efe0 M50 226h96l8 86H42Z|#d9c8b0 M116 226h30l8 86H126Z')+fill(CREAM,'M88 176h16q-2 16-7 24-7-10-9-24Z'))}
 ${b2(at(-34,18,alive(walrus({lid:.3,look:4}))))}${only2(at(-34,18,cap(122,46,1.2)))}
 ${b2(in2(melon(150,214,1.7))+flipper(66,214,-60,1.3)+flipper(226,236,70,1.3))}
 ${in3(cap(152,138,1.3)+tache(152,218)+eye(126,196,10)+eye(178,196,10))}`,3),
 // Enough for everybody, and for those who live next door
 'food-12': clip(HOME,`
 ${in2(each([[-6,126],[36,110],[80,100],[126,96],[172,102],[214,114],[252,132]],(x,y)=>kin(x,y,1.1,[WALRUS[1],'#75545a','','#4a3538']))+kin(6,184,1.2)+kin(240,184,1.2))}
 ${kin(66,154,1.9)+ball(WALRUS[3],66,88,17)+dashes(CREAM,11,'M20 206q46 30 92 0','0 13')}${at(84,70,alive(walrusHead({m:'talk',lid:.3})),{s:.72})}${cloth}
 ${b12(each([10,72,134,196],(x)=>plate(x,238)))}
 ${in3(plate(120,236,118,18)+tortilla(50,214,1.3)+tortilla(190,216,1.3)+bocata(120,208,1.1)+melon(66,168,.8,-8)+cheese(130,172,1.4)+apple(28,184,1.1)+tomato(214,178,1.2)+bocata(92,118,1,6)+pepper(164,118,1.3)+donut(126,88,1.2)+broccoli(122,60,1.2))}`,3),
 // Two glasses stay out of play
 'football-4': clip(HOME,`
 ${at(0,-14,cut(walrus({m:'talk'}),walrus({lid:.3,up:4,m:'talk'}),walrus({lid:.1,tilt:-5})))}${cloth}
 ${b12(dashes('#8fa6c9',6,'M138 236l22 94','1 13')+water(34,232,1.3)+go('to2',water(92,244,1.3),98,-4)+water(140,228,1.3)+flipper(8,218,-50,1.2))}
 ${only2(arrow(140,184,14,.9))}
 ${b3(in3(water(97,184,1.5,8)+water(147,184,1.5,-8))+sway(ask(34,40,1.1,-14)+ask(214,26,1.4,12),0,-7))}`,3),

 // Now the bananas are far from everything
 'food-13': clip(ICE,`
 ${at(-8,0,cut(squirrel({m:'talk'}),squirrel({look:-5,lid:.3}),squirrel({full:1.5,lid:.6})+banana(119,128,1.7)))}${bench}
 ${only2(arm(FUR,24,'M84 226Q6 246 14 150')+banana(10,128,1.5,-20))}${b12(apple(146,226,1.5)+orange(104,224,1.5))}${b1(banana(122,202,1.5,6))}
 ${duo(['#5b8f94','#45717a'],'M62 238H186c-2 36-26 50-62 50-36 0-60-14-62-50Z','M156 238h30c-2 36-26 50-56 50 20-10 26-30 26-50Z')}`,3),
 // Somebody lives in there
 'food-14': clip(ICE,`
 ${b12(fridge('#eef6fb','#b9cfde')+each([[36,88],[92,88],[148,88],[204,88],[36,170],[92,170],[148,170],[204,170],[28,252],[212,252]],jar))}${only2(star(120,40,22,'#fff')+star(64,120,16,'#fff')+star(178,116,18,'#fff'))}
 ${b3(fridge('#1d2440','#39456b')+g('m-blink',pen('#ffe49a/20 M26 60h0m30 0h0m94 80h0m30 0h0|#a9cf7a/13 M106 70h0m20 0h0M60 146h0m18 0h0m18 0h0M206 66h0m18 0h0|i/6 M28 62h0m26 0h0m98 80h0m26 0h0M107 71h0m18 0h0M61 147h0m17 0h0m17 0h0M207 67h0m16 0h0'))+sway(line('#8d6fb0',16,'M250 118q-54-22-44 12t-46 46'),0,7,.8,5,'250 118'))}
 ${at(20,146,squirrelBody+cut(squirrelHead({m:'talk'}),squirrelHead({lid:.7}),squirrelHead({lid:0,m:'o',up:-5})),{s:.88})}`,3),
 // The food in question
 'food-16': clip(ICE,`
 ${b1(alive(squirrel({m:'talk',lid:.2}))+mosaic(70,214,.9)+arm(FUR,24,'M52 300q-22-38 4-54')+arm(FUR,24,'M112 300q0-30-20-54'))}
 ${only2(pen('#c5d6e2 b0 10 240 520 20|#e9f1f6 b0 10 226 520 20|#a9bdcc b0 92 240 8|#7d8ea6/13 M28 42V68m0 56v90|#f2b233 B156 46 11 11|r B96 122 9 9')+sway(arrow(110,172,158,1.3),-10,3,.4))}
 ${b3(at(0,24,fridge('#fff6d8','#b9cfde')+jar(204,88)+jar(148,88)+tomato(30,72,1.1)+at(8,52,squirrelBody+alive(squirrelHead({full:1.2,lid:.55})))+box('#b9cfde',-4,252,248,8)+pen('p b14 176 46 76 5|#dfe9f0 M14 176l10-20H50l10 20Z|#4f7fc0 b14 204 46 24|#f0dcc0/30 M204 236v2m30-2v2')+paw(FUR,98,252)+paw(FUR,152,252)))}`,3),
 // Members only
 'food-19': clip(place('#22305c',CREAM,pen('#33467c M-90 236H330V520H-90Z|#e9f1f6 b-40-8 156 252 16|#b9cfde b-26 6 128 230 8|#fff2c0 b-18 14 112 222|#6a78a6 M-18 236H94l56 94H-90Z')+line('#8fe0f0',5,'M206-2V38M189 8l34 20m-34 0L223 8')),`
 ${b1(tom(32,202,'sad')+tom(88,208,'sad'))}${only2(sway(tom(26,206,'sad')+tom(-36,204,'sad'),-5,0,.4))}
 ${at(66,28,cut(squirrel({lid:.6}),squirrel({m:'talk'}),squirrel({lid:.6}))+pen('i M76 76h38q0 24-16 25-18-1-22-25Zm50 0h38q-4 24-22 25-16-1-16-25Z|i/5 M66 74l12 4h84l12-4'),{s:.9})}
 ${only2(arm(FUR,24,'M134 220q-42 12-50-30'))}${pen('g/9 M2 214V330|g o2 206 9')}${b12(line('#c9566e',9,'M2 220q60 78 122 2'))}${b3(line('#c9566e',9,'M2 220q22 36 2 76'))}
 ${in3(at(44,206,tom(0,0,'smile',1),{s:1.4})+star(98,150,14,'#fff')+star(10,140,10,'#fff'))}`,3),

 // Best meal of the year
 'food-15': clip(PINK,`
 ${cut(goat({m:'talk',lid:.3}),goat({lid:.1,full:1,m:'o'}),at(0,26,goat({lid:.75,full:1,m:'smile'})+lawn('#5f9e4e',144,20,100,146,8)))}${desk}
 ${b1(shake(120,210,1.3)+star(170,170,18,'#fff')+star(76,196,13,'#fff'))}${only2(shake(104,234,1.3))}
 ${b3(fill('#74ad58','M-90 232H330V520H-90Z')+lawn('#5f9e4e',238,24)+lawn('#8cc063',250,20,-84)+line('#c9566e',9,'M196 262l16-104'))}`,3),
 // Two of them you will need. The third was the page
 'food-18': clip(PINK,`
 ${cut(goat({lid:.2,up:4}),goat({m:'talk'}),goat({lid:.65,full:1}))}
 ${b3(at(120,146,fill(SHADE,'M-30-4H30l6 74L22 60 8 74-8 60-22 72-36 58Z')+pen('p M-32-6H26l4 72L20 56 6 70-10 56-24 68-38 54Z|#d99abb/5 M-20 14H16M-22 30H18M-24 46H4')))}${desk}
 ${b1(box(SHADE,50,153,144,180,8)+pen('p b46 149 142 180 8|#d99abb/6 M64 224H168M64 244h86M64 264h96')+tortilla(116,190,1.1))}
 ${b2(in2(egg(52,238,1.3)+tomato(122,230,1.5)))}${only2(in2(ask(190,226,1.3)))}`,3),

 // Under the cloth, the truth
 'food-17': clip(SALON,`
 ${cut(swan({lid:.6}),swan({m:'talk'}),swan({lid:.75}))}
 ${b3(pan(190,214,.9,-50)+pan(112,206,.8,36)+each([[30,7],[96,4],[160,6],[222,3]],(x,n)=>each(n,(i)=>plate(x+(i*37)%11,262-i*11,33,8)))+line('#ffb822',7,'M20 196H34m54 32h12m50-22h16')+tomato(100,212,.9))}
 ${go('to3',pen('#fffaf0 M-90 160H330V320q-30 14-60 0t-60 0-60 0-60 0-60 0-60 0-60 0Z|#f0dcd0/7 M0 186V306M80 186V306m80-120V306m76-120V306'),420,20,0,'120 164',1,.5)}${linen}
 ${plate(60,150,50,7)}${tortilla(60,140,.9)}`,3),
 // Inside there is another one
 'food-26': clip(SALON,`
 ${cut(at(24,0,swan({look:-4})),at(24,0,swanBody('M150 92c38 26 6 50-14 84'))+at(-13,-17,swanHead({m:'talk',lid:.3}),{s:1.3})+wing(66,139,1.5,-34),at(24,0,swan({lid:.7})))}
 ${linen}${each([[38,268,.8],[40,240,.65],[37,217,.5]],dome)}${b1(dome(76,148)+line('#fff6',7,'M70 116q-2 12 4 26h8q1-14 6-25'))}${b3(dome(34,78,.9,-26)+in3(dome(84,148,.62))+star(124,112,13,'#fff',''))}`),
 // Nine steps, and eight of them are the phone
 'mind-18': clip(SALON,`
 ${b1(swan({m:'talk'}))}${b3(swan({lid:.7}))}
 ${only2(swanBody('M150 180C190 90 130 30 78 70c-38 30-18 70-28 106'))}${linen}
 ${only2(dashes(SWAN[1],40,'M78 70c-38 30-18 70-28 106',999,'butt')+at(-4,-2,dashes(SWAN[0],31,'M86 64l-8 6c-38 30-18 70-28 106',999,'butt'))+phone(14,236,1.4,-14)+at(-50,132,swanHead({lid:0,look:-3}),{s:.84}))}
 ${in3(g('m-shake',each([[14,206],[50,200],[86,208],[178,200],[30,250],[68,248],[186,250],[222,246],[216,196]],(x,y)=>phone(x,y,.9,(x*7)%40-20))))}`,2),

 // There was room for three. Before the snack
 'food-1': clip(CLUB,`
 ${go('to3',at(42,122,mood(duckHead({m:'talk'}),duckHead({lid:.2,m:'talk'}),duckHead({lid:0,look:4})),{s:1.2}),-44,4,-26,'42 180')}
 ${go('to3',at(200,116,mood(badgerHead({}),badgerHead({lid:.2,m:'o'}),badgerHead({lid:0,look:-5})),{s:1.15}),46,4,26,'200 180')}
 ${at(120,140,cut(hamsterHead({}),hamsterHead({full:.8,lid:.3}),hamsterHead({full:2.4,lid:.7})),{s:1.15})}${snack}
 ${b12(each([[40,232],[120,240],[200,232]],(x,y)=>tomaca(x,y,1.5)))}${b3(grains('#d99a52',120,244,90,22,5,.2))}`,3),
 // It buzzed. A croquette has been put in charge
 'food-3': clip(place('#93d7cf',INK,pen('#7fcac1 o122 158 176|#844e33 o120 152 156|#a4663f o116 148 150')),`
 ${b1(meal)}${only2(g('m-hop',meal)+grains('#f0c47c',120,140,100,20,5))}
 ${in3(at(120,146,pen('k b-30-52 60 104 10|#4a4a62 b-30-52 50 104 10|k o-16-38 6'),{r:12})+meal+g('m-shake',croquette(120,146,1.6))+line(INK,5,'M72 120q-8 8-4 20m100 32q8-8 4-20'))}
 ${each([[-6,128,80,0],[246,146,-80,1],[112,300,0,2]],(x,y,r,i)=>sway(at(x,y,napes[i],{r,s:.9}),0,0,.3,5,`${x} ${y}`))}`,3),
 // All rise
 'food-8': clip(CLUB,`
 ${pen('#f7efe0 b76 128 88 300 6|#dccbb0 b140 128 24 300 4|#f7efe0 b-20 172 96 300 6|#dccbb0 b58 172 18 300|#f7efe0 b164 190 100 300 6|G/9 M112 160l10-10v38|#b98a5c/8 M18 200q14-12 20 0 0 10-20 24H42m150-12q18-6 16 6-2 8-10 8 14 2 10 14-6 10-18 4')}
 ${bocata(28,152,.86)}${bocata(210,172,.72)}${b1(sway(ask(120,86,1.5),0,-6,.5))}
 ${in2(bocata(120,90,1.7)+crown(118,42,1.3,-6)+star(48,60,16,'#fff')+star(196,74,20,'#fff'))}
 ${in3(each([[30,262,0,DUCK[1]],[118,272,1,HAM[1]],[206,262,2,BADGER[3]]],(x,y,i,c)=>box(c,x-40,y+26,80,250,38)+at(x,y,napes[i])))}`,2),
 // He is this small. The lemon is not
 'food-10': clip(CLUB,`
 ${snack}${b3(each([[62,222],[126,222],[94,190],[30,254],[158,254],[94,260]],(x,y)=>lemon(x,y,1.2,(x%3)*9-9)))}
 ${at(66,154,cut(little({look:6,up:5,lid:.3}),'',at(35,-80,little({lid:0,m:'talk'}))),{s:.8})}${b1(lemon(156,206,1.8,-8))}
 ${only2(g('m-shake',at(116,134,each(15,(i)=>line(DUCK[1],9,`M0 0L${74*sin(i*.42-3)} ${68*cos(i*.42-3)}`))+duckHead({sour:1}),{sx:1.9,sy:1.55})))}`,2),

 // Some people need glasses. She needs a door that is wider
 'cooking-2': clip(place('#2a3a63',CREAM,pen('#3a4d7c b-90 40 430 200|#f7e6b0 M112 10a26 26 0 1018 40A22 22 0 01112 10Z|#c98a4a b-90 214 430 12|#a56a35 b-90 226 430 300')),`
 ${cut(at(0,52,fennecHead({lid:.5,up:4})),at(54,44,fennecHead({lid:1,near:-72})),at(0,58,fennecHead({lid:0,ears:5,m:'o'})))}
 ${b12(loaf(112,232))}${only2(line(CREAM,6,'M30 172q-12-12-4-26m26 14q-10-12 0-26'))}
 ${b3(crumb(58,236,-14,1)+crumb(184,236,14,-1)+grains('#f0c47c',120,196,90,26,7,.7))}`,1,{punch:3}),
 // In the photo it was straight. Everything else was not
 'cooking-4': clip(place('#b9e2cf',INK,pen('#a6d5bf b-90 60 430 170')),`
 ${cut(at(-10,-2,koala({m:'talk',lid:.3}),{r:8}),'',at(-34,6,koala({lid:1,m:'smile'}),{r:-4})+oval('#fff6ec',88,112,13,9,20))}${counter('#dff0e4','#bcd8c8')}
 ${b1(cake(116,262,1.05,14))}${in3(cake(136,272,1.25,9)+arm(KOALA,30,'M30 200q-10 62 66 54 34-4 50-16')+paw(KOALA,156,232,60,1.2)+arm(KOALA,28,'M226 214q-12-38-50-32',1)+paw([KOALA[1],KOALA[3]],166,184,-80,1.1))}
 ${only2(in2(at(120,128,pen('k b-92-132 184 262 20|#8fd0c0 b-82-118 164 234 8')+at(-98,-98,koalaHead({m:'smile',lid:.2}),{s:.7})+fill('#fffaf0','M-82 40 82 84v24q0 8-8 8H-74q-8 0-8-8Z')+cake(26,98,.94,0,14),{r:-14})+pen('0,1 B58 262 20 16|0,1 B200 226 17 19',KOALA)))}`),
};

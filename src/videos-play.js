// Pets, football, games, science and school. Nothing here misleads, so all it
// has to do is be worth a stop. The sparrow owns the dog, the cat works from
// somebody else's chair, and nobody studied.

import { CREAM, INK, PAPER, SHADE, TIRED, arrow, at, bags, box, brows, eye, eyes, fill, floor, g, limb, line, mouth, oval, place, shadow, spikes, star, talk, video } from './art.js';

// A few more pencils

const [SUN,GRAPE,MINT,OAK,WOOD] = ['#ffd23f','#5a4a9c','#4fb3a5','#c98d4f','#8a5a34'];
const n = (v)=>+v.toFixed(1);
// What is there on each beat
const [b1,b12,b2,b3,only2,in3] = ['b1','b12','b2','b3','only2','in3'].map((beat)=>(...inner)=>g(beat,inner.join('')));
const list = (rows,draw)=>rows.map((r)=>draw(...r)).join('');
// The same colour, in the shade
const dim = (hex)=>{
  const c=[1,3,5].map((i)=>parseInt(hex.slice(i,i+2),16));
  return hex===PAPER?SHADE:`#${c.map((v)=>Math.max(0,Math.round(v*.82-Math.max(...c)*.06)).toString(16).padStart(2,0)).join('')}`;
};
// Half a head is enough: the mirror does the rest. Where it starts, and then
// curves as in a path: two handles and a point
const even = (half)=>{
  const[x,y,...p]=half.match(/-?[\d.]+/g).map(Number);
  let d=`M${x} ${y}c${p.join(' ')}`;
  for(let i=p.length-6;i>=0;i-=6)d+=` ${p[i+4]-p[i+2]} ${p[i+3]-p[i+5]} ${p[i+4]-p[i]} ${p[i+1]-p[i+5]} ${p[i+4]} ${-p[i+5]}`;
  return `${d}z`;
};
// A shape and its dark side: the light touches it at (x, y)
const lit = (a,d,x,y,s=.9,sy=s)=>fill(dim(a),d)+at(n(x*(1-s)),n(y*(1-sy)),fill(a,d),{sx:s,sy});
const leg = (a,width,d)=>limb(a,dim(a),width,d);
// Two ears: one in the light, the other not
const both = (a,d)=>fill(a,d)+at(240,0,fill(dim(a),d),{sx:-1,sy:1});
const torso = (a,w=76,top=150,end=440)=>lit(a,`M${120-w} ${end}C${118-w} 240 ${132-w} ${top+20} 96 ${top}H144C${108+w} ${top+20} ${122+w} 240 ${120+w} ${end}Z`,120-w,0,.78,1);
// Something fluffy: a dog, a bush, the dust of a cartridge
const fluff = (x,y,rx,ry=rx,bumps=9)=>{
  const p=Array.from({length:bumps+1},(_,i)=>{const k=1+.05*Math.sin((i%bumps)*4.1);const a=.2+(2*Math.PI*i)/bumps;return[n(x+rx*k*Math.cos(a)),n(y+ry*k*Math.sin(a))];});
  return `M${p[0].join(' ')}${p.slice(1).map((q,i)=>{const r=n(Math.hypot(q[0]-p[i][0],q[1]-p[i][1])*.56);return `A${r} ${r} 0 0 1 ${q.join(' ')}`;}).join('')}z`;
};
const cloud = (x,y,rx,ry,bumps,s=.93,a=PAPER)=>lit(a,fluff(x,y,rx,ry,bumps),x-rx*.75,y-ry*.65,s);
// Too small, or too bored, to blink
const stare = (x1,x2,y,r,...o)=>eye(x1,y,r,...o)+eye(x2,y,r*.94,...o);
// Tired eyes with their bags; and eyes that are not ink: a cat's, a lemur's
const look = (x1,x2,y,r,lid,skin,crease,bag=TIRED)=>bags(x1,x2,n(y+r*1.1),n(r*.8),bag)+(lid<1?eyes:stare)(x1,x2,y,r,lid,skin,crease);
const iris = (x1,x2,y,r,lid,skin,crease,colour)=>`<g class="${lid<1?'m-blink':''}">${[[x1,r],[x2,r*.94]].map(([x,s])=>eye(x,y,s,lid,skin,crease).replace(`"${INK}"/>`,`"${colour}"/>${oval(INK,x,y+1,s*.42,s*.74)}`)).join('')}</g>`;
const nose = (x,y,w,h=w*.72,c=INK,spark='#5b6078')=>oval(c,x,y,w,h)+oval(spark,x-w*.34,y-h*.36,w*.33,h*.24);
const purr = (x,y,w=8,width=4.2)=>mouth(`M${x-w*2} ${y}q${w} ${w} ${w*2} 0q${w} ${w} ${w*2} 0`,width);
const glasses = (x1,x2,y,r,c)=>line(c,4,`M${x1} ${y-r}a${r} ${r} 0 1 0 .1 0M${x2} ${y-r}a${r} ${r} 0 1 0 .1 0M${x1+r} ${y}H${x2-r}`);
const tongue = (x,y,s=1)=>at(x,y,fill('#e98fa6','M-11 0h22v17q0 11-11 11t-11-11z')+line('#c9708a',2.6,'M0 4V20'),{s});
const clock = (x,y,r,h)=>at(x,y,oval(WOOD,0,0,r)+oval(PAPER,0,0,r*.8)+line(INK,4,`M0 0V${n(-r*.55)}M0 0${h}`));
// Furniture: a board with its dark side, and a table that crosses the picture
const slab = (a,x,y,w,h,r=6,d=9)=>box(dim(a),x,y,w,h,r)+box(a,x,y,w-d,h-d*.6,r);
const table = (y,a=OAK,b='#a56c38')=>box(b,-90,y,430,330)+box(a,-90,y,430,12);
// How far, how much it turns, in how long, and around which point
const go = (x,y,r=0,t=.4,ox=120,oy=120)=>`--x:${x}px;--y:${y}px;--r:${r}deg;--t:${t}s;--o:${ox}px ${oy}px`;
// Turns without stopping around (x, y), where it is drawn
const wag = (x,y,inner,turn,t,r=0)=>at(x,y,g('m-move',inner,go(0,0,turn,t,0,0)),{r});

// Nube: a cloud with a nose. Her person is a sparrow, and fits in her ear

const EAR = ['#f0dcc0','#d6bd99'];
const nubeHead = (lid=.28,smile=1)=>
  cloud(58,106,21,38,9,.9,EAR[0])+cloud(184,106,21,38,9,.9,EAR[1])+cloud(120,88,60,52,11)+cloud(121,124,33,22,9)+
  look(94,146,94,13,lid,PAPER,'#b9c4d2')+(smile?tongue(120,128):'')+nose(120,113,13.5)+(smile?purr(120,125,11):mouth('M106 131q14-8 28 0'));
const nubeBody = cloud(120,236,88,80,13)+line('#3f9c8f',9,'M76 158q44 22 88-1')+cloud(121,184,15,10,6,.86,'#ffd65c');

const sparrow = (hold='',lid=.4)=>fill('#6b4a35','M20-14 38-4l-2 8-20-2z')+lit('#ab7a52',even('0-44 16 0 24 12 24 28 0 20-10 30-24 30'),-14,-34)+
  oval('#f0dfc0',-3,0,15,14)+fill('#4a3730','M-9-16H5Q6-4-2-3q-8-1-7-13z')+oval('#f0dfc0',-15,-20,6,5)+oval('#d9c3a0',13,-20,6,5)+
  stare(-11,8,-26,5,lid,'#ab7a52','#5d3d28')+fill('#e0a83c','M-8-21q6-5 12 0l-6 9z')+line('#a87038',3,'M-7 13v8m13-8v8')+hold;

// Jefe miau: born in a suit

const CAT = ['#414762','#2a2e44','#1b1e30'];
const catHead = (lid=.46)=>
  fill(CAT[0],'M50 104c-2-20 5-42 8-66q2-11 12-5l27 22q23-7 46 0l27-22q10-6 12 5c3 24 10 46 8 66-2 28-32 46-70 46s-68-18-70-46z')+fill(CAT[1],'M190 104c2-20-5-42-8-66q-2-11-12-5l-24 20c20 15 28 43 20 67-8 18-26 28-46 30 38 0 68-18 70-46z')+both('#a68fae','M66 66l3-21 19 14q-12 1-22 7z')+
  lit(PAPER,even('120 80-6 18-36 24-38 46 0 16 20 25 38 25'),82,100,.84,1)+
  bags(90,150,113,10,'#8f83b5')+iris(90,150,97,15.5,lid,CAT[0],INK,'#f7d64f')+fill('#e58a9c','M111 113q9-5 18 0-2 9-9 10-7-1-9-10z')+purr(120,132)+line(PAPER,2.6,'M76 122l-38-8m38 17-36 4')+line(SHADE,2.6,'M164 122l38-8m-38 17 36 4');
const catBody = torso(CAT[0],92,148)+lit(PAPER,'M84 146h72l10 30-10 264H84L74 176z',74,0,.72,1)+fill('#9c3360','M106 152h28l-5 18 12 58-21 22-21-22 12-58z')+fill('#742447','M134 152l-5 18 12 58-21 22q10-44-2-80l4-18z');
const paw = (a,c,d,x,y)=>leg(a,26,d)+oval(c,x,y,16,11);

// Croqueta: that is his shape, and also his colour

const CRO = ['#e0a04a','#b87630','#f5c983','#7d4a22','#5d3417'];
const crumbs = (...spots)=>spots.map(([x,y],i)=>oval(CRO[2-(i%2)],x,y,3.4,2.4,i*40)).join('');
const croFace = (lid=.34,says)=>
  both(CRO[3],'M76 62c-36-6-48 28-42 60 4 24 28 28 36 8 6-20 14-40 20-56z')+
  lit(CRO[0],even('120 34 32 0 48 24 46 54-2 28-8 70-46 72'),74,0,.86,1)+crumbs([106,46],[124,42],[94,60],[140,54],[114,60],[84,76])+
  look(97,143,87,11.5,lid,CRO[0],CRO[3])+lit(CRO[2],even('120 96 28 0 34 22 32 40-2 20-16 28-32 28'),96,104)+nose(119,118,19)+(says?talk(119,140,15,17):purr(120,141,11));
const croSide = (lid)=>
  g('m-move',leg(CRO[0],13,'M-6 176q-28-12-32-42'),go(0,0,26,.2,0,180))+leg(CRO[1],21,'M26 206v22m110-22v22')+
  lit(CRO[0],'M22 154h110c28 0 40 16 38 34-2 20-20 30-38 30H22c-20 0-36-12-36-32s16-32 36-32z',20,154,.95)+crumbs([16,170],[36,164],[58,172],[82,163],[104,171],[26,188],[70,190])+leg(CRO[0],21,'M6 208v21m110-21v21')+
  lit(CRO[0],'M122 190c-6-40 0-90 36-94 26-2 36 12 40 24l38 10c10 4 8 20-4 22l-46 4c-8 12-14 28-18 40z',130,60,.98,.95)+nose(236,133,11,9)+mouth('M232 143q-18 7-38 5',3.6)+
  eye(180,118,9,lid,CRO[0],CRO[3])+bags(180,180,129,7)+lit(CRO[3],'M150 100c22 4 18 38 14 58-4 16-26 14-30-4-4-20 0-52 16-54z',140,108);

// Patas y calma: an otter with a whistle, and a dog that does not fit

const OTT = ['#8f6549','#6b4832','#efdcbb','#4d3222'];
const otter = (lid=.5,arms='')=>
  leg(OTT[1],24,'M150 216q46 10 64-20')+both(OTT[1],'M78 230q4-14 22-10l4 14H76z')+
  lit(OTT[0],even('120 24 30 0 46 20 44 46-2 18-8 26-4 50 12 40 12 110-40 110'),88,44,.94)+oval(OTT[2],118,160,28,60)+oval(OTT[1],80,44,9)+oval(OTT[1],160,44,9)+oval(OTT[2],119,82,34,23)+
  look(98,141,62,9.5,lid,OTT[0],OTT[3])+nose(119,74,12,8,'#3b2a24')+purr(119,88)+line(OTT[1],2.6,'M92 80l-22-4m22 10-20 4m75-10 21-4m-21 10 19 4')+
  line('#3f7fd0',4,'M94 104q24 32 50 0')+lit('#3f7fd0','M108 122h20v6q6 0 6 8 0 10-12 10t-12-12z',110,124)+oval('#1f4a85',122,136,4)+arms;

const DOG = ['#8189a3','#626a86','#b9bfd1','#454c66'];
const giantDog = (lid=.42)=>
  fill(DOG[1],'M168 120c38 26 64 80 54 128h-72c26-28 22-78-2-128z')+fill(DOG[0],'M84 120h72c26 40 24 100 4 128H30c-8-48 16-102 54-128z')+fill(DOG[2],'M96 146q28 20 54 0c10 34 10 74 0 102H98c-10-28-12-68-2-102z')+
  at(5,0,both(DOG[1],'M73 40C45 30 29 60 35 92c6 20 26 16 34-2z'))+lit(DOG[0],even('125 14 39 0 59 26 55 60-2 22-10 30-10 48 0 18-20 24-45 24'),88,32,.93)+
  look(98,146,66,11.5,lid,DOG[0],DOG[3])+line(DOG[1],4,'M108 44q17-8 34 0')+lit(DOG[2],even('125 82 19 0 25 8 31 22 14 12 20 40 4 48-14 6-26-6-35-12'),92,104,.93)+
  tongue(126,138,1.2)+nose(125,98,20,14)+mouth('M125 112v14m-25 12q14 0 25-12 11 12 25 12',4.2);

// Barrio fc: whoever turned up. In goal, nobody small

const KIT = ['#f2c230',GRAPE];
const APE = ['#4c4a66','#a79db4','#5f566f'];
const gorilla = (lid=.42,end)=>
  torso(KIT[1],114,150,end)+line(CREAM,11,'M108 218l16-14v58')+both(APE[1],'M74 76q-22-4-24 16 2 18 24 14z')+
  lit(APE[0],even('120 16 32 4 50 34 54 76 2 36-20 66-54 66'),66,0,.86,1)+
  lit(APE[1],even('120 84 6-18 42-18 42 8-2 12-8 16-6 30 0 24-16 34-36 34'),78,0,.86,1)+
  look(98,142,92,11,lid,APE[1],APE[2])+line(APE[0],13,'M80 78q20-10 40 4 20-14 40-4')+fill(APE[2],'M106 120q4-8 14-3 10-5 14 3-4 8-14 4-10 4-14-4z')+mouth('M98 140q22 10 44-2');
const glove = (x,y,turn=0,s=1)=>at(x,y,lit(PAPER,'M-26 30h52l4-32c8-6 16-20 8-26-6-4-12 8-14 10 2-20 0-32-8-32-5 0-6 8-7 16C8-46 5-56-3-56c-7 0-7 10-6 20-3-10-8-16-14-12-7 4-3 18-5 44z',-28,0,.88,1)+box('#3f9c8f',-30,20,60,16,6)+oval('#3f9c8f',-2,-4,13,12),{r:turn,s});

const shirt = (y,w,h)=>fill(KIT[0],`M${-w} ${y}Q0 ${y-9} ${w} ${y}L${w+4} ${y+h}H${-w-4}Z`)+line(KIT[1],w*.3,`M${-w*.6} ${y}V${y+h-3}M0 ${y-2}V${y+h-3}M${w*.6} ${y}V${y+h-3}`);
// The others: a pig, a duck, a donkey and a worm. Feet at 40, and a lid each
const mate = (skin,shin,w,y,h,head,x,up,edge,behind,face)=>(lid=.4)=>line(shin,8,'M-8 22V38M8 22V38')+line(INK,9,'M-11 40h4M6 40h4')+shirt(y,w,h)+behind+lit(skin,even(head),-x,up-12)+stare(-x,x,up,5,lid,skin,edge)+face;
const TEAM = {
  pig:mate('#f2b5c2','#e8a5b4',21,-14,40,'0-58 18 0 27 12 27 25 0 15-12 24-27 24',11,-38,'#b8718a',fill('#d98fa2','M-22-48l-6-18 18 9zm44 0 6-18-18 9z'),oval('#f8cfd8',0,-26,11,7.5)+line('#b8718a',4,'M-4-27v2m8-2v2')),
  duck:mate(PAPER,'#e0953a',16,-4,30,'0-48 14 0 20 10 20 22 0 14-8 22-20 22',8,-30,'#aab4c4','',fill('#e8a23a','M-13-21q13-8 26 0Q8-11 0-11t-13-10z')+line(PAPER,5,'M-3-47q1-9 9-11')),
  donkey:mate('#9d9db0','#8b8b9e',20,-16,42,'0-66 16 0 22 12 20 26-2 18-6 32-20 32',10,-44,'#5f5f75',fill('#7c7c92','M-12-58q-22-14-34 2 14 14 34 8zm24 0q22-14 34 2-14 14-34 8z')+line('#4a4a5c',9,'M-7-66l4-6m7 4 4-6'),oval('#d8d5dd',0,-20,14,11)+line('#7c7c92',4,'M-5-24v2m10-2v2')),
  worm:(lid=.4)=>leg('#d99ab8',21,'M0 32V-22')+line('#b8769a',2.6,'M-7 16H7M-7 26H7')+shirt(-8,11,20)+stare(-5,6,-24,4.5,lid,'#d99ab8','#96587c')+fill(INK,'M-14 34q0-10 12-10H9v12h-23z'),
};

// The sister, in goal: everything sticks to her

const HOG = ['#8f6a55','#664838','#f6dfbd','#dcbd93'];
const thorns = (colour,...o)=>`<polygon points="${spikes(...o)}" fill="${colour}"/>`;
const hog = (lid=.3,says)=>
  thorns(HOG[1],23,72,92,123,112)+thorns(HOG[0],21,64,81,116,106)+line(HOG[1],4,'M76 62l-5-11m25-3-3-11m25 5V31m22 15 4-11m14 23 7-9M66 84l-10-7m30-11-5-8m27 0-1-9m23 9 2-9m18 23 6-8')+
  oval(HOG[3],78,104,10)+oval(HOG[3],162,104,10)+lit(HOG[2],'M120 104c6-20 32-20 40 0 6 26-14 42-24 52-8 8-24 8-32 0-10-10-30-26-24-52 8-20 34-20 40 0z',80,0,.86,1)+
  look(101,139,113,10.5,lid,HOG[2],'#a98a63')+nose(120,137,9,7,'#3b2a30')+(says?talk(120,148,7,8):mouth('M111 150q9 6 18-1',3.8));

// Toque corto: a flamingo. The other leg is only for Sundays

const PINK = ['#f49bb8','#d8749a','#fbc6d6'];
const flaHead = (x,y,r=0,lid=.4)=>at(x,y,lit(PINK[0],'M-20 0c0-16 12-22 24-22 14 0 22 10 20 24-2 12-12 16-24 16s-20-6-20-18z',-10,-16)+fill(CREAM,'M-16-4q-18 2-24 18l14 6q12-2 18-8z')+fill(INK,'M-32 4q-10 6-10 22 12-2 20-11z')+line('#3f9c8f',6,'M-14-15q18-9 35 3')+eye(2,-2,7.5,lid,PINK[0],'#b0567c')+bags(2,2,8,6),{r});
const flaNeck = (d)=>leg(PINK[0],19,d);
const flaBody = (leg)=>line(PINK[1],6,`M124 140V226${leg}`)+oval(PINK[1],124,184,6)+fill(KIT[0],'M108 236q-2-14 14-16h10v16z')+
  fill(PINK[1],'M74 100c-18 4-30 18-34 32q22 0 44-8z')+lit(PINK[0],'M140 98c20 8 20 36 0 48-24 12-60 2-74-24 8-20 44-34 74-24z',92,104)+fill(PINK[2],'M84 112q28-12 50 2-6 18-30 20-16-6-20-22z');
const FOLDED = 'M112 146q-20 18 6 26 14 4 10-12';
const fla = (leg,lid)=>flaBody(leg)+flaNeck('M132 112c44-8 40-50 10-52s-38-24-16-38')+flaHead(126,18,0,lid);

// Whoever marks him: a wild boar

const BOAR = ['#7c6a63','#5a4b48','#a8948a','#3f3433'];
const boar = (lid=.3)=>
  leg(BOAR[1],22,'M96 206v20m50-20v20')+fill(BOAR[3],'M66 90l8-28 14 12 10-22 14 16 12-20 10 20 16-14 6 20 16-8 4 26z')+lit(BOAR[0],even('120 66 48 0 66 38 66 80 0 44-26 68-66 68'),72,90,.93)+
  fill('#f6f1e4','M56 160q64 26 128 0c-2 36-26 54-64 54s-62-18-64-54z')+line('#3f7fd0',10,'M84 174v32m36-26v32m36-38v32')+both(BOAR[1],'M70 92L52 66L86 76Z')+
  look(96,144,104,10,lid,BOAR[0],BOAR[3])+line(BOAR[3],7,'M82 88l26 8m50-8-26 8')+lit(BOAR[2],even('120 116 22 0 32 10 32 22 0 14-14 22-32 22'),98,122)+both('#4a3b3a','M109 129q5 0 5 7t-5 7-5-7 5-7z')+
  both(PAPER,'M88 152q-10-4-8-22 10 8 18 24z')+mouth('M98 158q22 12 44 0',4);

// Desde la grada: the one who bought the ticket right in front of you

const GIR = ['#f0c566','#cf9a3a','#a5682f'];
const giraffe = (face)=>lit(GIR[0],'M78 440l14-330h58l16 330z',86,0,.62,1)+
  list([[100,160],[134,178],[98,206],[138,224],[104,250],[142,270],[140,318]],(x,y)=>fill(GIR[2],`M${x-13} ${y}l6 -16l20 8l-3 19l-14 6Z`))+
  line(GIR[1],9,'M98 40V14m46 26V14')+line(GIR[2],16,'M98 10v.1m46-.1v.1')+both(GIR[1],'M80 56c-24-12-44-6-50 8 16 16 36 16 52 10z')+
  lit(GIR[0],'M121 32c31 0 47 18 43 46-4 26-8 56-16 68-10 12-44 12-54 0-8-12-12-42-16-68-4-28 12-46 43-46z',92,44,.93)+
  (face?fill(GIR[2],'M108 40l24-2 4 18-16 8-14-8z')+look(96,144,84,11.5,.44,GIR[0],'#9c6a26')+line(INK,3,'M84 78l-8-6m80 6 8-6')+lit('#f8e3b4',even('121 108 25 0 35 12 33 28-2 16-14 24-33 24'),98,114)+line('#8a5a2c',9,'M107 123v2m28-2v2')+g('m-shake-soft',mouth('M100 143q16 12 42-2'))
  :fill(GIR[2],'M104 52l24-4 8 22-20 12-18-10zm36 32 12 8-8 20-14-8zm-44 8 18 4-2 22-14-4z'));

// Una vida, pixel viejo: a ferret who has not seen the sun today, and his grandfather

const YOUNG = ['#a9815e','#86633f','#f7ead2','#e2cfab','#54402f',MINT];
const OLD = ['#bdb6aa','#968f84','#f4f1ea','#d6d2ca','#6f685f','#c96f86'];
const ferret = (lid=.36,puff=0,fur=YOUNG,says)=>{
  const[a,,c,d,e,gear]=fur;
  const cheek=26+puff*13;
  return torso(a,80,140)+fill(c,'M92 130h56q4 60-28 74-32-14-28-74z')+both(a,'M74 44a16 16 0 1 0 .1 0Z')+both(e,'M75 53a9 9 0 1 0 .1 0Z')+
  lit(a,even('120 42 36 0 58 24 56 52-2 30-26 52-56 52'),64,0,.86,1)+oval(d,144+puff*9,120,cheek,cheek*.82)+oval(c,97-puff*9,119,cheek,cheek*.82)+oval(c,120,126,26,22)+
  fill(e,'M66 88c12-24 40-18 54-4 14-14 42-20 54 4-2 22-24 26-38 18q-16-10-32 0c-14 8-36 4-38-18z')+eyes(94,146,90,12,lid,e,'#2f241c')+nose(120,111,9,6.5,'#d98592','#f3b9c0')+
  (says?talk(120,124,10,10):puff?oval(INK,120,127,5,4):purr(120,125,6.5))+
  (fur===OLD?line(PAPER,9,'M80 70q12-8 26 0m28 0q14-8 26 0')+glasses(94,146,91,18,'#c79a3d')+both(PAPER,'M120 118q-16-6-32 10 16 8 32-4z'):'')+
  line(gear,12,'M62 84c-2-62 118-62 116 0')+box(gear,50,72,22,44,10)+box(gear,168,72,22,44,10)+box('#0003',168,72,22,44,10);
};

// Mamá juega: a hen who has raised six and is not afraid of any monster

const HEN = ['#c0744a','#96532f','#e6b78e'];
const hen = (lid=.3)=>
  lit('#a8324f','M92 54c-8-24 8-32 16-20 0-20 22-22 22-2 10-12 26-4 16 22z',90,0,.8,1)+
  lit(HEN[0],even('120 44 32 0 44 24 46 50 6 36 48 56 52 116 4 60-28 90-98 90'),22,0,.84,1)+fill(HEN[2],fluff(116,214,52,58))+
  look(97,145,86,11.5,lid,HEN[0],'#7d4326')+glasses(97,145,87,17,'#3c6fa8')+fill('#f0b540','M120 92q18 6 20 20-20 6-38 0 2-14 18-20z')+fill('#a8324f','M112 117q-8 23 2 27 10 2 7-26zm12 1q0 22 8 24 8-4 0-26z');

// Cielo raso: a meerkat. Always up, always looking up

const MEER = ['#dcb67f','#b88f5c','#f6e6c4','#6b4a36','#4d3628'];
const meerHead = (lid=.16,says,up=0)=>
  both(MEER[4],`M66 ${69+up}a10 13 0 1 0 .1 0Z`)+lit(MEER[0],even('120 32 32 0 53 22 53 48 0 24-23 32-31 52-5 18-12 26-22 26'),67,0,.84,1)+
  both(MEER[2],'M78 66q14-18 32-4-14 0-32 4z')+oval(MEER[3],95,86-up,18,20,24)+oval(MEER[3],145,86-up,18,20,-24)+eyes(97,143,86-up,12.5,lid,MEER[3],MEER[4])+
  fill(MEER[2],even('120 100 10 6 20 22 17 36-3 16-9 22-17 22'))+nose(120,126-up,11,8,'#3b2a24','#8a6d5c')+(says?talk(120,138-up,9,10):mouth(`M109 ${142-up}Q120 ${148-up} 131 ${141-up}`,4));
const meerBody = torso(MEER[0],50,140)+fill(MEER[2],'M102 166q18 10 36 0c14 74 14 174 12 274H90c-2-100-2-200 12-274z')+line(MEER[3],11,'M106 206l5 14m23-14-5 14')+leg(MEER[0],17,'M90 168q-10 28 15 38')+leg(MEER[1],17,'M150 168q10 28-15 38');

// Fondo azul: an octopus with nothing to hide

const OCTO = ['#b565c4','#8a4599','#d59ae0','#f4c6e8','#6d3580'];
const heart = (x,y,s=1,colour='#ffb3cd')=>at(x,y,fill(colour,even('0 14-22-14-18-31-8-31 5 0 7 4 8 7')),{s});
const arm = (d,w=24,k=0)=>`${limb(OCTO[k],k?OCTO[4]:OCTO[1],w,d)}<path d="${d}" fill="none" stroke="${k?'#b77fc6':OCTO[3]}" stroke-width="${n(w*.26)}" stroke-linecap="round" stroke-dasharray="0 ${n(w*.52)}"/>`;
const octoHead = (lid=.4,smile='M106 148q14 8 28-1',says)=>
  lit(OCTO[0],'M120 4c52 0 74 38 68 80-3 24-16 36-16 58q0 24-52 24t-52-24c0-22-13-34-16-58-6-42 16-80 68-80z',52,0,.85,1)+oval(OCTO[2],116,60,50,42)+oval('#e6b9ec',113,57,45,37)+
  oval(OCTO[0],94,118,19,18)+oval(OCTO[0],147,118,18,17)+look(94,147,121,13,lid,OCTO[0],'#74358a')+(says?talk(120,146,10,9):mouth(smile,4));

// Última fila: a lemur, and a tail that says what she thinks

const LEMUR = ['#b4b8c6','#8c91a5','#2e2c3f'];
const lemurHead = (lid=.42,smile='M106 137q14 7 28-1')=>
  both(PAPER,'M78 76C62 48 36 40 30 54c-6 26 16 50 44 46z')+both(LEMUR[1],'M72 80C62 62 46 55 42 62C39 78 54 92 70 92Z')+
  lit(LEMUR[0],even('120 36 36 0 58 26 56 58-4 28-30 57-56 57'),64,0,.86,1)+lit(PAPER,even('120 72 10-19 46-19 50 18-2 28-28 59-50 61'),70,0,.86,1)+
  oval(LEMUR[2],94,91,22,25,14)+oval(LEMUR[2],146,91,22,25,-14)+iris(96,144,93,15,lid,LEMUR[2],'#4d4a66','#f2ab3e')+fill(LEMUR[2],'M105 119q15-15 30 0-2 12-15 12t-15-12z')+oval('#6b6884',115,116.5,4.5,2.2)+mouth(smile,4);
const ringed = (d,w=26)=>`<path d="${d}" fill="none" stroke="${PAPER}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${LEMUR[2]}" stroke-width="${w+.6}" stroke-dasharray="13 13"/>`;
const HOOD = ['#7a63b8','#9a84d4'];
const lemurBody = torso(HOOD[0],78,152)+fill(HOOD[1],'M80 156q40 40 80 0-12-14-40-10-28-4-40 10z')+fill('#46357a','M92 154q28 26 56 0-28-8-56 0z')+line(CREAM,3.4,'M104 172v28m33-28v22');

// The class: a teacher with a pointer for a nose, Marcos, and whoever sits in front

const BILL = ['#efb347','#c98a2b'];
const stork = (lid=.4,says)=>
  lit(PAPER,'M90 440c-2-200 10-240 16-290 2-30-16-38-14-72 2-26 22-38 42-36 24 2 38 22 34 46-4 28-26 36-24 68 6 44 36 84 38 284z',90,0,.82,1)+fill('#2f3350','M100 48c-4-18 8-24 14-14 2-16 20-16 20 2 12-10 22 0 14 14q-24-14-48-2z')+
  g(says?'m-talk':'',fill(BILL[1],'M104 96l-84 30q-4 10 10 10l82-26z'))+fill(BILL[0],'M96 84q16-6 18 16L14 128q-6-4 2-10z')+look(112,146,80,10,lid,PAPER,'#aab4c4')+glasses(112,146,81,16,'#9c3360');

const GOLD = ['#f2a63a','#cf7f22','#ffd27a'];
const marcos = (lid=.3,says)=>
  g('m-ear-r',lit(GOLD[0],'M160 104c24-34 46-30 40-8-4 12-4 16 2 28 4 22-20 26-42-4z',170,90))+lit(GOLD[0],even('120 64 32 0 52 24 52 48 0 26-22 46-52 46'),86,80,.92)+fill(GOLD[1],'M98 68c6-22 40-24 52 4q-26-12-52-4z')+
  look(92,132,107,12.5,lid,GOLD[0],'#b06c1c')+(says?talk(112,130,9,9):mouth('M102 134q10 5 20-1',4))+g('m-ear-l',lit(GOLD[2],'M140 128c20-4 24 14 10 22-8 4-16-6-10-22z',144,130));

const PEA = ['#2f7fb8','#1f5c8c','#3fae8f','#58c29f'];
const fan = (x,y,r,count=9)=>Array.from({length:count},(_,i)=>at(x,y,fill(PEA[3-(i%2)],`M0 0Q${n(-r*.24)} ${n(-r*.7)} 0 ${-r}Q${n(r*.24)} ${n(-r*.7)} 0 0Z`)+oval('#f2cf4b',0,-r*.76,r*.095,r*.12)+oval(PEA[1],0,-r*.755,r*.06,r*.08),{r:n((200*i)/(count-1)-100)})).join('');
// With no eyes he is looking at the board, and you are not
const peacock = (lid=.52)=>line(PEA[1],3,'M112 46l-12-26m20 24V14m8 32 12-26')+list([[100,18],[120,12],[140,18]],(x,y)=>oval(PEA[3],x,y,6))+
  lit(PEA[0],'M120 42c26 0 38 18 36 40s-10 30-6 54c10 34 42 54 42 304H48c0-250 32-270 42-304 4-24-4-32-6-54s10-40 36-40z',48,0,.82,1)+(lid?both(PAPER,'M88 78q12-18 28-2-14 16-28 2z')+eyes(103,138,78,9,lid,PEA[0],PEA[1])+lit(BILL[0],'M112 88q8-6 16 0l-8 20z',112,0,.55,1):'');

// Apuntes en limpio: a beaver, who builds everything twice

const BEAV = ['#9a6641','#734829','#c99a6c','#5a371f'];
const beaver = (lid=.34,says)=>
  torso(BEAV[0],82)+oval(BEAV[2],116,262,48,72)+both(BEAV[1],'M72 43a15 15 0 1 0 .1 0Z')+both(BEAV[3],'M73 52a8 8 0 1 0 .1 0Z')+lit(BEAV[0],even('120 38 38 0 56 24 58 54 4 32-20 54-58 54'),80,56,.92)+
  look(94,146,84,11.5,lid,BEAV[0],BEAV[3])+g(says?'m-type':'',lit(PAPER,'M107 128h26l-2 22q-5 3-11 0-5 3-11 0z',107,0,.5,1))+oval(BEAV[2],98,120,25,18)+oval('#b58457',143,120,24,18)+nose(120,107,19,14,'#3d2a26','#7a5a50')+line(BILL[0],7,'M160 66l44-30')+line(INK,7,'M206 34.5l2-1.5');

// Two who only pass by

const pecker = (back=0)=>line('#2f3350',6,'M10 34L20 60')+lit('#2f3350','M-2-8c20 2 26 22 18 50q-8 6-16-2C-12 24-14 4-2-8z',-6,0)+fill(PAPER,'M-6 6q8 8 8 32-14-14-8-32z')+
  at(-2,-6,fill('#8e2f56','M-8-18q22-16 32 6L8-6z')+lit('#2f3350',even('0-18 12 0 16 8 14 18-2 10-8 12-16 12'),-8,-12)+oval(PAPER,-5,3,8,6)+fill(BILL[0],'M-10-6-44 1l34 5z')+eye(-4,-5,4.5,.3,'#2f3350',INK),{r:back});

const WHALE = ['#4b6fa5','#c9d8ea'];

// Where they live

const LIVING = place('#a9c6ea',INK,box('#97b6de',-90,60,430,180)+floor('#6f8dbd',206)+oval('#f0dcc0',120,256,150,26)+oval('#e3c9a3',120,256,128,19));
const SOFA = shadow(120,236,124,9)+slab('#e9b44c',22,112,196,116,24,18)+box('#b98028',26,176,188,52,10)+box('#f6cc74',32,170,86,28,11)+box('#efbf60',121,170,87,28,11)+box('#e9b44c',0,142,40,92,18)+slab('#dca440',200,142,40,92,16);
const toyDuck = (x,y,s)=>at(x,y,lit('#ffd84d','M-24 4C-28-12-16-9-9-7-16-22-7-32 4-32c13 0 19 13 13 23 10 0 14 15 6 23-9 9-37 9-47-10z',-12,-22)+fill('#dd8a2c','M-7-20q-15-2-17 6 8 6 18 2z')+oval(INK,0,-21,2.6,3.4),{s});
const BATH = cloud(0,-44,23,14,8,.9,'#5cc0b1')+line('#3a8f84',4,'M-23-36q23-8 46 0')+line('#c98d4b',5,'M20-6l20-24')+at(44,-34,box(GRAPE,-6,-13,12,26,5)+line(PAPER,3,'M-9-8V8'),{r:40});
const biscuit = (x,y)=>at(x,y,oval('#c98d4b',0,0,15,14)+line('#6b4326',6,'M-5-4v.1M5 3v.1M4-7v.1'));

const OFFICE = place('#e8d9b6',INK,box('#f6efd8',-90,12,134,92)+line('#e2d5b0',5,'M-90 26H44M-90 42H44M-90 58H44M-90 74H44M-90 90H44')+box('#dcca9f',-90,152,430,90));
const mug = (x,y,o)=>at(x,y,line('#3a8f84',6,'M16-24q16 0 14 12T14-2')+slab(MINT,-18,-34,36,40,7)+oval('#4a2f22',0,-33,16,4)+line(CREAM,8,'M-6-8h2')+line(CREAM,5,'M-13-18v.1m8-3.1v.1M3-18v.1'),o);
const CHAIR = slab('#7d4a39',24,44,192,190,44,14);

const hill = (y,colour)=>fill(colour,`M-90 ${y}Q0 ${y-26} 90 ${y-4}T330 ${y-16}V520H-90Z`);
const PARK = place('#d3e5b0',INK,hill(160,'#bcd693')+box('#8a6a48',-12,150,12,60)+box('#7a5a3c',252,142,13,70)+cloud(-6,128,40,34,9,.9,'#8fb56c')+cloud(258,112,46,42,9,.9,'#8fb56c')+hill(214,'#8fbf6a')+hill(272,'#7dad5a'));

const pine = (x,y,s)=>at(x,y,box('#7a5a3c',-6,88,12,22)+lit('#4f8f6b','M0 0l34 48H18l24 42h-84l24-42h-16z',-42,0,.66,1),{s});
const COLD = place('#bcd8ee',INK,fill('#a7c9e4','M-90 128q60-58 130-24t150-20 140 26v150H-90z')+pine(14,62,.9)+pine(66,84,.62)+pine(232,40,1.15));
const snowcap = (x,y)=>at(x,y,fill(PAPER,'M-24 34Q-14 14 0 0q14 14 24 34-12-8-20 0-12-8-28 0z'));
const tophat = (x,y,s)=>at(x,y,oval('#1d2036',0,0,34,6)+slab('#2b2e44',-20,-38,40,38,5)+box(GRAPE,-20,-12,40,9),{s});

const STUDIO = place('#4a2c55',CREAM,list(Array.from({length:24},(_,i)=>[(i%8)*54-84,Math.floor(i/8)*54+4,i+Math.floor(i/8)]),(x,y,i)=>box(i%2?'#573666':'#3f2449',x,y,48,48)));
const mic = (x,y,s)=>at(x,y,line('#8b8fa8',6,'M0 20q-4 40-44 54')+slab('#4a4f6e',-15,-26,30,50,13)+line('#6d7396',2.6,'M-13-12H8M-13-2H8')+box(BILL[0],-15,8,30,6),{sx:s,sy:Math.abs(s)});
const tennis = (x,s=1)=>at(x,0,lit('#dbe552','M0-34a34 34 0 0 1 0 68 34 34 0 0 1 0-68z',-24,-24)+line(PAPER,5,'M-25-21q19 21 2 44m47-46Q8 0 25 21'),{s});
// What somebody says, when the mouth is at the lower left
const bubble = (x,y,w,inner,colour=PAPER)=>at(x,y,box(colour,-w,-34,w*2,66,32)+fill(colour,`M${36-w} 28L${26-w} 52L${66-w} 28Z`)+inner);
// What a cheap camera sees at night: everything grey, and eyes
const NIGHT = place('#28303f',CREAM,box('#323c4e',-90,120,430,100)+floor('#1d2430',206));
const lamps = (x,y,r)=>[x-r*1.5,x+r*1.5].map((e)=>oval('#dcec6e',e,y,r,r*1.1)+oval(INK,e,y,r*.26,r*.9)).join('');

const PETS = {
  // The whole cloud hides behind the sofa. Most of the cloud
  'pets-1': video(LIVING,
  b3(in3(wag(112,88,line(SHADE,17,'M0 10V-44')+line(PAPER,9,'M-3 10V-44')+cloud(0,-56,27,24,8),36,.2,-18)+cloud(112,136,88,52,12)))+SOFA+
  b1(at(-16,12,g('m-shake-soft',nubeBody+nubeHead(0,0)))+at(214,128,sparrow(BATH),{sx:-.95,sy:.95}))+
  only2(clock(20,40,25,'L9 6')+fill(PAPER,fluff(196,112,20,12,6)))+b2(at(120,152,sparrow(BATH),{s:.9})+toyDuck(72,162,.7)),
  {front:b1(toyDuck(16,246,1.5)),punch:3,still:3}),

  // Eight o'clock. The mug pays for it
  'pets-2': video(OFFICE,
  at(208,52,box(WOOD,-30,-36,60,72,3)+box('#f0e4c4',-23,-29,46,58)+fill(CAT[0],'M-18 29V-2l1-18 10 9H7l10-9 1 18v31z')+fill(PAPER,'M0-2l9 12v19H-9V10z')+fill('#9c3360','M-3 12h6l2 13-5 4-5-4z')+line('#f7d64f',6,'M-8-1v.1M8-1v.1'))+
  only2(clock(14,58,30,'L-11 6')+g('m-ear-l',fill(CAT[0],'M66 70l4-42q2-8 10-2l28 34z'))+g('m-ear-r',fill(CAT[1],'M174 70l-4-42q-2-8-10-2l-28 34z'))+wag(196,196,leg(CAT[0],18,'M0 0q34 6 32-30-2-22 12-28'),-16,.5)+
  CHAIR+line('#c98d6b',8,'M72 100v.1m48-.1v.1m36-.1v.1M72 146v.1m48-.1v.1m36-.1v.1'))+
  b1(CHAIR+at(0,14,catBody+catHead()))+b3(CHAIR+at(0,14,catBody+catHead(.6)))+table(214)+
  b12(mug(44,212))+b1(paw(CAT[0],PAPER,'M58 176q12 30 34 36',96,212)+paw(CAT[1],SHADE,'M182 176q-10 30-32 36',146,212))+
  b3(g('to3',mug(30,212),go(14,58,-128,.8,30,212))+paw(CAT[0],PAPER,'M66 168q-30 22-16 38',52,206)+leg(CAT[1],26,'M182 176q-10 30-32 36')+g('m-type',oval(SHADE,146,212,16,11))),
  {punch:3}),

  // A year is how long it takes to fill a bed
  'pets-3': video(LIVING,
  b1(at(0,20,nubeBody+nubeHead(.34))+at(152,48,lit(BILL[0],'M-20 0 4-48 24 4Q0 12-20 0z',-20,0,.7,1)+line(GRAPE,6,'M-14-12l30 2M-7-26l17 1')+oval(PAPER,4,-49,7),{r:14})+
  at(86,50,sparrow(g('m-pop',line('#9c3360',6,'M-3-14-34-24'))),{s:.8,r:-8})+table(254)+slab('#f2a9c0',58,216,124,40,8,30)+fill('#8e2f56','M54 222q0-12 14-12h104q14 0 14 12-8 16-16 2-10 18-20 2-12 14-22 0-12 16-22 0-10 14-20 0-14 12-32-4z')+
  line('#3f9c8f',10,'M158 210V190')+g('m-twinkle',fill('#ffcf4a','M158 154q14 18 0 28-14-10 0-28z')))+
  only2(shadow(122,246,108,10)+box('#8a5f35',36,116,174,124)+box('#3a2719',46,124,154,76)+g('m-shake-soft',cloud(123,172,60,46,10,.9,'#c9d2de')+eyes(102,144,166,12.5,0)+nose(123,183,10))+
  slab('#d6a56b',30,188,186,56,0,46)+both('#e3b983','M24 188l-36 24 18 18 28-28z')+at(4,0,both('#e3b983','M42 124 26 88h76l8 36z'))+line('#8a5f35',5,'M130 232v-26m-8 7 8-9 8 9')+at(36,254,sparrow(g('m-type',biscuit(32,-26))),{s:.95}))+
  b3(box('#a9c6ea',-90,-10,430,560)+slab('#7d4a39',2,0,240,62,18,14)+slab('#efbf60',10,32,224,340,20,12)+box(PAPER,54,40,150,46,18)+at(24,214,sparrow(box(GRAPE,-26,-6,52,34,8),.45),{s:.86,r:-14})+
  g('m-breathe',list([[62,122,-50],[204,114,46],[78,262,-150],[196,268,152]],(x,y,r)=>at(x,y,cloud(0,0,25,46,9)+oval('#e9a9b5',0,-28,9,8),{r}))+cloud(136,200,72,86,13))+at(12,10,nubeHead(1))+g('m-zed',line(GRAPE,6,'M212 16h20l-20 22h20')))),

  // First the snow, then everything the snow was on. A frozen croquette
  'pets-4': video(COLD,
  b12(shadow(204,232,40,6)+lit(PAPER,'M204 150a40 41 0 0 1 0 82 40 41 0 0 1 0-82z',176,162)+
  g('m-move',lit(PAPER,'M204 96a30 30 0 0 1 0 60 30 30 0 0 1 0-60z',184,104)+line('#6b4a35',5,'M170 178l-24-18m10 8-6 8')+tophat(204,100)+line(INK,8,'M192 120v1m18-1v1m-6 55v.1m0 17.9v.1')+fill('#ee9a3a','M202 126l-30 8 30 1z')+b1(mouth('M194 144q8 6 18-1',3.6))+only2(oval(INK,203,146,5,6)),go(0,0,5,.8,204,232))+
  at(-28,52,g('to2',croSide(0)+line(MINT,14,'M128 172q18 6 34-2m-28 6-8 30'),go(12,0,0,.3)),{s:.8}))+
  b3(line('#6b4a35',5,'M8 232l28-11m-12 5 3-12m173 12 28 18m-10-6 12-4')+shadow(122,244,70,9)+
  g('m-shake',leg(CRO[1],18,'M168 226q38 0 40-30')+lit(CRO[0],even('120 112 32 0 44 28 46 64 2 38-8 64-46 64'),86,130,.93)+fill('#cfe6f0','M120 112c32 0 42 28 44 64q-6 30-18 14-8 24-20 4-12 26-24 0-12 16-27-14c1-40 13-68 45-68z')+leg('#b9d8e6',21,'M100 190v44m42-44v44')+
  at(24,12,croFace(0)+fill('#dcf0f7','M78 72c2-28 16-38 42-38 28 0 42 14 45 38q-11 12-19-2-10 12-18-2-12 12-20 0-14 16-30 4z')+fill('#eefaff','M36 118l6 40 8-28 6 34 10-36zm138 10 8 36 8-34 8 26 6-38zm-74 30 6 24 7-21 7 27 8-28 6 16 6-19z')+fill('#ee9a3a','M130 142l66-10-60 24z')+tophat(121,46,1.32),{s:.8}))),
  {back:b12(snowcap(14,60)+snowcap(232,38)+hill(176,'#dcebf6')+hill(222,'#fbfdff')+hill(290,'#e3eef7'))+b3(hill(176,'#a9cc84')+hill(222,'#8fbf6a')+hill(290,'#7dad5a')),punch:3,still:3}),

  // He gives his paw. All of it
  'pets-5': video(PARK,
  shadow(150,250,104,9)+b12(at(40,2,giantDog()))+b3(at(40,2,giantDog(.74)))+
  [190,128].map((x,i)=>g(i?'b12':'',leg(DOG[0],44,`M${x} 188V232`)+lit(DOG[0],`M${x-29} 250Q${x-29} 226 ${x+2} 226Q${x+34} 226 ${x+34} 250Z`,x-29,0,.86,1)+line(DOG[1],4,`M${x-12} 238V248M${x+6} 238V248`))).join('')+
  b12(at(-24,104,otter(.5,leg(OTT[1],20,'M156 122q22 8 14 32')+b1(leg(OTT[0],20,'M88 122q-26 6-14 32'))),{s:.64})+only2(leg(OTT[0],13,'M34 180q-26-2-22-24')+g('m-type',oval(OTT[1],12,145,17,16)+oval(OTT[0],10,143,15,14))))+
  b3(in3(at(-8,188,otter(.72),{sx:.84,sy:.28})+leg(DOG[0],50,'M156 172q-22-22-50 6')+at(14,0,lit(DOG[0],even('86 146 34 0 46 22 46 40 0 18-20 24-48 24'),54,156,.94)+line(DOG[1],4.5,'M66 190v18m20-20v22m20-20v18'))+
  leg(OTT[0],13,'M54 232q-32-6-30-42')+oval(OTT[1],24,181,18,15)+oval(OTT[0],22,179,16,13)+at(24,158,line('#f6ead0',10,'M-10 0H10')+line('#f6ead0',12,'M-13-5v.1m0 9.9v.1M13-5v.1M13 5v.1'),{r:-16}))),
  {still:2}),

  // Every mug that fell this year was on the agenda
  'pets-6': video(NIGHT,
  b1(at(0,30,catBody+catHead(0)))+only2(at(0,30,catBody+catHead(.5))+g('m-blink',list([[18,74,8],[214,100,7],[26,190,7],[30,24,6]],lamps)))+
  b3(line('#566178',6,'M34 116 14 236m98-120 20 120')+slab('#e4e8ef',0,0,150,134,5)+mug(34,46,{s:.75})+mug(112,34,{s:.75,r:150})+line(INK,5,'M64 34q14-20 26 0m-9-3 10 5 5-11m-80 89 18-14 16 8 22-26 16 10 32-30m-14 0 15-1-1 15')+
  at(94,46,catBody+catHead(.1),{s:.76})+line(OAK,5,'M150 176L124 92')+leg(CAT[0],19,'M138 204q-4-18 10-26')+oval(PAPER,150,176,10))+
  line(CREAM,3.4,'M-2 14V-2h16m212 0h16v16M176 8l-9 12h13m-4-5v11m11-13v.1m0 7.9v.1m7-4.1a5 8 0 1 0 10 0 5 8 0 1 0-10 0m15 0a5 8 0 1 0 10 0 5 8 0 1 0-10 0')+g('m-pulse',oval(SUN,156,18,5)),
  {front:b3(list([[14,236,1.05,'#5b6880'],[196,250,.9,'#48546b'],[106,246,1.1,'#707d96']],(x,y,s,c)=>at(x,y,fill(c,'M-46 200C-54 40-40-4-43-34q2-9 11-3l16 17q16-6 32 0l16-17q9-6 11 3c-3 30 11 74 3 234z')+lamps(0,4,10),{s}))),still:3}),

  // His guest today is a ball. Great listener
  'pets-7': video(STUDIO,
  at(204,156,box('#8e2f56',-38,-26,76,110,24)+tennis(0)+line(MINT,8,'M-34 2c-2-50 70-50 68 0')+box(MINT,-43,-10,15,28,7)+box('#3a8f84',28,-10,15,28,7))+
  at(-32,46,g('m-move',b1(croFace())+only2(croFace(.1))+b3(croFace(.24,true))+line(BILL[0],11,'M68 78C64 6 176 6 172 78')+box(BILL[0],54,66,24,46,11)+box(BILL[1],162,66,24,46,11),go(0,3,-2,.9,120,180)))+
  table(214,'#b5793f','#8e5a2b')+mic(58,214,1)+mic(168,210,-.72)+
  only2(bubble(120,26,64,line(INK,12,'M-28 0v.1M0 0v.1M28 0v.1')))+b3(in3(bubble(120,26,108,tennis(-72,.6)+tennis(-24,.6)+tennis(24,.6)+heart(72,0,1.2,'#9c3360')))),
  {punch:2,still:3}),
};

const net = (d,h)=>`<path d="${d}" stroke="#fff8" stroke-width="${h}" stroke-dasharray="2.4 13.6" stroke-dashoffset="-8"/>`;
const goal = (x,y,w,h)=>net(`M${x} ${y+h/2}h${w}`,h)+net(`M${x+w/2} ${y}v${h}`,w)+line(SHADE,9,`M${x} ${y+h}v${-h}h${w}v${h}`)+line(PAPER,5,`M${x-1} ${y+h}v${-h}h${w}v${h}`);
const ball = (x,y,r=17,turn=0)=>at(x,y,oval(SHADE,0,0,17)+oval(PAPER,-1.3,-1.3,15.5)+fill(INK,'M-6-5l7-4 6 5-2 8h-9zm-11 5 5-3 3 7-4 6zm14-17h9l2 4-7 2-7-2zM17-3l-5-2-1 8 4 4zM-6 11l10-1 3 5q-7 3-13 1z'),{s:n(r/17),r:turn});
// The same street, whatever the hour
const street = (sky,on,far,near,window,[grass,dark])=>place(sky,on,fill(far,'M-90 260V40h44V8H4v44h36V24h38v40h50V34h42v36h36V2h52v44h42V20h30v240z')+line(window,9,'M-28 30v4m18-4v4m-18 22v4m85-14v4m89 4v4m14-4v4m62-34v4m18-4v4m-18 22v4m18 20v4')+
  box(near,-90,112,430,100)+line(far,4,'M-90 134H330M-90 158H330')+hill(214,grass)+line('#fff8',5,'M-90 212H330')+hill(280,dark));
const DUSK = street('#1f2a4d',CREAM,'#2b3a66','#34497a','#ffd98a',['#3f7d5c','#33694c']);
const SUNSET = street('#f6cf98',INK,'#e6b07a','#cf8f62','#fbe3b6',['#a9bf6b','#94aa58']);
const DAY = street('#bfe3e6',INK,'#a3d0d6','#7fb6bd','#e6f6f4',['#8fca7a','#79b565']);
const STANDS = place('#f3c98a',INK,box('#d9a05f',-90,34,430,26)+line('#f6e0b8',9,'M-80 44H330')+box(GRAPE,-90,60,430,16)+line(KIT[0],6,'M-70 68h30m50 0h30m50 0h30m50 0h30m50 0h30')+box('#8fca7a',-90,76,430,200)+line('#d8efcf',4,'M-90 100h420m-200 0-34 50h174l-20-50')+box('#c98f52',-90,236,430,300)+box('#b57d44',-90,244,430,300));
const COURT = place('#9adbd2',INK,oval('#fbe3a6',196,60,34)+hill(150,'#7cc5b8')+line('#5aa394',8,'M12 172q8-52-4-88m0 0q-28-14-48 8m48-8q-20-30-42-26M8 84q8-32 32-26M8 84q26-12 40 12')+hill(196,'#6dbb84')+hill(276,'#58a56f'));

const row = (y,...who)=>list(who.map((w,i)=>[30+i*60,y,w]),at);
const FOOTBALL = {
  // Everybody has something to look at in the grass
  'football-1': video(DUSK,
  b1(row(168,TEAM.pig(0),TEAM.duck(0),TEAM.donkey(0),TEAM.worm(0)))+
  only2(at(30,168,TEAM.pig(1)+g('m-pop',line(CREAM,4,'M30-56v14l8-4m6-24v14l8-4'))),at(90,160,TEAM.duck(),{sx:1,sy:-1}),wag(150,168,TEAM.donkey(1),-9,.7,6),oval('#24513b',210,206,24,8),g('m-type',at(212,176,TEAM.worm(),{sx:.9,sy:-.9})),fill('#3f7d5c','M180 206q30 16 60 0v26h-60z'))+
  b3(at(222,164,TEAM.pig(0)),in3(at(0,26,gorilla(.5)),g('m-spin',ball(34,124,19)),glove(36,206,-6,1.15),at(206,236,glove(0,0),{sx:-1.1,sy:1.1})))+
  b12(shadow(120,252,32,6),ball(120,232,22)),{still:3}),

  // He gets there. Next year
  'football-3': video(SUNSET,
  b1(line('#34334b',22,'M92 236h-6m60 0h6'),at(50,34,gorilla(undefined,338),{s:.58}),at(24,200,TEAM.donkey()),at(216,202,TEAM.pig()),at(84,212,TEAM.duck()),at(158,210,TEAM.worm()),ball(120,238,14))+
  at(120,14,slab('#3a3f5c',-62,-26,124,52,8)+line(KIT[0],7,'M-36-10h14v20h-14zm72 20v-20H22V0h14M0-6v.1M0 6v.1'))+
  only2(row(150,TEAM.duck(),TEAM.pig(),TEAM.donkey()),goal(188,96,90,118),g('m-across',at(0,206,wag(-26,28,at(0,-36,TEAM.worm(.6)),14,.45,6)+g('m-spin-slow',ball(8,14,20))),'--from:24px;--to:196px'))+
  b3(goal(132,62,190,176),at(124,64,boar(1),{s:.72}),g('m-zed',line(GRAPE,6,'M192 66h18l-18 18h18')),g('m-move',wag(28,242,at(0,-84,TEAM.worm(.6),{s:2.2}),8,.45,10)+ball(92,212,36,20),go(6,0,0,.45)))),

  // Nothing gets past her. Nothing gets off her, either
  'football-7': video(DAY,
  goal(-22,14,284,200)+shadow(120,236,62,8)+
  g('m-move',line(INK,15,'M94 222h-8m60 0h8')+b1(hog(.1))+only2(hog(.6))+b3(hog(.8,true))+
  b2(list([[46,74,21],[86,28,20],[148,26,21],[194,66,20],[204,120,21],[174,170,20],[44,134,20]],(x,y,r)=>ball(x,y,r,x)))+
  b12(glove(38,176,-34,.8),at(202,176,glove(0,0,-34),{sx:-.8,sy:.8})),go(0,4,0,.5))+
  b3(in3(slab('#fbe3f0',56,168,78,68,8),list([[74,188,.8,'#c05a9a'],[92,206,.8,MINT],[102,184,.8,'#e8a23a'],[74,220,.8,'#e8a23a']],heart),glove(146,214,-62,.8)),g('m-type',heart(122,170,.8,'#c05a9a'))),{still:2}),

  // The best view in the whole stadium, and he bought it last
  'football-5': video(STANDS,
  goal(150,44,92,62)+b1(g('m-move',ball(70,120,9),go(64,-44,0,.8)),slab(GRAPE,84,186,72,80,14),slab(GRAPE,76,256,88,24,10),at(28,206,TEAM.duck(0)),at(206,206,TEAM.pig(0)))+b3(g('m-shake',line(PAPER,5,'M204 52q22 22 36 8m-40 18q22 20 40 6')))+
  only2(giraffe())+b3(giraffe(true),g('m-type',slab('#fbf3df',150,176,58,74,6)+line('#9c3360',9,'M160 182v62m18-62v62')+cloud(176,172,30,14,8,.9,'#fff3c4')))+
  b2(at(28,214,TEAM.duck(1))),{punch:2,still:3}),

  // It curves so much that it never comes back
  'football-2': video(COURT,
  b1(shadow(124,238,44,6),fla(FOLDED),ball(88,226,14),arrow(52,128,74,.72))+
  only2(at(-52,-46,shadow(140,238,56,6)+flaBody(FOLDED)+flaNeck('M134 114c52-30 78 10 62 54')+ball(158,226,13)+g('m-tilt',flaHead(192,184,-24,0)),{s:1.26}))+
  b3(shadow(124,238,44,6),g('m-spin-slow','<circle cx="120" cy="122" r="106" fill="none" stroke="#fffb" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 14"/>'),fla('M118 150q-58 20-84-8',0),g('m-orbit',ball(120,16,16))),{still:3}),

  // So slow that it gets dark halfway
  'football-6': video(COURT,
  shadow(66,236,60,7)+shadow(188,238,34,6)+
  b1(at(-30,36,boar(.1),{s:.88}))+only2(at(-30,36,boar(.62),{s:.88}))+b3(g('to3',at(-30,36,boar(0),{s:.88}),go(34,30,-96,.7,74,190)))+
  at(82,20,b1(fla(FOLDED))+only2(fla('M118 150L84 176')+g('m-spin-slow',at(84,214,line(PINK[1],6,'M0-38Q-30-28-30 0')+fill(KIT[0],'M-44 12Q-46-2-30-2h8v14z'))))+b3(g('to3',fla(FOLDED),go(0,0,-13,.5,124,236))),{s:.92})+
  ball(150,226,15)+b3(star(56,118,18,SUN),star(90,100,12,SUN)),
  {back:only2(fill('#1a2352b0','M-90 14q210-48 420 0v506H-90z'),oval(PAPER,196,60,34)),still:3}),
};

// Consoles that never existed

// A sprite is rows of letters, one for each colour. 5y is yyyyy
const PIX = {k:INK,w:PAPER,s:'#c3cbd9',d:'#7d86a3',r:'#b03a5b',p:'#f28ab2',y:SUN,o:'#e8953a',g:'#6fd07c',e:'#2f8f5b',b:'#4a90e0',n:'#2c4a9c',v:'#9a6fe0',u:'#5a3a9c',c:'#f4d2a0',h:'#8a5a3c'};
const sprite = (x,y,size,rows,o)=>{
  const d={};
  rows.replace(/(\d+)(.)/g,(_,k,c)=>c.repeat(k)).split('/').forEach((row,j)=>row.replace(/(\w)\1*/g,(run,c,i)=>{d[c]=`${d[c]??''}M${i*size} ${j*size}h${run.length*size+.4}v${size+.4}h${-run.length*size-.4}z`;}));
  return at(x,y,Object.keys(d).map((c)=>fill(PIX[c],d[c])).join(''),o);
};
// Mountains made of steps: how tall each one is, from left to right
const steps = (colour,y,w,tall)=>fill(colour,`M-90 520${[...tall].map((t)=>`V${y-t*8}h${w}`).join('')}V520z`);
const lives = (x,on)=>list([[0],[1],[2],[3],[4]],(i)=>sprite(x+i*23,4,4,'.r.r/5r/.3r/..r'.replaceAll('r',i===on?'r':'d')));
// Whoever plays, cut out over the game
const cam = (lid,puff,fur,how='',says)=>at(-32,128,g(how,ferret(lid,puff,fur,says)),{s:.68});

const NIGHTFALL = place('#123440',CREAM,sprite(6,28,7,'..5c/.7c/4cw4c/ccw6c/9c/6cwcc/9c/.7c/..5c')+steps('#1b4a58',116,26,'2345654323456765')+steps('#246069',132,26,'3212343212321234')+box('#58b07a',-90,150,430,12)+box('#2f7a62',-90,162,430,360)+steps('#27685a',214,26,'1212112121121211'));
const ARENA = place('#4a1f3a',CREAM,[-60,30,120,210,300].map((x)=>box('#5e2b4a',x-16,0,32,150)).join('')+box('#e8953a',-90,150,430,10)+box('#8a3a4c',-90,160,430,370)+steps('#74304a',214,26,'1221122112211221'));
const MEADOW = place('#f6cfe0',INK,sprite(6,12,8,'..ww/.5w/7w')+sprite(196,30,8,'..3w/.6w/8w')+steps('#a9ddd0',146,26,'1357531246421357')+steps('#7cc5b8',156,26,'2101232101232101')+box('#6fd07c',-90,160,430,14)+box('#b5793f',-90,174,430,350)+steps('#a0672f',224,26,'1121121121121121'));

const DEN = place('#9fc7b4',INK,box('#8ab39f',-90,24,430,300)+line('#b5793f',8,'M-90 60H330M-90 112H330')+list([[-6,26,'#c96f86'],[8,26,GRAPE],[22,30,'#efb347'],[200,26,'#3f7fd0'],[214,32,'#c96f86'],[228,26,GRAPE],[-4,78,'#efb347'],[212,78,'#efb347'],[226,82,'#3f9c8f']],(x,y,c)=>box(c,x,y,11,30,2)));
const BOOTH = place('#f7e2a8',INK,box('#1f5c66',-90,14,430,200)+[-66,-14,38,90,142,194,246,298].map((x,i)=>box(i%2?'#b03a5b':PAPER,x,0,52,34,14)).join('')+box(OAK,-90,0,430,14)+table(168));
const RACE = place('#2b1b52',CREAM,sprite(56,6,8,'5.6y/3.10y/..12y/.14o/.14o//16p/16p//16p//')+steps('#4a2a78',100,26,'3524135213425315')+box('#3a8f84',-90,96,430,430)+steps('#2f7a70',200,26,'1212121212121212')+fill('#3d3560','M104 96h34l192 424H-90z')+line('#fff3d6',5,'M121 104v6m0 8v10m0 12v14m0 14v20m0 18v28m0 22v40')+line('#f28ab2',7,'M100 96-94 520M142 96l192 424'));

const fly = (x,y)=>sprite(x,y,5,'.oo3.oo/oyyo.oyyo/oyyohoyyo/.3oh3o/.oyohoyo/..o.h.o');
const BRICK = '7h/h5oh/ho3yoh/hoyoyoh/ho3yoh/h5oh/7h';
const CHICK = '.4r/6r/.ykyky/.3yoo/6y/.4b/.o..o';
const FOE = '..v..v/.vvvvvv/vvwvvwvv/vvkvvkvv/vvvvvvvv/v.vvvv.v/v.v..v.v';
const DUCKY = '..3y/.3yky/.4yoo/.3y/7y/8y/.6y';
const ducks = list([[40],[112],[184]],(x)=>sprite(x,72,6,DUCKY));
const target = (x,y)=>at(x,y,['#1a1d2b',PAPER].map((c,i)=>line(c,9-i*5,'M0-26a26 26 0 1 0 .1 0M0-38v24m0 52V14M-38 0h24m52 0H14')).join(''));
const rat = (x,y)=>at(x,y,slab('#fff3d6',-14,-13,32,24,11,5)+line('#8a7a55',3,'M8-12v9'));
const GAMES = {
  // One heart, and a butterfly on its way
  'games-1': video(NIGHTFALL,lives(2,0)+lives(132,4)+
  g('m-breathe',sprite(78,40,10,'3.rr/..rr3s/..5s/..skksk/..5s.y/.n4bn.y/.sbbybs.y/..4b.3h/..4b..h/..d..d/..d..d'))+g('m-breathe',sprite(176,90,10,'..3y/.5y/.ykyky.s/.yyooy.s/.5yhh/..o.o'))+
  b1(cam())+only2(cam(.2,1),g('m-float',fly(190,30)))+b3(cam(0,2,YOUNG,'m-shake'),in3(fly(144,52))),{still:3}),

  // Today somebody falls
  'games-2': video(ARENA,line('#8b7f99',15,'M-4 146v-6m26 6v-6m162 6v-6m24 6v-6m24 6v-6')+
  g('m-move',sprite(66,2,8,'.w12.w/.ww10.ww/..u10vu/..12v/.uvv3wvv3wvvu/.uvvwkwvvwkwvvu/.uvv3wvv3wvvu/.u12vu/.uv10kvu/.uvkwkkwwkkwkvu/..uv8kvu/3.u8vu'),go(0,-6,4,.45,126,100))+[52,202].map((x,i)=>wag(x,90,sprite(-18,-44,7,'.3o/oy3o/5r/.3o/..h/..h/..h'),30-i*60,.22,i*40-20)).join('')+
  b2(g('m-float',line(KIT[0],5,'M36 34V10l14 5m162 7V-2l14 5')+line(KIT[0],13,'M31 34v.1M207 22v.1')))+b3(box('#1d0c18',98,150,70,380),g('m-shake',sprite(108,176,7,'k.3k.k/7k/.5r/.wkwkw/..3k/..3k/.k3.k')))+
  b12(g('m-hop',sprite(108,101,7,'..3k/.5k/.6r/.ckckc.r/..3k/.5k/..k.k')))+b1(cam(.5))+only2(cam(.9,0,YOUNG,'m-tilt'))+b3(cam(0,.3))),

  // Somebody lives in there, and was asleep
  'games-3': video(MEADOW,
  b1(sprite(138,8,11,BRICK),sprite(138,-3,11,'.eg..ge'),line(PAPER,2,'M215 8q-15 16 0 36m0-36q-17 8-35 0m35 0-23 24'))+
  only2(g('m-shake-soft',sprite(138,0,11,BRICK)+box('#ffe9a0',158,20,37,37)))+b3(in3(sprite(108,-10,15,BRICK),box('#ffe9a0',138,20,45,45),sprite(124,2,11,'..3vw/.4v/.5w/.wkwkw/.5w/.wrrww'),g('m-float',sprite(80,24,9,'.y/3y/.o/.w/.w/3h'))))+
  b1(sprite(146,97,9,CHICK))+b2(g('m-hop',sprite(146,95,9,CHICK)))+b1(cam(.36,0,OLD))+b2(cam(0,.2,OLD)),{still:3}),

  // Nobody shoots at somebody who brings cake
  'games-4': video(place('#d9c7ea',INK,box('#cbb5e0',-90,150,430,400)+slab('#8e6bb8',-20,176,280,300,40,30)),
  slab('#3a3f5c',2,0,236,132,12,8)+box('#17173a',10,8,212,114,6)+
  b1(g('m-march',list([[34,18],[94,18],[154,18],[64,62],[124,62]],(x,y)=>sprite(x,y,5,FOE))))+
  b2(list([[24,22],[94,22],[164,22],[58,70],[130,70]],(x,y)=>g('m-type',sprite(x,y,5,FOE.replace('..v..v','v.v..v.v').replace('v.vvvv.v/v.v..v.v','.vvvvvv/.vv..vv')))))+
  b3(in3(list([[12,18],[152,18],[46,66],[118,66]],(x,y)=>sprite(x,y,5,'3p/pyp/3p/.g/.g'))))+
  at(12,112,hen()+leg(HEN[1],34,'M190 206q16 44-30 56')+b1(leg(HEN[0],34,'M46 206q-12 44 36 56'))+b2(wag(46,206,leg(HEN[0],34,'M0 0q-34-14-34-66'),-18,.3))+slab('#4a4f6e',78,244,86,36,16)+line(KIT[0],9,'M144 256v.1')+line(MINT,9,'M130 264v.1')+line(CREAM,5,'M98 252v16m-8-8h16'),{s:.88}),{still:2}),

  // From the shoulder. His whole shoulder
  'games-5': video(BOOTH,
  b12(g('m-march',ducks))+b3(ducks,in3(wag(104,84,line(OAK,5,'M0 0V-54')+fill(PAPER,'M-2-54h-42l6 12-6 12h42z'),16,.4,-8)))+
  steps('#4a90e0',126,26,'1212121212121212')+box('#4a90e0',-90,124,430,46)+table(168)+
  b1(g('m-move',target(76,112),go(96,-40,0,.13)))+only2(g('m-move',target(104,92),go(34,0,0,1.4)))+b3(target(134,88))+
  only2(slab('#fff3d6',118,186,112,44,12),fill(OAK,'M132 208l84-12v24z'),g('to2',slab('#b03a5b',196,190,18,36,6,5),go(-62,0,0,.7)))+
  cam(.36,0,OLD)+b1(g('m-shake',leg(OLD[0],18,'M80 236q24 8 36-6')+rat(122,226)))+b3(wag(56,238,leg(OLD[0],20,'M0 0H128')+rat(140,0),-13,1.1,4)),{still:3}),

  // It did nothing. He did it every single time
  'games-6': video(DEN,
  line('#4a4f6e',5,'M190 140l-20-28m24 28 26-24')+slab('#4a4f6e',146,140,104,90,12)+b12(box('#aab0c4',154,148,78,70,6),g('m-shake',line(PAPER,5,'M164 160h10m16-4h20m-40 20h24m14-2h14m-60 18h16m14 4h30m-46 12h20')))+b3(box('#f6cfe0',154,148,78,70,6),g('m-hop',sprite(172,160,7,CHICK)))+
  table(230)+slab('#e6e1d3',150,212,92,24)+
  at(-26,22,b1(ferret(.36,1,OLD))+only2(g('m-shake',ferret(.7,.5,OLD)))+b3(ferret(1,0,OLD),list([[56,60],[122,34],[172,118],[84,168],[150,176]],(x,y)=>cloud(x,y,21,14,7,.86,'#a7a3b5'))))+
  b12(at(100,190,slab('#8d93ab',-40,-28,80,62)+box('#f6cfe0',-28,-16,52,34,4)+sprite(-14,-14,4,CHICK)+line('#5b607c',4,'M-26 28v6m16-6v6m16-6v6m16-6v6'),{r:-8}),leg(OLD[0],24,'M34 236q6-30 28-36m98 40q0-34-20-44'))+
  only2(g('in2',list([[150,120,22],[184,96,28],[214,128,24],[222,74,16]],(x,y,r)=>cloud(x,y,r,r*.8,8,.88,'#d9d4de'))),g('m-type',at(196,52,both('#e8d9b6','M0 0q-26-26-22 2 6 10 22 2z').replace('240','0')+line('#8a6a48',5,'M0-2V8')))),{still:2}),

  // He has waited the whole race for this
  'games-7': video(RACE,
  sprite(148,118,5,'..6k/.k6bk/kb6wbk/10b/br6brb/10k/kk6.kk')+g('m-move',sprite(92,164,9,'..6k/.k6yk/ky6wyk/10y/yr6yry/10k/kk6.kk'),go(14,0,0,.7))+
  b1(sprite(4,2,13,'3w/..w/3w/..w/3w'),cam(.3))+only2(sprite(4,2,13,'3w/..w/3w/w/3w'),cam(.1))+
  b3(sprite(4,2,13,'.w/ww/.w/.w/3w'),in3(at(44,34,wag(196,230,leg(CAT[0],20,'M0 0q34 6 32-40-2-32 12-38'),-14,.6)+catBody+catHead(.5))),cam(0,0,YOUNG,'m-shake',true)),{still:3}),
};

// Up there, and down there

const sky = (wall,art='')=>place(wall,CREAM,line('#fff3d6b0',3,'M-20 24v.1M34 8v.1M66 46v.1M96 12v.1M150 34v.1M206 10v.1M240 52v.1M14 78v.1M214 98v.1M176 72v.1M254 120v.1')+line(CREAM,5,'M8 44v.1M126 58v.1M228 28v.1')+art);
const SEA = place('#0f4a5e',CREAM,fill('#15596f','M20-10h50l-80 530h-80zm110 0h70l40 530h-90z')+cloud(-10,250,60,50,9,.9,'#1c6a78')+cloud(258,244,50,60,9,.9,'#1c6a78')+hill(236,'#d9b77c')+hill(290,'#c49d60'));

const NIGHTSKY = sky('#232650',hill(196,'#2f3a6b')+hill(236,'#3b4a63')+hill(300,'#2f3d55'));
// One of the mob, looking wherever `turn` says: straight up is 0
const SNOUT = line(MEER[4],9,'M-15-8v.1M15-8v.1')+lit(MEER[0],even('0-36 6 0 7 8 10 14 10 8 10 32-10 32'),-14,0,.86,1)+line(MEER[3],11,'M-9-15l2 4m16-4-2 4')+line(INK,7,'M-1-33h2');
const lookout = (x,y,s,t,turn=46)=>{
  const follow=go(0,0,-turn,t,0,0);
  return at(x,y,lit(MEER[0],'M-17 0c-3-40 3-62 17-62S20-40 17 0z',-18,0,.8,1)+oval(MEER[2],-3,-22,8,20)+line(MEER[3],5,'M-9-40l6 8m10-8-6 8')+at(0,-62,g('to3',g('to2',SNOUT,follow),follow),{r:turn}),{s});
};
const cricket = line('#4f7a35',5,'M-12 6-22-12l-6 26m26-6-8-16-6 26')+line('#4f7a35',2.4,'M20-12q6-20 18-18')+leg('#86b552',18,'M-18 4 16-6')+eye(20,-8,4,.4,'#86b552','#4f7a35')+line(SHADE,3,'M20-27a17 17 0 1 0 .1 0');
const whale = lit(WHALE[0],'M330-4C230-16 92-6 80 84c-6 72 70 122 250 126z',84,10,.95)+fill(WHALE[1],'M80 96c50 32 160 30 250 10v104C160 206 84 160 80 96z')+line('#9fb4d2',4,'M128 142q72 18 202 8m-180 16q70 18 180 10')+mouth('M80 96q60 34 134 8',5)+look(136,196,66,12,.3,WHALE[0],'#24406a')+brows(136,196,46,-5,12,'#24406a')+
  at(72,88,g('m-shake-soft',line(OAK,10,'M0 34V66')+lit('#a9e4ef','M-24 28v-42q4-20 16-14 4 10 12 6 4 12 20 6v44q0 8-8 8h-32q-8 0-8-8z',-24,0,.8,1)+line(PAPER,5,'M-13-4v24')),{r:28})+line('#e6f7fb',6,'M62 34l-8-10m30 6 2-13M42 48l-12-5');
const RAINBOW = ['#b8456b','#e8953a',SUN,'#5fbf78','#4a90e0','#8a63d2'];

// A ray of light, with its luggage
const ray = fill(SUN,'M0-34l9 18 19-4-8 18 14 12-19 4-3 18-14-12-16 10V12l-18-6 16-12-6-18 18 7z')+eyes(-8,9,0,6,.2,SUN,'#c9971a')+mouth('M-5 10Q1 15 7 9',3)+line(WOOD,4,'M34 14V7h12v7')+slab('#b5793f',24,14,32,24,4,7);
const ARMS = ['M156 150q44 40 68 0','M152 156q28 74 74 70','M134 162q6 78 46 100'];
const mirror = (inner)=>at(240,0,inner,{sx:-1,sy:1});
const TWO = heart(90,66,.8)+heart(141,66,.8);
const resting = (lid)=>ARMS.map((d)=>arm(d)+mirror(arm(d))).join('')+octoHead(lid)+g('m-throb',TWO+heart(115,40,1.1));
const beard = (d)=>lit(PAPER,`M98 134Q120 154 142 134${d}`,98,0,.8,1)+mouth('M110 142q10-4 20 0',4);
const SCIENCE = {
  // The bus comes once a day
  'science-1': video(sky('#3a2a55',oval('#ffe9a8',214,34,26)),
  at(4,0,meerBody,{s:.8})+line('#8b8fa8',7,'M196 200V84')+slab('#3f7fd0',170,62,52,34)+box(PAPER,180,70,24,10,2)+line(INK,6,'M184 88v.1m16-.1v.1')+
  g('m-spin-slow',oval('#c98a30',120,336,168)+oval('#efb84f',120,336,160)+line('#dba03c',16,'M-10 280q70-30 130-14m10 144q70 12 116-50M40 430q30 20 70 20m40-240q30 6 50 30')+oval('#dba03c',70,216,16,10,-30)+oval('#dba03c',230,290,10,16,-20))+
  at(4,0,b1(meerHead(.16,false,6))+only2(meerHead(.5),beard('Q144 176 120 186Q96 176 98 134Z'))+b3(meerHead(.72),beard('Q160 220 184 300Q160 286 150 318Q134 292 118 322Q104 292 86 312Q84 290 60 296Q84 220 98 134Z'),line(SHADE,4,'M112 170q-6 70-20 114m36-114q4 70 16 116')),{s:.8}),{still:3}),

  // Two at work and one asleep. Eight slippers
  'science-2': video(SEA,
  b1(resting())+
  only2(g('m-move',at(20,6,['M100 150q-4 70-40 112','M112 156q8 64-8 120','M128 156q16 64 12 120','M142 150q28 60 42 104'].map((d)=>arm(d)).join('')+octoHead(.2,'M108 148q12-6 24 2')+g('m-throb',TWO)+heart(115,40,1.1,'#a99bb8')+line('#5b4a70',3,'M105 36q4 4 7 0m5 0q4 4 7 0')+g('m-zed',line(PAPER,4,'M138 10h12l-12 12h12')),{r:-8}),go(0,-12,0,.8)),line('#a9dbe6',4,'M44 150a6 6 0 1 0 .1 0M30 116a4 4 0 1 0 .1 0M212 196a7 7 0 1 0 .1 0'))+
  b3(at(0,34,resting(.7)),list([[226,188],[228,264],[184,298]],(x,y)=>{const s=fill('#efb347',`M${x-18} ${y+12}Q${x-20} ${y-12} ${x} ${y-12}Q${x+22} ${y-10} ${x+24} ${y+12}Z`)+line(PAPER,5,`M${x-12} ${y-6}Q${x} ${y-14} ${x+12} ${y-6}`);return s+mirror(s);})),{still:3}),

  // It packed light
  'science-3': video(sky('#1c2350'),
  b1(star(172,60,84,'#ffe9a8',''),eyes(160,184,56,8,.4,'#ffe9a8','#c9971a'),mouth('M165 76q7-6 14 0',4),g('m-hop',oval('#7cc3e8',188,76,4,7)),g('m-float',at(76,160,ray,{s:1.2})))+
  only2(g('m-spin-slow',oval('#2f7fb8',60,214,56)+oval('#58b07a',44,190,26,18)+oval('#58b07a',82,236,22,16)),leg('#8fc26a',15,'M34 156h30q16-2 16-26 0-18 12-18'),leg('#8fc26a',9,'M36 160v10m22-10v10m-24-16q-16-2-20-14'),line(INK,4,'M90 110v.1'),g('m-move',at(170,70,ray),go(-30,16,0,1.4)))+
  b3(box(MEER[0],-90,-4,430,540),oval(MEER[3],120,130,150,126),oval('#fbf3df',120,130,112,92),oval(INK,120,130,84,88),oval('#2c3472',120,138,74,74),line(CREAM,5,'M84 170v.1M150 184v.1M170 130v.1M110 196v.1M74 128v.1'),oval(PAPER,88,92,20,22),fill(MEER[3],'M-30 90q150-98 300 0V-4H-30z'),line(MEER[4],9,'M-6 104q126-122 252 0'),g('m-move',at(150,146,ray,{s:1.1}),go(-8,4,0,1))),{still:3}),

  // The only sound in the whole galaxy: a cricket
  'science-4': video(sky('#1d2a4f',oval('#8fb8d8',214,250,60)+oval('#a9cbe2',208,244,48)),
  at(-8,46,torso(PAPER,88,158)+oval(SHADE,120,92,84,82)+oval(PAPER,117,90,80,78)+oval('#34406f',117,92,68,66)+
  b1(at(33,14,meerHead(undefined,true),{s:.7}))+only2(g('m-throb',at(33,14,meerHead(1)+oval(MEER[2],84,132,22,18)+oval(MEER[2],156,132,22,18)+oval(INK,120,146,5,4),{s:.7})))+
  b3(at(33,14,g('m-shake',meerHead(.9)+oval(INK,120,142,28,34)+oval('#e07a94',120,162,18,12)),{s:.7}),line('#fff2',10,'M148 144q-6-32 2-52m11 47q5-29 16-39'))+
  line('#fffb',7,'M64 70Q74 44 98 34')+slab('#c3cbd9',86,194,66,40,8)+line(MINT,9,'M100 210v.1')+line(SUN,9,'M118 210v.1')+line('#b8456b',9,'M134 210v.1'))+
  b3(in3(bubble(166,32,58,'')),at(42,44,g('m-move',cricket,go(14,18,24,2.4)))),{punch:3,still:3}),

  // It never blinks. It is the only one up there who is awake
  'science-5': video(NIGHTSKY,
  g('m-across',at(120,36,line('#fff6',4,'M30 0H74')+slab('#4a6fd0',-46,-13,26,26,3,6)+slab('#4a6fd0',20,-13,26,26,3,6)+oval(PAPER,0,0,19)+eye(-7,-1,8)+eye(8,-1,8)),'--from:150px;--to:-170px')+
  lookout(188,206,.94,.5)+lookout(136,198,1.2,.8)+lookout(82,206,1.02,.6)+g('to3',lookout(108,242,.78,.9),go(0,0,-84,.7,94,242)),{still:2}),

  // Officer, he was hungry
  'science-6': video(SEA,
  b12(fill('#0c3a4b','M330-10C230-20 96 0 84 84c-6 66 76 112 246 116z'))+only2(g('m-blink',oval('#ffe9a0',144,78,11,13)+oval('#ffe9a0',204,78,11,13)))+
  b3(whale)+
  at(-34,126,['M96 150q-26 46-66 40','M112 158q-8 62-42 68','M132 158q8 62 40 72'].map((d)=>arm(d)).join('')+b1(octoHead(0))+only2(g('m-shake',octoHead(0,'M108 150q6-6 12 0t12 0')))+b3(octoHead(.6))+line(KIT[0],13,'M54 104c-8-122 140-122 132 0')+box(KIT[0],40,88,26,48,11)+box('#c79a1f',174,88,26,48,11),{s:.6})+
  b12(g('m-pulse',line('#a9dbe6',5,'M104 148q14 16 0 34m16-46q24 28 0 58'))),{still:3}),

  // He had brought the rain in, too
  'science-7': video(place('#f7dc8c',INK,box('#fff3c8',34,-4,172,150,6)+box('#bfe3e6',44,6,152,130)+oval('#fff3c8',74,34,20)+line('#fff3c8',9,'M120 0V140M40 74H200')),
  b1(at(0,40,meerBody+meerHead(.55)),g('m-float',cloud(120,26,66,26,11,.93,'#a9b4cc')),g('m-drift',line('#5b9bd8',5,'M80 54v12m24-8v12m32-14v12m24-14v12M92 78v12m56-10v12')))+table(214)+
  b2(lit(PAPER,'M6 226h190l28 66H-26z',-26,0,.94,1),fill('#fff8d890','M60 34l22-8 74 34-16 90h-40z'))+
  b3(RAINBOW.map((c,i)=>line(c,10,`M${100+i*9} 152A${66+i*9} ${66+i*9} 0 0 1 ${34-i*4} ${218+i*9}H-6`)).join(''))+
  b2(leg(MEER[1],34,'M250 236q-24-86-100-128'),fill('#fffa','M84 52h72l-8 100H92z'),fill('#7cc3e8c0','M87 80h66l-5 72H92z'),line(PAPER,5,'M94 60l5 80'),line(MEER[3],10,'M144 92h18m-20 15h20m-20 15h18'))+
  b3(in3(g('m-move',at(92,236,lookout(0,0,.8,.6,20),{r:-28}),go(-22,14,-14,.7,92,236)))),{still:3}),
};

const ROOM = place('#f0dfae',INK,box('#e3cc8c',-90,128,430,130)+line('#cbb06a',6,'M-90 128H330')+table(236));
const HOME = place('#cfe0c4',INK,box('#b7ceab',-90,20,430,400)+line('#a5bf98',8,'M20 20V230M-30 20V230M70 20V230'));
// A sign that is not going to be on the test. It has feelings
const that = (x,y,s,face)=>at(x,y,line(SUN,11,'M-20 40Q0 52 0 24v-48q0-28 20-16')+oval(SUN,0,0,23)+face,{s});
// The picture of the group: who sits in front, who does not, and Marcos
const everyone = (lid)=>list([[-90,0,'#5b8f6e',beaver(lid)],[120,0,'#c98a4b',hog(lid)],[-90,134,'#e0c98a',lemurBody+lemurHead(lid)],[120,134,'#3a6f9c',marcos(lid)]],(x,y,c,who)=>box(c,x,y,210,400)+at(x<0?-24:98,y,who,{s:.7}));
const says = (c,x,y,w,inner)=>slab(c,x,y,w,52,20)+at(x,y,inner);
const TAIL = ringed('M176 262q38-32 32-134 0-20 14-36 20-22 4-44-20-18-38 8');
// Friday, and the door is on the left
const lean = (x,y,s,who)=>g('to3',g('to2',at(x,y,who,{s}),go(0,0,-14,.7,x+120*s,300)),go(0,0,-26,.7,x+120*s,300));
const PEN = line('#efb347',8,'M164 60l44-30')+line(INK,7,'M210 29l2-1.5');
const BAG = line('#7f2140',9,'M-22-58q2-26 22-26t22 26')+slab('#b8456b',-66,-64,132,134,40,16)+slab('#d0607f',-44,-2,84,56,14)+line(CREAM,5,'M-50-26h84m-60 44h44');

const SCHOOL = {
  // Not on the test, they said
  'school-1': video(ROOM,
  b1(slab(WOOD,-20,6,208,156,6),box('#2f6b5b',-10,16,180,130,3),that(52,82,1.1,eyes(-8,8,-2,5,0)+mouth('M-7 12q7-6 14 0',3)),g('m-pulse',line(CREAM,9,'M12 40l82 84m0-84-82 84')),at(86,36,stork(undefined,true)))+
  b2(TAIL,at(-12,0,lemurBody))+only2(at(-12,0,lemurHead(.2)),slab(PAPER,38,160,142,116,4),line(SHADE,6,'M56 184h94m-94 22h94m-94 22h64'))+
  b3(at(-12,0,lemurHead(.62,'M108 138h24')),slab(PAPER,34,152,150,128,4),line(INK,7,'M54 184l10-8v32m16-2v.1'),in3(that(124,212,.95,eyes(-8,8,-2,5,.4)+mouth('M-9 9q9 9 18 0',3))))+
  b2(oval(LEMUR[2],40,226,13,16),oval(LEMUR[2],178,226,13,16)),{still:3}),

  // The teacher is in the group, and she is typing
  'school-2': video(place('#2c2450',CREAM,''),
  b1(everyone(1))+b2(everyone(0))+
  b2(says(MINT,64,106,112,box(CREAM,22,9,30,32,4)+line('#c98a2b',3,'M29 9v32m8-21h10M37 30h10')+line(CREAM,7,'M72 18q2-10 12-8 12 6 0 16v2m-2 10v.1')))+
  b3(list([[-12,4,'#c96f86',96],[136,22,'#e8953a',104],[20,58,'#4a90e0',110],[130,156,'#6fae5a',96]],(x,y,c,w)=>g('in3',says(c,x,y,w,line(CREAM,8,`M22 14v12M22 36v.1M40 14v12M40 36v.1M58 25h${w-84}`)))),in3(oval(MINT,44,252,34),oval(PAPER,44,250,24),at(44,250,fill(BILL[0],'M-6-4-50 8h44z')+eyes(-4,11,-4,5,.3,PAPER,'#aab4c4')+glasses(-4,11,-4,8,'#9c3360')+fill('#2f3350','M-8-20q8-18 12-4 10-12 10 6z')),says(PAPER,78,226,92,g('m-type',line(INK,9,'M26 26v.1M44 26v.1M62 26v.1'))))),{still:2}),

  // The books that he has not opened are holding the bowl
  'school-3': video(place('#a9d6dc',INK,table(206)),
  b1(list([[20,150,'#c96f86'],[30,124,GRAPE],[16,98,'#e8953a'],[34,72,'#3f9c8f']],(x,y,c)=>slab(c,x,y,190,26,4)))+
  only2(slab(PAPER,44,-4,152,210,4),line('#3f9c5f',8,'M66 30l8 10 16-20M66 70l8 10 16-20m60 0 8 10 16-20'),star(158,24,22,SUN))+
  b3(at(-60,-66,lemurHead(.34,'M106 142q14-8 28 0'),{s:1.5}))+
  oval('#e6f7fb70',120,118,92,88)+fill('#6fc0d890','M30 100h180c8 60-30 106-90 106s-98-46-90-106z')+fill('#f0d9a0','M54 178q66-14 132 0-26 28-66 28t-66-28z')+
  b12(at(30,24,marcos(.5,true),{s:.8}))+b3(at(58,96,g('m-shake',marcos(0)),{s:.54}))+
  line('#fffc',8,'M48 92q8-34 36-48')+line(PAPER,7,'M62 40q58 14 116 0'),{still:3}),

  // The wall got a nine, too
  'school-4': video(HOME,
  b12(box('#33434d',126,0,210,520))+b3(box('#f0dfae',126,0,210,520),at(122,66,lemurBody+lemurHead(.1),{s:.62}),lit('#7cc3e8','M126 88l30 10v30l-30 10z',126,0,.7,1),slab(PAPER,170,176,44,54,4),line(INK,3,'M178 190h20m-20 12h20m-20 12h10'),box(OAK,126,300,210,220))+
  box('#c07a55',112,0,14,520)+line('#8f5438',4,'M112 30h14m-14 40h14m-14 40h14m-14 40h14m-14 40h14m-14 40h14')+box(WOOD,-90,-10,430,14)+
  b12(at(-38,44,beaver(),{s:.74}))+b3(at(-34,44,beaver(.1,true),{s:.74,r:3}),leg(BEAV[0],22,'M66 206q26 8 34-26'))+
  b1(slab('#3f7fd0',-4,188,106,74,5),box(PAPER,2,194,88,60),line('#a9b4cc',4,'M12 208h30m-30 12h30m-30 12h24m18-24h26m-26 12h26m-26 12h20m-26-38v60'))+only2(g('m-type',slab('#3f7fd0',14,196,72,66,5)),line(PAPER,6,'M2 190l-8-8m106 8 8-8m-58 0v-10')),{still:3}),

  // It has been behind her ear since September
  'school-5': video(ROOM,
  clock(26,30,26,'L12 4')+
  b1(at(4,74,TAIL),lemurBody,lemurHead(.1),PEN)+
  only2(at(0,34,lemurBody),at(0,24,g('m-shake',both(PAPER,'M70 116c-24-20-46-24-50-10-2 20 22 36 48 30z')+PEN+at(120,120,BAG,{r:180}))))+
  b3(ball(28,238,22),mug(214,250,{s:.9}),toyDuck(196,190,.9),g('m-tilt',ringed('M120 150q-36-60 8-78 36-16 22-56')+line('#efb347',8,'M122 36L178 0')+line(INK,7,'M180-2l2-1')),at(120,176,BAG)),{still:3}),

  // In charge of the bell: somebody who loves his job
  'school-6': video(place('#c5e3d2',INK,box('#acd3bf',-90,128,430,200)+table(262)),
  box(WOOD,46,-8,12,30)+lit('#e8b23a','M52 12a42 42 0 0 1 0 84 42 42 0 0 1 0-84z',24,24)+oval('#f6d777',46,48,24)+oval('#9a6a1c',50,53,11)+
  b1(at(142,62,pecker(),{s:1.9}))+only2(g('m-shake-soft',at(158,62,pecker(26),{s:1.9})))+b3(line('#b8456b',5,'M84 84l-8 28'),at(158,62,pecker(-14),{s:1.9}),box(WOOD,36,138,84,8,3),mug(72,138,{s:.86}))+
  lean(120,150,.5,hog(0))+lean(18,158,.52,beaver(0))+lean(56,172,.6,lemurBody+lemurHead(0)),{still:3}),

  // That foot is his
  'school-7': video(ROOM,
  b12(slab('#2f6b5b',-20,4,290,130,4),fan(120,236,220))+b1(peacock(0),g('m-type',slab(PAPER,26,170,70,90,3)+slab(PAPER,16,178,70,90,3)+leg(PEA[0],30,'M88 262q-28 14-38-16')))+
  only2(at(-20,0,peacock(.6)),at(172,150,slab(PAPER,-38,-50,76,96,3)+star(30,-44,24,SUN)+star(-34,30,15,SUN),{r:8}),leg(PEA[0],30,'M140 262q36 8 36-36'))+
  b3(TAIL,lemurBody,lemurHead(.6,'M108 138h24'),lit(PAPER,'M64 170l28-10 28 12q4 18 20 12 8 12 20 2l16 18-8 28 10 26-32-6-34 12-42-10 6-30-18-24z',64,160,.92),line(SHADE,4,'M76 196l22 12-8 32m38-26 28 8'),line('#8a7a55',7,'M118 250v-42m0 18-16-18m16 18 16-18')),{still:3}),
};

export const PLAY = {...PETS,...FOOTBALL,...GAMES,...SCIENCE,...SCHOOL};

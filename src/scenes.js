// Every drawing in the feed, as plain SVG on a 240 x 240 board.
// Movement lives in the stylesheet (classes that start with "m-").

const INK = '#1c1a27';
const CREAM = '#fff4dc';
const shadow = '<ellipse cx="120" cy="226" rx="64" ry="8" fill="#000" opacity=".16"/>';

const pixels = (rows, size, x0, y0, fill) =>
  rows
    .flatMap((row, y) => [...row].map((c, x) => (c === '#' ? `<rect x="${x0 + x * size}" y="${y0 + y * size}" width="${size + 0.5}" height="${size + 0.5}" fill="${fill}"/>` : '')))
    .join('');

const spikes = (n, inner, outer, cx, cy) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const a = (Math.PI * i) / n;
    return `${(cx + r * Math.sin(a)).toFixed(1)},${(cy - r * Math.cos(a)).toFixed(1)}`;
  }).join(' ');

const star = (x, y, r, cls = 'm-twinkle') =>
  `<path class="${cls}" style="animation-delay:${((x * 7 + y) % 13) / 10}s" d="M${x} ${y - r}q${r * 0.18} ${r * 0.82} ${r} ${r}q${-r * 0.82} ${r * 0.18} ${-r} ${r}q${-r * 0.18} ${-r * 0.82} ${-r} ${-r}q${r * 0.82} ${-r * 0.18} ${r} ${-r}z" fill="${CREAM}"/>`;

const capsule = (x, y, turn, a, b, delay = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${turn})"><g class="m-hop" style="animation-delay:${delay}s"><rect x="-19" y="-9" width="20" height="18" rx="9" fill="${a}"/><rect x="-1" y="-9" width="20" height="18" rx="9" fill="${b}"/><rect x="-6" y="-9" width="12" height="18" fill="${a}"/><rect x="0" y="-9" width="8" height="18" fill="${b}"/></g></g>`;

const SCENES = {
  dog: `${shadow}<g class="m-breathe"><path d="M62 222c-4-58 18-92 58-92s62 34 58 92z" fill="#d9a066"/><path d="M94 222c-2-34 8-50 26-50s28 16 26 50z" fill="${CREAM}"/><g class="m-tilt"><rect x="64" y="44" width="112" height="108" rx="52" fill="#d9a066"/><path class="m-ear-l" d="M76 60c-30-6-48 20-42 62 2 15 21 17 29 2l19-46z" fill="#7a4a2b"/><path class="m-ear-r" d="M164 60c30-6 48 20 42 62-2 15-21 17-29 2l-19-46z" fill="#7a4a2b"/><ellipse cx="120" cy="121" rx="36" ry="27" fill="${CREAM}"/><path class="m-lick" d="M110 132h20v17a10 10 0 0 1-20 0z" fill="#f08fa0"/><path d="M102 128q9 9 18 0q9 9 18 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><ellipse cx="120" cy="108" rx="14" ry="10" fill="${INK}"/><g class="m-blink" fill="${INK}"><circle cx="95" cy="90" r="7.5"/><circle cx="145" cy="90" r="7.5"/></g></g></g>`,

  cat: `${shadow}<path class="m-swish" d="M168 208c44 2 52-34 34-62" fill="none" stroke="#4b4a63" stroke-width="18" stroke-linecap="round"/><path d="M66 222c-4-54 18-84 54-84s58 30 54 84z" fill="#4b4a63"/><path d="M62 104l2-62 34 26h44l34-26 2 62c0 34-26 54-58 54s-58-20-58-54z" fill="#5e5c7b"/><path d="M72 60l2 26 16-12zM168 60l-2 26-16-12z" fill="#f3a6a0"/><g><ellipse cx="96" cy="104" rx="15" ry="16" fill="#ffd84d"/><ellipse cx="144" cy="104" rx="15" ry="16" fill="#ffd84d"/><g class="m-look" fill="${INK}"><ellipse cx="96" cy="104" rx="5" ry="13"/><ellipse cx="144" cy="104" rx="5" ry="13"/></g></g><path d="M113 126h14l-7 8z" fill="#f3a6a0"/><path d="M104 140q8 6 16-3q8 9 16 3" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M58 122l-26-6M58 132l-26 4M182 122l26-6M182 132l26 4" stroke="${CREAM}" stroke-width="3" stroke-linecap="round"/>`,

  ball: `<g stroke="${CREAM}" stroke-width="3" opacity=".45" fill="none"><path d="M20 40h200v176M20 40v176"/><path d="M52 40v176M84 40v176M116 40v176M148 40v176M180 40v176M20 72h200M20 104h200M20 136h200M20 168h200"/></g>${shadow}<g class="m-bounce"><g class="m-spin"><circle cx="120" cy="164" r="52" fill="#fff"/><g fill="${INK}"><path d="M120 142l21 15-8 25h-26l-8-25z"/><path d="M120 112l14 5-14 10-14-10zM169 146l3 17-10 8-7-14zM71 146l-3 17 10 8 7-14zM150 206l-15 8-3-12 13-10zM90 206l15 8 3-12-13-10z"/></g><g stroke="${INK}" stroke-width="4"><path d="M120 142v-16M141 157l15-5M133 182l9 13M107 182l-9 13M99 157l-15-5"/></g></g></g>`,

  cup: `<g fill="none" stroke="${CREAM}" stroke-width="8" stroke-linecap="round" opacity=".85"><path class="m-steam" d="M92 88q-12-14 0-28t0-28"/><path class="m-steam" style="animation-delay:.5s" d="M122 88q-12-14 0-28t0-28"/><path class="m-steam" style="animation-delay:1s" d="M152 88q-12-14 0-28t0-28"/></g>${shadow}<path d="M176 126h14a26 26 0 0 1 0 52h-18" fill="none" stroke="#fff" stroke-width="13"/><path d="M58 104h126l-8 88a28 28 0 0 1-28 26H94a28 28 0 0 1-28-26z" fill="#fff"/><path d="M62 112h118l-2 22H64z" fill="#2fa79b"/><path d="M98 152c20-14 40-8 46 8c-18 14-38 10-46-8z" fill="#2fa79b"/><path d="M100 154q20 2 40 7" stroke="#fff" stroke-width="3" fill="none"/>`,

  pan: `${shadow}<g class="m-flip"><ellipse cx="102" cy="120" rx="54" ry="19" fill="#e8a81c"/><ellipse cx="102" cy="113" rx="54" ry="19" fill="#ffd84d"/><ellipse cx="88" cy="110" rx="9" ry="3.4" fill="#e8a81c"/><ellipse cx="118" cy="117" rx="12" ry="4" fill="#e8a81c"/></g><path d="M158 170l64-22" stroke="#7a4a2b" stroke-width="15" stroke-linecap="round"/><path d="M30 156h144c0 36-26 54-72 54s-72-18-72-54z" fill="#2c2a3a"/><ellipse cx="102" cy="156" rx="72" ry="14" fill="#45425a"/>`,

  plate: `${shadow}<g class="m-sway"><circle cx="120" cy="136" r="78" fill="#fff"/><circle cx="120" cy="136" r="55" fill="#e9e6f2"/><path d="M84 144c0-24 20-38 42-34c22 4 34 22 28 42s-70 18-70-8z" fill="#e0a23c"/><circle cx="104" cy="126" r="14" fill="#4fa565"/><circle cx="118" cy="116" r="11" fill="#6cc07f"/><circle cx="142" cy="148" r="13" fill="#7d5bbe"/></g><g fill="#c9cbd6"><path d="M22 74h7v36h5v-36h7v36h5v-36h7v46c0 9-5 13-10 15v84h-12v-84c-5-2-9-6-9-15z" transform="translate(-10 0)"/><path d="M212 70c14 14 18 44 14 74h-8v75h-12v-149z"/></g>`,

  invader: `<g opacity=".5">${pixels(['#....#....#....#..'], 12, 14, 24, CREAM)}</g><g class="m-march">${pixels(['..#.....#..', '...#...#...', '..#######..', '.##.###.##.', '###########', '#.#######.#', '#.#.....#.#', '...##.##...'], 14, 43, 58, '#7cf2c8')}</g><g class="m-shot">${pixels(['#', '#'], 8, 116, 184, CREAM)}</g><g class="m-ship">${pixels(['....#....', '.#######.', '#########'], 9, 80, 200, '#ffd84d')}</g>`,

  planet: `${star(40, 50, 13)}${star(204, 62, 10)}${star(52, 188, 9)}${star(196, 200, 14)}${star(120, 22, 8)}<g class="m-float"><path d="M34 158c-16-16 50-64 100-86s92-22 86-4" fill="none" stroke="#f3a6a0" stroke-width="11" opacity=".55"/><circle cx="120" cy="122" r="56" fill="#f2b84b"/><path d="M67 104c30 8 74 4 104-6l4 16c-34 12-80 14-111 6zM74 154c28 6 62 2 92-10l-10 18c-22 8-50 8-68 4z" fill="#d98e2b"/><path d="M34 158c10 14 74-4 124-34s72-52 62-60" fill="none" stroke="#f3a6a0" stroke-width="11" stroke-linecap="round"/></g><g class="m-orbit"><circle cx="120" cy="26" r="10" fill="${CREAM}"/></g>`,

  octopus: `<g fill="none" stroke="#c98bd6" stroke-width="19" stroke-linecap="round"><path class="m-wig" d="M76 146c-26 14-30 44-50 50"/><path class="m-wig" style="animation-delay:.2s" d="M94 158c-14 24-10 46-26 60"/><path class="m-wig" style="animation-delay:.4s" d="M120 162c0 24 8 40 0 60"/><path class="m-wig" style="animation-delay:.6s" d="M146 158c14 24 10 46 26 60"/><path class="m-wig" style="animation-delay:.8s" d="M164 146c26 14 30 44 50 50"/></g><g class="m-breathe"><path d="M54 112c0-46 28-80 66-80s66 34 66 80c0 38-24 60-66 60s-66-22-66-60z" fill="#dba3e6"/><g class="m-blink"><circle cx="98" cy="112" r="14" fill="#fff"/><circle cx="142" cy="112" r="14" fill="#fff"/><circle cx="101" cy="114" r="7" fill="${INK}"/><circle cx="139" cy="114" r="7" fill="${INK}"/></g><path d="M108 138q12 10 24 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><g fill="#c98bd6"><circle cx="92" cy="66" r="7"/><circle cx="112" cy="52" r="5"/><circle cx="150" cy="72" r="6"/></g></g>`,

  sun: `<g class="m-spin-slow"><polygon points="${spikes(12, 66, 96, 120, 112)}" fill="#ffd84d"/></g><circle cx="120" cy="112" r="55" fill="#ffb91f"/><g class="m-blink" fill="${INK}"><circle cx="102" cy="106" r="6"/><circle cx="138" cy="106" r="6"/></g><path d="M104 124q16 14 32 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><g class="m-drift"><path d="M34 210a22 22 0 0 1 6-42a32 32 0 0 1 60-8a26 26 0 0 1 36 24a14 14 0 0 1-2 26z" fill="#fff"/></g>`,

  bell: `<g fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" opacity=".6"><path class="m-pulse" d="M40 78q-18 34 0 68"/><path class="m-pulse" d="M200 78q18 34 0 68"/></g>${shadow}<g class="m-ring"><path d="M120 34a12 12 0 0 1 12 12c30 6 46 30 46 62 0 38 8 52 20 62H42c12-10 20-24 20-62 0-32 16-56 46-62a12 12 0 0 1 12-12z" fill="#ffc83d"/><path d="M62 108c0-32 16-56 46-62c-14 14-18 36-18 62c0 38-2 52-10 62H42c12-10 20-24 20-62z" fill="#e8a81c"/><rect x="34" y="166" width="172" height="17" rx="8.5" fill="${INK}"/><circle cx="120" cy="196" r="15" fill="${INK}"/></g>`,

  chat: `<g class="m-pop"><path d="M34 44h118a18 18 0 0 1 18 18v28a18 18 0 0 1-18 18H70l-24 20v-20H34a18 18 0 0 1-18-18V62a18 18 0 0 1 18-18z" fill="#fff"/><path d="M40 68h96M40 86h60" stroke="#b9bccb" stroke-width="9" stroke-linecap="round"/></g><g class="m-pop" style="animation-delay:.45s"><path d="M96 122h112a18 18 0 0 1 18 18v26a18 18 0 0 1-18 18h-6v20l-24-20H96a18 18 0 0 1-18-18v-26a18 18 0 0 1 18-18z" fill="${INK}"/><g fill="${CREAM}"><circle class="m-type" cx="126" cy="153" r="8"/><circle class="m-type" style="animation-delay:.2s" cx="152" cy="153" r="8"/><circle class="m-type" style="animation-delay:.4s" cx="178" cy="153" r="8"/></g></g>`,

  dumbbell: `${shadow}<g class="m-lift"><rect x="60" y="126" width="120" height="17" rx="8" fill="#c9cbd6"/><g fill="#2c2a3a"><rect x="36" y="84" width="28" height="101" rx="11"/><rect x="176" y="84" width="28" height="101" rx="11"/></g><g fill="#45425a"><rect x="16" y="101" width="23" height="67" rx="9"/><rect x="201" y="101" width="23" height="67" rx="9"/></g><path d="M43 98v40M183 98v40" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/></g><g class="m-pulse" stroke="${INK}" stroke-width="7" stroke-linecap="round" opacity=".55"><path d="M52 60l-10-20M120 52V28M188 60l10-20"/></g>`,

  moon: `${star(46, 60, 11)}${star(196, 46, 14)}${star(204, 168, 10)}${star(36, 164, 8)}<g class="m-float"><path d="M150 50a76 76 0 1 0 34 124a62 62 0 0 1-34-124z" fill="#ffe9a8"/><path d="M88 128q9 8 18 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M92 156q12 8 22-2" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g><g fill="none" stroke="${CREAM}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"><path class="m-zed" d="M152 122h18l-18 20h18"/><path class="m-zed" style="animation-delay:.7s" d="M176 84h24l-24 26h24"/></g>`,

  mirror: `${shadow}<path d="M96 206h48l10 16H86z" fill="#7a4a2b"/><rect x="113" y="188" width="14" height="24" fill="#7a4a2b"/><ellipse cx="120" cy="110" rx="70" ry="88" fill="#b8763f"/><ellipse cx="120" cy="110" rx="57" ry="75" fill="#bfe3ee"/><clipPath id="glass"><ellipse cx="120" cy="110" rx="57" ry="75"/></clipPath><g clip-path="url(#glass)"><path class="m-gleam" d="M40 190L110 20h26L66 190zM84 190L154 20h10L94 190z" fill="#fff" opacity=".6"/></g><path d="M104 92a17 17 0 1 1 24 16c-6 3-8 7-8 14" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><circle cx="120" cy="142" r="7" fill="${INK}"/>`,

  alarm: `<g class="m-shake">${shadow}<path d="M76 196l-18 24M164 196l18 24" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M46 88a30 30 0 0 1 44-40zM194 88a30 30 0 0 0-44-40z" fill="#3d6be0"/><circle cx="120" cy="130" r="77" fill="#3d6be0"/><circle cx="120" cy="130" r="59" fill="#fff"/><path d="M120 82v9M120 169v9M72 130h9M159 130h9" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><g stroke="${INK}" stroke-linecap="round"><path d="M120 130l22 32" stroke-width="9"/><path d="M120 130V92" stroke-width="7"/></g><circle cx="120" cy="130" r="7" fill="${INK}"/></g><g class="m-pulse" stroke="${CREAM}" stroke-width="7" stroke-linecap="round"><path d="M30 44L18 30M210 44l12-14M120 32V16"/></g>`,

  pills: `${shadow}<g class="m-shake-soft"><path d="M78 98h84a14 14 0 0 1 14 14v92a18 18 0 0 1-18 18H82a18 18 0 0 1-18-18v-92a14 14 0 0 1 14-14z" fill="#f5d90a"/><path d="M64 130h112v56H64z" fill="${INK}"/><path d="M126 138l-24 26h16l-6 18 26-28h-16z" fill="#f5d90a"/><rect x="70" y="72" width="100" height="30" rx="8" fill="#fff"/><path d="M84 78v18M98 78v18M112 78v18M126 78v18M140 78v18M154 78v18" stroke="#c9cbd6" stroke-width="5" stroke-linecap="round"/></g>${capsule(60, 48, -24, '#fff', '#2fa79b')}${capsule(124, 34, 18, '#fff', '#3d6be0', 0.25)}${capsule(186, 52, 40, '#fff', '#2fa79b', 0.5)}`,

  cream: `${shadow}<g class="m-tilt"><path d="M88 70h64l14 140H74z" fill="#fff"/><path d="M74 210h92v10a6 6 0 0 1-6 6H80a6 6 0 0 1-6-6z" fill="#8a3b4b"/><rect x="94" y="46" width="52" height="28" rx="6" fill="#8a3b4b"/><path d="M84 112h72l6 56H78z" fill="#f3a6a0"/><circle cx="120" cy="140" r="16" fill="#fff"/></g><g fill="#fff"><circle class="m-hop" cx="44" cy="96" r="12"/><circle class="m-hop" style="animation-delay:.3s" cx="196" cy="80" r="15"/><circle class="m-hop" style="animation-delay:.6s" cx="206" cy="150" r="9"/><circle class="m-hop" style="animation-delay:.8s" cx="34" cy="160" r="8"/></g>`,

  face: `${shadow}<g class="m-breathe"><path d="M50 96c0-46 30-70 70-70s70 24 70 70l-6 20H56z" fill="#5a3a2e"/><rect x="58" y="56" width="124" height="150" rx="60" fill="#e8b48c"/><path d="M58 104c4-34 26-44 62-46c36 2 58 12 62 46c-10-22-30-28-62-28s-52 6-62 28z" fill="#5a3a2e"/><g class="m-blink" fill="${INK}"><ellipse cx="96" cy="122" rx="7" ry="9"/><ellipse cx="144" cy="122" rx="7" ry="9"/></g><path d="M106 166q14 9 28 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M120 128l-6 18h10" fill="none" stroke="#c98a62" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><g class="m-throb"><circle cx="154" cy="152" r="9" fill="#f08fa0"/><circle cx="154" cy="150" r="4" fill="#fff"/></g></g>`,

  brain: `${shadow}<g class="m-breathe"><path d="M118 60c-14-22-50-16-54 10c-24 2-34 28-20 46c-14 18-2 44 20 46c4 28 40 34 54 14z" fill="#f3a6a0"/><path d="M122 60c14-22 50-16 54 10c24 2 34 28 20 46c14 18 2 44-20 46c-4 28-40 34-54 14z" fill="#ec8f8f"/><g fill="none" stroke="#b85a66" stroke-width="6" stroke-linecap="round"><path d="M66 74c14 0 20 10 18 22M46 118c14-6 26 0 30 12M68 160c0-14 10-20 22-18M118 96c-12-2-18 6-18 14M174 74c-14 0-20 10-18 22M194 118c-14-6-26 0-30 12M172 160c0-14-10-20-22-18M122 126c12-2 18 6 18 14"/></g></g><g class="m-pulse" stroke="${CREAM}" stroke-width="7" stroke-linecap="round"><path d="M120 34V14M62 42L50 26M178 42l12-16"/></g>`,
};

// Small stickers that show which hooks a post uses, harmful or not.
const STICKERS = {
  wait: `<circle cx="50" cy="50" r="40" fill="${INK}"/><circle cx="50" cy="50" r="28" fill="none" stroke="#fff" stroke-width="8" opacity=".25"/><g transform="rotate(-90 50 50)"><circle class="m-count" cx="50" cy="50" r="28" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="176"/></g><path d="M50 36v16l10 7" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  promise: `<polygon class="m-spin-slow" points="${spikes(14, 36, 47, 50, 50)}" fill="#ffe14d"/><path d="M32 52l13 13 24-28" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`,
  secret: `<g class="m-shake-soft"><rect x="16" y="44" width="68" height="46" rx="10" fill="${INK}"/><path d="M30 46V34a20 20 0 0 1 40 0v12" fill="none" stroke="${INK}" stroke-width="10"/><circle cx="50" cy="63" r="7" fill="#fff"/><path d="M50 64v13" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g>`,
  fear: `<g class="m-throb"><path d="M50 10l42 74a7 7 0 0 1-6 10H14a7 7 0 0 1-6-10z" fill="#ffe14d"/><path d="M50 38v24" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><circle cx="50" cy="79" r="6.5" fill="${INK}"/></g>`,
  compare: `<rect x="8" y="8" width="84" height="84" rx="18" fill="#fff"/><path d="M30 78V58" stroke="#b9bccb" stroke-width="16" stroke-linecap="round"/><path class="m-grow" d="M68 78V28" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>`,
  label: `<g class="m-swing"><path d="M50 6v18" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><rect x="10" y="24" width="80" height="56" rx="12" fill="#fff"/><path d="M24 44h52M24 60h32" stroke="${INK}" stroke-width="9" stroke-linecap="round"/></g>`,
};

// Background, a darker shape behind the drawing, and the colour of small text.
export const COLOURS = {
  pets: ['#f2b84b', '#e29f2a', INK],
  football: ['#3f9160', '#327a4f', '#fff'],
  cooking: ['#f0cf9b', '#e3b872', INK],
  games: ['#37368a', '#2b2a72', '#fff'],
  science: ['#161c42', '#232b5e', '#fff'],
  school: ['#a9cbe8', '#8db7da', INK],
  gym: ['#aeb4c4', '#969db0', INK],
  food: ['#8fc172', '#79ae5b', INK],
  skin: ['#f6c9bd', '#ecb0a1', INK],
  sleep: ['#2c3a72', '#3a4a8a', '#fff'],
  mind: ['#9a80d1', '#866ac1', '#fff'],
};

let copies = 0; // clip paths need a different id in every copy of a drawing
export const drawing = (name, extra = '') =>
  `<svg viewBox="0 0 240 240" aria-hidden="true" ${extra}>${SCENES[name].replaceAll('glass', `glass${copies++}`)}</svg>`;

export const stickers = (hooks) =>
  hooks
    .filter((h) => STICKERS[h])
    .slice(0, 2)
    .map((h, i) => `<svg class="sticker s${i}" viewBox="0 0 100 100" aria-hidden="true">${STICKERS[h]}</svg>`)
    .join('');

export const SCENE_NAMES = Object.keys(SCENES);
export const STICKER_NAMES = Object.keys(STICKERS);

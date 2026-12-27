// The mole: the feed's algorithm as a character. Blind until someone gives it eyes.

const FUR = '#5a4650';
const FUR_DARK = '#47363f';
const FUR_LIGHT = '#75606a';
const SKIN = '#f4aaa0';
const SKIN_DARK = '#e08c84';
const CLAW = '#fff4dc';

const hand = (x, y, flip) => `
  <g transform="translate(${x} ${y}) scale(${flip} 1)"><g class="mole-hand">
    <path d="M-34 34C-50 4-34-30 2-32c34-2 50 24 40 58-6 20-64 26-76 8z" fill="${SKIN}"/>
    <path d="M-30 30c-8-16-4-34 8-44" fill="none" stroke="${SKIN_DARK}" stroke-width="5" stroke-linecap="round"/>
    ${[[-30, -18, -38], [-14, -32, -16], [6, -37, 2], [25, -31, 20], [39, -14, 42]]
      .map(([a, b, t]) => `<path transform="translate(${a} ${b}) rotate(${t})" d="M-8 6C-9-10-4-24 0-30c4 6 9 20 8 36z" fill="${CLAW}"/>`)
      .join('')}
  </g></g>`;

export const MOLE = `
<svg class="mole" viewBox="0 0 400 330" aria-hidden="true">
  <g class="mole-body">
    <path d="M52 340C40 176 92 62 200 62s160 114 148 278z" fill="${FUR}"/>
    <path d="M52 340C44 236 62 152 106 104c-22 66-20 156-4 236z" fill="${FUR_DARK}"/>
    <path d="M118 340c-6-84 26-128 82-128s88 44 82 128z" fill="${FUR_LIGHT}"/>
    <g class="mole-head">
      <path d="M118 150c0-48 34-78 82-78s82 30 82 78c0 44-36 70-82 70s-82-26-82-70z" fill="${FUR}"/>
      <path d="M142 158c4-34 28-50 58-50s54 16 58 50c2 34-26 54-58 54s-60-20-58-54z" fill="${FUR_LIGHT}"/>
      <g class="mole-shut" fill="none" stroke="#2b1f26" stroke-width="6" stroke-linecap="round"><path d="M136 122q10 8 20 0M244 122q10 8 20 0"/></g>
      <g class="mole-open"><circle cx="146" cy="116" r="19" fill="#fff"/><circle cx="254" cy="116" r="19" fill="#fff"/><circle class="mole-pupil" cx="149" cy="120" r="9" fill="#2b1f26"/><circle class="mole-pupil" cx="251" cy="120" r="9" fill="#2b1f26"/></g>
      <g stroke="${CLAW}" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M150 170l-44-8M150 180l-42 8M250 170l44-8M250 180l42 8"/></g>
      <path d="M182 188q18 14 36 0" fill="none" stroke="#2b1f26" stroke-width="6" stroke-linecap="round"/>
      <g class="mole-nose"><ellipse cx="200" cy="148" rx="26" ry="19" fill="${SKIN}"/><ellipse cx="192" cy="141" rx="9" ry="5" fill="#fff" opacity=".6"/><ellipse cx="190" cy="154" rx="4" ry="5" fill="${SKIN_DARK}"/><ellipse cx="210" cy="154" rx="4" ry="5" fill="${SKIN_DARK}"/></g>
    </g>
  </g>
  ${hand(82, 276, 1)}${hand(318, 276, -1)}
  <path d="M-20 340v-34c30-14 58-2 86 0s50-12 84-6 60 14 96 6 56-10 88-4 56-6 86 2v36z" fill="var(--soil-3)"/>
</svg>`;

// Side view, about 80 units long, facing right. It travels along the tunnel.
export const SMALL_MOLE = `
  <g class="digger">
    <ellipse cx="-14" cy="0" rx="34" ry="23" fill="${FUR}"/>
    <path d="M10-16c18 0 32 8 36 16-4 8-18 16-36 16z" fill="${FUR_LIGHT}"/>
    <circle cx="46" cy="0" r="7" fill="${SKIN}"/>
    <path d="M14-7q5 4 10 0" fill="none" stroke="#2b1f26" stroke-width="3" stroke-linecap="round"/>
    <g class="digger-paw"><path d="M8 12c10-2 22 4 24 14-10 6-24 2-28-6z" fill="${SKIN}"/><path d="M30 20l12 4M27 25l9 8" stroke="${CLAW}" stroke-width="4" stroke-linecap="round"/></g>
  </g>`;

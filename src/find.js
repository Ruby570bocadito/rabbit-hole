// Find the one that is different. A message for grandparents says that whoever does is far from Alzheimer's.

const BOARDS = [['O', 'C'], ['9', '6'], ['M', 'N']];
const [COLUMNS, ROWS] = [9, 9];

// One board after another. Gives how many you found
export async function boards(screen, test, { sound, shout }) {
  const [title, grid, out] = ['h1', '.grid', '.answers button'].map((x) => screen.querySelector(x));
  let found = 0;
  for (const [i, [same, other]] of BOARDS.entries()) {
    if (i) shout(title, test.boards[i]);
    const at = COLUMNS * (2 + Math.floor(Math.random() * (ROWS - 3))) + 1 + Math.floor(Math.random() * (COLUMNS - 2));
    grid.innerHTML = Array.from({ length: COLUMNS * ROWS }, (_, k) => (k === at ? `<button type="button" aria-label="${other}">${other}</button>` : `<span aria-hidden="true">${same}</span>`)).join('');
    grid.classList.remove('in');
    void grid.offsetWidth;
    grid.classList.add('in');
    const it = grid.querySelector('button');
    const over = new AbortController();
    const got = await new Promise((resolve) => {
      it.addEventListener('click', () => resolve(true), { signal: over.signal });
      out.addEventListener('click', () => resolve(false), { signal: over.signal });
      // The wrong one shrugs
      grid.addEventListener('click', ({ target }) => { if (target.matches('span')) { target.classList.remove('no'); void target.offsetWidth; target.classList.add('no'); } }, { signal: over.signal });
    });
    over.abort();
    it.classList.add('it');
    sound.play(got ? 'seeing' : 'tap');
    navigator.vibrate?.(12);
    if (got) found += 1;
    await new Promise((resolve) => { setTimeout(resolve, 620); });
  }
  return found;
}

// A small one, for the mole's card: about 60 wide and 76 tall
export function miniBoard(ctx) {
  ctx.fillStyle = '#fffaf0';
  ctx.fillRect(-32, -40, 64, 80);
  Object.assign(ctx, { fillStyle: '#1a1d2b', font: '800 13px "Page", system-ui, sans-serif', textAlign: 'center' });
  for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) ctx.fillText(x === 2 && y === 3 ? 'C' : 'O', -21 + x * 14, -23 + y * 14.5);
  ctx.textAlign = 'left';
}

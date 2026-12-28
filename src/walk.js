// Your finger on the tunnel: the rabbit goes there, chamber by chamber.

const html = (text) => document.createRange().createContextualFragment(text);

export function follow(world, copy, free) {
  const { rooms, host } = world;
  const peep = Object.assign(document.createElement('p'), { className: 'peep' });
  host.append(peep);
  let from = null;
  let timer;
  const tell = (p) => {
    peep.replaceChildren(html(`<span>${copy.quote(p.post.beats[0])}</span> <b>${copy.number(p.seconds)} s</b>`));
    peep.classList.toggle('lies', p.lies);
    peep.classList.add('in');
    clearTimeout(timer);
    timer = setTimeout(() => peep.classList.remove('in'), 1600);
  };
  const chase = () => world.look({ x: world.you.x * 0.45 + 275, y: world.you.y, w: Math.max(520, Math.min(900, Math.exp(world.camera.w.target))), ay: (1 - free()) / 2 }, 14);
  world.onEnter = (p) => { if (from?.moved || world.byKey) { tell(p); world.onRoom?.(p); navigator.vibrate?.(p.lies ? 22 : 7); } };
  rooms.addEventListener('pointerdown', (e) => { from = { x: e.clientX, y: e.clientY, moved: false }; world.dragged = false; });
  rooms.addEventListener('pointermove', (e) => {
    if (!from) return;
    if (!from.moved && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 9) return;
    if (!from.moved) { from.moved = world.dragged = true; rooms.setPointerCapture?.(e.pointerId); }
    world.goal = world.nearest(e.clientX - world.size.left, e.clientY - world.size.top);
    chase();
  });
  const drop = () => { from = null; };
  rooms.addEventListener('pointerup', drop);
  rooms.addEventListener('pointercancel', drop);
  addEventListener('keydown', (e) => {
    const way = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!way || rooms.hidden) return;
    e.preventDefault();
    world.byKey = true;
    const i = Math.min(world.end, Math.max(0, Math.round(world.goal + 0.3) + way));
    rooms.children[i].focus({ preventScroll: true, focusVisible: true });
    world.visit(i);
    chase();
  }, { signal: world.leaving.signal });
}

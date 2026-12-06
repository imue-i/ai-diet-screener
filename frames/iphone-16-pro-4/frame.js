// iPhone 16 Pro - 4: the black arrow switches the tile between its two faces
// (food type <-> serve size); the left arrow goes back to iPhone 16 Pro - 10
// and the right arrow opens iPhone 16 Pro - 6.
import { intake, bindDone } from '../../js/state.js';

export function init(root, { goTo }) {
  bindDone(root, goTo);
  const faces = [root.querySelector('.face-type'), root.querySelector('.face-serve')];
  const flip = root.querySelector('.flip');
  let side = 0;

  function show(n) {
    side = n;
    faces.forEach((f, i) => (f.hidden = i !== side));
    flip.setAttribute('aria-pressed', String(side === 1));
  }

  flip.addEventListener('click', (e) => {
    e.preventDefault();
    show(1 - side);
  });

  root.querySelector('.nav-left').addEventListener('click', (e) => {
    e.preventDefault();
    show(0);
    goTo('iphone-16-pro-10');
  });

  root.querySelector('.nav-right').addEventListener('click', (e) => {
    e.preventDefault();
    show(0);
    goTo('iphone-16-pro-6');
  });

  // Drag the tile down to log one serve of grain foods.
  const MAX = 6;
  const zone = root.querySelector('.swipe-zone');
  const count = root.querySelector('.grain-count');
  const icon = root.querySelector('.icon-fill.grains');
  let served = 0;
  let start = null;

  function render() {
    intake.grains = served;
    count.textContent = `${served}/${MAX}`;
    icon.style.setProperty('--fill', served / MAX);
  }

  zone.addEventListener('pointerdown', (e) => {
    start = { x: e.clientX, y: e.clientY };
    zone.setPointerCapture(e.pointerId);
    zone.classList.add('dragging');
  });
  const end = (e) => {
    if (!start) return;
    const dy = e.clientY - start.y;
    const dx = Math.abs(e.clientX - start.x);
    start = null;
    zone.classList.remove('dragging');
    if (e.type === 'pointerup' && dy > 40 && dy > dx && served < MAX) {
      served += 1;
      render();
    }
  };
  zone.addEventListener('pointerup', end);
  zone.addEventListener('pointercancel', end);

  // Click the grain icon to reset its counter and fill.
  const reset = () => { served = 0; render(); };
  icon.addEventListener('click', reset);
  icon.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); reset(); }
  });
}

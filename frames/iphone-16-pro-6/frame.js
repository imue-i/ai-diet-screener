// iPhone 16 Pro - 6: black arrow swaps the tile for the one from iPhone 16 Pro - 7;
// the left arrow goes back to iPhone 16 Pro - 4.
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

  // Swipe / drag the tile down: +1 serve of vegetables (max 5).
  const MAX = 5;
  const card = root.querySelector('.card');
  const icon = root.querySelector('.veg-icon');
  const fillImg = root.querySelector('.veg-fill');
  const counter = root.querySelector('.veg-count');
  let count = 0;

  function render() {
    fillImg.style.setProperty('--fill', count / MAX);
    intake.veg = count;
    counter.textContent = `${count}/${MAX}`;
  }

  let start = null;
  card.addEventListener('pointerdown', (e) => {
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
    card.setPointerCapture(e.pointerId);
  });
  card.addEventListener('pointerup', (e) => {
    if (!start || start.id !== e.pointerId) return;
    // client coords are scaled by the stage's --scale; compare in screen px
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    start = null;
    if (dy > 40 && dy > Math.abs(dx) && count < MAX) {
      count++;
      render();
    }
  });
  card.addEventListener('pointercancel', () => (start = null));

  // Click the vegetable icon: reset.
  icon.addEventListener('click', (e) => {
    e.preventDefault();
    count = 0;
    render();
  });

  root.querySelector('.nav-right').addEventListener('click', (e) => {
    e.preventDefault();
    show(0);
    goTo('iphone-16-pro-8');
  });

  root.querySelector('.nav-left').addEventListener('click', (e) => {
    e.preventDefault();
    show(0);
    goTo('iphone-16-pro-4');
  });
}

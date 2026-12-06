// iPhone 16 Pro - 9 (dairy): the black arrow swaps the tile for the one from
// iPhone 16 Pro - 35; the left arrow goes back to iPhone 16 Pro - 8.
// Click the dairy icon: +1 serve (green fill from the bottom, red once over the max).
// Double-click it: reset.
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
    goTo('iphone-16-pro-8');
  });
  root.querySelector('.nav-right').addEventListener('click', (e) => {
    e.preventDefault();
    show(0);
    goTo('iphone-16-pro-10');
  });

  const MAX = 2.5;
  const icon = root.querySelector('.dairy-icon');
  const fillImg = root.querySelector('.dairy-fill');
  const overImg = root.querySelector('.dairy-over');
  const counter = root.querySelector('.dairy-count');
  let count = 0;

  function render() {
    fillImg.style.setProperty('--fill', Math.min(count / MAX, 1));
    overImg.hidden = count <= MAX;
    intake.dairy = count;
    counter.textContent = `${count}/${MAX}`;
  }

  // A double-click also fires two clicks; delay the single-click action so the
  // second click / dblclick can cancel it.
  let timer = null;
  icon.addEventListener('click', (e) => {
    e.preventDefault();
    if (timer) return; // second click of a double-click
    timer = setTimeout(() => {
      timer = null;
      count++;
      render();
    }, 250);
  });
  icon.addEventListener('dblclick', (e) => {
    e.preventDefault();
    clearTimeout(timer);
    timer = null;
    count = 0;
    render();
  });
}

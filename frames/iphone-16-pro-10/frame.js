// iPhone 16 Pro - 10 (fruits): the black arrow swaps the tile for the one from
// iPhone 16 Pro - 36; the left arrow goes back to iPhone 16 Pro - 9 and the
// right arrow goes on to iPhone 16 Pro - 4.
// Click the fruit icon: +1 serve (green fill from the bottom, red once over the max).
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
    goTo('iphone-16-pro-9');
  });
  root.querySelector('.nav-right').addEventListener('click', (e) => {
    e.preventDefault();
    show(0);
    goTo('iphone-16-pro-4');
  });

  const MAX = 2;
  const icon = root.querySelector('.fruit-icon');
  const fillImg = root.querySelector('.fruit-fill');
  const overImg = root.querySelector('.fruit-over');
  const counter = root.querySelector('.fruit-count');
  let count = 0;

  function render() {
    fillImg.style.setProperty('--fill', Math.min(count / MAX, 1));
    overImg.hidden = count <= MAX;
    intake.fruit = count;
    counter.textContent = `${count}/${MAX.toFixed(1)}`;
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

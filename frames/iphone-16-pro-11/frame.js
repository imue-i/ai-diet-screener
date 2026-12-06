// iPhone 16 Pro - 11 (daily summary): icons and counters mirror the serves logged on
// iPhone 16 Pro - 4, 6, 8, 9 and 10 (see js/state.js); redrawn each time the frame is shown.
// Under target: partial green fill + grey bar. Exactly on target: full green + tick.
// Over target: red. Home goes to iPhone 16 Pro - 2.
import { MAX, intake } from '../../js/state.js';

export function init(root, { goTo }) {
  function render() {
    for (const food of Object.keys(MAX)) {
      const count = intake[food];
      const max = MAX[food];
      const over = count > max;
      const met = count === max;

      const icon = root.querySelector(`[data-food="${food}"]`);
      const fill = icon.querySelector('.fill');
      fill.style.setProperty('--fill', Math.min(count / max, 1));
      const redCopy = icon.querySelector('.over');
      if (redCopy) redCopy.hidden = !over;
      else fill.classList.toggle('over', over); // grains: tinted in CSS

      root.querySelector(`[data-count="${food}"]`).textContent = `${count}/${max}`;
      root.querySelector(`[data-bar="${food}"]`).hidden = met;
      root.querySelector(`[data-tick="${food}"]`).hidden = !met;
    }
  }

  root.addEventListener('show', render);
  render();

  root.querySelector('.home-btn').addEventListener('click', (e) => {
    e.preventDefault();
    goTo('iphone-16-pro-2');
  });
  // "Check out our meal suggestions" has no destination yet.
  root.querySelector('.meals').addEventListener('click', (e) => e.preventDefault());
}

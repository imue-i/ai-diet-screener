// Serves logged on the food-type frames (4, 6, 8, 9, 10), read by the Daily Summary (11).
export const MAX = { grains: 6, veg: 5, meat: 2.5, dairy: 2.5, fruit: 2 };
export const intake = { grains: 0, veg: 0, meat: 0, dairy: 0, fruit: 0 };

// Make a frame's "Done" button (rectangle + label) open the Daily Summary.
export function bindDone(root, goTo) {
  const go = (e) => {
    e.preventDefault();
    goTo('iphone-16-pro-11');
  };
  const btn = root.querySelector('.done-btn');
  btn.setAttribute('role', 'button');
  btn.setAttribute('tabindex', '0');
  btn.setAttribute('aria-label', 'Done');
  btn.addEventListener('click', go);
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') go(e);
  });
  root.querySelector('.done-label').addEventListener('click', go);
}

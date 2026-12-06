// iPhone 16 Pro - 1: tap anywhere to go to the home screen.
export function init(root, { goTo }) {
  root.setAttribute('role', 'button');
  root.tabIndex = 0;
  root.setAttribute('aria-label', 'Tap to start');

  const next = () => goTo('iphone-16-pro-2');
  root.addEventListener('click', next);
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); }
  });
}

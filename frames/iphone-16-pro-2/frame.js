// iPhone 16 Pro - 2: tiles with data-goto navigate to that frame.
// The other tiles are links in the design but have no target frames yet.
export function init(root, { goTo }) {
  root.querySelectorAll('a.tile').forEach((a) =>
    a.addEventListener('click', (e) => {
      e.preventDefault();
      if (a.dataset.goto) goTo(a.dataset.goto);
    })
  );
}

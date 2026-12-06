// App shell: loads each frame from frames/<id>/ and handles navigation + scaling.
// To add a frame: create frames/<id>/{frame.html,frame.css,frame.js} and list it here.
const FRAMES = ['iphone-16-pro-1', 'iphone-16-pro-2', 'iphone-16-pro-4', 'iphone-16-pro-6', 'iphone-16-pro-8', 'iphone-16-pro-9', 'iphone-16-pro-10', 'iphone-16-pro-11'];

const stage = document.getElementById('stage');
const screens = new Map();

// Fit the 402x874 design into the browser window (laptop friendly).
function fit() {
  const s = Math.min(1, (window.innerHeight - 32) / 874, (window.innerWidth - 32) / 402);
  document.documentElement.style.setProperty('--scale', s.toFixed(4));
}
window.addEventListener('resize', fit);
fit();

function goTo(id) {
  for (const [key, el] of screens) el.hidden = key !== id;
  screens.get(id)?.dispatchEvent(new CustomEvent('show')); // lets a frame refresh itself
}

async function loadFrame(id) {
  const dir = `frames/${id}`;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `${dir}/frame.css`;
  document.head.append(link);

  const [html, mod] = await Promise.all([
    fetch(`${dir}/frame.html`).then((r) => r.text()),
    import(`../${dir}/frame.js`),
  ]);

  const el = document.createElement('main');
  el.className = 'screen';
  el.id = id;
  el.hidden = true;
  el.innerHTML = html;
  stage.append(el);
  screens.set(id, el);
  mod.init(el, { goTo });
}

await Promise.all(FRAMES.map(loadFrame));
goTo(FRAMES[0]);

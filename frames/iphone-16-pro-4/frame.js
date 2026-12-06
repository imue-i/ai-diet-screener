// iPhone 16 Pro - 4 (daily intake): one frame for all five food types.
// The left / right arrows swap the tile shown in the centre (grains > vegetables > lean meat >
// dairy > fruit, wrapping round) without leaving the frame; the black arrow flips the tile
// between its two faces (food type <-> serve size).
//
// Serves are logged with a pulldown per food type (0 to max in 0.5 steps, plus "more", which
// turns the icon red). The icons only show progress. The menu at the top (breakfast, lunch, dinner,
// snacks) picks which meal the serves are logged against; each meal keeps its own serves.
import { meals, MEALS, MAX, setServes, bindDone } from '../../js/state.js';

const TYPES = [
  { key: 'grains' },
  { key: 'veg' },
  { key: 'meat' },
  { key: 'dairy' },
  { key: 'fruit', maxLabel: MAX.fruit.toFixed(1) },
];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// "Mon, 18 Aug" (built by hand so the format doesn't depend on the browser's locale data)
const formatDate = (d) => `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;

export function init(root, { goTo }) {
  bindDone(root, goTo);

  const dateEl = root.querySelector('.date');
  const showDate = () => { dateEl.textContent = formatDate(new Date()); };
  showDate();

  const tiles = Object.fromEntries(TYPES.map((t) => [t.key, root.querySelector(`.tile[data-type="${t.key}"]`)]));
  const icons = Object.fromEntries(TYPES.map((t) => [t.key, root.querySelector(`.icon[data-type="${t.key}"]`)]));
  const counts = Object.fromEntries(TYPES.map((t) => [t.key, root.querySelector(`.count[data-type="${t.key}"]`)]));
  const selects = Object.fromEntries(TYPES.map((t) => [t.key, root.querySelector(`.count-select[data-type="${t.key}"]`)]));
  const flip = root.querySelector('.flip');
  const hint = root.querySelector('.card-hint');
  const panel = root.querySelector('.daily-intake');
  const tabs = [...root.querySelectorAll('.tabs-text [data-meal]')];
  const tabHighlight = root.querySelector('.tabs-active');

  let index = 0; // which food type is showing
  let meal = MEALS[0]; // which meal is selected in the top menu
  let side = 0; // 0 = food type, 1 = serve size
  const current = () => TYPES[index];

  // ---- tile swapping -------------------------------------------------------
  function showSide(n) {
    side = n;
    const [type, serve] = tiles[current().key].querySelectorAll('.face');
    type.hidden = side !== 0;
    serve.hidden = side !== 1;
    flip.setAttribute('aria-pressed', String(side === 1));
    hint.hidden = side !== 0; // the serve-size face has its own heading in this spot
  }

  function showType(i) {
    index = (i + TYPES.length) % TYPES.length;
    panel.dataset.food = current().key; // lets the CSS lay out individual tiles differently
    TYPES.forEach((t, n) => {
      tiles[t.key].hidden = n !== index;
      const active = n === index;
      icons[t.key].classList.toggle('active', active);
      icons[t.key].tabIndex = active ? 0 : -1;
      icons[t.key].setAttribute('aria-disabled', String(!active));
    });
    // the pulldown replaces the plain label while its own tile is on screen
    TYPES.forEach((t) => {
      const here = t === current();
      selects[t.key].hidden = !here;
      counts[t.key].hidden = here;
    });
    showSide(0);
  }

  root.querySelector('.nav-left').addEventListener('click', (e) => {
    e.preventDefault();
    showType(index - 1);
  });
  root.querySelector('.nav-right').addEventListener('click', (e) => {
    e.preventDefault();
    showType(index + 1);
  });
  flip.addEventListener('click', (e) => {
    e.preventDefault();
    showSide(1 - side);
  });

  // Entering the frame from the home screen always starts on grains again.
  root.addEventListener('show', () => {
    showDate();
    showMeal(MEALS[0]); // re-reads the stored serves (they are cleared when the Summary's home button is used)
    showType(0);
  });

  // ---- serve counters ------------------------------------------------------
  function render(key) {
    const t = TYPES.find((x) => x.key === key);
    const max = MAX[key];
    const n = meals[meal][key];
    icons[key].style.setProperty('--fill', Math.min(n / max, 1));
    const over = icons[key].querySelector('.over');
    if (over) over.hidden = n <= max;
    counts[key].textContent = n > max ? 'more' : `${n}/${t.maxLabel ?? max}`;
    selects[key].value = n > max ? 'more' : String(n);
  }

  // Each food type is logged with a pulldown (0 to max in 0.5 steps, plus "more"). It only shows
  // while its own tile is on screen; otherwise the plain "x/max" label is shown.
  for (const t of TYPES) {
    const sel = selects[t.key];
    // "more" = over the daily maximum: stored as max + 0.5, which turns the icon red
    sel.add(new Option('more', 'more'));
    for (let v = MAX[t.key]; v >= 0; v -= 0.5) sel.add(new Option(String(v), String(v)));
    sel.addEventListener('change', () => {
      setServes(meal, t.key, sel.value === 'more' ? MAX[t.key] + 0.5 : Number(sel.value));
      render(t.key);
    });
  }

  // Vegetables: clicking the icon opens its pulldown (the icon is only clickable while its tile is showing).
  const openVegPulldown = (e) => {
    e.preventDefault();
    selects.veg.focus();
    if (selects.veg.showPicker) selects.veg.showPicker();
  };
  icons.veg.addEventListener('click', openVegPulldown);
  icons.veg.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') openVegPulldown(e);
  });

  // ---- meal menu -----------------------------------------------------------
  function showMeal(m, focus = false) {
    const changed = m !== meal;
    meal = m;
    const i = MEALS.indexOf(m);
    tabs.forEach((tab, n) => {
      const on = n === i;
      tab.classList.toggle('on', on);
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    tabHighlight.style.transform = `translateX(${i * 100}%)`;
    if (focus) tabs[i].focus();
    TYPES.forEach((t) => render(t.key));
    if (changed) showType(0); // a newly selected meal always starts on the grain / cereal tile
  }

  tabs.forEach((tab) => tab.addEventListener('click', () => showMeal(tab.dataset.meal)));
  root.querySelector('.tabs-text').addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (step) {
      e.preventDefault();
      showMeal(MEALS[(MEALS.indexOf(meal) + step + MEALS.length) % MEALS.length], true);
    } else if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.meal) {
      e.preventDefault();
      showMeal(e.target.dataset.meal);
    }
  });

  // The Daily Summary's home button clears all serves: put the whole frame back to its starting state.
  window.addEventListener('intake-reset', () => {
    showMeal(MEALS[0]);
    showType(0);
  });

  showMeal(meal);
  showType(0);
}

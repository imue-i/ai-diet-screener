// Serves logged on the Daily Intake frame (4), read by the Daily Summary (11).
export const MAX = { grains: 6, veg: 5, meat: 2.5, dairy: 2.5, fruit: 2 };
export const MEALS = ['breakfast', 'lunch', 'dinner', 'snacks'];
const FOODS = Object.keys(MAX);

const blank = () => Object.fromEntries(FOODS.map((f) => [f, 0]));

// Serves per meal: meals.lunch.veg etc. Saved in localStorage per calendar day, so they survive
// a reload and start fresh the next day.
export const meals = Object.fromEntries(MEALS.map((m) => [m, blank()]));

// Daily totals across all meals (what the Daily Summary reads). Updated in place by setServes().
export const intake = blank();

const KEY = 'diet-screener:intake';
const today = () => new Date().toDateString();

function recomputeTotals() {
  for (const f of FOODS) intake[f] = MEALS.reduce((sum, m) => sum + meals[m][f], 0);
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ day: today(), meals }));
  } catch { /* storage unavailable (private mode, quota): keep working in memory */ }
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (!saved || saved.day !== today()) return;
    for (const m of MEALS) {
      for (const f of FOODS) {
        const n = Number(saved.meals?.[m]?.[f]);
        if (Number.isFinite(n) && n >= 0) meals[m][f] = n;
      }
    }
  } catch { /* corrupt or missing: start empty */ }
}

export function setServes(meal, food, n) {
  meals[meal][food] = n;
  recomputeTotals();
  save();
}

// Clear every serve in every meal (the Daily Summary's home button starts a fresh day).
export function resetIntake() {
  for (const m of MEALS) Object.assign(meals[m], blank());
  recomputeTotals();
  save();
  // frames listen for this to redraw their icons, pulldowns, tabs and counters straight away
  window.dispatchEvent(new CustomEvent('intake-reset'));
}

load();
recomputeTotals();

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

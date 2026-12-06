// iPhone 16 Pro - 11 (daily summary): icons and counters mirror the serves logged on
// iPhone 16 Pro - 4, 6, 8, 9 and 10 (see js/state.js); redrawn each time the frame is shown.
// Exactly on target: whole icon green + tick. Under or over target (including 0): whole icon red
// + grey bar. Home goes to iPhone 16 Pro - 2.
import { MAX, intake, resetIntake } from '../../js/state.js';

// How each food is named in the sentence under the headline.
const NAMES = { grains: 'grains', veg: 'veggies', meat: 'lean meat', dairy: 'dairy', fruit: 'fruit' };

// "a", "a and b", "a, b and c"
const list = (foods) => {
  const names = foods.map((f) => NAMES[f]);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
};

export function init(root, { goTo }) {
  const headline = root.querySelector('.headline');
  const blurb = root.querySelector('.blurb');

  function render() {
    const red = []; // foods that are not exactly on target, in icon order (left to right)
    for (const food of Object.keys(MAX)) {
      const count = intake[food];
      const max = MAX[food];
      const met = count === max; // same test as the "count/max" label above the icon
      if (!met) red.push(food);

      const icon = root.querySelector(`[data-food="${food}"]`);
      const fill = icon.querySelector('.fill');
      // exact match: whole icon green. Under or over the target: whole icon red.
      // every icon has a green copy and a red copy (both keep the thin black outline)
      fill.style.setProperty('--fill', met ? 1 : 0);
      icon.querySelector('.over').hidden = met;

      root.querySelector(`[data-count="${food}"]`).textContent = `${count}/${max}`;
      root.querySelector(`[data-bar="${food}"]`).hidden = met;
      root.querySelector(`[data-tick="${food}"]`).hidden = !met;
    }
    // 3 or more red icons: suggest a gentler start; otherwise encourage
    const gentle = red.length >= 3;
    headline.textContent = gentle ? 'Let’s start with a small change' : 'You’re nearly there!';
    headline.classList.toggle('long', gentle);

    if (gentle) {
      // 3 or more red icons: build up the ones below target, ease off the ones above it
      const under = red.filter((f) => intake[f] < MAX[f]);
      const over = red.filter((f) => intake[f] > MAX[f]);
      const sentences = [];
      if (under.length) sentences.push(`Slowly increase your intake of ${list(under)} over the next 4 weeks.`);
      if (over.length) sentences.push(`${under.length ? 'Likewise, reduce' : 'Reduce'} your consumption of ${list(over)}.`);
      blurb.textContent = sentences.join(' ');
      blurb.hidden = false;
    } else {
      // 1 or 2 red icons: name them. All on target: nothing to boost, so no sentence.
      blurb.textContent = `Just a little boost in ${list(red)} can help support your energy, digestion and overall well-being.`;
      blurb.hidden = red.length === 0;
    }
  }

  root.addEventListener('show', render);
  window.addEventListener('intake-reset', render);
  render();

  root.querySelector('.home-btn').addEventListener('click', (e) => {
    e.preventDefault();
    resetIntake(); // home starts a fresh day: all logged serves are cleared
    goTo('iphone-16-pro-2');
  });
  // "Check out our meal suggestions" opens the Meal suggestions frame.
  root.querySelector('.meals').addEventListener('click', (e) => {
    e.preventDefault();
    goTo('iphone-16-pro-50');
  });
}

// iPhone 16 Pro - 50 (meal suggestions): breakfast, lunch, dinner and snacks suggestions.
// The descriptions come from meal_plan.json (written by generate_meal_plan.py) and are re-read
// each time the frame is shown. If the file can't be loaded, the boxes stay empty.
// Home goes back to the home screen. The other buttons (add, change, delete, report, recipe, save,
// the left / right arrows) are in the design but have no destinations yet.
const MEALS = ['breakfast', 'lunch', 'dinner', 'snacks'];
const TEXT_LIMIT = 84; // px: the text must end above the icon row, which starts 88px down the box

// "Oats with milk. (grains 2, dairy 1)" -> the food text and the serves note
function split(description) {
  const m = description.match(/^(.*?)\s*\(((?:grains?|veg|meat|dairy|fruit)[^()]*)\)\s*$/is);
  return m ? { food: m[1].trim(), serves: m[2].trim() } : { food: description.trim(), serves: '' };
}

export function init(root, { goTo }) {
  root.querySelector('.home-btn').addEventListener('click', (e) => {
    e.preventDefault();
    goTo('iphone-16-pro-2');
  });

  // Shrink a long description until it fits its grey box (needs the frame to be visible to measure).
  function fit() {
    if (root.hidden) return;
    for (const list of root.querySelectorAll('.items')) {
      let size = 18; // the design's size
      list.style.fontSize = '';
      while (list.scrollHeight > TEXT_LIMIT && size > 12) {
        size -= 0.5;
        list.style.fontSize = `${size}px`;
      }
    }
  }

  async function loadPlan() {
    let plan;
    try {
      const response = await fetch('meal_plan.json', { cache: 'no-store' });
      if (!response.ok) return;
      plan = await response.json();
    } catch {
      return; // no file yet, or not valid JSON: keep what is on screen
    }
    for (const meal of MEALS) {
      const description = plan?.meals?.[meal]?.description;
      if (typeof description !== 'string' || !description.trim()) continue;
      const section = root.querySelector(`.meal[data-meal="${meal}"]`);
      const { food, serves } = split(description);
      section.querySelector('.items').replaceChildren(Object.assign(document.createElement('li'), { textContent: food }));
      const note = section.querySelector('.serves');
      note.textContent = serves;
      note.hidden = !serves;
    }
    fit();
  }

  root.addEventListener('show', () => {
    fit();
    loadPlan();
  });
  loadPlan();
}

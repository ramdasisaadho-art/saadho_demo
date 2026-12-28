let holds = 0;
let giveBack = null;

/**
 * Holds the page still under what lies over it. Where a scroll bar has a place of its own, the page keeps its width without it.
 * One may take hold while another is still leaving: the page is free once nobody holds it.
 * Returns what lets it go. In React: useScrollLock (hooks.js).
 *
 *   const letGo = holdPage();
 */
export function holdPage() {
  if (!holds) giveBack = holdStill();
  holds += 1;
  let isHeld = true;
  return () => {
    if (!isHeld) return;
    isHeld = false;
    holds -= 1;
    if (!holds) giveBack();
  };
}

function holdStill() {
  const root = document.documentElement;
  const { body } = document;
  const { overflow } = root.style;
  const { paddingRight } = body.style;
  // How wide the bar is, before it goes. Asked once it has gone, all of a long page is laid out for its new width, and once more for the old one
  const bar = window.innerWidth - root.clientWidth;
  root.style.overflow = 'hidden';
  if (bar > 0) body.style.paddingRight = `${bar}px`;
  return () => {
    root.style.overflow = overflow;
    body.style.paddingRight = paddingRight;
  };
}

/**
 * Puts all of the page out of reach (`inert`) but these elements, wherever in it they stand. Returns what gives it back.
 *
 *   const giveBack = putAway([sheet, film]);
 */
export function putAway(apart) {
  const away = [];
  const goThrough = (el) => {
    for (const child of el.children) {
      if (apart.includes(child) || child.inert || /^(SCRIPT|STYLE|TEMPLATE)$/.test(child.tagName)) continue;
      if (apart.some((one) => child.contains(one))) goThrough(child);
      else {
        child.inert = true;
        away.push(child);
      }
    }
  };
  goThrough(document.body);
  return () => away.forEach((el) => (el.inert = false));
}

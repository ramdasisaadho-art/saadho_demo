/* What on the page has to make room when something in it grows. */

const FLOATS = ['fixed', 'sticky', 'absolute'];

/** What stands on the page beside `el` and beside all it is in: before it, or after it. */
function beside(el, next) {
  const all = [];
  for (let at = el; at && at !== document.body; at = at.parentElement) {
    for (let one = at[next]; one; one = one[next]) {
      if (!FLOATS.includes(getComputedStyle(one).position)) all.push(one);
    }
  }
  return all;
}

/** Everything on the page that stands under `el`, and so is moved when it grows. */
export const under = (el) => beside(el, 'nextElementSibling');
/** …and over it. */
export const over = (el) => beside(el, 'previousElementSibling');

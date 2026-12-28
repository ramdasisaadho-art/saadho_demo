/* What on the page has to make room when something in it grows. */

const FLOATS = ['fixed', 'sticky', 'absolute'];

/** It, if it has room on the page. An island has no box of its own: what is in it does, and moves. What takes no room has nothing to
    make room with; the phone's bottom bar stands on the screen in such a holder, and would go along. */
function boxesOf(one) {
  const { display, position } = getComputedStyle(one);
  if (display === 'contents') return [...one.children].flatMap(boxesOf);
  return one.offsetHeight === 0 || FLOATS.includes(position) ? [] : [one];
}

/** What stands on the page beside `el` and beside all it is in: before it, or after it. */
function beside(el, next) {
  const all = [];
  for (let at = el; at && at !== document.body; at = at.parentElement) {
    for (let one = at[next]; one; one = one[next]) all.push(...boxesOf(one));
  }
  return all;
}

/** Everything on the page that stands under `el`, and so is moved when it grows. */
export const under = (el) => beside(el, 'nextElementSibling');
/** …and over it. */
export const over = (el) => beside(el, 'previousElementSibling');

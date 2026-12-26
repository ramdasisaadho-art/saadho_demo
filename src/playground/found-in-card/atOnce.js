/** Puts something in its place at once, whatever transitions it has, so that what follows sets out from there. */
export function atOnce(el, put) {
  el.style.transition = 'none';
  put(el);
  // Reading its style makes the browser take it in
  void getComputedStyle(el).opacity;
  el.style.removeProperty('transition');
}

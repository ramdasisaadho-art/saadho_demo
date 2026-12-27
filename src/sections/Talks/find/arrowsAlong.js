const STEP = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/**
 * For a list of words to press, its onKeyDown: the arrows go from one to the next, as Tab does too.
 * which: what is gone along, where there is more to press in it
 * Returns whether there was one to go to: before the first and after the last the key is the caller's.
 */
export function arrowsAlong(e, which = 'a[href], button') {
  const step = STEP[e.key];
  if (!step || e.metaKey || e.ctrlKey || e.altKey) return true;
  const words = [...e.currentTarget.querySelectorAll(which)];
  const next = words[words.indexOf(document.activeElement) + step];
  if (!next) return false;
  e.preventDefault();
  next.focus();
  return true;
}

/* Where one stands on a page, kept with the browser's step for the way back to it. */

/** How long a page may take to be as long as it was, in ms. */
const PATIENCE = 4000;

/**
 * Keeps the place one is at with this step.
 * turns: what is found comes or goes between here and there, and it is only then that the page may move
 *        (ListOrFound). The browser would move it as the step changes, so it is asked to leave that to us
 */
export function keepPlace(turns = false) {
  if (turns) window.history.scrollRestoration = 'manual';
  window.history.replaceState({ ...window.history.state, y: Math.round(window.scrollY), turns }, '');
}

/** The place kept with this step. It is used once: from then on the browser's own is newer. */
export function takePlace() {
  const { y, turns, ...state } = window.history.state ?? {};
  if (y !== undefined) window.history.replaceState(state, '');
  return y;
}

/** Goes to a place once the page is long enough for it, unless the reader moves first; there(): called as it is there. Returns what stops it. */
export function goBack(y, there) {
  const ends = new AbortController();
  const go = () => {
    if (document.documentElement.scrollHeight < y + window.innerHeight) return;
    window.scrollTo({ top: y, behavior: 'instant' });
    there?.();
    ends.abort();
  };
  const watch = new ResizeObserver(go);
  const enough = setTimeout(() => ends.abort(), PATIENCE);
  ends.signal.addEventListener('abort', () => {
    watch.disconnect();
    clearTimeout(enough);
  });
  watch.observe(document.body);
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((moved) => window.addEventListener(moved, () => ends.abort(), { signal: ends.signal, passive: true }));
  return () => ends.abort();
}

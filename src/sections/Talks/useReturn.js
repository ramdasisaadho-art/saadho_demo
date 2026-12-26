import { useEffect } from 'react';

/** How long a page may take to be as long as it was, in ms. */
const PATIENCE = 4000;

/** The place kept with this step. It is used once: from then on the browser's own is newer. */
function takePlace() {
  const { y, ...state } = window.history.state ?? {};
  if (y !== undefined) window.history.replaceState(state, '');
  return y;
}

/** Goes to a place once the page is long enough for it, unless the reader moves first. Returns what stops it. */
function goBack(y) {
  const ends = new AbortController();
  const watch = new ResizeObserver(() => {
    if (document.documentElement.scrollHeight < y + window.innerHeight) return;
    window.scrollTo({ top: y, behavior: 'instant' });
    ends.abort();
  });
  const enough = setTimeout(() => ends.abort(), PATIENCE);
  ends.signal.addEventListener('abort', () => {
    watch.disconnect();
    clearTimeout(enough);
  });
  watch.observe(document.body);
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach((moved) => window.addEventListener(moved, () => ends.abort(), { signal: ends.signal, passive: true }));
  return () => ends.abort();
}

/**
 * Coming back to the page from a talk brings the reader where they were. A browser that kept the page
 * does it by itself; one that builds it anew has only the first talks at that moment, and would stop
 * short. So the place is kept with the step, and taken up once the list is long enough again, unless
 * the reader has moved by then.
 * A step within the page that began the list elsewhere, or went to its top to search (useTalksPage), kept its
 * place too, for the way back: the list may take a moment to stand there again, and a page built anew in between
 * has lost the browser's own.
 */
export function useReturn() {
  useEffect(() => {
    let stop = null;
    const back = () => {
      stop?.();
      const y = takePlace();
      // Once the list of that step is drawn
      if (y !== undefined) requestAnimationFrame(() => (stop = goBack(y)));
    };
    window.addEventListener('popstate', back);
    return () => {
      window.removeEventListener('popstate', back);
      stop?.();
    };
  }, []);

  useEffect(() => {
    const leave = () => window.history.replaceState({ ...window.history.state, y: Math.round(window.scrollY) }, '');
    window.addEventListener('pagehide', leave);
    const y = takePlace();
    const isBack = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';
    const stop = y && isBack ? goBack(y) : null;
    return () => {
      window.removeEventListener('pagehide', leave);
      stop?.();
    };
  }, []);
}

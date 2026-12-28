import { useEffect } from 'react';
import { allThere } from '#components/arrive/arrives.js';
import { goBack, takePlace } from '#lib/keptPlace.js';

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
      if (window.history.state?.turns) return;
      const y = takePlace();
      // Once the list of that step is drawn
      if (y !== undefined) requestAnimationFrame(() => (stop = goBack(y, allThere)));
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
    // Left to us, the browser doesn't do it on a reload either
    const isOurs = isBack || window.history.scrollRestoration === 'manual';
    const stop = y && isOurs ? goBack(y, allThere) : null;
    return () => {
      window.removeEventListener('pagehide', leave);
      stop?.();
    };
  }, []);
}

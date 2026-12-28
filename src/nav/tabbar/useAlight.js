import { useEffect, useState } from 'react';
import { afterTransitions, onceDone, pageHasCome } from '#lib/motion.js';
import { loadTabBrushes } from './tabBrushes.js';

/**
 * Whether the place of the page one is on may come alight (tab-icon.css moves its drawing, stroke by stroke). Once for a page, and
 * only when it can be seen: the page before has melted into this one, the bar has risen, if it had to, and its drawings are there.
 * So it is the same on every page, however soon or late that wakes, and however one came to it.
 *
 * bar: a ref to the bar; shown: it is there, or on its way up
 */
export function useAlight(bar, shown) {
  const [isAlight, setAlight] = useState(false);
  useEffect(() => {
    if (!shown || isAlight) return undefined;
    const risen = afterTransitions(bar.current, (t) => t.effect.target === bar.current);
    return onceDone(Promise.all([pageHasCome(), risen, loadTabBrushes()]), () => setAlight(true));
  }, [bar, shown, isAlight]);
  return isAlight;
}

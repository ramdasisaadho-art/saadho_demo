import { useCallback, useEffect, useState } from 'react';
import { ONE_COLUMN } from '#lib/breakpoints.js';
import { useMediaQuery } from '#lib/hooks.js';

/** A line across the middle of the screen: what is on it has the light, one at a time. */
const MIDDLE = '-49.9% 0px -49.9% 0px';

/**
 * Which of a few things in a row has the light: the one that is touched, or that the keyboard is on; one under the
 * other, the one that is in the middle of the screen, or was last.
 * row: a ref to them;  rest: the one that has it while nothing is touched, or null
 * Returns { lit: its number or null, touch(i), leave(e) }.
 */
export function useLit(row, rest) {
  const [touched, setTouched] = useState(null);
  const [passed, setPassed] = useState(null);
  const isStacked = useMediaQuery(ONE_COLUMN);
  useEffect(() => {
    if (!isStacked) return;
    const all = [...row.current.children];
    const middle = new IntersectionObserver((seen) => {
      const now = seen.find((one) => one.isIntersecting);
      if (now) setPassed(all.indexOf(now.target));
    }, { rootMargin: MIDDLE });
    all.forEach((one) => middle.observe(one));
    return () => middle.disconnect();
  }, [row, isStacked]);
  // Only out of all of them, not from one to the next, nor from under the pointer while the keyboard is there
  const leave = useCallback((e) => {
    if (e.type === 'blur' ? !row.current.contains(e.relatedTarget) : !row.current.contains(document.activeElement)) setTouched(null);
  }, [row]);
  return { lit: isStacked ? passed ?? 0 : touched ?? rest, touch: setTouched, leave };
}

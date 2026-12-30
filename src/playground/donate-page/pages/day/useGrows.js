import { useLayoutEffect, useRef } from 'react';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';

/** A sheet that grows and shrinks to what is on it, whenever `what` changes; what is new on it comes by its own light. Returns the sheet's ref. */
export function useGrows(what) {
  const sheet = useRef(null);
  const last = useRef(null);
  useLayoutEffect(() => {
    const el = sheet.current;
    const from = last.current;
    const to = el.offsetHeight;
    if (from && from !== to && !prefersReducedMotion()) {
      el.animate({ height: [`${from}px`, `${to}px`], overflow: ['clip', 'clip'] }, { duration: ms('--dur-unfold'), easing: token('--ease-unfold') });
    }
    // What it is by itself, just before it changes again
    return () => {
      last.current = el.offsetHeight;
    };
  }, [what]);
  return sheet;
}

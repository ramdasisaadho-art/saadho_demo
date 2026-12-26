import { useEffect, useRef } from 'react';
import { afterTransitions, prefersReducedMotion } from '#lib/motion.js';

/** How far from the row's ends it is to stand: clear of where the row goes out softly (px). */
const EDGE = 56;
/** What may still make a bead wider, or move it, once it is lit. */
const MOVES = ['width', 'translate'];

/**
 * A row that slides brings what is lit into sight, clear of its soft edges, and no further than it must.
 * row: a ref to what slides;  lit: which is lit, as a word: it is looked for again when that changes
 */
export function useInSight(row, lit) {
  const isFirst = useRef(true);
  useEffect(() => {
    const el = row.current;
    let isLeft = false;
    const bring = (behavior) => {
      const one = !isLeft && el.querySelector('[data-lit]');
      if (!one || el.scrollWidth <= el.clientWidth) return;
      const room = el.getBoundingClientRect();
      const { left, right } = one.getBoundingClientRect();
      const by = left < room.left + EDGE ? left - room.left - EDGE : Math.max(0, right - room.right + EDGE);
      if (Math.abs(by) > 1) el.scrollBy({ left: by, behavior });
    };
    const behavior = isFirst.current || prefersReducedMotion() ? 'instant' : 'smooth';
    isFirst.current = false;
    bring(behavior);
    // and again where it has opened further than there was row
    afterTransitions(el, ({ transitionProperty }) => MOVES.includes(transitionProperty)).then(() => bring(behavior));
    return () => {
      isLeft = true;
    };
  }, [row, lit]);
}

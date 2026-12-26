import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';

/** What may still make a bead wider, or move it, once it is lit: these of its transitions, and its coming (useLastComes). */
const MOVES = ['width', 'translate'];
const moves = ({ transitionProperty }) => !transitionProperty || MOVES.includes(transitionProperty);

/**
 * A row that slides brings what is lit into sight, clear of its soft edges (its scroll-padding), and no further than it
 * must. In the built page it is there before this is (litInSight.js).
 * row: a ref to what slides;  lit: which is lit, as a word: it is looked for again when that changes
 * isMiddle: it goes to the row's middle instead
 */
export function useInSight(row, lit, { isMiddle = false } = {}) {
  const isFirst = useRef(true);
  useEffect(() => {
    const el = row.current;
    let isLeft = false;
    const bring = (behavior) => {
      const one = !isLeft && el.querySelector('[data-lit]');
      if (!one || el.scrollWidth <= el.clientWidth) return;
      const room = el.getBoundingClientRect();
      const { left, right } = one.getBoundingClientRect();
      const edge = parseFloat(getComputedStyle(el).scrollPaddingInlineStart);
      const toEdge = left < room.left + edge ? left - room.left - edge : Math.max(0, right - room.right + edge);
      const by = isMiddle ? (left + right - room.left - room.right) / 2 : toEdge;
      if (Math.abs(by) > 1) el.scrollBy({ left: by, behavior });
    };
    const behavior = isFirst.current || prefersReducedMotion() ? 'instant' : 'smooth';
    isFirst.current = false;
    bring(behavior);
    // and again where it has opened further than there was row
    Promise.allSettled(el.getAnimations({ subtree: true }).filter(moves).map(({ finished }) => finished)).then(() => bring(behavior));
    return () => {
      isLeft = true;
    };
  }, [row, lit, isMiddle]);
}

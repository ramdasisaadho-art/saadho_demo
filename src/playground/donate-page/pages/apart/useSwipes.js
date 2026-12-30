import { useRef } from 'react';

/** How far a finger goes before it is a swipe, and how much more across than down. */
const FAR = 44;
const ACROSS = 1.5;

/** A finger that goes across asks for the next or the one before: step(1), step(-1). Gives the props of what is swiped; the page scrolls as ever. */
export function useSwipes(step) {
  const from = useRef(null);
  return {
    onTouchStart: (e) => {
      // A row that moves by itself keeps its own finger
      from.current = e.touches.length === 1 && !e.target.closest('[data-swipes-itself]') ? e.touches[0] : null;
    },
    onTouchEnd: (e) => {
      if (!from.current) return;
      const dx = e.changedTouches[0].clientX - from.current.clientX;
      const dy = e.changedTouches[0].clientY - from.current.clientY;
      from.current = null;
      if (Math.abs(dx) > FAR && Math.abs(dx) > ACROSS * Math.abs(dy)) step(dx < 0 ? 1 : -1);
    },
  };
}

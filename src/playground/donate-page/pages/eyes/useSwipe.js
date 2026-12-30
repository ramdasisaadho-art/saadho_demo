import { useRef } from 'react';

/** A finger that goes this far to the side, and more to the side than up or down, asks for the next. */
const FAR = 44;

/**
 * A swipe of one finger across what these handlers are on: onStep(1) for the next, onStep(-1) for the one before. The page's own scroll is never held
 * back, and a row that is swiped by itself (`.no-bar`) keeps its swipes.
 */
export function useSwipe(onStep) {
  const from = useRef(null);
  return {
    onTouchStart: ({ touches, target }) => {
      from.current = touches.length === 1 && !target.closest('.no-bar') ? { x: touches[0].clientX, y: touches[0].clientY } : null;
    },
    onTouchEnd: ({ changedTouches: [{ clientX, clientY }] }) => {
      if (!from.current) return;
      const x = clientX - from.current.x;
      const y = clientY - from.current.y;
      from.current = null;
      if (Math.abs(x) > FAR && Math.abs(x) > 1.6 * Math.abs(y)) onStep(x < 0 ? 1 : -1);
    },
  };
}

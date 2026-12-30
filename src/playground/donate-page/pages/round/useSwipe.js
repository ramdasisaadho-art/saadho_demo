import { useRef } from 'react';

/** So far across, px, and more across than down: a swipe. */
const FAR = 36;

/** A finger that goes across: swipe(1) to the left, on to the next, swipe(-1) to the right. Gives what the element is to have; its CSS says `touch-action: pan-y`. */
export function useSwipe(swipe) {
  const from = useRef(null);
  return {
    onPointerDown: (e) => {
      from.current = e.pointerType === 'mouse' ? null : { x: e.clientX, y: e.clientY };
    },
    onPointerUp: (e) => {
      if (!from.current) return;
      const [x, y] = [e.clientX - from.current.x, e.clientY - from.current.y];
      from.current = null;
      if (Math.abs(x) > FAR && Math.abs(x) > Math.abs(y) * 1.4) swipe(x < 0 ? 1 : -1);
    },
  };
}

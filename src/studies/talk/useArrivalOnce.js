import { useEffect, useState } from 'react';
import { useArrival } from '#lib/hooks.js';

/**
 * As useArrival (lib/hooks.js), but `still` only for as long as the arrival itself: reached in a leap, a thing is there at
 * once, and what it does when it is touched afterwards moves as ever. Returns { arrived, still }.
 */
export function useArrivalOnce(ref) {
  const { arrived, still } = useArrival(ref);
  const [isPast, setPast] = useState(false);
  useEffect(() => {
    if (!still) return;
    // Two frames: it has been drawn as it is
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setPast(true));
    });
    return () => cancelAnimationFrame(frame);
  }, [still]);
  return { arrived, still: still && !isPast };
}

import { useEffect, useEffectEvent } from 'react';

/** Runs once, as soon as half of what `ref` holds is on the screen (or it fills half of the screen). */
export function useReached(ref, onReached) {
  const reached = useEffectEvent(onReached);
  useEffect(() => {
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some(({ intersectionRatio, intersectionRect, rootBounds }) => intersectionRatio >= 0.5 || intersectionRect.height >= (rootBounds?.height ?? innerHeight) / 2)) return;
      seen.disconnect();
      reached();
    }, { threshold: [0, 0.2, 0.35, 0.5, 0.75] });
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, [ref]);
}

import { useCallback, useEffect, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { paceOf } from '#lib/pace.js';

/** Draws a row aside to a place, at one pace however far it is (its CSS says it, --aside); a hand on it takes over. */
export function useGlideAside(row) {
  const frame = useRef(0);
  const stop = useCallback(() => cancelAnimationFrame(frame.current), []);
  useEffect(() => {
    const el = row.current;
    ['wheel', 'pointerdown'].forEach((name) => el.addEventListener(name, stop, { passive: true }));
    return () => {
      stop();
      ['wheel', 'pointerdown'].forEach((name) => el.removeEventListener(name, stop));
    };
  }, [row, stop]);
  return useCallback(
    (to) => {
      stop();
      const el = row.current;
      const end = Math.min(to, el.scrollWidth - el.clientWidth);
      if (prefersReducedMotion()) {
        el.scrollLeft = end;
        return;
      }
      const pace = paceOf(el, '--aside');
      const from = el.scrollLeft;
      let begun;
      const step = (now) => {
        begun ??= now;
        const part = Math.min(1, (now - begun) / pace.ms);
        el.scrollLeft = from + (end - from) * pace.at(part);
        if (part < 1) frame.current = requestAnimationFrame(step);
      };
      frame.current = requestAnimationFrame(step);
    },
    [row, stop],
  );
}

import { useEffect, useRef } from 'react';

/** Quicker than this, in screens a second, one is on the way to somewhere, the footer perhaps: nothing is put before them. */
const QUICK = 3;

/**
 * Brings more before one comes to the foot. Only while the foot is still under the screen, no further than one screen
 * away, and one goes down at a reader's pace: so nothing in sight ever moves, and whoever is quicker finds the foot as it stands.
 * ref: the foot;  bring(): brings them, or null where they don't come by themselves
 */
export function useBySelf(ref, bring) {
  const act = useRef(bring);
  useEffect(() => {
    act.current = bring;
  });
  useEffect(() => {
    let [was, then] = [window.scrollY, performance.now()];
    const look = () => {
      const [y, now] = [window.scrollY, performance.now()];
      const pace = ((y - was) / window.innerHeight / Math.max(now - then, 1)) * 1000;
      [was, then] = [y, now];
      if (pace <= 0 || pace > QUICK || !act.current || !ref.current) return;
      const under = ref.current.getBoundingClientRect().top - window.innerHeight;
      if (under > 0 && under < window.innerHeight) act.current();
    };
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, [ref]);
}

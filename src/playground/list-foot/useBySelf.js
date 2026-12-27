import { useEffect, useRef } from 'react';

/**
 * Brings more before one comes to the foot. Only while the foot is still under the screen, no further than one screen
 * away, and one goes down: so nothing in sight ever moves, and whoever is quicker finds the foot as it stands.
 * ref: the foot;  bring(): brings them, or null where they don't come by themselves
 */
export function useBySelf(ref, bring) {
  const act = useRef(bring);
  useEffect(() => {
    act.current = bring;
  });
  useEffect(() => {
    let was = window.scrollY;
    const look = () => {
      const isDown = window.scrollY > was;
      was = window.scrollY;
      if (!isDown || !act.current || !ref.current) return;
      const under = ref.current.getBoundingClientRect().top - window.innerHeight;
      if (under > 0 && under < window.innerHeight) act.current();
    };
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, [ref]);
}

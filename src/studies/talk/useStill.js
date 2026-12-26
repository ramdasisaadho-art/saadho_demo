import { useCallback, useEffect, useRef } from 'react';

/** The page is still when it has not been scrolled for so long. */
const STILL_MS = 260;

/** whenStill(does): does it at once, or once the page has come to rest from a hand's scrolling, which it would else stop. Returns what calls it off. */
export function useStill() {
  const last = useRef(-Infinity);
  useEffect(() => {
    const moved = () => (last.current = performance.now());
    window.addEventListener('scroll', moved, { passive: true });
    return () => window.removeEventListener('scroll', moved);
  }, []);
  return useCallback((does) => {
    let timer;
    const look = () => {
      const left = last.current + STILL_MS - performance.now();
      if (left > 0) timer = setTimeout(look, left);
      else does();
    };
    look();
    return () => clearTimeout(timer);
  }, []);
}

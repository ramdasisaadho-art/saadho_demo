import { useEffect } from 'react';

/** How long a movement may take to begin, once it is asked for (ms), and the room left over what is brought into sight (px). */
const BEGINS = 1500;
const ABOVE = 90;

/** A movement that plays out of sight, further down a long piece or behind the tools, is brought into sight as it begins. */
export function useGoToWhatMoves(stage, way) {
  useEffect(() => {
    if (!way) return undefined;
    const asked = performance.now();
    let frame = 0;
    const look = () => {
      const seen = document
        .getAnimations()
        .map((a) => a.effect?.target)
        .filter((el) => el && stage.current?.contains(el))
        .map((el) => el.getBoundingClientRect())
        .filter(({ width, height }) => width && height);
      if (!seen.length) {
        if (performance.now() - asked < BEGINS) frame = requestAnimationFrame(look);
        return;
      }
      const top = Math.min(...seen.map((r) => r.top));
      const foot = document.querySelector('.play-tools').getBoundingClientRect().top;
      // At once: its beginning is to be seen. Not scrollBy: while things move, Safari draws the page twice as far
      if (top < 0 || top > foot - 2 * ABOVE) window.scrollTo({ top: window.scrollY + top - ABOVE, behavior: 'instant' });
    };
    frame = requestAnimationFrame(look);
    return () => cancelAnimationFrame(frame);
  }, [stage, way]);
}

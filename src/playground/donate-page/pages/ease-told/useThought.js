import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';

/**
 * Which of several thoughts has its time, by how far one has scrolled. Each has a piece of the way to itself (an empty element, `steps`); the one whose
 * piece lies in the middle of the window is the one that is told. Nothing listens to the scroll: the browser says when a piece comes there or goes.
 *
 * at      the number of the one that is told; -1 before the first, and the last one stays
 * steps   for the element that holds the pieces, as its ref
 * goTo(i) the page goes to the middle of its piece
 */
export function useThought() {
  const steps = useRef(null);
  const [at, setAt] = useState(-1);

  useEffect(() => {
    const pieces = [...steps.current.children];
    const look = () => setAt(pieces.findLastIndex((piece) => piece.getBoundingClientRect().top <= window.innerHeight / 2));
    const watch = new IntersectionObserver(look, { rootMargin: '-50% 0px -50% 0px' });
    pieces.forEach((piece) => watch.observe(piece));
    return () => watch.disconnect();
  }, []);

  const goTo = useCallback((i) => {
    const { top, height } = steps.current.children[i].getBoundingClientRect();
    window.scrollBy({ top: top + height / 2 - window.innerHeight / 2, behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
  }, []);

  return { at, steps, goTo };
}

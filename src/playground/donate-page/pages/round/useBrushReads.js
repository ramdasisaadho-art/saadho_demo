import { useEffect } from 'react';

/** The brush is a little ahead of the reading: at this share of the screen, from its top. */
const LINE = 0.84;
/** With the page, it goes as far as this by itself, degrees: out of the first screen, at its right. */
const FIRST = 97;
/** Once it has come so far round it closes the ring by itself. */
const FOOT = 170;

/**
 * The brush follows the reading round the ring: over the top as the page opens, down the right side as one scrolls, and then up the left by itself.
 * ring: a ref to the Ring;  from, turn: its stroke's
 */
export function useBrushReads(ring, { from, turn }) {
  useEffect(() => {
    const box = ring.current.box;
    let frame = 0;
    const read = () => {
      frame = 0;
      const { top, height } = box.getBoundingClientRect();
      if (!height) return;
      // How far down the ring the reading is: -1 at its top, 1 at its foot
      const down = Math.min(1, Math.max(-1, ((window.innerHeight * LINE - top) / height) * 2 - 1));
      const angle = Math.max(FIRST, (Math.acos(-down) * 180) / Math.PI);
      ring.current?.goTo(angle >= FOOT ? 1 : (angle - from) / turn);
    };
    const later = () => {
      frame ||= requestAnimationFrame(read);
    };
    const watch = new ResizeObserver(later);
    watch.observe(box);
    window.addEventListener('scroll', later, { passive: true });
    return () => {
      watch.disconnect();
      window.removeEventListener('scroll', later);
      cancelAnimationFrame(frame);
    };
  }, [ring, from, turn]);
}

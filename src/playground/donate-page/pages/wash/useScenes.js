import { useRef, useState } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';

/** The strip of little photographs and the large one agree. Only the strip scrolls sideways, even when a swipe starts on the large one. */
export function useScenes(count) {
  const [at, setAt] = useState(0);
  const strip = useRef(null);
  const start = useRef(null);

  function go(index, focus = false) {
    const next = (index + count) % count;
    const row = strip.current;
    const thumb = row.children[next];
    setAt(next);
    if (focus) thumb.focus({ preventScroll: true });
    row.scrollTo({
      left: thumb.offsetLeft - (row.clientWidth - thumb.offsetWidth) / 2,
      behavior: prefersReducedMotion() ? 'instant' : 'smooth',
    });
  }

  function keys(event) {
    const to = { ArrowLeft: at - 1, ArrowRight: at + 1, Home: 0, End: count - 1 }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    go(to, true);
  }

  const swipe = {
    onPointerDown(e) {
      if (!e.isPrimary || e.button !== 0) return;
      start.current = { x: e.clientX, y: e.clientY };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerCancel() { start.current = null; },
    onPointerUp(e) {
      if (!start.current || !e.isPrimary) return;
      const dx = start.current.x - e.clientX;
      const dy = start.current.y - e.clientY;
      start.current = null;
      if (Math.abs(dx) > Math.max(40, Math.abs(dy))) go(at + Math.sign(dx));
    },
  };
  return { at, strip, go, keys, swipe };
}

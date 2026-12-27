import { useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { paceOf } from '#lib/pace.js';

/**
 * As lines unfold (PlaceLines) what stands under them glides down as far as they are high, and back as they fold;
 * turned on the way, it goes on from where it is seen.
 * lines:   a ref to them (or to nothing, where none open), whose height is the room they take
 * follows: a ref to what stands under them;  told: what decides which lines there are
 * The pace is what the CSS of `follows` says as --opens. Reduced motion: it is there at once.
 */
export function useRoomOpens({ lines, follows, told }) {
  const last = useRef(null);
  useLayoutEffect(() => {
    if (!lines.current) return;
    const look = () => {
      const { offsetHeight: height, offsetWidth: width } = lines.current;
      const was = last.current;
      if (was?.height === height && was.width === width) return;
      last.current = { height, width, motion: was?.motion };
      // In another width they are of another height, and that is no movement
      if (!was || was.width !== width || prefersReducedMotion()) return;
      const el = follows.current;
      const seen = new DOMMatrix(getComputedStyle(el).transform).m42;
      const by = was.height - height + seen;
      was.motion?.cancel();
      const pace = paceOf(el, '--opens');
      last.current.motion = el.animate({ transform: [`translateY(${by}px)`, 'none'] }, { duration: pace.ms, easing: pace.css });
    };
    look();
    // One of their topics may unfold by itself
    const watch = new ResizeObserver(look);
    watch.observe(lines.current);
    return () => watch.disconnect();
  }, [lines, follows, told]);
}

import { useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { paceOf } from '#lib/pace.js';

/**
 * As lines unfold (PlaceLines) what stands under them glides down as far as they are high, and back as they fold;
 * turned on the way, it goes on from where it is seen.
 * lines:   a ref to them (or to nothing, where none open), whose height is the room they take
 * follows: a ref to what stands under them;  told: what decides which lines there are
 * ground:  a ref to the ground they lie on, if it moves too: it is told --unfolds, their height, and while they fold
 *          --folds, how much less there is of it than one still sees
 * The pace is what the CSS of `follows` says as --opens. Reduced motion: it is there at once.
 */
export function useRoomOpens({ lines, follows, ground, told }) {
  const last = useRef(null);
  useLayoutEffect(() => {
    if (!lines.current) return;
    const say = (name, px) => ground?.current.style.setProperty(name, `${Math.round(px)}px`);
    const look = () => {
      const { offsetHeight: height, offsetWidth: width } = lines.current;
      const was = last.current;
      if (was?.height === height && was.width === width) return;
      last.current = { height, width, motion: was?.motion };
      say('--unfolds', height);
      // In another width they are of another height, and that is no movement
      if (!was || was.width !== width || prefersReducedMotion()) return;
      const el = follows.current;
      const seen = new DOMMatrix(getComputedStyle(el).transform).m42;
      const by = was.height - height + seen;
      was.motion?.cancel();
      say('--folds', Math.max(0, by));
      const pace = paceOf(el, '--opens');
      const motion = el.animate({ transform: [`translateY(${by}px)`, 'none'] }, { duration: pace.ms, easing: pace.css });
      last.current.motion = motion;
      motion.finished.then(() => say('--folds', 0), () => {});
    };
    look();
    // One of their topics may unfold by itself
    const watch = new ResizeObserver(look);
    watch.observe(lines.current);
    return () => watch.disconnect();
  }, [lines, follows, ground, told]);
}

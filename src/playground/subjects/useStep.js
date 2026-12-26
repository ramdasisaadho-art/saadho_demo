import { useLayoutEffect, useRef } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';
import { paceOf } from '#lib/pace.js';

/**
 * As what stands over an element grows or shrinks, the element glides to its new place instead of being there at
 * once; turned on the way, it goes on from where it is seen. Its CSS says the pace, --step.
 */
export function useStep(ref) {
  const last = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    const moved = new DOMMatrix(getComputedStyle(el).transform).m42;
    const top = el.getBoundingClientRect().top + window.scrollY - moved;
    const was = last.current;
    last.current = { top, width: window.innerWidth, motion: was?.motion };
    if (!was || was.width !== window.innerWidth || Math.abs(was.top - top) < 1 || prefersReducedMotion()) return;
    was.motion?.cancel();
    const pace = paceOf(el, '--step');
    last.current.motion = el.animate({ transform: [`translateY(${was.top + moved - top}px)`, 'none'] }, { duration: pace.ms, easing: pace.css });
  });
}

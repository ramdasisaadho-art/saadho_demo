import { useLayoutEffect, useRef } from 'react';
import { paceOf } from '#lib/pace.js';

/**
 * Something has another shape, and each of its parts goes there from where it is seen, by the clock. The page's scroll may have
 * drawn them together, or may do so just then: they arrive where it has them by that time. A transition can't do that, for
 * what an animation holds, by the scroll too, no transition moves.
 * root:  a ref to it
 * parts: { selector: what of it moves, as `translate` or `clipPath` }, in it or ':scope'; with '::before' at its end, that
 * told:  what decides its shape. The pace is what the CSS of the root says as --moves, once it has the new one; and as --lights,
 *        that of what only comes or goes by light
 */
export function useFromSeen(root, parts, told) {
  const last = useRef(told);
  const seen = useRef(null);
  // Before anything changes, and so while it is being drawn
  if (told !== last.current) {
    last.current = told;
    seen.current = root.current && look(root.current, parts);
  }
  useLayoutEffect(() => {
    const was = seen.current;
    seen.current = null;
    if (!was) return;
    const [moves, lights] = ['--moves', '--lights'].map((name) => paceOf(root.current, name));
    if (!moves.ms) return;
    look(root.current, parts).forEach(({ el, pseudoElement, looks, isHeld }, i) => {
      // An animation that has only just taken hold isn't seen yet: so what is held goes there in any case
      const goes = Object.keys(looks).some((name) => isHeld || looks[name] !== was[i].looks[name]);
      // Without an end: that is wherever it stands by then
      if (!goes) return;
      Object.entries(was[i].looks).forEach(([name, value]) => {
        const pace = name === 'opacity' ? lights : moves;
        el.animate([{ [name]: value, offset: 0 }], { duration: pace.ms, easing: pace.css, pseudoElement });
      });
    });
  }, [root, parts, told]);
}

/** How each part is seen just now, and whether an animation holds it. */
function look(root, parts) {
  return Object.entries(parts).flatMap(([which, moves]) => {
    const [own, pseudo] = which.split('::');
    const pseudoElement = pseudo && `::${pseudo}`;
    const all = own === ':scope' ? [root] : [...root.querySelectorAll(own)];
    return all.map((el) => {
      const css = getComputedStyle(el, pseudoElement);
      return { el, pseudoElement, looks: Object.fromEntries(moves.map((name) => [name, css[name]])), isHeld: css.animationName !== 'none' };
    });
  });
}

import { useEffect, useState } from 'react';
import { token } from '#lib/motion.js';

/**
 * Whether an element's foot has gone up under the header.
 * ref:  the element's
 * back: how much of it must be in sight again before it counts as back, in px, so that a page at rest at
 *       that very border doesn't turn to and fro
 * goes: it is about to go up, so it counts as gone
 * early: how much of it may still be in sight as it counts as gone, in px, less than `back`
 * within: a selector: what is asked is the first of these in it;  is: whether to ask at all, false until that is there
 */
export function useGoneBy(ref, { back = 0, goes = false, early = 0, within, is = true } = {}) {
  const [gone, setGone] = useState(false);
  if (goes && !gone) setGone(true);
  useEffect(() => {
    const el = is && (within ? ref.current.querySelector(within) : ref.current);
    if (!el) return;
    const header = parseFloat(token('--nav-h'));
    return watchGone(el, { line: header + early, back: back - early, tell: setGone });
  }, [ref, back, early, within, is]);
  return gone;
}

/**
 * Tells once an element's foot has gone up over a line, `line` px under the window's top, and once it is `back` px
 * under it again: tell(gone, by), by: how far it is from there already. Returns what stops it.
 */
export function watchGone(el, { line, back, tell }) {
  const over = (at, said) => {
    const watch = new IntersectionObserver(([e]) => said(!e.isIntersecting && e.boundingClientRect.bottom <= at + 1, Math.abs(e.boundingClientRect.bottom - at)), { rootMargin: `${-at}px 0px 0px 0px` });
    watch.observe(el);
    return watch;
  };
  const watches = [over(line, (up, by) => up && tell(true, by)), over(line + back, (up, by) => !up && tell(false, by))];
  return () => watches.forEach((watch) => watch.disconnect());
}

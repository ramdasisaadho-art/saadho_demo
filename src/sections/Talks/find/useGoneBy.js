import { useEffect, useState } from 'react';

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
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'));
    const over = (line, tell) => {
      const watch = new IntersectionObserver(([e]) => tell(!e.isIntersecting && e.boundingClientRect.bottom <= line + 1), { rootMargin: `${-line}px 0px 0px 0px` });
      watch.observe(el);
      return watch;
    };
    const watches = [over(header + early, (up) => up && setGone(true)), over(header + back, (up) => !up && setGone(false))];
    return () => watches.forEach((watch) => watch.disconnect());
  }, [ref, back, early, within, is]);
  return gone;
}

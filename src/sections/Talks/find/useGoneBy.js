import { useEffect, useState } from 'react';

/**
 * Whether an element's foot has gone up under the header.
 * ref:  the element's
 * back: how much of it must be in sight again before it counts as back, in px, so that a page at rest at
 *       that very border doesn't turn to and fro
 * goes: it is about to go up, so it counts as gone
 */
export function useGoneBy(ref, { back = 0, goes = false } = {}) {
  const [gone, setGone] = useState(false);
  if (goes && !gone) setGone(true);
  useEffect(() => {
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'));
    const over = (line, tell) => {
      const watch = new IntersectionObserver(([e]) => tell(!e.isIntersecting && e.boundingClientRect.bottom <= line + 1), { rootMargin: `${-line}px 0px 0px 0px` });
      watch.observe(ref.current);
      return watch;
    };
    const watches = [over(header, (is) => is && setGone(true)), over(header + back, (is) => !is && setGone(false))];
    return () => watches.forEach((watch) => watch.disconnect());
  }, [ref, back]);
  return gone;
}

import { useEffect, useState } from 'react';

/**
 * Whether the page has gone on past a mark: true while the element in `ref` lies above the window, false again once it is back in it.
 * The mark is an element of no size that CSS sets where the line is to be; nothing listens to the scroll.
 */
export function usePast(ref) {
  const [isPast, setPast] = useState(false);
  useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => setPast(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, [ref]);
  return isPast;
}

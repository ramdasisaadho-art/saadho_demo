import { useEffect, useRef } from 'react';

/**
 * Something that opens as one comes to it from above, each time anew: as long as it is still under the screen it has
 * `data-waits`, and its stylesheet says how it stands then. Reached in a leap, it opens too; gone by over the screen, it stays
 * as it is. Without script it never waits.
 * seen(): called as it comes
 */
export function useComesUp(ref, seen) {
  const act = useRef(seen);
  useEffect(() => {
    act.current = seen;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const watch = new IntersectionObserver(([{ isIntersecting, boundingClientRect, rootBounds }]) => {
      if (isIntersecting) act.current?.();
      if (isIntersecting) el.removeAttribute('data-waits');
      else if (boundingClientRect.top > (rootBounds?.height ?? window.innerHeight) / 2) el.setAttribute('data-waits', '');
    }, { rootMargin: '0px 0px -14% 0px' });
    watch.observe(el);
    return () => watch.disconnect();
  }, [ref]);
}

import { useEffect, useState } from 'react';

/** Whether something is on the screen or as near to it as `margin` says (a share of the screen). For the valley, which is only drawn where one is about to see it. */
export function useWithin(ref, margin) {
  const [isWithin, setWithin] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver((seen) => setWithin(seen.at(-1).isIntersecting), { rootMargin: `${margin} 0px` });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref, margin]);
  return isWithin;
}

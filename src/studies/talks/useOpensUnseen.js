import { useEffect, useLayoutEffect, useState } from 'react';

/**
 * Whether something opens just now without having been in sight: the page was opened with it open, or it was
 * called from far down the page. Then it stands open at once: data-arrived="still" (base.css), for that one drawing.
 * ref: its element;  open: whether it is open
 */
export function useOpensUnseen(ref, open) {
  const [inSight, setInSight] = useState(false);
  const [was, setWas] = useState(false);
  const [still, setStill] = useState(false);
  if (open !== was) {
    setWas(open);
    setStill(open && !inSight);
  }
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setInSight(e.isIntersecting));
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref]);
  useLayoutEffect(() => {
    if (!still) return;
    // Its open state is worked out while nothing glides; from then on all does
    ref.current.getBoundingClientRect();
    setStill(false);
  }, [still, ref]);
  return still;
}

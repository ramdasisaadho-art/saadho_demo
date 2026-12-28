import { useEffect, useLayoutEffect, useRef, useState } from 'react';

/** How much shorter it is tried each time it doesn't fit, in letters. So little that mostly the same words are lit: the page is
    slow where one of them comes or goes, not where its text is cut and measured. Halving the way, or all lengths at once beside it, took longer. */
const STEP = 5;

/**
 * How many letters of a text fit in its place, so that it is cut between two words and never inside one, as a line
 * clamp would.
 * text: what stands there;  most: as many as there may be
 * Returns { ref: of the text, a block whose parent is as high as there may be lines, most }
 */
export function useCutToFit(text, most) {
  const ref = useRef(null);
  const [fit, setFit] = useState({ text, most });
  const now = fit.text === text ? Math.min(fit.most, most) : most;
  const isTooLong = () => ref.current.offsetHeight > ref.current.parentElement.clientHeight + 1;
  useLayoutEffect(() => {
    if (isTooLong() && now > STEP * 4) setFit({ text, most: now - STEP });
  });
  // At another width it begins again. It is higher at the same one when the site's letters come: it is cut further
  useEffect(() => {
    let width = ref.current.offsetWidth;
    const watch = new ResizeObserver(() => {
      // It may be asked once more after its card is gone
      if (!ref.current) return;
      if (ref.current.offsetWidth === width && !isTooLong()) return;
      width = ref.current.offsetWidth;
      setFit({ text, most });
    });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [text, most]);
  return { ref, most: now };
}

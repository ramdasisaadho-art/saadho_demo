import { useEffect, useLayoutEffect, useRef, useState } from 'react';

// TODO(perf, mid): it takes five letters off, draws, measures, and does so again until it fits: 120 ms for the first answer with a list of
// 204 cards under it. Find the length in one go before React draws: halve between 0 and `most` with a Range on the text (its getClientRects says
// on which line a letter is), then set it once.
/** How much shorter it is tried each time it doesn't fit, in letters. */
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

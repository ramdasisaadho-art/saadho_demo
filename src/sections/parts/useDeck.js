import { useCallback, useEffect, useState } from 'react';
import { prefersReducedMotion } from '#lib/motion.js';

// How much of a sheet must show for it to count as in view (a peeking edge doesn't)
const SHOWN = 0.6;
// Wholly in view, less the rounding of a sub-pixel edge
const WHOLE = 0.98;

/**
 * A deck of sheets in a row that scrolls sideways and snaps (ListCarousel,
 * VoicesCarousel): which sheets are in view,
 * whether the row is at its start or its end, and
 * a step to the next or previous sheet for the arrows. The row scrolls itself, by touch,
 * trackpad, or the keys once it has focus; nothing here moves it but a step or a goTo.
 * Watched with an IntersectionObserver on the row, so nothing is measured while it scrolls.
 *
 * rowRef:    the scrolling row
 * sheetsRef: its sheets, in order
 * count:     how many sheets there are (watched again when it changes)
 * Returns { shown: boolean[], controls, atStart, atEnd, goTo(i) }: goTo brings sheet i to the row's start, or as near as the row's
 * end allows; controls: what stands under the row to leaf through it, as CarouselControls takes it, or null where the whole row is
 * in view and there is nothing to leaf through.
 */
export function useDeck(rowRef, sheetsRef, count) {
  const [ratios, setRatios] = useState([]);

  useEffect(() => {
    const row = rowRef.current;
    const sheets = sheetsRef.current.slice(0, count).filter(Boolean);
    if (!row || !sheets.length) return;
    if (!('IntersectionObserver' in window)) {
      setRatios(sheets.map(() => 1));
      return;
    }
    const seen = new Map();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target, e.intersectionRatio);
        setRatios(sheets.map((s) => seen.get(s) ?? 0));
      },
      { root: row, threshold: [0, SHOWN, WHOLE] },
    );
    sheets.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [rowRef, sheetsRef, count]);

  // One step is the distance from one sheet to the next, measured; the row's snap settles it
  const step = useCallback(
    (dir) => {
      const [a, b] = sheetsRef.current;
      if (!a || !b) return;
      rowRef.current.scrollBy({ left: dir * (b.offsetLeft - a.offsetLeft), behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    },
    [rowRef, sheetsRef],
  );

  const goTo = useCallback(
    (i) => {
      const [a] = sheetsRef.current;
      const to = sheetsRef.current[i];
      if (!a || !to) return;
      rowRef.current.scrollTo({ left: to.offsetLeft - a.offsetLeft, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    },
    [rowRef, sheetsRef],
  );

  // Until the sheets have been seen once, neither end says anything
  const isReady = ratios.length > 0;
  const shown = ratios.map((r) => r >= SHOWN);
  const atStart = (ratios[0] ?? 1) >= WHOLE;
  const atEnd = (ratios[count - 1] ?? 1) >= WHOLE;
  const controls = isReady && atStart && atEnd ? null : { isOn: (i) => shown[i], onStep: step, onGo: goTo, atStart, atEnd, pending: !isReady };
  return { shown, controls, atStart, atEnd, goTo };
}

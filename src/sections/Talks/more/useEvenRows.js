import { useEffect, useRef } from 'react';

/**
 * A grid of equal places whose last row isn't left with one or two: as few rows as fit, and the items shared out
 * evenly over them (12 months in a room for 9 go 6 and 6, not 9 and 3). The CSS says how narrow a place may be and
 * takes `--cols` where it is set: `repeat(var(--cols, auto-fill), minmax(…, 1fr))`.
 * Returns the ref for the grid;  count: how many items it holds (the grid may be missing: then nothing is done)
 */
export function useEvenRows(count) {
  const grid = useRef(null);
  useEffect(() => {
    const el = grid.current;
    if (!el) return undefined;
    const share = () => {
      // Without --cols it is auto-fill: as many places as fit, empty ones too
      el.style.removeProperty('--cols');
      const fit = getComputedStyle(el).gridTemplateColumns.split(' ').length;
      el.style.setProperty('--cols', Math.ceil(count / Math.ceil(count / fit)));
    };
    share();
    const watch = new ResizeObserver(share);
    watch.observe(el);
    return () => watch.disconnect();
  }, [count]);
  return grid;
}

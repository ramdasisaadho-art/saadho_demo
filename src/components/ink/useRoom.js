import { useLayoutEffect, useState } from 'react';

/** Hairs stand out of the box by so much, px: the picture is larger all round, but never wider than the window. */
const OUT = 24;

/**
 * How large the box is that a stroke is painted for, and again whenever that changes: { width, height, end, before, after, nth }, or null at first.
 * end: its padding at the end: so much of it is beyond what lies on it
 * before, after: how far the picture may stand out at its sides;  nth: which of the page's quotations it is in, for a stroke of its own
 */
export function useRoom(box) {
  const [room, setRoom] = useState(null);
  useLayoutEffect(() => {
    const el = box.current;
    const nth = Math.max(0, [...document.querySelectorAll('.quotation')].indexOf(el.closest('.quotation')));
    const measure = () => {
      const { left, right } = el.getBoundingClientRect();
      const free = (space) => Math.max(0, Math.min(OUT, Math.floor(space)));
      setRoom({ width: Math.round(el.offsetWidth), height: Math.round(el.offsetHeight), end: parseFloat(getComputedStyle(el).paddingInlineEnd), before: free(left), after: free(document.documentElement.clientWidth - right), nth });
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [box]);
  return room;
}

/** What an <svg> is given that shows a painting made for such a room, and what stands out of it. */
export function frameOf({ width, height, before, after }) {
  const [across, down] = [width + before + after, height + 2 * OUT];
  return { width: across, height: down, viewBox: `${-before} ${-OUT} ${across} ${down}`, style: { margin: `${-OUT}px 0 0 ${-before}px` }, focusable: 'false' };
}

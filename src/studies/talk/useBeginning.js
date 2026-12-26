import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { lineIn } from '#components/talks/read/readingRoom.js';

/** So many rows are kept over the end of the text, so that its last line doesn't stand alone. */
const ROWS = 3;
/** And so much of what was said before is seen going, over the line being said. */
const BEFORE = 5;

/**
 * The beginning of a text that is shut: a window on it, as high as its place. While the film plays the line being
 * said stands at its top, so what he says is there to read under the film before anyone has opened it.
 * place: a ref to the window;  text: one to what is in it
 * Returns { from, to }: what part of its height is seen; null while the text is open.
 */
export function useBeginning(place, text, { now, lines, isOpen }) {
  const [shown, setShown] = useState(null);
  const given = useRef();
  given.current = { now, isOpen };
  const measure = useCallback(() => {
    const { now, isOpen } = given.current;
    if (isOpen || !text.current) return setShown(null);
    const line = now > 0 && lineIn(text.current, now);
    const { top, height } = text.current.getBoundingClientRect();
    const row = parseFloat(getComputedStyle(text.current).lineHeight);
    const at = line ? line.getClientRects()[0].top - top - BEFORE : 0;
    const from = Math.round(Math.max(0, Math.min(at, height - row * ROWS)));
    const to = from + place.current.clientHeight;
    setShown((was) => (was?.from === from && was.to === to ? was : { from, to }));
  }, [place, text]);
  useLayoutEffect(measure, [measure, now, lines, isOpen]);
  useLayoutEffect(() => {
    const seen = new ResizeObserver(measure);
    seen.observe(place.current);
    return () => seen.disconnect();
  }, [measure, place]);
  return shown;
}

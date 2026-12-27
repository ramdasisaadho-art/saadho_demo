import { useLayoutEffect, useRef, useState } from 'react';

/** About so many letters are more than two lines: what the page is built with, until they are measured. */
const TWO_LINES = 100;
/** Hindi's letters reach a little out of their line, in px. */
const REACH = 4;

/** Whether words, once they have come, are more than their place has room for: { says: a ref to it, which hides the rest; isCut } */
export function useIsCut(text = '') {
  const says = useRef(null);
  const [isCut, setCut] = useState(text.length > TWO_LINES);
  useLayoutEffect(() => {
    const el = says.current;
    if (!el) return undefined;
    const look = () => el.clientHeight && setCut(el.scrollHeight > el.clientHeight + REACH);
    look();
    const watch = new ResizeObserver(look);
    [el, el.firstElementChild].forEach((part) => watch.observe(part));
    // The letters may come after the box, and leave its height as it was
    document.fonts.ready.then(look);
    return () => watch.disconnect();
  }, [text]);
  return { says, isCut };
}

import { useLayoutEffect, useRef, useState } from 'react';
import { whenSized } from './whenSized.js';

/** About so many letters are more than two lines: what the page is built with, until they are measured. */
const TWO_LINES = 100;
/** Hindi's letters reach a little out of their line, in px. */
const REACH = 4;

/**
 * Whether words, once they have come, are more than their place has room for: { says: a ref to it, which hides the rest; isCut }
 * guess: what the page is built with
 * held:  all of them are shown: it stays as it was
 */
export function useIsCut(text = '', { guess = text.length > TWO_LINES, held = false } = {}) {
  const says = useRef(null);
  const [isCut, setCut] = useState(guess);
  useLayoutEffect(() => {
    const el = says.current;
    if (!el || held) return undefined;
    return whenSized([el, el.firstElementChild].filter(Boolean), () => {
      // Not while it folds, and is there whole (lib/unfold.js)
      if (!el.clientHeight || el.closest('[data-folds]')) return undefined;
      const isMore = el.scrollHeight > el.clientHeight + REACH;
      return () => setCut(isMore);
    });
  }, [text, held]);
  return { says, isCut };
}

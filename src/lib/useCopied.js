import { useCallback, useEffect, useState } from 'react';

/** How long "Copied" stands, in ms. */
const STANDS = 2400;

/**
 * Copies words, and says so for a while: [state, copy(text), forget()].
 * state: null, 'copied', or 'failed' where the browser doesn't let one: that stands until the next try. copy() tells whether it did.
 * forget(): what would be copied is another thing now, so it no longer says so.
 *
 *   const [copied, copy] = useCopied();
 *   <button onClick={() => copy(url)}>{copied === 'copied' ? words.copied : words.copy}</button>
 */
export function useCopied() {
  const [state, setState] = useState(null);
  useEffect(() => {
    if (state !== 'copied') return undefined;
    const later = setTimeout(() => setState(null), STANDS);
    return () => clearTimeout(later);
  }, [state]);
  const copy = useCallback(async (text) => {
    let isDone = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      isDone = false;
    }
    setState(isDone ? 'copied' : 'failed');
    return isDone;
  }, []);
  const forget = useCallback(() => setState(null), []);
  return [state, copy, forget];
}

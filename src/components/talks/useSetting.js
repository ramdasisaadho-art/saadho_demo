import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

/**
 * What the design of "Read what is said" can ask of the page around it, beside its layout, which its
 * stylesheet says (read/README.md).
 * Read: the design; what one has asked is over when another takes its place
 * Returns { isAlone, setAlone(boolean) }: the film and what is said are alone on the page.
 */
export function useSetting(Read) {
  const [isAlone, setIt] = useState(false);
  // The page is shorter meanwhile; it comes back to where it was
  const place = useRef(null);
  const setAlone = useCallback((alone) => {
    if (alone) place.current ??= window.scrollY;
    setIt(alone);
  }, []);
  useLayoutEffect(() => {
    if (isAlone || place.current === null) return;
    window.scrollTo({ top: place.current, behavior: 'instant' });
    place.current = null;
  }, [isAlone]);
  useEffect(() => () => setAlone(false), [Read, setAlone]);
  return { isAlone, setAlone };
}

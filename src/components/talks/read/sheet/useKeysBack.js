import { useCallback, useEffect, useRef } from 'react';

/**
 * The player takes the keyboard as it starts, and as it is pressed; a sheet the film lies on needs it back for its own keys
 * (Esc, Space).
 * film: a ref to the film's box;  isOpen: the sheet is;  isThere: the player is
 * first(focusVisible): puts the keyboard at the first thing on the sheet; with nothing given it hasn't been there yet, and it is as one came
 * Returns onFocus, for the sheet: it goes back to where it last was there.
 */
export function useKeysBack({ film, isOpen, isThere, first }) {
  const last = useRef(null);
  const toFirst = useRef(first);
  useEffect(() => {
    toFirst.current = first;
  });
  useEffect(() => {
    if (!isOpen) return;
    const box = film.current;
    const takeBack = () => {
      if (document.activeElement?.tagName !== 'IFRAME') return;
      const { el, focusVisible } = last.current ?? {};
      if (el?.isConnected && el.offsetParent) el.focus({ preventScroll: true, focusVisible });
      else toFirst.current();
    };
    takeBack();
    box.addEventListener('pointerleave', takeBack);
    return () => box.removeEventListener('pointerleave', takeBack);
  }, [film, isOpen, isThere]);
  return useCallback((e) => (last.current = { el: e.target, focusVisible: e.target.matches(':focus-visible') }), []);
}

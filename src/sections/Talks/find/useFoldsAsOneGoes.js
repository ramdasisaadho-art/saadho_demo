import { useCallback, useEffect, useEffectEvent, useRef } from 'react';

/** How far the page is scrolled before what lies open over it folds away, in px. */
export const ON = 60;

/**
 * What lies open over the page folds as the reader goes on.
 * isOpen: whether something is, or which: another one begins anew
 * act: folds it;  spare(): how much further they may go first, in px, to see what of it is out of sight
 * Returns again(): the page is about to be taken elsewhere, and how far they go is told from there
 */
export function useFoldsAsOneGoes(isOpen, act, spare) {
  const from = useRef(null);
  const fold = useEffectEvent(act);
  useEffect(() => {
    if (!isOpen) return;
    from.current = window.scrollY;
    let far = 0;
    const look = () => {
      from.current ??= window.scrollY;
      far = Math.max(far, spare?.() ?? 0);
      if (Math.abs(window.scrollY - from.current) > ON + far) fold();
    };
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, [isOpen, spare]);
  return useCallback(() => {
    from.current = null;
  }, []);
}

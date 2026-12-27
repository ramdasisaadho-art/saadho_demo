import { useEffect, useRef } from 'react';

/** How far the page is scrolled before what lies open over it folds away, in px. */
const ON = 60;

/**
 * What lies open over the page folds as the reader goes on.
 * act: folds it;  spare(): how much further they may go first, in px, to see what of it is out of sight
 */
export function useFoldsAsOneGoes(isOpen, act, spare) {
  const latest = useRef(act);
  useEffect(() => {
    latest.current = act;
  });
  useEffect(() => {
    if (!isOpen) return;
    const from = window.scrollY;
    let far = 0;
    const look = () => {
      far = Math.max(far, spare());
      if (Math.abs(window.scrollY - from) > ON + far) latest.current();
    };
    window.addEventListener('scroll', look, { passive: true });
    return () => window.removeEventListener('scroll', look);
  }, [isOpen, spare]);
}

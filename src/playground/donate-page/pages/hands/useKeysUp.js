import { useEffect } from 'react';

/** The keys take at least so much of the window; less is only a bar that comes and goes. */
const KEYS = 140;

/**
 * While a phone's keys are up, `el` ends where they begin: data-keys on it, and --room (how high is what one still sees), --down (how far it was pushed down).
 */
export function useKeysUp(ref, isOpen) {
  useEffect(() => {
    const seen = window.visualViewport;
    if (!isOpen || !seen) return undefined;
    const el = ref.current;
    const look = () => {
      const isUp = seen.scale < 1.05 && window.innerHeight - seen.height > KEYS;
      el.toggleAttribute('data-keys', isUp);
      el.style.setProperty('--room', isUp ? `${Math.round(seen.height)}px` : '');
      el.style.setProperty('--down', isUp ? `${Math.round(seen.offsetTop)}px` : '');
    };
    look();
    seen.addEventListener('resize', look);
    seen.addEventListener('scroll', look);
    return () => {
      seen.removeEventListener('resize', look);
      seen.removeEventListener('scroll', look);
      el.removeAttribute('data-keys');
    };
  }, [ref, isOpen]);
}

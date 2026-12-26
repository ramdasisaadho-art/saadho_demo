import { useEffect, useRef } from 'react';

/**
 * Closes what is open as one leaves it: by a press elsewhere, by the keyboard going on, and on Escape wherever
 * the keyboard is. A sheet that opens over it (a dialog) is no leaving.
 * ref: its element;  leave(by): 'press', 'key' (Escape), or 'focus' (it has gone on to something else)
 */
export function useLeave(ref, isOpen, leave) {
  const latest = useRef(leave);
  useEffect(() => {
    latest.current = leave;
  });
  useEffect(() => {
    if (!isOpen) return;
    const within = ref.current;
    const isElsewhere = (el) => el instanceof Element && !within.contains(el) && !el.closest('dialog');
    const press = (e) => isElsewhere(e.target) && latest.current('press');
    const goOn = (e) => isElsewhere(e.relatedTarget) && latest.current('focus');
    const key = (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented) latest.current('key');
    };
    document.addEventListener('pointerdown', press);
    within.addEventListener('focusout', goOn);
    document.addEventListener('keydown', key);
    return () => {
      document.removeEventListener('pointerdown', press);
      within.removeEventListener('focusout', goOn);
      document.removeEventListener('keydown', key);
    };
  }, [ref, isOpen]);
}

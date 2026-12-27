import { useEffect, useRef } from 'react';
import { isCovered } from '#lib/hooks.js';

/**
 * A search in the head that shows words before anything is written, while it is in use (`on`):
 * a press elsewhere closes it, and so does Esc, from a word too; the arrow down goes from the field to the
 * first word in the mist, the arrows go on from there, and up from the first back to the field.
 * field:   the ref of the input
 * close({ back, isEscape }): `back` where the focus is to return to the field, for it was in the words. Esc closes what is
 *          searched for already by the head's own doing (useEscape)
 * What is pressed on a sheet opened from it is no press elsewhere. A finger that scrolls closes nothing.
 */
export function useSearchInUse({ field, on, close: leave }) {
  const latest = useRef(leave);
  useEffect(() => {
    latest.current = leave;
  });
  // Heard as long as it is in use, not anew with each drawing: the head hears Esc too, and draws before it is heard here
  useEffect(() => {
    if (!on) return;
    const close = (how) => latest.current(how);
    const head = field.current.closest('[data-part="find"]');
    const isSheet = (el) => el.closest('dialog, [role="dialog"]');
    const words = () => [...head.querySelectorAll('[data-mist] li :is(a, button)')].filter((el) => !el.closest('[inert], [data-out]'));

    const onKey = (e) => {
      if (e.defaultPrevented || isSheet(e.target) || isCovered()) return;
      if (e.key === 'Escape') {
        close({ back: words().includes(document.activeElement), isEscape: true });
        return;
      }
      const isField = document.activeElement === field.current;
      const step = isField ? { ArrowDown: 1 }[e.key] : { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      const all = words();
      const at = all.indexOf(document.activeElement);
      if (!step || (at < 0 && !isField)) return;
      e.preventDefault();
      (at + step < 0 ? field.current : all[at + step])?.focus();
    };

    let finger = null;
    const isElsewhere = (el) => !isSheet(el) && !(head.contains(el) && el.closest('a, button, form'));
    const onDown = (e) => {
      if (!isElsewhere(e.target)) return;
      if (e.pointerType === 'mouse') close({});
      else finger = e.pointerId;
    };
    const onUp = (e) => {
      if (e.pointerId !== finger) return;
      finger = null;
      if (e.type === 'pointerup') {
        field.current.blur();
        close({});
      }
    };
    const heard = { keydown: onKey, pointerdown: onDown, pointerup: onUp, pointercancel: onUp };
    Object.entries(heard).forEach(([name, hear]) => document.addEventListener(name, hear));
    return () => Object.entries(heard).forEach(([name, hear]) => document.removeEventListener(name, hear));
  }, [on, field]);
}

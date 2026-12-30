import { useEffect, useLayoutEffect, useState } from 'react';
import { px } from '#lib/motion.js';
import { footOfSight } from './lineTurns.js';

/**
 * Whether a role's sheet, open, is too long for the window, so that one doesn't see its head and its foot at once; and whether its head's button has
 * gone out of sight above: null until it has once. Returns { isLong, isPast }.
 * sheet, cue, foot: refs to the sheet, to that button, and to the sheet's last line;  isOpen;  showsNeeds: whether the requirements are open on it
 */
export function useLongSheet({ sheet, cue, foot }, isOpen, showsNeeds) {
  const [isLong, setLong] = useState(false);
  const [isPast, setPast] = useState(null);
  // Before anything of it moves (sheetGrows.js)
  useLayoutEffect(() => {
    // (As it closes, it stays as it was until it is gone)
    if (!isOpen) return undefined;
    const measures = () => {
      // (without its last line, which has more room in a long one)
      const line = foot.current.offsetHeight + parseFloat(getComputedStyle(foot.current).marginTop);
      setLong(sheet.current.offsetHeight - line > footOfSight(sheet.current) - px('--nav-h'));
    };
    measures();
    window.addEventListener('resize', measures);
    return () => window.removeEventListener('resize', measures);
  }, [isOpen, showsNeeds]);

  // It opens at its head, wherever it was closed from
  useLayoutEffect(() => {
    if (isOpen) setPast(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !isLong) return undefined;
    const top = px('--nav-h');
    const watch = new IntersectionObserver(
      (seen) => {
        const { isIntersecting, boundingClientRect: at } = seen.at(-1);
        setPast((was) => (!isIntersecting && at.top < top) || (was === null ? null : false));
      },
      { rootMargin: `-${top}px 0px 0px` },
    );
    watch.observe(cue.current);
    return () => watch.disconnect();
  }, [isOpen, isLong]);
  return { isLong, isPast };
}

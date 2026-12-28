import { useEffect, useEffectEvent, useState } from 'react';

/** How long something can be undone (ms). A hand or the keyboard on it stops the clock. */
const A_WHILE = 9000;

/** Calls onGone once `what` has been there long enough. Returns what its element is given, so that it stays while it is read. */
export function useAWhile(what, onGone) {
  const [isRead, setRead] = useState(false);
  const gone = useEffectEvent(onGone);
  // The next one begins its own time
  useEffect(() => setRead(false), [what]);
  useEffect(() => {
    if (!what || isRead) return undefined;
    const later = setTimeout(() => gone(), A_WHILE);
    return () => clearTimeout(later);
  }, [what, isRead]);
  return {
    onPointerEnter: () => setRead(true),
    onPointerLeave: () => setRead(false),
    onFocus: (e) => e.target.matches(':focus-visible') && setRead(true),
    onBlur: () => setRead(false),
  };
}

import { useEffect, useState } from 'react';
import { afterTransitions, onceDone } from '#lib/motion.js';

/** Whether something is open, or is folding still: until all that moves in it stands. ref: what it is in. */
export function useUntilFolded(ref, isOpen) {
  const [isShown, setShown] = useState(isOpen);
  if (isOpen && !isShown) setShown(true);
  useEffect(() => {
    if (isOpen || !isShown) return;
    return onceDone(afterTransitions(ref.current), () => setShown(false));
  }, [ref, isOpen, isShown]);
  return isShown;
}

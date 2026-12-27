import { useEffect, useState } from 'react';
import { afterTransitions } from '#lib/motion.js';

/** Whether something is open, or is folding still: until all that moves in it stands. ref: what it is in. */
export function useUntilFolded(ref, isOpen) {
  const [isShown, setShown] = useState(isOpen);
  if (isOpen && !isShown) setShown(true);
  useEffect(() => {
    if (isOpen || !isShown) return;
    let isHere = true;
    afterTransitions(ref.current).then(() => isHere && setShown(false));
    return () => {
      isHere = false;
    };
  }, [ref, isOpen, isShown]);
  return isShown;
}

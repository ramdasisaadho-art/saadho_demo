import { useEffect, useState } from 'react';
import { afterTransitions, onceDone } from '#lib/motion.js';

/**
 * A list that is narrowed goes by its light, and then the new one comes.
 * Returns [what is on show, whether it is leaving]: the leaving list says so to its CSS, which fades it. ref: the list
 */
export function useListTurns(ref, asked) {
  const [shown, setShown] = useState(asked);
  const isLeaving = shown !== asked;
  useEffect(() => {
    if (!isLeaving) return undefined;
    return onceDone(afterTransitions(ref.current, (t) => t.transitionProperty === 'opacity' && t.effect.target === ref.current), () => setShown(asked));
  }, [ref, isLeaving, asked]);
  return [shown, isLeaving];
}

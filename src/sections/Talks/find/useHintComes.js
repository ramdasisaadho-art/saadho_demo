import { useLayoutEffect, useRef } from 'react';
import { comesUp } from '#lib/motion.js';

/**
 * What the empty field says (`hint`, README.md) comes by light when it changes, as a subject is chosen or let go.
 * ref: the field, or the words laid over it
 */
export function useHintComes(ref, hint) {
  const last = useRef(hint);
  useLayoutEffect(() => {
    if (last.current === hint) return;
    last.current = hint;
    // What is written in it stays as it is
    if (ref.current && !ref.current.value) comesUp(ref.current);
  }, [ref, hint]);
}

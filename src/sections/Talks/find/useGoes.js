import { useEffect, useState } from 'react';
import { afterTransitions } from '#lib/motion.js';

/**
 * Where the light in a row is, and how it came there. row: a ref to it;  lit: the place of the lit one, -1 for none.
 * Returns
 *   at:   its place, or the last there was
 *   goes: 'up' where there was none, 'right' or 'left' from another, 'out'; null at first. One that is let go goes out
 *         where it is; while it is still seen to, another that is chosen takes it over, and it goes there from where it is
 *   far:  how many places it goes, 1 at least
 */
export function useGoes(row, lit) {
  const [now, set] = useState({ lit, at: Math.max(lit, 0), goes: null, far: 1, isGone: lit < 0 });
  let next = now;
  if (now.lit !== lit) {
    const by = lit - now.at;
    if (lit < 0) next = { ...now, lit, goes: 'out' };
    else next = { lit, at: lit, goes: now.isGone ? 'up' : by < 0 ? 'left' : 'right', far: now.isGone ? 1 : Math.max(Math.abs(by), 1), isGone: false };
    set(next);
  }
  const isGoing = next.lit < 0 && !next.isGone;
  useEffect(() => {
    if (!isGoing) return undefined;
    let isHere = true;
    afterTransitions(row.current).then(() => isHere && set((last) => (last.lit < 0 ? { ...last, isGone: true } : last)));
    return () => {
      isHere = false;
    };
  }, [row, isGoing]);
  return next;
}

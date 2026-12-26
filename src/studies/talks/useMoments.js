import { useMemo, useState } from 'react';

/**
 * The moments a film was found at, one of them on show: at first the best, then the next in the order of the
 * film, round and round.
 * said: its place of the kind "said", as useFound gives it, or undefined
 * Returns null without one, else { at, text, marks }, the one on show, and
 *   along      where all of them are in the film, 0–1, in its order;  n: which of them it is
 *   move(by)   shows the next (1), or the one before (-1); answers with its second
 */
export function useMoments(said) {
  const order = useMemo(() => said?.along.map((where, i) => ({ where, i })).sort((a, b) => a.where - b.where), [said]);
  const [moved, setMoved] = useState(null);
  if (!said) return null;
  // Another search begins again with its best
  const { at, text, marks, n } = moved?.said === said ? moved : { ...said, n: order.findIndex(({ i }) => !i) };
  return {
    at,
    text,
    marks,
    n,
    along: order.map(({ where }) => where),
    async move(by) {
      const next = (n + by + order.length) % order.length;
      const read = await said.read(order[next].i).catch(() => null);
      if (read) setMoved({ ...read, said, n: next });
      return read?.at;
    },
  };
}

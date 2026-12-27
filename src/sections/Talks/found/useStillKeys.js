import { useState } from 'react';

/**
 * Keys for the cards of a list that changes while a film plays in one of them. A player that is moved in the page begins
 * anew, and that is how React puts a list in another order: so where the order has changed round that card, the others are
 * drawn anew and it stays as it is.
 * list: the finds;  held: the id of the one whose film is there, or null
 * Returns (id) => its key
 */
export function useStillKeys(list, held) {
  const [{ of, turn, own }, set] = useState({ of: list, turn: 0, own: null });
  if (of !== list) {
    const was = new Map(of.map(({ id }, i) => [id, i]));
    const before = held && was.has(held) ? list.slice(0, Math.max(0, list.findIndex(({ id }) => id === held))) : [];
    const isMoved = before.some(({ id }) => was.get(id) > was.get(held));
    set({ of: list, turn: isMoved ? turn + 1 : turn, own: isMoved ? { id: held, key: keyOf(held, turn, own) } : own });
  }
  return (id) => keyOf(id, turn, own);
}

const keyOf = (id, turn, own) => (own?.id === id ? own.key : `${turn} ${id}`);

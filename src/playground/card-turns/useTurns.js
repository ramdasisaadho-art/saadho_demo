import { useCallback, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { turnCard } from './turnCard.js';

/**
 * Which cards of a list are open, and their movement: { list: a ref to give it, open: a Set of ids, turn(id) }.
 * opened: those open at first;  onTurn(id, isOpen): told after
 */
export function useTurns({ opened, onTurn }) {
  const list = useRef(null);
  const [open, setOpen] = useState(() => new Set(opened));
  const turn = useCallback(
    (id) => {
      const card = list.current.querySelector(`[data-talk="${id}"]`);
      turnCard(card, () =>
        flushSync(() =>
          setOpen((was) => {
            const now = new Set(was);
            if (!now.delete(id)) now.add(id);
            return now;
          }),
        ),
      );
      onTurn?.(id, card.classList.contains('is-open'));
    },
    [onTurn],
  );
  return { list, open, turn };
}

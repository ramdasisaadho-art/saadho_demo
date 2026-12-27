import { useState } from 'react';
import { settle } from '#components/talks/rows/settle.js';

/**
 * One find of a list is open at a time, and its card makes room for it where it stands (settle.js, which says how a
 * card's parts are marked): the film grows from where it is seen, what is under it glides.
 * list:  a ref to what holds the cards, each an <article data-card={id}>
 * finds: those that are in it: one that is no longer found isn't open either
 * Returns [open, turn]: the id of the one that is open, or null; turn(id, also) opens it, turn(null, also) closes. `also`
 * is done in the same moment, in the press itself: a film that begins with it.
 */
export function useOpenFind(list, finds) {
  const [open, setOpen] = useState(null);
  if (open && !finds.some(({ id }) => id === open)) setOpen(null);
  const cardOf = (id) => list.current.querySelector(`[data-card="${CSS.escape(id)}"]`);
  function turn(id, also) {
    if (id === open) {
      also?.();
      return;
    }
    const change = () => {
      setOpen(id);
      also?.();
    };
    settle(cardOf(id ?? open), change, id && open ? [cardOf(open)] : []);
  }
  return [open, turn];
}

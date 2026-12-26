import { useRef, useState } from 'react';
import { settle } from '#studies/talks/settle.js';

/**
 * One find of a list is open at a time, and its card makes room for it where it stands (settle.js, which says how a
 * card's parts are marked): the film grows from where it is seen, what is under it glides.
 * list: a ref to what holds the cards, each an <article data-card={id}>
 * Returns [open, turn]: the id of the one that is open, or null; turn(id, also) opens it, turn(null) closes. `also` is
 * done in the same moment, in the press itself: a film that begins with it.
 */
export function useOpenFind(list) {
  const [open, setOpen] = useState(null);
  const now = useRef(null);
  const cardOf = (id) => id && list.current.querySelector(`[data-card="${CSS.escape(id)}"]`);
  function turn(id, also) {
    const was = now.current;
    if (id === was) return also?.();
    now.current = id;
    const other = id && was ? [cardOf(was)] : [];
    settle(cardOf(id ?? was), () => {
      setOpen(id);
      also?.();
    }, other.filter(Boolean));
    return undefined;
  }
  return [open, turn];
}

import { useEffect, useRef } from 'react';

/** The cards that are open now: Map(card → what folds it). */
const open = new Map();

/** A card's own (useFoundTalk): as it opens, one that is open beside it folds, for the place under them is one. Those of
    other rows stay, so nothing goes away over what one reads. */
export function useOneInRow(card, isOpen, turn) {
  const fold = useRef(turn);
  useEffect(() => {
    fold.current = turn;
  });
  useEffect(() => {
    if (!isOpen) return undefined;
    const el = card.current;
    for (const [other, foldIt] of open) {
      // Once this one is there: folding draws the list anew at once, which may not be done while it is drawn
      if (other.offsetTop === el.offsetTop) queueMicrotask(foldIt);
    }
    open.set(el, () => fold.current());
    return () => void open.delete(el);
  }, [card, isOpen]);
}

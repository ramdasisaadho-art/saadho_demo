import { useEffect, useRef } from 'react';

/** Folds the card that is open now, wherever in the list it is: there is one at a time. */
let foldOther = null;

/** isOpen, turn: a card's own (useFoundTalk). As it opens, the one that was open folds. */
export function useOneOpen(isOpen, turn) {
  const fold = useRef(turn);
  useEffect(() => {
    fold.current = turn;
  });
  useEffect(() => {
    if (!isOpen) return undefined;
    const own = () => fold.current();
    foldOther?.();
    foldOther = own;
    return () => {
      if (foldOther === own) foldOther = null;
    };
  }, [isOpen]);
}

import { useCallback, useRef, useState } from 'react';
import { useEscape } from '#lib/hooks.js';

/**
 * Every subject, in the page itself: "Every subject" opens the five places in place of a row of words, and a place
 * unfolds what is in it (PlaceTopics). isIt: whether they open so here; if not, null is all there is of it
 * begins: the name of the place that what is chosen stands in: it is open from the beginning. Returns
 *   isOpen, place: the name of the one that is unfolded, or null
 *   opener, from: refs to what was pressed to open them, and to where the last press was, in px from the window's left
 *   byKey:      a ref: the keyboard opened them
 *   toggle(e):  the press on "Every subject"; again, and the row is as it was
 *   show(name): the press on a place: it unfolds instead of the one before; pressed again it folds
 *   close(e):   all of it, by a press or without one. Esc does so too
 */
export function useEverySubject(isIt, begins = null) {
  const [isOpen, setOpen] = useState(false);
  const [place, setPlace] = useState(null);
  const opener = useRef(null);
  const from = useRef(0);
  const byKey = useRef(false);
  const close = useCallback((e) => {
    if (e) from.current = middleOf(e.currentTarget);
    setOpen(false);
    setPlace(null);
  }, []);
  useEscape(isOpen, () => close());
  if (!isIt) return null;
  return {
    isOpen,
    place,
    opener,
    from,
    byKey,
    toggle: (e) => {
      if (!isOpen) {
        opener.current = e.currentTarget;
        byKey.current = !e.detail;
      }
      from.current = middleOf(e.currentTarget);
      setPlace(isOpen ? null : begins);
      setOpen(!isOpen);
    },
    show: (name) => setPlace(name === place ? null : name),
    close,
  };
}

const middleOf = (el) => {
  const { left, width } = el.getBoundingClientRect();
  return left + width / 2;
};

import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import { useReadingSheet } from '#components/talks/read/sheet/useReadingSheet.js';
import { useHere } from './useHere.js';

/**
 * What the five designs have in common: the sheet (useReadingSheet) with one place in the talk for film and words (useHere).
 * step(n, by): the number of the sentence an arrow goes to from sentence n; a sentence further, where it isn't given
 * read(by):    up and down on the keyboard: one reads on or back, without the film
 * opened():    the sheet has just been opened;  toNow(): one goes back to what is being said
 * Returns { reading, here, step(by), canStep(by), led: the sentence with the word one looks for, or null }.
 */
export function useOpenRoom(given, { step: next = (n, by) => n + by, read, opened, toNow }) {
  const here = useHere(given);
  const latest = useRef(null);
  const step = useCallback((by) => latest.current.step(by), []);
  const reading = useReadingSheet(here.given, {
    toNow,
    opened,
    comes: true,
    keys: { ArrowLeft: () => step(-1), ArrowRight: () => step(1), ArrowUp: () => read(-1), ArrowDown: () => read(1) },
  });
  const { pieces, now, looked, isFinding, isOpen } = reading;
  const { find, film } = given;
  const last = (pieces?.length ?? 1) - 1;
  const canStep = (by) => {
    const n = next(now, by);
    return n >= 0 && n <= last;
  };
  useLayoutEffect(() => {
    latest.current = {
      step(by) {
        if (find.isOpen && find.isOwn && find.count) return find.step(by);
        if (!canStep(by)) return;
        toNow();
        here.go(next(now, by));
      },
    };
  });

  // One is led to the word looked for; who comes from a search, until the film plays
  const led = looked && (isFinding || (find.isOpen && !film.isOn)) ? looked.piece : null;
  // At rest that is where he would begin
  const { go, runs, clear } = here;
  useEffect(() => {
    if (led !== null && !runs && isOpen) go(led);
  }, [led, runs, isOpen, go]);
  // Left, the film is again where it was
  useEffect(() => {
    if (!isOpen) clear();
  }, [isOpen, clear]);
  return { reading, here, step, canStep, led };
}

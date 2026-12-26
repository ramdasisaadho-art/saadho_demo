import { useEffect, useLayoutEffect, useRef } from 'react';
import { bring, lineIn } from './readingRoom.js';
import { useReadAlong } from './useReadAlong.js';

/**
 * Keeps in sight what the reader is after: the line being said as the film plays, the word they go to, the
 * line they arrived at from a search. It never takes the page from someone who reads elsewhere.
 * list:   a ref to the element whose children are the lines, one each, or which holds them as data-line="{number}"
 * given:  what the design was given: { text, film, find, asked }
 * pace:   how long it takes to go to one, in ms; else the browser's own way
 * isOpen: the lines are there to read;  begins: go to the line the film begins at, as they first come
 * Returns { isAway: what is being said is out of sight, back(): to it, hold(): the design moves the text itself just
 * now, and it is left there for a while }.
 */
export function useInSight(list, { text, film, find }, { isOpen = true, begins = false, pace } = {}) {
  const { lines } = text;
  const { now } = film;
  const along = useReadAlong({ list, now, isOn: film.isOn && isOpen, stays: film.stays, key: lines, pace });

  // Opened by a search, the page is there at once; and again when the letters have come, which move it
  const isArriving = useRef(true);
  useLayoutEffect(() => {
    if (!lines || !isOpen || !isArriving.current) return;
    isArriving.current = false;
    if (now < 1 || !begins) return;
    const go = () => list.current && bring(lineIn(list.current, now), { atOnce: true });
    go();
    const y = window.scrollY;
    document.fonts.ready.then(() => Math.abs(window.scrollY - y) < 2 && go());
  }, [lines, isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // The word looked at comes into sight, but for the first one of a search one arrives from: that is where one is
  const { looked, isOwn } = find;
  useEffect(() => {
    const line = looked && lineIn(list.current, looked.line);
    if (!line || !isOwn || !isOpen) return;
    along.hold();
    bring(line, { pace });
  }, [looked?.line, looked?.n, isOwn, isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  return along;
}

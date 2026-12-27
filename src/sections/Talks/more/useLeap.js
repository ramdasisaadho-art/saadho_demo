import { useEffect, useRef, useState } from 'react';

/**
 * The way to another time, where a design has motions of its own for it (README.md, `moves`): what is in sight begins to go at
 * the press itself (`leaves`), and the list begins there right after, once that is on its way: a long list may take a moment,
 * and nothing stands still meanwhile. However quick the presses, it is the last of them that counts; by the browser's Back, or
 * with another choice, none does. Without such motions the list begins there at once.
 * view: which list it is;  begin(time): begins it there
 * Returns { isAway: they are going;  leap(time) }
 */
export function useLeap({ view, moves, begin }) {
  const [asked, ask] = useState(null);
  if (asked && asked.view !== view) ask(null);
  const land = useRef(begin);
  useEffect(() => {
    land.current = begin;
  });
  useEffect(() => {
    if (!asked) return undefined;
    const stays = () => ask(null);
    window.addEventListener('popstate', stays);
    // Two frames on, what goes is drawn, and goes on by itself
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        ask(null);
        land.current(asked.time);
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('popstate', stays);
    };
  }, [asked]);
  // TODO(motion, high): fault: at the top of /talks press "2026" over the list and choose a year: in the first frame the whole head with the search is gone and the header turns light, while the films that were there lie
  // over the panel of years that is still open, words over words, for about 200 ms until the leaf goes down. Only what is in the list is laid on the leaf (rests/leaves.js); the page is moved at once under all the rest. Let the
  // panel fold first (or go by light in --dur-quick), and lay the head on the leaf too, so that one whole picture goes. Seen at 1130 and 556px, before the end of the list was reworked: look again first. Check from the top of the page, and from the middle, at a tenth of the speed.
  const leap = (time) => {
    if (!moves.current) return begin(time);
    moves.current.leaves('begin');
    ask({ time, view });
  };
  return { isAway: Boolean(asked), leap };
}

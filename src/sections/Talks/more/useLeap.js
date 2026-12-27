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
  const leap = (time) => {
    if (!moves.current) return begin(time);
    moves.current.leaves('begin');
    ask({ time, view });
  };
  return { isAway: Boolean(asked), leap };
}

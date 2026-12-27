import { useEffect, useRef, useState } from 'react';
import { afterTransitions } from '#lib/motion.js';

/**
 * The way to another time, where a design has motions of its own for it (README.md, `moves`): the films in sight go by light
 * (data-away), and only then does the list begin there. However quick the presses, it is the last of them that counts; by the
 * browser's Back, or with another choice, none does. Without such motions the list begins there at once.
 * view: which list it is;  begin(time): begins it there
 * Returns { isAway: they are going;  leap(time) }
 */
export function useLeap({ view, within, moves, begin }) {
  const [asked, ask] = useState(null);
  if (asked && asked.view !== view) ask(null);
  const land = useRef(begin);
  useEffect(() => {
    land.current = begin;
  });
  useEffect(() => {
    if (!asked) return undefined;
    let isHere = true;
    const stays = () => ask(null);
    window.addEventListener('popstate', stays);
    afterTransitions(within.current, (t) => t.transitionProperty === 'opacity' && t.effect.target.parentElement.hasAttribute('data-away')).then(() => {
      if (!isHere) return;
      ask(null);
      land.current(asked.time);
    });
    return () => {
      isHere = false;
      window.removeEventListener('popstate', stays);
    };
  }, [asked, within]);
  return { isAway: Boolean(asked), leap: (time) => (moves.current ? ask({ time, view }) : begin(time)) };
}

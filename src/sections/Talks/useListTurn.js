import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { afterTransitions } from '#lib/motion.js';

/** How long talks that have yet to come are waited for, in ms. */
const PATIENCE = 4000;

/**
 * The list turns to another by light (talks-page.css): the films in sight go, and only then come those that were
 * chosen, so the page never becomes shorter in anyone's sight. However quick the choices, what comes is the last
 * of them. If one is further down than the films begin, it is there that the new ones are met.
 * on:    the head stays as it is with a subject chosen (Tags.stays); without it the list is the new one at once
 * now:   all that the list is drawn by, { list, … }: list.view says which it is (useTalksPage)
 * place: a ref to what holds it;  films: a ref to the films
 * Returns { shown: what is drawn, `now` or what it was before;  turns: it is about to change }
 */
export function useListTurn({ on, now, place, films }) {
  const { view, isAwaited, asked } = now.list;
  const [seen, setSeen] = useState(view);
  const turns = on && seen !== view;
  const last = useRef(now);
  useEffect(() => {
    if (turns) return;
    last.current = now;
    asked.current = false;
  });

  useLayoutEffect(() => {
    if (!turns) return;
    // From now on what is new in it comes by light, not as the page opens
    place.current.dataset.turned = '';
    if (isAwaited || asked.current) return;
    // By the browser's Back the page goes to where it was at once, and needs its length: the films only come by light
    place.current.dataset.turns = 'at-once';
    void getComputedStyle(films.current).opacity;
    setSeen(view);
  }, [turns, isAwaited, asked, view, place, films]);

  useEffect(() => {
    if (!turns) return;
    let here = true;
    const turn = () => here && setSeen(view);
    const wait = isAwaited && setTimeout(turn, PATIENCE);
    if (!isAwaited) afterTransitions(films.current, (t) => t.transitionProperty === 'opacity' && t.effect.target === films.current).then(turn);
    return () => {
      here = false;
      clearTimeout(wait);
    };
  }, [turns, isAwaited, view, films]);

  const drawn = useRef(seen);
  useLayoutEffect(() => {
    if (drawn.current === seen) return;
    drawn.current = seen;
    if (!asked.current) return;
    const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + parseFloat(getComputedStyle(films.current).scrollMarginTop);
    if (films.current.getBoundingClientRect().top < top - 1) films.current.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [seen, asked, films]);

  return { shown: turns ? last.current : now, turns };
}

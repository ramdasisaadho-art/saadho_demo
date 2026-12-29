import { useEffect, useRef, useState } from 'react';
import { useDeck } from '#sections/parts/useDeck.js';

/**
 * Which slide of a row stands in front: the one at the row's start, and at the row's end the last. (useDeck says which are in view: on a
 * wide window two are, and only one has its words lit.) A press brings a slide to the front at once, and the row goes after it.
 * Returns { front, goTo(i) }.
 */
export function useFront(row, slides, count) {
  const [front, setFront] = useState(0);
  const { goTo: scrollTo } = useDeck(row, slides, count);
  // The slide the row is on its way to: those it passes don't come to the front
  const aim = useRef(null);

  useEffect(() => {
    const el = row.current;
    const placeOf = (slide) => Math.min(slide.offsetLeft - slides.current[0].offsetLeft, el.scrollWidth - el.clientWidth);
    const onScroll = () => {
      const away = slides.current.slice(0, count).map((slide) => Math.abs(placeOf(slide) - el.scrollLeft));
      if (aim.current !== null) {
        if (away[aim.current] < 2) aim.current = null;
        return;
      }
      setFront(away.indexOf(Math.min(...away)));
    };
    const byHand = () => {
      aim.current = null;
    };
    const listeners = new AbortController();
    const quiet = { passive: true, signal: listeners.signal };
    el.addEventListener('scroll', onScroll, quiet);
    for (const type of ['pointerdown', 'touchstart', 'wheel']) el.addEventListener(type, byHand, quiet);
    return () => listeners.abort();
  }, [row, slides, count]);

  const goTo = (i) => {
    if (i < 0 || i >= count || i === front) return;
    aim.current = i;
    setFront(i);
    scrollTo(i);
  };
  return { front, goTo };
}

import { useRef } from 'react';

/**
 * The leaf lies on one of the two pages, and what it lies on is there all the time, under it: whoever comes to it by the keyboard is taken to where it
 * has turned away. showsFirst, showsSecond: for the focus of what stands at the left, under the leaf once it has turned, and at the right.
 */
export function useTurned() {
  const way = useRef(null);
  const go = (isSecond) => (event) => {
    const { top, height } = way.current.getBoundingClientRect();
    const room = height - window.innerHeight;
    // Where the leaf doesn't turn (clear.css), nothing lies under it
    if (!event.target.matches(':focus-visible') || getComputedStyle(way.current).getPropertyValue('--clear-turns') !== '1') return;
    const gone = -top / room;
    if (isSecond ? gone < 0.8 : gone > 0.2) window.scrollBy({ top: top + (isSecond ? room : 0), behavior: 'smooth' });
  };
  return { way, showsFirst: go(false), showsSecond: go(true) };
}

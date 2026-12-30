import { useEffect, useRef, useState } from 'react';

/** For so long the page must have been still, in ms. */
const STILL = 200;

/**
 * Takes the section's stretch away (--stretch) once it is over, so that nobody who goes back up scrolls through it with nothing moving. The page grows shorter
 * and is moved up by as much, in one: what one sees stays where it is, to the pixel. For that a pixel of the stretch is left, and its fraction.
 * Never under way: only once the page is at rest and no finger lies on it, for moving the page ends its glide. And not while a part of the stretch itself is
 * in sight, as in a very high window: then at a later rest.
 * track:  the section; what stays in the window is its first child
 * isOver: whether what the stretch is for is over
 */
export function useShorter(track, isOver) {
  const [isShort, setShort] = useState(false);
  const isHeld = useRef(false);

  // From the first on: a finger may lie there already when it is over
  useEffect(() => {
    if (isShort) return;
    const ends = new AbortController();
    const hold = (e) => {
      isHeld.current = e.touches.length > 0;
    };
    ['touchstart', 'touchend', 'touchcancel'].forEach((kind) => window.addEventListener(kind, hold, { passive: true, signal: ends.signal }));
    return () => ends.abort();
  }, [isShort]);

  useEffect(() => {
    if (!isOver || isShort) return;
    const whole = track.current;
    const [stays] = whole.children;
    const root = document.documentElement;
    const tellsEnd = 'onscrollend' in window;
    const ends = new AbortController();
    let isMoving = false;
    let still = 0;

    const shorten = () => {
      const all = whole.getBoundingClientRect();
      const seen = stays.getBoundingClientRect();
      const stretch = all.height - seen.height;
      const isInSight = all.bottom - seen.bottom >= 1 && seen.bottom < window.innerHeight && all.bottom > 0;
      if (isInSight) return;
      if (stretch >= 2) {
        // The browser would hold the page in its place as well, and it would be moved twice
        root.style.overflowAnchor = 'none';
        whole.style.setProperty('--stretch', `${1 + (stretch % 1)}px`);
        const by = Math.floor(stays.getBoundingClientRect().top - seen.top + 0.01);
        if (by) window.scrollBy({ top: by, behavior: 'instant' });
        requestAnimationFrame(() => requestAnimationFrame(() => root.style.removeProperty('overflow-anchor')));
      }
      setShort(true);
    };

    const wait = () => {
      clearTimeout(still);
      if (!isMoving && !isHeld.current) still = setTimeout(shorten, STILL);
    };
    const on = (kind, does) => window.addEventListener(kind, does, { passive: true, signal: ends.signal });
    on('scroll', () => {
      isMoving = tellsEnd;
      wait();
    });
    on('scrollend', () => {
      isMoving = false;
      wait();
    });
    ['touchstart', 'touchend', 'touchcancel'].forEach((kind) => on(kind, wait));
    wait();
    return () => {
      ends.abort();
      clearTimeout(still);
    };
  }, [track, isOver, isShort]);
}

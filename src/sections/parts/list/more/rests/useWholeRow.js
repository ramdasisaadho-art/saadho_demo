import { useEffect } from 'react';
import { placeOf } from './placeOf.js';

/**
 * Where the list has gone on into another year, its last row may be left with a place or two: the films that belong there come
 * too, while the row is still under the screen. So one always goes on from a whole row, and what comes begins a row of its own.
 * ref: the foot, under the list;  bring(count): brings so many, null where none are to come;  key: what the list is now
 */
export function useWholeRow(ref, bring, key) {
  useEffect(() => {
    const last = bring && [...ref.current.closest('[data-list]').querySelectorAll('article')].at(-1);
    if (!last || ref.current.getBoundingClientRect().top < window.innerHeight) return;
    const own = placeOf(last);
    const grid = own.parentElement;
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
    const places = Math.round((grid.offsetWidth + gap) / (own.offsetWidth + gap));
    // Counted, for a row that isn't full may stand in the middle
    const free = places - [...grid.children].filter((one) => one.offsetTop === own.offsetTop).length;
    if (free > 0) bring(free);
    // As the list changes, and not with each render
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
}

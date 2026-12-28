import { useEffect } from 'react';
import { NAV_COMPACT, TABBAR_HIDDEN } from '#lib/breakpoints.js';
import { px } from '#lib/motion.js';
import { seenRoom } from '#lib/seenRoom.js';

/** A paper's distance from the window's edges, and the least it may be high, in px. */
export const EDGE = { phone: 8, else: 16 };
const LEAST = 220;

/** How high a paper may be that stands `top` px under the window's top: down to the keyboard, or the circle on the bottom bar. */
export function roomUnder(top, edge) {
  const seen = seenRoom();
  const hasBar = !seen.hasKeys && window.matchMedia(NAV_COMPACT).matches && !window.matchMedia(TABBAR_HIDDEN).matches;
  const bar = hasBar ? px('--tabbar-h') + px('--tabbar-reach') : 0;
  return Math.max(LEAST, seen.top + seen.height - top - edge - bar);
}

/** While `on`, a finger moves what is on the paper, where there is more of it ([data-scrolls]), and never the page. */
export function useHeldPage(place, on) {
  useEffect(() => {
    if (!on) return;
    const at = place.current;
    const hold = (e) => {
      const rows = e.target.closest('[data-scrolls]');
      if (!rows || (rows.scrollHeight <= rows.clientHeight && rows.scrollWidth <= rows.clientWidth)) e.preventDefault();
    };
    at.addEventListener('touchmove', hold, { passive: false });
    return () => at.removeEventListener('touchmove', hold);
  }, [on, place]);
}

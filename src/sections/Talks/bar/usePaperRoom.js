import { useEffect, useLayoutEffect } from 'react';
import { NAV_COMPACT, TABBAR_HIDDEN } from '#lib/breakpoints.js';
import { useScrollLock } from '#lib/hooks.js';
import { token } from '#lib/motion.js';

/** The paper's distance from the window's edges, and the least it may be high, in px. */
const EDGE = { phone: 8, else: 16 };
const LEAST = 220;
/* TODO(code, mid): whether a keyboard stands in the window is worked out here, in components/talks/read/sheet/useEvening.js and in forms/sheet/unfoldSheet.js, each with its own 120.
   The other two know that a page that is pinched larger has no keyboard (scale); this doesn't, so the papers get low then. One seenRoom() in lib/ → { top, height, hasKeys }
   for all three. EDGE below stands in usePebbleShape.js too. */
/** The window is lower than itself by more than this: a keyboard stands in it. */
const KEYBOARD = 120;

/** How high a paper may be that stands `top` px under the window's top: down to the keyboard, or the circle on the bottom bar. */
export function roomUnder(top, edge) {
  const view = window.visualViewport;
  const typing = window.innerHeight - view.height > KEYBOARD;
  const hasBar = !typing && window.matchMedia(NAV_COMPACT).matches && !window.matchMedia(TABBAR_HIDDEN).matches;
  const bar = hasBar ? parseFloat(token('--tabbar-h')) + parseFloat(token('--tabbar-reach')) : 0;
  return Math.max(LEAST, view.offsetTop + view.height - top - edge - bar);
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

/**
 * How high the search's paper stands, and how high it may, in px, written on its place:
 *   --h     as high as what is on it, and while it is open never less than it was, so nothing breathes
 *           while one types
 *   --room  as high as it may be: down to the keyboard, or the bottom bar
 *   --off   on a phone, how far it goes from where it would stand in a page at its top to the window's top
 * On a phone the page behind is held still.
 * place: a ref to its place in the page, which has the paper as `.search-paper__sheet`;  paper: a ref to that
 */
export function usePaperRoom(place, paper, { isOpen, isPhone }) {
  // A narrow window with a scroll bar keeps it, or the page would shift
  useScrollLock(isOpen && isPhone && window.innerWidth === document.documentElement.clientWidth);

  useLayoutEffect(() => {
    if (!isOpen) return;
    const at = place.current;
    const on = paper.current.lastElementChild;
    const view = window.visualViewport;
    const set = (name, px) => at.style.setProperty(name, `${Math.round(px)}px`);

    const measure = () => {
      const edge = isPhone ? EDGE.phone : EDGE.else;
      const rests = at.getBoundingClientRect().top + paper.current.offsetTop;
      const top = isPhone ? view.offsetTop + edge : rests;
      set('--off', top - rests);
      set('--room', roomUnder(top, edge));
    };
    const grow = () => set('--h', on.offsetHeight);
    const again = () => {
      measure();
      grow();
    };
    at.style.removeProperty('--h');
    again();
    let frame = 0;
    const grown = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(grow);
    });
    grown.observe(on);
    view.addEventListener('resize', again);
    if (isPhone) view.addEventListener('scroll', again);
    return () => {
      grown.disconnect();
      cancelAnimationFrame(frame);
      view.removeEventListener('resize', again);
      view.removeEventListener('scroll', again);
    };
  }, [isOpen, isPhone, place, paper]);

  useHeldPage(place, isOpen && isPhone);
}

import { useLayoutEffect } from 'react';
import { useScrollLock } from '#lib/hooks.js';
import { seenRoom } from '#lib/seenRoom.js';
import { EDGE, roomUnder, useHeldPage } from '#sections/parts/list/bar/paperRoom.js';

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
      const top = isPhone ? seenRoom().top + edge : rests;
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

import { useCallback, useLayoutEffect } from 'react';
import { roomUnder } from '../bar/usePaperRoom.js';

/** How far the glass stays from the window's foot, in px. */
const EDGE = 12;

/**
 * How high what the search's glass grows into is, in px, written on what grows (`data-grows`) for the glass to follow:
 *   --menu-h     as high as what is in it, while a place unfolds too
 *   --menu-room  as high as it may be: down to the window's foot, or the bottom bar. What is longer slides in it
 * room: a ref to what holds the lines, in what grows
 * Returns hidden(): how much of it stands below the window's foot, where that is very low
 */
export function useMenuRoom(room, isOpen) {
  useLayoutEffect(() => {
    if (!isOpen) return;
    const lines = room.current;
    const root = lines.closest('[data-grows]');
    const put = (name, px) => root.style.setProperty(name, `${Math.round(px)}px`);
    const measure = () => put('--menu-h', lines.offsetHeight);
    // Where the search has its place now, for the page may have been scrolled a little, and the search is on its way there
    const look = () => {
      put('--menu-room', roomUnder(root.parentElement.getBoundingClientRect().top + root.offsetHeight, EDGE));
      measure();
    };
    look();
    const grown = new ResizeObserver(measure);
    grown.observe(lines);
    window.visualViewport.addEventListener('resize', look);
    return () => {
      grown.disconnect();
      window.visualViewport.removeEventListener('resize', look);
    };
  }, [room, isOpen]);
  return useCallback(() => Math.max(0, room.current.getBoundingClientRect().bottom - window.innerHeight), [room]);
}

import { useEffect, useState } from 'react';

/* Where a part of the page is, and how one gets to see it (the studies' panel) */

/** So much of a part is enough to know it by, and to judge it by (px). */
const ENOUGH = 140;
/** Between the header and a part that is brought into sight (px). */
const AIR = 24;
/** How often a part is looked for that may come and go (ms). */
const OFTEN = 250;

const header = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 0;

export function isInSight(el) {
  const { top, bottom } = el.getBoundingClientRect();
  return Math.min(bottom, window.innerHeight) - Math.max(top, 0) >= Math.min(ENOUGH, bottom - top);
}

/** Goes to it, if it is out of sight. */
export function bringIntoSight(el, behavior) {
  if (isInSight(el)) return;
  window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - header() - AIR, behavior });
}

/** Whether a part is on the page now: some come with a scroll or a search, and go. at: () => its element or null */
export function useIsThere(at) {
  const [isThere, set] = useState(() => Boolean(at()));
  useEffect(() => {
    const look = () => set(Boolean(at()));
    look();
    const often = setInterval(look, OFTEN);
    return () => clearInterval(often);
  }, [at]);
  return isThere;
}

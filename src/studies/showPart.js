import { bringIntoSight } from './onPage.js';

/*
  From the playground to where a part stands on its page, or on the page's study: the page comes to it, and a line is drawn
  round it for a moment. Kept for this tab, and only until that page is there.
*/
const KEY = 'saadho-show-part';
/** How long the part may take to be there, how long the page to stand still, and how long the line stays (ms). */
const AT_MOST = 6000;
const STANDS = 700;
/** What is pressed for has so long to come, before it is pressed for again: a page isn't in use at once (ms). */
const OPENS = 1500;
const SHOWS = 2200;

/** part: { at: a selector, name, scroll?: it is there once one has scrolled so far, px; opens?: it is there once this is pressed, a selector } */
export function leaveWord(address, part) {
  if (!part.at) return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ ...part, path: new URL(address, window.location.origin).pathname }));
  } catch {
    // No storage here: the page opens at its top
  }
}

export function showPart() {
  let part;
  try {
    part = JSON.parse(sessionStorage.getItem(KEY));
    sessionStorage.removeItem(KEY);
  } catch {
    // None left
  }
  if (part?.path !== window.location.pathname) return;
  if (part.scroll) window.scrollTo({ top: part.scroll, behavior: 'instant' });
  // What opens is often there before, folded
  const isOpen = (el) => !part.opens || (!el.closest('[inert]') && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }));
  const find = () => [...document.querySelectorAll(part.at)].find((el) => el.getClientRects().length && isOpen(el)) ?? null;
  const since = performance.now();
  let pressed = 0;
  const look = setInterval(() => {
    if (part.opens && !find() && performance.now() - pressed > OPENS) {
      const door = document.querySelector(part.opens);
      if (door) bringIntoSight(door, 'instant');
      door?.click();
      pressed = performance.now();
    }
    const isLate = performance.now() - since > AT_MOST;
    if (!find() && !isLate) return;
    clearInterval(look);
    if (isLate) return;
    setTimeout(async () => {
      // Only now: a page as it is finished has no use for them
      const [{ createElement }, { createRoot }, { PartOutline }] = await Promise.all([import('react'), import('react-dom/client'), import('./PartOutline.jsx')]);
      if (!find()) return;
      if (!part.scroll) bringIntoSight(find(), 'instant');
      const root = createRoot(document.createElement('div'));
      root.render(createElement(PartOutline, { at: find, name: part.name, isOver: true }));
      setTimeout(() => root.unmount(), SHOWS);
    }, STANDS);
  }, 100);
}

import { useLayoutEffect } from 'react';
import { token } from '#lib/motion.js';
import { roomUnder } from './usePaperRoom.js';

/** How wide each is, in px, and how narrow it may be to keep its place in the header's line, clear of the logo. */
const WIDE = { years: 640, subjects: 860, search: 620 };
const LEAST = { years: 540, subjects: 860, search: 540 };
/** The room between the logo and the paper, and between the header and a paper under it. */
const CLEAR = 16;
const UNDER = 8;
/** A paper under the header has at least this height to grow into, in px; what is longer scrolls on it. */
const HIGH = 420;
/** From the window's edges to the paper's; and to the pebble's on a phone, where it stands at the header's end. */
const EDGE = { phone: 8, else: 16 };
const PHONE_END = 14;
/** How much of the pebble lies over the header's lower edge, where the site's links have its line. */
const OVER = 16;
/** From the pebble's left edge to the paper's words: its own first word stands so far in (bar-pebble.css). */
const IN = 10;

/**
 * The pebble's shape, at rest and open, in px, for its CSS to move between:
 *   --l --t --h, --right  the paper as it is now: its corner, its height, and what is free at its right;  --r: its corners
 *   --line-x --line-y     where its words stand;  --back: how far the magnifier goes, to begin the field
 *   --rl --rt --rw --rh   the pebble at rest, for its shadow
 * and on each page --w and --room, on its shadow --l, --t, --w, --h.
 * Wide enough, it opens in the header's line, where the pebble is; else under the header, so that the logo is in
 * sight, whole, where the window is high enough. On a phone, and where it is not, it has the window's top. None of
 * this asks what is on the paper, so that may grow while it is open: the paper grows down with it, from where it is.
 * It follows what is on it: the words of the line, the height of a page. A search never gets lower while it is open, so
 * nothing breathes while one types.
 * whole: a ref to all of it;  open: 'years', 'subjects', 'search' or null;  place: where it is drawn, once that is there
 */
export function usePebbleShape(whole, open, place) {
  useLayoutEffect(() => {
    if (!place) return;
    const root = whole.current;
    const line = root.querySelector('.pebble__line');
    const page = open && root.querySelector(`.pebble__page[data-kind="${open}"]`);
    const on = page?.firstElementChild;
    const shade = open && root.querySelector(`.pebble__shade[data-kind="${open}"]`);
    let highest = 0;
    const put = (el, values) => Object.entries(values).forEach(([name, px]) => el.style.setProperty(`--${name}`, `${Math.round(px)}px`));

    const measure = () => {
      const width = document.documentElement.clientWidth;
      const isPhone = width < 600;
      const nav = parseFloat(token('--nav-h'));
      const [w, h] = [line.offsetWidth, line.offsetHeight];
      const rests = {
        l: isPhone ? width - PHONE_END - w : (width - w) / 2,
        t: document.documentElement.dataset.navLayout === 'full' ? nav - OVER : (nav - h) / 2,
        w,
        h,
      };
      const sets = parseFloat(getComputedStyle(line).paddingLeft) + IN;
      const search = line.lastElementChild;
      put(root, { rl: rests.l, rt: rests.t, rw: w, rh: h, back: search.offsetLeft + (search.offsetWidth - search.firstElementChild.clientWidth) / 2 - sets });
      if (!open) {
        put(root, { l: rests.l, t: rests.t, h, right: width - rests.l - w, r: h / 2, 'line-x': rests.l, 'line-y': rests.t });
        return;
      }
      const edge = isPhone ? EDGE.phone : EDGE.else;
      const at = { w: Math.min(WIDE[open], width - 2 * edge), t: isPhone ? edge : rests.t };
      const logo = root.ownerDocument.querySelector('.nav__logo').getBoundingClientRect();
      const free = width - 2 * (logo.right + CLEAR);
      const covers = !isPhone && rests.t < nav - OVER && free < at.w;
      if (covers && free >= LEAST[open]) at.w = free;
      let room = roomUnder(at.t, edge);
      put(page, { w: at.w, room });
      if (covers && at.w !== free) {
        const lower = roomUnder(nav + UNDER, edge);
        if (lower >= HIGH) [at.t, room] = [nav + UNDER, lower];
        // No piece of the logo looks out from behind it
        else at.w = Math.min(width - 2 * edge, 2 * WIDE.subjects);
      }
      at.l = (width - at.w) / 2;
      put(page, { w: at.w, room });
      at.h = on.offsetHeight;
      if (open === 'search') at.h = highest = Math.min(Math.max(highest, at.h), room);
      put(shade, at);
      const pad = parseFloat(getComputedStyle(page).getPropertyValue('--pad'));
      put(root, {
        l: at.l,
        t: at.t,
        h: at.h,
        right: width - at.l - at.w,
        r: 24,
        'line-x': at.l + pad - sets,
        'line-y': at.t + (parseFloat(getComputedStyle(page).getPropertyValue('--head')) - h) / 2,
      });
    };
    measure();

    let frame = 0;
    const soon = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const grown = new ResizeObserver(soon);
    grown.observe(line);
    if (on) grown.observe(on);
    // The header's own layout is decided after the window's width (useNavLayout)
    const layout = new MutationObserver(soon);
    layout.observe(document.documentElement, { attributeFilter: ['data-nav-layout'] });
    window.addEventListener('resize', soon);
    window.visualViewport.addEventListener('resize', soon);
    return () => {
      cancelAnimationFrame(frame);
      grown.disconnect();
      layout.disconnect();
      window.removeEventListener('resize', soon);
      window.visualViewport.removeEventListener('resize', soon);
    };
  }, [whole, open, place]);
}

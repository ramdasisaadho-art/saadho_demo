import { useLayoutEffect } from 'react';
import { token } from '#lib/motion.js';
import { roomUnder } from './usePaperRoom.js';

/** How wide each is, in px, and how narrow it may be to keep its place in the header's line, clear of the logo. */
const WIDE = { years: 640, subjects: 860, search: 460 };
const LEAST = { years: 540, subjects: 860 };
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
/** The field: from the paper's left edge to its magnifier, that and the room after it, the words' room to the ×, and the ×. */
const FIELD = { in: 17, sign: 31, after: 4, stop: 46 };
/** The magnifier in the middle of its 44px. */
const SIGN = 12;

/**
 * The pebble's shape, at rest and open, in px, for its CSS to move between:
 *   --l --t --h, --right  the paper as it is now: its corner, its height, and what is free at its right;  --r: its corners
 *   --line-x --line-y     where its words stand;  --sign-x: the magnifier, at their end or where the field begins
 *   --field-w --stop-x    how wide the field is, and where its × stands
 * and on each page --w and --room, on its shadow --l, --t, --w, --h.
 * Wide enough, it opens in the header's line, where the pebble is; else under the header, so that the logo is in
 * sight, whole, where the window is high enough. On a phone, and where it is not, it has the window's top. None of
 * this asks what is on the paper, so that may grow while it is open: the paper grows down with it, from where it is.
 * It follows what is on it: the words of the line, the height of a page.
 * The search is no paper: the pebble stays as high as it is and where it is, and only gets wider, as far as the logo. Folded with
 * words it is as wide as they are.
 * whole: a ref to all of it;  open: 'years', 'subjects', 'search' or null;  field: 'open', 'says' or null (PebbleField)
 * place: where it is drawn, once that is there
 */
export function usePebbleShape(whole, { open, field, place }) {
  useLayoutEffect(() => {
    if (!place) return;
    const root = whole.current;
    const line = root.querySelector('.pebble__line');
    const page = open && root.querySelector(`.pebble__page[data-kind="${open}"]`);
    const on = page?.firstElementChild;
    const shade = open && root.querySelector(`.pebble__shade[data-kind="${open}"]`);
    const written = root.querySelector('.pebble-field__measure');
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
      const sign = line.lastElementChild.offsetLeft;
      const logo = root.ownerDocument.querySelector('.nav__logo').getBoundingClientRect();
      const slim = (at) => put(root, { l: at.l, t: at.t, h, right: width - at.l - at.w, r: h / 2, 'line-y': at.t, 'stop-x': at.l + at.w - FIELD.stop });
      if (field) {
        const free = isPhone ? width - PHONE_END - logo.right - CLEAR : rests.t < nav - OVER ? width - 2 * (logo.right + CLEAR) : width;
        const most = Math.min(WIDE.search, free);
        const own = FIELD.in + FIELD.sign + written.offsetWidth + FIELD.after + FIELD.stop;
        const at = { ...rests, w: field === 'says' ? Math.min(own, most) : most };
        at.l = isPhone ? width - PHONE_END - at.w : (width - at.w) / 2;
        slim(at);
        put(root, { 'line-x': rests.l, 'sign-x': at.l + FIELD.in - SIGN, 'field-w': at.w - FIELD.in - FIELD.stop });
        return;
      }
      if (!open) {
        slim(rests);
        put(root, { 'line-x': rests.l, 'sign-x': rests.l + sign });
        return;
      }
      const edge = isPhone ? EDGE.phone : EDGE.else;
      const at = { w: Math.min(WIDE[open], width - 2 * edge), t: isPhone ? edge : rests.t };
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
      put(shade, at);
      const pad = parseFloat(getComputedStyle(page).getPropertyValue('--pad'));
      put(root, {
        l: at.l,
        t: at.t,
        h: at.h,
        right: width - at.l - at.w,
        r: 24,
        'line-x': at.l + pad - sets,
        'sign-x': at.l + pad - sets + sign,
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
    grown.observe(written);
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
  }, [whole, open, field, place]);
}

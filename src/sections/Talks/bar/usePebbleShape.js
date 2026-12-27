import { useLayoutEffect, useRef } from 'react';
import { token } from '#lib/motion.js';
import { PLACES_WIDE } from '../find/placesWide.js';
import { roomUnder } from './usePaperRoom.js';

/** How wide each is, in px, and how narrow it may be to keep its place in the header's line, clear of the logo. */
const WIDE = { years: 640, subjects: PLACES_WIDE.open, ways: 480, search: 460 };
const LEAST = { years: 540, subjects: PLACES_WIDE.open, ways: 420 };
/** …and before anything is open on it, where it has such a shape: a page that is in it says `data-small`. */
const SMALL = { subjects: PLACES_WIDE.closed };
/** The room between the logo and the paper, and between the header and a paper under it. */
const CLEAR = 16;
const PHONE_CLEAR = 8;
const UNDER = 8;
/** A paper under the header has at least this height to grow into, in px; what is longer scrolls on it. */
const HIGH = 420;
/** From the window's edges to the paper's; and to the pebble's on a phone, where it stands at the header's end. */
const EDGE = { phone: 8, else: 16 };
const PHONE_END = 14;
/** The field: from the paper's left edge to its magnifier, that and the room after it, the words' room to the ×, and the ×. */
const FIELD = { in: 17, sign: 32, after: 4, stop: 46 };
/** The room a paper's own × has at the end of its first line. */
const CLOSE = 30;
/** So little more or less in width, in px, isn't seen as the head's field and this change over. */
const SAME = 6;
/** The magnifier in the middle of its 44px. */
const SIGN = 12;
/** As many ways there are to say the same with less room (pebble-words.css, `data-signs`). */
const LAST = 4;
/** …the last that says "Every subject", and what is chosen with its ×. */
const WHOLE = 2;
/** …and the widest it is ever at rest, in px: it hangs in the header's middle, and is no second row of links. */
const MOST = 720;

/**
 * The pebble's shape, at rest and open, in px, for its CSS to move between:
 *   --l --t --h, --right  the paper as it is now: its corner, its height, and what is free at its right;  --r: its corners
 *   --x --line-y          where the magnifier and each word stand
 *   data-rests            it is at rest, and was: what changes is only how much it says
 *   --field-x --field-w --stop-x   where what is written begins, how wide it may be, and where its × stands
 * and on each page --w and --room, on its shadow --l, --t, --w, --h.
 *   --in                  how far the paper's sides are within its page's, where that says `data-small`; data-widens: it is open,
 *                         and may change from the one shape to the other. The page has its own --l then, and stands still
 * How much its words say depends on the room there is for all of them (`data-signs`), also for those it doesn't have yet:
 * so nothing it has says less as another comes to it.
 * Wide enough, it opens in the header's line, where the pebble is; else under the header, so that the logo is in
 * sight, whole, where the window is high enough. On a phone, and where it is not, it has the window's top. None of
 * this asks what is on the paper, so that may grow while it is open: the paper grows down with it, from where it is.
 * It follows what is on it: the words of the line, the height of a page.
 * The search is no paper: the pebble stays as high as it is and where it is, and only gets wider, as far as the logo. Folded with
 * words it is as wide as they are.
 * whole: a ref to all of it;  open: 'years', 'subjects', 'ways', 'search' or null;  field: 'open', 'says' or null (PebbleField)
 * place: where it is drawn, once that is there;  has: the words it has, by kind, with spaces between them
 * isDated: whether there is a year to say
 * head:  a ref to a head whose field becomes this one, or null. Told on it, for the field to grow into:
 *        --bar-w, how wide the pebble is with the magnifier and the subject alone, or with what is written;  --bar-high, a number;
 *        --bar-off, how far its middle is from the window's;  --bar-word, how far from its middle the subject begins;
 *        data-bar-signs, as above
 * fits:  a ref, with a head: here it is given what says whether this has the field's width just now, or is on its way there
 */
/* TODO(code, mid): one effect of 160 lines: the words' places (rowOf, saying), three shapes (at rest, with the field, open) and all that asks for them anew. Put rowOf and saying
   in a file beside it, make each shape a function that is given the same measures and returns what to write, and write once at the end: then
   reading and writing take turns only for the signs, and a shape can be changed without the others. */
export function usePebbleShape(whole, { open, field, place, has, head, fits, isDated }) {
  const kept = useRef(null);
  useLayoutEffect(() => {
    if (!place) return;
    const root = whole.current;
    const line = root.querySelector('.pebble__line');
    const page = open && root.querySelector(`.pebble__page[data-kind="${open}"]`);
    const on = page?.firstElementChild;
    const shade = open && root.querySelector(`.pebble__shade[data-kind="${open}"]`);
    const written = root.querySelector('.pebble-field__measure');
    const put = (el, values) => Object.entries(values).forEach(([name, px]) => el.style.setProperty(`--${name}`, `${Math.round(px)}px`));

    const search = root.querySelector('.pebble__search');
    const had = has.split(' ');

    const begins = () => search.offsetWidth + parseFloat(getComputedStyle(search).marginRight) + FIELD.in - SIGN;
    /** Where each word stands from the pebble's left edge, and how wide it all is, for the words `with`. */
    const rowOf = (ones, wanted) => {
      const { columnGap, paddingRight } = getComputedStyle(line);
      let at = begins();
      const from = ones.map((one) => {
        const here = at;
        if (one.offsetWidth && wanted.includes(one.dataset.kind)) at += one.offsetWidth + parseFloat(columnGap);
        return here;
      });
      // A sign has room of its own around it
      const end = Number(root.dataset.signs) && wanted.includes('ways') && !ones.at(-1).querySelector('[data-chosen]:not([data-goes] *)') ? 0 : parseFloat(paddingRight);
      return { from, w: at - parseFloat(columnGap) + end };
    };

    // Once it folds, or gives way to another, a page goes with the paper's edge again
    root.querySelectorAll('.pebble__page').forEach((one) => one !== page && one.style.removeProperty('--l'));

    const measure = () => {
      const width = document.documentElement.clientWidth;
      const isPhone = width < 600;
      const nav = parseFloat(token('--nav-h'));
      const h = search.offsetHeight;
      const t = line.offsetTop;
      const inLine = t + h < nav;
      const logo = root.ownerDocument.querySelector('.nav__logo').getBoundingClientRect();
      const free = isPhone ? width - PHONE_END - logo.right - PHONE_CLEAR : width - 2 * ((inLine ? logo.right : 0) + CLEAR);
      const ones = [...line.querySelectorAll('.pebble__one')];
      const all = ones.map((one) => one.dataset.kind);
      const own = FIELD.in + FIELD.sign + written.offsetWidth + FIELD.after + FIELD.stop;
      const most = Math.min(WIDE.search, free);
      /** The most they can say in so much room, from `least` on. */
      const saying = (room, least = 0) => {
        let signs = least;
        for (root.dataset.signs = signs; signs < LAST && rowOf(ones, all).w > room; ) root.dataset.signs = ++signs;
        return signs;
      };
      const signs = saying(Math.min(free, MOST));
      if (head) {
        // Alone, the subject has all the room it needs
        const alone = Math.min(signs, WHOLE);
        root.dataset.signs = alone;
        const w = field ? Math.min(own, most) : rowOf(ones, ['subjects']).w;
        const word = begins() + ones[all.indexOf('subjects')].querySelector('[data-word]').offsetLeft;
        head.current.style.setProperty('--bar-high', h);
        put(head.current, { 'bar-w': w, 'bar-off': isPhone ? width / 2 - PHONE_END - w / 2 : 0, 'bar-word': word - w / 2 });
        head.current.dataset.barSigns = alone;
        root.dataset.signs = has === 'subjects' ? alone : signs;
        fits.current = () => Math.abs(root.querySelector('.pebble__edge').offsetWidth - w) < SAME;
      }
      const { from, w } = rowOf(ones, had);
      const rests = { l: isPhone ? width - PHONE_END - w : (width - w) / 2, t, w, h };
      const slim = (at) => put(root, { l: at.l, t: at.t, h, right: width - at.l - at.w, r: h / 2, 'line-y': at.t - t, 'stop-x': at.l + at.w - FIELD.stop });
      const words = (left, places = from) => ones.forEach((one, i) => put(one, { x: left + places[i] }));
      const sign = (left) => put(root, { x: left + FIELD.in - SIGN, 'field-x': left + FIELD.in });
      root.toggleAttribute('data-rests', !open && !field && !kept.current);
      if (field) {
        kept.current = { field };
        const at = { ...rests, w: field === 'says' ? Math.min(own, most) : most };
        at.l = isPhone ? width - PHONE_END - at.w : (width - at.w) / 2;
        slim(at);
        words(rests.l);
        sign(at.l);
        put(root, { 'field-w': at.w - FIELD.in - FIELD.stop });
        return;
      }
      if (!open) {
        kept.current = null;
        slim(rests);
        words(rests.l);
        sign(rests.l);
        return;
      }
      const edge = isPhone ? EDGE.phone : EDGE.else;
      // The words, and the × that closes it, stand in its first line
      const pad = parseFloat(getComputedStyle(page).getPropertyValue('--pad'));
      const widest = width - 2 * edge;
      // While it is open its words may change; it stays where it is, and gets no narrower
      const before = kept.current?.open === open && kept.current.width === width ? kept.current : null;
      const row = w + 2 * (pad - FIELD.in) + CLOSE;
      const at = { w: Math.min(Math.max(WIDE[open], row, before?.w ?? 0), widest), t: isPhone ? edge : t };
      // On a narrow paper there may still be more room for them than there was beside the logo
      if (signs > WHOLE) saying(at.w - 2 * (pad - FIELD.in) - CLOSE, WHOLE);
      const covers = !isPhone && inLine && free < at.w;
      if (covers && !before?.lower && free >= Math.max(LEAST[open], w + CLOSE + 30)) at.w = free;
      let room = roomUnder(at.t, edge);
      put(page, { w: at.w, room });
      if (covers && at.w !== free) {
        const lower = roomUnder(nav + UNDER, edge);
        if (lower >= HIGH) [at.t, room] = [nav + UNDER, lower];
        // No piece of the logo looks out from behind it
        else at.w = Math.min(width - 2 * edge, 2 * WIDE.subjects);
      }
      // Open already, it may only get wider or narrower
      root.toggleAttribute('data-widens', Boolean(before));
      // What is on it is as wide in both shapes, and stands still: the smaller paper shows the middle of it
      const small = !isPhone && on.querySelector('[data-small]') ? Math.min(Math.max(SMALL[open], row, before?.small ?? 0), at.w) : null;
      kept.current = { open, width, w: at.w, small: small ?? before?.small, lower: at.t > t };
      const beside = small ? (at.w - small) / 2 : 0;
      if (!before) page.style.transition = 'none';
      put(page, { w: at.w, in: beside, room });
      if (SMALL[open] && !isPhone) put(page, { l: (width - at.w) / 2 + beside });
      if (!before) {
        page.getBoundingClientRect();
        page.style.transition = '';
      }
      at.w = small ?? at.w;
      at.l = (width - at.w) / 2;
      at.h = on.offsetHeight;
      put(shade, at);
      put(root, {
        l: at.l,
        t: at.t,
        h: at.h,
        right: width - at.l - at.w,
        r: 24,
        'line-y': at.t - t + (parseFloat(getComputedStyle(page).getPropertyValue('--head')) - h) / 2,
      });
      words(at.l + pad - FIELD.in, rowOf(ones, had).from);
      sign(at.l + pad - FIELD.in);
    };
    measure();

    let frame = 0;
    const soon = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const grown = new ResizeObserver(soon);
    line.querySelectorAll('.pebble__one').forEach((one) => grown.observe(one));
    grown.observe(written);
    if (on) grown.observe(on);
    const shape = new MutationObserver(measure);
    if (on) shape.observe(on, { subtree: true, attributeFilter: ['data-small'] });
    // The header's own layout is decided after the window's width (useNavLayout)
    const layout = new MutationObserver(soon);
    layout.observe(document.documentElement, { attributeFilter: ['data-nav-layout'] });
    window.addEventListener('resize', soon);
    window.visualViewport.addEventListener('resize', soon);
    return () => {
      cancelAnimationFrame(frame);
      grown.disconnect();
      layout.disconnect();
      shape.disconnect();
      window.removeEventListener('resize', soon);
      window.visualViewport.removeEventListener('resize', soon);
    };
  }, [whole, open, field, place, has, head, fits, isDated]);
}

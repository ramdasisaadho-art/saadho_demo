import { useLayoutEffect, useRef } from 'react';
import { token } from '#lib/motion.js';
import { PLACES_WIDE } from '../find/placesWide.js';
import { roomUnder } from './usePaperRoom.js';

/** How wide each is, in px, and how narrow it may be to stand clear of the logo; with less room it goes over the header's line, from edge to edge. */
const WIDE = { years: 640, subjects: PLACES_WIDE.open, ways: 480, search: 460 };
const LEAST = { years: 540, subjects: 600, ways: 480 };
/** …and before anything is open on it, where it has such a shape: a page that is in it says `data-small`. */
const SMALL = { subjects: PLACES_WIDE.closed };
/** The room between the logo and the paper. */
const CLEAR = 16;
const PHONE_CLEAR = 8;
/** From the window's edges to the paper's; and to the pebble's on a phone, where it stands at the header's end. */
const EDGE = { phone: 8, else: 16 };
const PHONE_END = 14;
/** The field: from the paper's left edge to its magnifier, that and the room after it, the words' room to the ×, and the ×. */
const FIELD = { in: 17, sign: 32, after: 4, stop: 46 };
/** The room a paper's own × has after the words; as much is before them, for they stand in its middle. */
const CLOSE = 48;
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

// TODO(perf, mid): it measures also while the pebble is out of sight, at every letter typed in the head's search: 27 ms, then 58, with 204
// cards. `saying` is the dear part: it writes data-signs and reads widths up to five times, and each reading lays out the page. Leave it
// be until the pebble is about to be seen, or remember the widths for each data-signs until the words, the fonts or the window change.
/**
 * The pebble's shape, at rest and open, in px, for its CSS to move between:
 *   --l --t --h, --right  the paper as it is now: its corner, its height, and what is free at its right;  --r: its corners
 *   --x                   where the magnifier and each word stand
 *   data-rests            it is at rest, and was: what changes is only how much it says
 *   --field-x --field-w --stop-x   where what is written begins, how wide it may be, and where its × stands
 * and on each page --w and --room, on its shadow --l, --t, --w, --h.
 *   --in                  how far the paper's sides are within its page's, where that says `data-small`; data-widens: it is open,
 *                         and may change from the one shape to the other
 * How much its words say depends on the room there is for all of them (`data-signs`), also for those it doesn't have yet:
 * so nothing it has says less as another comes to it.
 * As it opens the words stay where they are, under the hand, and the paper grows round them: its upper edge is the pebble's own, and
 * the page on it stands still too. So it is for each of the pages, and from one to another. If it can't stand beside the logo it goes
 * over all of the header's line: no piece of the logo looks out from behind it. On a phone it always does. Where there was no room for
 * the year it comes as it opens, before the word that was pressed; and that word gets its × (pebble-words.css, '3'): only for this may the words
 * make way, by as much as it needs.
 * None of this asks what is on the paper, so that may grow while it is open: the paper grows down with it.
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
/* TODO(code, mid): one effect of 150 lines: the words' places (rowOf, saying), three shapes (at rest, with the field, open) and all that asks for them anew. Put rowOf and saying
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
      const saying = (room, least = 0, wanted = all) => {
        let signs = least;
        for (root.dataset.signs = signs; signs < LAST && rowOf(ones, wanted).w > room; ) root.dataset.signs = ++signs;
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
      const slim = (at) => put(root, { l: at.l, t, h, right: width - at.l - at.w, r: h / 2, 'stop-x': at.l + at.w - FIELD.stop });
      const words = (left, places) => ones.forEach((one, i) => put(one, { x: left + places[i] }));
      const sign = (left) => put(root, { x: left + FIELD.in - SIGN, 'field-x': left + FIELD.in });
      root.toggleAttribute('data-rests', !open && !field && !kept.current);
      if (field) {
        kept.current = { field };
        const at = { ...rests, w: field === 'says' ? Math.min(own, most) : most };
        at.l = isPhone ? width - PHONE_END - at.w : (width - at.w) / 2;
        slim(at);
        words(rests.l, from);
        sign(at.l);
        put(root, { 'field-w': at.w - FIELD.in - FIELD.stop });
        return;
      }
      if (!open) {
        kept.current = null;
        slim(rests);
        words(rests.l, from);
        sign(rests.l);
        return;
      }
      const edge = isPhone ? EDGE.phone : EDGE.else;
      const widest = width - 2 * edge;
      const close = page.querySelector('.pebble__close');
      // A phone has the × before the words
      const least = isPhone ? edge + close.offsetLeft + close.offsetWidth : edge;
      const last = isPhone ? width - PHONE_END : width - edge - CLOSE;
      // There is more room than beside the logo: enough for the year
      saying(last - least, Math.min(root.dataset.signs, LAST - 1), had);
      const row = rowOf(ones, had);
      const nth = all.indexOf(open);
      // While it is open its words may change, or go: the one it is open for stays, and it gets no narrower
      const was = kept.current?.width === width ? kept.current : null;
      const before = was?.open === open ? was : null;
      const start = Math.max(Math.min((was?.stand[nth] ?? rests.l + from[nth]) - row.from[nth], last - row.w), least);
      const needs = 2 * (Math.max(width / 2 - start, start + row.w - width / 2) + CLOSE);
      const fit = (wide, narrow, held = 0) => {
        const w = Math.min(Math.max(wide, needs, held), widest);
        if (isPhone || (inLine && w > free && free < Math.max(narrow, needs, held))) return widest;
        return inLine ? Math.min(w, free) : w;
      };
      const broad = fit(WIDE[open], LEAST[open], before?.w);
      // What is on it is as wide in both shapes, and stands still: the smaller paper shows the middle of it
      const small = !isPhone && on.querySelector('[data-small]') ? fit(SMALL[open], SMALL[open], before?.small) : null;
      kept.current = { open, width, stand: row.from.map((x) => start + x), w: broad, small: small ?? before?.small };
      // Open already, it may only get wider or narrower
      root.toggleAttribute('data-widens', Boolean(before));
      const beside = small ? (broad - small) / 2 : 0;
      if (!before) page.style.transition = 'none';
      put(page, { w: broad, in: beside, l: (width - broad) / 2 + beside, room: roomUnder(t, edge) });
      if (!before) {
        page.getBoundingClientRect();
        page.style.transition = '';
      }
      const paper = small ?? broad;
      const at = { l: (width - paper) / 2, t, w: paper, h: on.offsetHeight };
      put(shade, at);
      put(root, { l: at.l, t, h: at.h, right: at.l, r: 24 });
      words(start, row.from);
      sign(start);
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

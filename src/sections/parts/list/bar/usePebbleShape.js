import { useLayoutEffect, useRef, useState } from 'react';
import { PHONE } from '#lib/breakpoints.js';
import { px } from '#lib/motion.js';
import { PLACES_WIDE } from '../find/placesWide.js';
import { EDGE, roomUnder } from './paperRoom.js';
import { LAST, readRow, SIGN, SIGN_IN } from './pebbleRow.js';

/** How wide each is, in px, and how narrow it may be to stand clear of the logo; with less room it goes over the header's line, from edge to edge. */
const WIDE = { years: 640, subjects: PLACES_WIDE.open, ways: 480, search: 460 };
const LEAST = { years: 540, subjects: 600, ways: 480 };
/** …and before anything is open on it, where it has such a shape: a page that is in it says `data-small`. */
const SMALL = { subjects: PLACES_WIDE.closed };
/** The room between the logo and the paper; on a phone, between it and what is at either side of it. */
const CLEAR = 16;
const PHONE_CLEAR = 8;
/** From the window's edge to an open one's on a phone, where it goes over the header's end as well. */
const PHONE_END = 14;
/** The field: its magnifier and the room after it, the words' room to the ×, and the ×. */
const FIELD = { sign: 32, after: 4, stop: 46 };
/** The room a paper's own × has after the words; as much is before them, for they stand in its middle. */
const CLOSE = 48;
/** So little more or less in width, in px, isn't seen as the head's field and this change over. */
const SAME = 6;
/** The last way of saying less that says "Every subject", and what is chosen with its ×. */
const WHOLE = 2;
/** What moves of an open paper, its shadow and its ×. */
const MOVES = ['clip-path', 'left', 'right', 'width', 'height'];
/** The widest it is ever at rest, in px: it hangs in the header's middle, and is no second row of links. */
const MOST = 720;

/* The three shapes. Each is given what was measured (`at`), and says what the CSS is to have: `pebble`, `words` (where each
   stands) and what is to be remembered of it (`kept`). */

const leftOf = (at, w, end = at.end) => (at.isPhone ? at.width - end - w : (at.width - w) / 2);
const slim = (at, l, w) => ({ l, t: at.t, h: at.h, right: at.width - l - w, r: at.h / 2, 'stop-x': l + w - FIELD.stop });
const sign = (l) => ({ x: l + SIGN_IN - SIGN, 'field-x': l + SIGN_IN });

function atRest(at) {
  const { from, w } = at.row.placed(at.signs, at.had);
  const l = leftOf(at, w);
  return { pebble: { ...slim(at, l, w), ...sign(l) }, words: from.map((x) => l + x), kept: null };
}

/** The words stay where they stood, and go by light. */
function withField(at, field) {
  const { words } = atRest(at);
  const isOpen = field === 'open';
  const w = isOpen ? at.most : at.says;
  const l = leftOf(at, w, isOpen ? PHONE_END : at.end);
  return { pebble: { ...slim(at, l, w), ...sign(l), 'field-w': w - SIGN_IN - FIELD.stop }, words, kept: { field } };
}

/** was: what was kept of the shape before.  The page has its width first, for how high it is goes by that */
function opened(at, { open, was, page, shade }) {
  const { row, had, width, isPhone, inLine, free, t, h } = at;
  const on = page.firstElementChild;
  const edge = isPhone ? EDGE.phone : EDGE.else;
  const widest = width - 2 * edge;
  const close = page.querySelector('.pebble__close');
  // A phone has the × before the words
  const least = isPhone ? edge + close.offsetLeft + close.offsetWidth : edge;
  const last = isPhone ? width - PHONE_END : width - edge - CLOSE;
  // There is more room than beside the logo: enough for the year
  const signs = row.saying(last - least, had, Math.min(at.signs, LAST - 1));
  const { from, w } = row.placed(signs, had);
  const nth = row.kinds().indexOf(open);
  // While it is open its words may change, or go: the one it is open for stays, and it gets no narrower
  const same = was?.width === width ? was : null;
  const before = same?.open === open ? same : null;
  const stood = same?.stand[nth] ?? atRest(at).words[nth];
  const start = Math.max(Math.min(stood - from[nth], last - w), least);
  const needs = 2 * (Math.max(width / 2 - start, start + w - width / 2) + CLOSE);
  const fit = (wide, narrow, held = 0) => {
    const most = Math.min(Math.max(wide, needs, held), widest);
    if (isPhone || (inLine && most > free && free < Math.max(narrow, needs, held))) return widest;
    return inLine ? Math.min(most, free) : most;
  };
  const broad = fit(WIDE[open], LEAST[open], before?.w);
  // What is on it is as wide in both shapes, and stands still: the smaller paper shows the middle of it
  const small = !isPhone && on.querySelector('[data-small]') ? fit(SMALL[open], SMALL[open], before?.small) : null;
  const beside = small ? (broad - small) / 2 : 0;
  put(page, { w: broad, room: roomUnder(t, edge) });
  const paper = small ?? broad;
  const l = (width - paper) / 2;
  const high = on.offsetHeight;
  const place = { in: beside, l: (width - broad) / 2 + beside };
  if (!before) {
    page.style.transition = 'none';
    put(page, place);
    page.getBoundingClientRect();
    page.style.transition = '';
  } else {
    // Turned midway it goes back at the full pace, as the words on it do (useUnfolds): a transition by itself would hurry
    if (before.paper !== paper || before.high !== high) holdAsSeen([page.parentElement, shade, close]);
    put(page, place);
  }
  put(shade, { l, t, w: paper, h: high });
  const words = from.map((x) => start + x);
  return {
    signs,
    // Open already, it may only get wider or narrower
    widens: Boolean(before),
    pebble: { l, t, h: high, right: l, r: 24, ...sign(start) },
    words,
    kept: { open, width, stand: words, w: broad, small: small ?? before?.small, paper, high },
  };
}

/** Each of these that is on its way stands where it is seen just now, and what it is given next begins there. */
function holdAsSeen(parts) {
  const held = parts.flatMap((el) => {
    const css = getComputedStyle(el);
    const looks = el.getAnimations().filter(({ transitionProperty }) => MOVES.includes(transitionProperty)).map(({ transitionProperty: name }) => [name, css.getPropertyValue(name)]);
    return looks.length ? [{ el, css, looks }] : [];
  });
  held.forEach(({ el, looks }) => looks.forEach(([name, value]) => el.style.setProperty(name, value)));
  // Asked for, it is so: a transition ends where it is given the very place it has come to
  held.forEach(({ css, looks }) => looks.forEach(([name]) => css.getPropertyValue(name)));
  held.forEach(({ el, looks }) => looks.forEach(([name]) => el.style.removeProperty(name)));
}

const put = (el, values) => Object.entries(values).forEach(([name, px]) => el.style.setProperty(`--${name}`, `${Math.round(px)}px`));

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
 * It follows what is on it: the words of the line, the height of a page. How wide the words are is kept (pebbleRow.js), so a letter typed in the
 * search asks only for the width of what is written.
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
 * Returns whether it needs the logo's place too: on a phone, where not even the least it can say has room beside that.
 */
export function usePebbleShape(whole, { open, field, place, has, head, fits, isDated }) {
  const kept = useRef(null);
  const line = useRef(null);
  const [needsLogo, setNeedsLogo] = useState(false);
  useLayoutEffect(() => {
    if (!place) return;
    const root = whole.current;
    if (line.current?.root !== root) line.current = readRow(root);
    const row = line.current;
    const page = open && root.querySelector(`.pebble__page[data-kind="${open}"]`);
    const shade = open && root.querySelector(`.pebble__shade[data-kind="${open}"]`);
    const search = root.querySelector('.pebble__search');
    const written = root.querySelector('.pebble-field__measure');
    const had = has.split(' ');

    /** What the shapes go by. */
    const look = () => {
      const width = document.documentElement.clientWidth;
      const isPhone = window.matchMedia(PHONE).matches;
      const h = search.offsetHeight;
      const t = root.querySelector('.pebble__line').offsetTop;
      const inLine = t + h < px('--nav-h');
      const logo = root.ownerDocument.querySelector('.nav__logo').getBoundingClientRect().right;
      // On a phone it stands beside the round sign at the header's end (useNavGives, 'word')
      const end = width - root.ownerDocument.querySelector('.nav__end').getBoundingClientRect().right + px('--nav-circle') + PHONE_CLEAR;
      const beside = width - logo - PHONE_CLEAR;
      const free = isPhone ? beside - end : width - 2 * ((inLine ? logo : 0) + CLEAR);
      const most = Math.min(WIDE.search, isPhone ? beside - PHONE_END : free);
      const says = Math.min(SIGN_IN + FIELD.sign + written.offsetWidth + FIELD.after + FIELD.stop, most, free);
      return { row, had, width, isPhone, h, t, inLine, end, free, most, says, signs: row.saying(Math.min(free, MOST), row.kinds()) };
    };
    /** …and what the head's field is to become: this, with the subject alone, which then has all the room it needs. */
    const tellHead = (at, alone) => {
      const w = field ? at.says : row.placed(alone, ['subjects']).w;
      const word = row.placed(alone, []).from[0] + row.wordAt('subjects', alone);
      head.current.style.setProperty('--bar-high', at.h);
      put(head.current, { 'bar-w': w, 'bar-off': at.isPhone ? at.width / 2 - at.end - w / 2 : 0, 'bar-word': word - w / 2 });
      head.current.dataset.barSigns = alone;
      fits.current = () => Math.abs(root.querySelector('.pebble__edge').offsetWidth - w) < SAME;
    };

    const measure = () => {
      const at = look();
      if (head) {
        const alone = Math.min(at.signs, WHOLE);
        tellHead(at, alone);
        if (has === 'subjects') at.signs = alone;
      }
      setNeedsLogo(at.isPhone && row.placed(LAST, row.kinds()).w > at.free);
      root.toggleAttribute('data-rests', !open && !field && !kept.current);
      const shape = field ? withField(at, field) : open ? opened(at, { open, was: kept.current, page, shade }) : atRest(at);
      kept.current = shape.kept;
      if (open && !field) root.toggleAttribute('data-widens', shape.widens);
      root.dataset.signs = shape.signs ?? at.signs;
      put(root, shape.pebble);
      row.ones().forEach((one, i) => put(one, { x: shape.words[i] }));
    };
    measure();

    let frame = 0;
    const soon = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    const anew = () => {
      row.forget();
      soon();
    };
    const grown = new ResizeObserver(soon);
    grown.observe(written);
    // In the same frame as the words on it, so that they go down together
    const higher = new ResizeObserver(measure);
    if (page) higher.observe(page.firstElementChild);
    // They say something else, or have their letters now. That they say less by this itself is no news
    const words = new ResizeObserver(() => row.isKnown() || anew());
    row.ones().forEach((one) => words.observe(one));
    const shape = new MutationObserver(measure);
    if (page) shape.observe(page.firstElementChild, { subtree: true, attributeFilter: ['data-small'] });
    // The header's own layout is decided after the window's width (useNavLayout)
    const layout = new MutationObserver(anew);
    layout.observe(document.documentElement, { attributeFilter: ['data-nav-layout'] });
    window.addEventListener('resize', anew);
    window.visualViewport.addEventListener('resize', soon);
    return () => {
      cancelAnimationFrame(frame);
      [grown, higher, words, shape, layout].forEach((one) => one.disconnect());
      window.removeEventListener('resize', anew);
      window.visualViewport.removeEventListener('resize', soon);
    };
  }, [whole, open, field, place, has, head, fits, isDated]);
  return needsLogo;
}

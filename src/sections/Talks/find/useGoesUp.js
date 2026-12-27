import { useEffect, useState } from 'react';
import { token } from '#lib/motion.js';
import { watchGone } from './useGoneBy.js';

/** How far over the bar's place the field is as the header makes room for it, in px. */
const NEAR = 90;
/** How far under the bar's foot, or the header's, the middle of a row is as its word goes up, in px. */
const UNDER = 26;
/** …and how much further down it must be before it is back, so that a page at rest there doesn't turn to and fro. */
const BACK = 10;

/** How far the page goes on, once the field is there, before the tags under it are its own no longer, in px. */
const SUBJECT = 12;

const NONE = {};

/**
 * What of the head has gone up into the bar that stays: each by itself, as it comes to where the bar is, so that it is
 * always to be seen in one of the two and never in both.
 *   near      the field is about to come there
 *   field     the search's field, and "Every subject" with it. It stands there from the moment it comes to it (its
 *             `position: sticky`), so it doesn't matter how late this is told
 *   subject   the subject that is chosen: the tags right under the field, where it is lit, are going by
 *   ways, years  the language and the length at the end of the count's line; the year over the list
 * root:   the head's root. What goes up says so in it, `data-up="ways"`
 * dock:   the field's place, null where the search has none that goes up
 * is:     whether the bar takes them (Bar.takes)
 * asked:  what they stand by, a string: if it changes, they are looked for anew
 */
export function useGoesUp({ root, dock, is, goesUp, asked }) {
  const [gone, setGone] = useState(NONE);
  const [layout, setLayout] = useState(0);
  // The header's height, and where in it the bar stands, go with its layout
  useEffect(() => {
    if (!is) return;
    const again = () => setLayout((n) => n + 1);
    const watch = new MutationObserver(again);
    watch.observe(document.documentElement, { attributeFilter: ['data-nav-layout'] });
    return () => watch.disconnect();
  }, [is]);

  useEffect(() => {
    if (!is) return;
    const tell = (name) => (up) => setGone((was) => (Boolean(was[name]) === up ? was : { ...was, [name]: up }));
    const bar = getComputedStyle(root.current);
    const foot = Math.max(parseFloat(token('--nav-h')), parseFloat(bar.getPropertyValue('--bar-foot')) || 0);
    const stops = [];
    const watch = (el, name, how) => el && stops.push(watchGone(el, { ...how, tell: tell(name) }));
    if (goesUp) {
      const top = parseFloat(getComputedStyle(dock.current).top);
      const mark = dock.current.previousElementSibling;
      watch(mark, 'near', { line: top + NEAR, back: BACK });
      watch(mark, 'field', { line: top, back: 1 });
      watch(mark, 'subject', { line: top - SUBJECT, back: SUBJECT / 2 });
    }
    ['ways', 'years'].forEach((name) => {
      // What it stands in, for it isn't in its place itself while it is on its way there
      const el = root.current.querySelector(`[data-up="${name}"]`)?.parentElement;
      watch(el, name, { line: foot + UNDER + (el?.offsetHeight ?? 0) / 2, back: BACK });
    });
    return () => stops.forEach((stop) => stop());
  }, [root, dock, is, goesUp, asked, layout]);
  return is ? gone : null;
}

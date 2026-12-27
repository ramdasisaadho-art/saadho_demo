import { useEffect, useState } from 'react';
import { token } from '#lib/motion.js';
import { watchGone } from './useGoneBy.js';

/** How far over the bar's place the field is as the header makes room for it, in px. */
const NEAR = 90;
/** How much further down a line must be before it is back, so that a page at rest there doesn't turn to and fro. */
const BACK = 10;
/** Further than this from its place as that is told, in px, the page has been thrown past the field. */
const FAR = 24;

/** The line that says each of the bar's words in the page. No year may stand over the list: then it comes with the line that does. */
const TAGS = '[data-part="tags"]';
const COUNT = '[data-part="filters"]';
const LINES = { subject: [TAGS], ways: [COUNT], years: ['[data-head]', COUNT] };

const NONE = {};

/**
 * What of the head has gone up, for the bar that stays:
 *   near      the field is about to come to the bar's place
 *   field     the search's field, and "Every subject" with it, is there. It stands there from the moment it comes to it (its
 *             `position: sticky`), so it doesn't matter how late this is told
 *   thrown    …and it went, or came back, so quickly that the one goes by light as the other comes: past its place, or
 *             before the bar was as narrow as the field again
 *   subject, ways, years   the line that says it has gone under the header: the tags; the language and the length; the
 *             year over the list. What the page doesn't say at all counts as gone
 * root:   the head's root
 * dock:   the field's place, null where the search has none that goes up
 * fits:   a ref to what says whether the bar is as wide as the field now, which the bar puts there
 * is:     whether the bar takes them (Bar.takes)
 * asked:  what they stand by, a string: if it changes, they are looked for anew
 */
export function useGoesUp({ root, dock, fits, is, goesUp, asked }) {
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
    const tell = (name, more) => (up, by) => setGone((was) => (Boolean(was[name]) === up ? was : { ...was, [name]: up, ...more?.(up, by) }));
    const nav = parseFloat(token('--nav-h'));
    const stops = [];
    if (goesUp) {
      const { position, top: at } = getComputedStyle(dock.current);
      // Where nothing draws it together (find-daybreak.css), it goes under the header, and the bar comes as half of it has
      const isDrawn = position === 'sticky';
      const foot = parseFloat(getComputedStyle(root.current).getPropertyValue('--bar-foot'));
      const top = isDrawn ? parseFloat(at) : foot - dock.current.offsetHeight / 2;
      const mark = dock.current.previousElementSibling;
      stops.push(
        watchGone(mark, { line: top + NEAR, back: BACK, tell: tell('near') }),
        watchGone(mark, { line: top, back: 1, tell: tell('field', (up, by) => ({ thrown: !isDrawn || (!up && (by > FAR || !fits.current?.())) })) }),
      );
    }
    Object.entries(LINES).forEach(([name, lines]) => {
      const line = lines.map((one) => root.current.querySelector(one)).find(Boolean);
      if (line) stops.push(watchGone(line, { line: nav, back: BACK, tell: tell(name) }));
      else tell(name)(true);
    });
    return () => stops.forEach((stop) => stop());
  }, [root, dock, fits, is, goesUp, asked, layout]);
  return is ? gone : NONE;
}

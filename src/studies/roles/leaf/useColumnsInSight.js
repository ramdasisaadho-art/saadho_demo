import { useLayoutEffect, useRef } from 'react';

const boxOf = (el) => el.getBoundingClientRect();
const isDrawn = (el) => el.getClientRects().length > 0;
const put = (el, name, value) => el.style.setProperty(name, `${value}px`);

/**
 * Two columns beside each other, whichever is the longer: the page goes by that one, and the other stays in sight. One that is lower than the
 * window stands under the header. A higher one goes along with the page until its end is seen, and stays there; as one goes back up it goes
 * along at once, until its beginning is seen. So both are read to their ends, and nothing scrolls but the page.
 * The browser does it, by a `sticky` with a top and a foot (roles-leaf.css). What it has to be told:
 *   how far down its column each stands just now, for from there it goes along with the page either way. That is the height of the empty
 *                  element before it, which has no other use
 *   --column-h     how high it is
 *   --column-rest  how much there is on the screen under it, where that is more than usual (hold)
 * parts: refs to the two, each the last in its column, after that empty element
 * Returns
 *   measure()     as something in them has changed, before the browser draws it
 *   move(el, by)  one of the two goes so much down its column at once. The column gets longer, if it must
 *   hold(el)      it is to stay where it is on the screen, though its column gets longer
 */
export function useColumnsInSight(...parts) {
  const rests = useRef(new Map());
  const all = () => parts.map(({ current }) => current).filter(Boolean);
  const measure = () => all().forEach((el) => put(el, '--column-h', boxOf(el).height));
  const stand = (el, at) => put(el.previousElementSibling, 'height', at);
  const under = (el) => window.innerHeight - boxOf(el.parentElement).top - el.offsetTop - el.offsetHeight;
  const rest = (el, value) => {
    rests.current.set(el, value);
    put(el, '--column-rest', value);
  };
  // (offsetTop is where it stands, and leaves out what it glides by)
  const keep = () =>
    all().forEach((el) => {
      const isColumn = isDrawn(el.parentElement);
      stand(el, isColumn ? el.offsetTop : 0);
      const had = rests.current.get(el);
      if (had) rest(el, isColumn ? Math.max(0, Math.min(had, under(el))) : 0);
    });

  useLayoutEffect(() => {
    measure();
    keep();
    const watch = new ResizeObserver(measure);
    all().forEach((el) => watch.observe(el));
    const over = new AbortController();
    ['scroll', 'resize'].forEach((kind) => window.addEventListener(kind, keep, { passive: true, signal: over.signal }));
    return () => {
      watch.disconnect();
      over.abort();
    };
  }, []);

  return {
    measure,
    move: (el, by) => stand(el, el.offsetTop + by),
    hold: (el) => rest(el, Math.max(0, under(el))),
  };
}

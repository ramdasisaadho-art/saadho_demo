import { useLayoutEffect, useRef, useState } from 'react';

// The drawings this page has had, by name: found in its HTML, or fetched
const kept = new Map();

/**
 * A drawing too large for the script of every page (goldMarks.js, emblems.js). It is in the built HTML of the pages that show it, and
 * React leaves it there as it stands. The browser fetches one only where it is drawn anew and the page hasn't had it: in a form's panel.
 *
 * name:  the drawing's. It stays the same: whoever draws another in its place gives the component a `key` of it
 * id:    what stands for __ID__ in it, unlike any other's on the page
 * built: its inside, as markup, while the page is built; undefined in the browser
 * load:  asks for that markup in the browser: a promise
 * Returns { ref, ...props } for the <svg>.
 */
export function useBuiltDrawing({ name, id, built, load }) {
  const ref = useRef(null);
  const [inner, setInner] = useState(built ?? kept.get(name) ?? '');
  useLayoutEffect(() => {
    if (inner) return;
    if (ref.current.firstChild) {
      kept.set(name, ref.current.innerHTML.replaceAll(id, '__ID__'));
      return;
    }
    let isGone = false;
    load().then((markup) => {
      kept.set(name, markup);
      if (!isGone) setInner(markup);
    }, () => {});
    return () => {
      isGone = true;
    };
  }, []);
  // React finds more in the page than it was given: that is meant
  return { ref, dangerouslySetInnerHTML: { __html: inner.replaceAll('__ID__', id) }, suppressHydrationWarning: true };
}

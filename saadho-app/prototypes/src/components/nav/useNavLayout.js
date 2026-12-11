import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useMediaQuery } from '../../lib/hooks.js';
import { NAV_COMPACT } from '../../lib/breakpoints.js';

/**
 * Which layout the navigation uses, decided in one place:
 *   'full'     the laptop header: logo · section links · Donate · Sign in / you
 *   'compact'  logo · ☰, with the phone menu and the bottom bar
 *
 * Compact on narrow screens (NAV_COMPACT), and also whenever the full header's row
 * doesn't fit the window. So whatever the content (more sections, longer labels, edited
 * in the CMS), the links never collide: the header simply hands over to the ☰, and comes
 * back as soon as there's room. Each width always gets the same answer, however you
 * arrived at it.
 *
 * The answer goes on <html data-nav-layout="full|compact">, which every part's CSS
 * follows (header, phone menu, bottom bar, --nav-h, the page's padding for the bar). It
 * is set and checked before the browser paints, so the wrong layout is never seen.
 *
 * rowRef: the header's row (.nav__inner). Returns true when compact.
 */
export function useNavLayout(rowRef) {
  const narrow = useMediaQuery(NAV_COMPACT);
  const [tooTight, setTooTight] = useState(false);
  const compact = narrow || tooTight;

  const narrowNow = useRef(narrow);
  narrowNow.current = narrow;

  // Does the full row fit right now? Lay it out for a moment and look (no paint happens
  // in between, so the try is never seen), then put back what was showing.
  const measure = useCallback(() => {
    const row = rowRef.current;
    if (!row || narrowNow.current) return;
    const html = document.documentElement;
    const showing = html.dataset.navLayout;
    html.dataset.navLayout = 'full';
    const fits = row.scrollWidth <= row.clientWidth;
    html.dataset.navLayout = showing;
    setTooTight(!fits);
  }, [rowRef]);

  // Every render (new content, signing in, …): apply the layout, then check the row
  useLayoutEffect(() => {
    document.documentElement.dataset.navLayout = compact ? 'compact' : 'full';
    measure();
  });

  // …and when the window resizes or the fonts arrive (they change the labels' widths)
  useEffect(() => {
    const row = rowRef.current;
    const ro = 'ResizeObserver' in window ? new ResizeObserver(measure) : null;
    if (row && ro) ro.observe(row);
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [rowRef, measure]);

  return compact;
}

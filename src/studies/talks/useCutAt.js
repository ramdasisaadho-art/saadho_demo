import { useLayoutEffect, useState } from 'react';

/**
 * Where a text that is longer than its lines at rest (--lines-at-rest) is cut: how far along its last line
 * the letters go, in px, so that they can fade there; or null for one that is whole. Told from the lines as
 * they are laid, so it is right while the text is open too.
 */
export function useCutAt(ref) {
  const [at, setAt] = useState(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const look = () => {
      const css = getComputedStyle(el);
      const line = parseFloat(css.lineHeight);
      const last = css.getPropertyValue('--lines-at-rest') - 1;
      if (el.scrollHeight <= line * (last + 1) + 2) return setAt(null);
      const box = el.getBoundingClientRect();
      const letters = document.createRange();
      letters.selectNodeContents(el);
      const ends = [...letters.getClientRects()].filter(({ top, height }) => Math.floor((top + height / 2 - box.top) / line) === last).map(({ right }) => right - box.left);
      setAt(Math.round(Math.max(0, ...ends)));
    };
    const watch = new ResizeObserver(look);
    watch.observe(el);
    // The letters may come after the box, and leave its height as it was
    document.fonts.ready.then(look);
    return () => watch.disconnect();
  }, [ref]);
  return at;
}

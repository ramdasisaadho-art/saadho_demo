import { useLayoutEffect } from 'react';

/** The least of a part that may be seen at the foot of a place that scrolls, in px: its name and a line of its words. */
const LEAST = 56;

/**
 * Keeps the name of a part from standing alone, half gone, at the foot of a place that scrolls (SoftScroll): where there is
 * room for so little of it, it begins right under the edge. By how much that is, is said on what scrolls (--pushed, px).
 * view: a ref to what scrolls;  on: it is read just now;  parts: how its parts are found in it, a selector
 */
export function useWholeParts(view, on, parts) {
  useLayoutEffect(() => {
    if (!on) return undefined;
    const el = view.current;
    let pushed = null;
    const look = () => {
      const all = [...el.querySelectorAll(parts)];
      // As they stand by themselves
      pushed?.style.removeProperty('margin-top');
      const begins = all[0]?.offsetTop ?? 0;
      pushed = all.find((part) => part.offsetTop - begins < el.clientHeight && part.offsetTop - begins + Math.min(LEAST, part.offsetHeight) > el.clientHeight);
      const by = pushed ? el.clientHeight - pushed.offsetTop + begins : 0;
      pushed?.style.setProperty('margin-top', `${by}px`);
      el.style.setProperty('--pushed', `${by}px`);
    };
    look();
    const watch = new ResizeObserver(look);
    [el, el.firstElementChild].forEach((one) => watch.observe(one));
    return () => watch.disconnect();
  }, [view, on, parts]);
}

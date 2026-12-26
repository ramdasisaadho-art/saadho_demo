import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';

/** How far words fade at an end where there are more, in px. */
const FADE = 32;
/** How long the page must have stood still before what comes to lie under the hand may scroll, in ms. */
const STILL = 200;

/**
 * A place whose words scroll inside a page that scrolls (SoftScroll).
 * It says to its CSS how much is out of sight at each end, and it is never in the page's way: while the
 * page itself moves, a wheel or a finger that finds these words under it goes on moving the page.
 * on:  the words are to be read; each time they come up they begin at their beginning
 * ref: given what scrolls
 * Returns { scroller: the ref for what scrolls, scrolls: whether there is more than fits }.
 */
export function useSoftScroll(on, ref) {
  const scroller = useRef(null);
  const [scrolls, setScrolls] = useState(false);
  useImperativeHandle(ref, () => scroller.current, []);

  useLayoutEffect(() => {
    if (!on) return;
    const view = scroller.current;
    const { style } = view.parentElement;
    function tell() {
      const { scrollTop, scrollHeight, clientHeight } = view;
      const more = scrollHeight - clientHeight;
      const above = Math.max(0, Math.min(scrollTop, more));
      style.setProperty('--above', `${Math.min(above, FADE)}px`);
      style.setProperty('--below', `${Math.min(more - above, FADE)}px`);
      style.setProperty('--part', clientHeight / scrollHeight);
      style.setProperty('--at', more ? above / more : 0);
      setScrolls(more > 1);
    }
    view.scrollTop = 0;
    const watch = new ResizeObserver(tell);
    watch.observe(view);
    watch.observe(view.firstElementChild);
    view.addEventListener('scroll', tell, { passive: true });

    let still;
    function pass() {
      view.style.pointerEvents = 'none';
      clearTimeout(still);
      still = setTimeout(stay, STILL);
    }
    const stay = () => view.style.removeProperty('pointer-events');
    window.addEventListener('scroll', pass, { passive: true });
    return () => {
      watch.disconnect();
      view.removeEventListener('scroll', tell);
      window.removeEventListener('scroll', pass);
      clearTimeout(still);
      stay();
    };
  }, [on]);

  return { scroller, scrolls };
}

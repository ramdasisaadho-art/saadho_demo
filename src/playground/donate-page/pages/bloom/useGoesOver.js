import { useCallback, useEffect, useRef } from 'react';

/** The flowers are in their places as the uppermost of these is so far down the window. */
const THERE = 0.5;

/**
 * Tells four flowers their way from the leaf on the first screen (`data-from`) to the four gifts (`data-to`): how far it is from the one place to the other, and how much
 * of the page is scrolled until they are there. The page's own scrolling then moves them (bloom-gifts.css), and script does nothing while one scrolls.
 * On the page's element it writes --bloom-there and data-goes, on each `data-to` --bloom-x, --bloom-y and --bloom-s (how large it is on the leaf).
 * Returns { page, measure }: its ref, and what is to be called when the leaf has another place.
 */
export function useGoesOver() {
  const page = useRef(null);
  const measure = useCallback(() => {
    const all = page.current;
    const lies = all.querySelector('[data-lies]').getBoundingClientRect();
    const from = [...all.querySelectorAll('[data-from]')];
    const to = [...all.querySelectorAll('[data-to]')];
    const places = to.map((el) => el.getBoundingClientRect());
    from.forEach(({ offsetLeft, offsetTop, offsetWidth, offsetParent }, i) => {
      const small = lies.width / offsetParent.offsetWidth;
      const { left, top, width } = places[i];
      const way = {
        // (a flower on the leaf has its middle at its own corner)
        x: `${lies.left + offsetLeft * small - left - width / 2}px`,
        y: `${lies.top + offsetTop * small - top - width / 2}px`,
        s: (offsetWidth * small) / width,
      };
      Object.entries(way).forEach(([name, value]) => to[i].style.setProperty(`--bloom-${name}`, value));
    });
    all.style.setProperty('--bloom-there', `${places[0].top + window.scrollY - THERE * window.innerHeight}px`);
    all.dataset.goes = '';
  }, []);
  useEffect(() => {
    const watch = new ResizeObserver(measure);
    watch.observe(page.current);
    window.addEventListener('resize', measure);
    return () => {
      watch.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure]);
  return { page, measure };
}

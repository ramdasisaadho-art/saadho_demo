import { useEffect, useRef } from 'react';

const within = (value, most) => Math.min(Math.max(value, 0), most);

/**
 * Tells the photograph that fills the window where in the wall its place is, and how small it is there: the empty place is measured, and again
 * whenever the window changes. The page's own scrolling then moves it (among-hero.css).
 * keeps: the point of the window kept in sight as it is cut to its place: '50% 42%', a face there
 * On the stage it writes --x and --y (from the window's corner to the photograph's, once it is there), --s (how small it is), --t, --r, --b, --l
 * (what is cut away of it) and data-steps. Returns { stage, place }: refs to the two.
 */
export function useStepsBack(keeps) {
  const stage = useRef(null);
  const place = useRef(null);
  useEffect(() => {
    const [x, y] = keeps.split(' ').map((part) => parseFloat(part) / 100);
    const measure = () => {
      const { offsetWidth: wide, offsetHeight: high } = stage.current;
      // (its offsets: where it lies in the wall, whatever moves the wall just now)
      const { offsetLeft: left, offsetTop: top, offsetWidth: w, offsetHeight: h } = place.current;
      const s = Math.max(w / wide, h / high);
      const l = within(x * wide - w / s / 2, wide - w / s);
      const t = within(y * high - h / s / 2, high - h / s);
      const all = { x: left - s * l, y: top - s * t, t, r: wide - l - w / s, b: high - t - h / s, l };
      Object.entries(all).forEach(([name, value]) => stage.current.style.setProperty(`--${name}`, `${value}px`));
      stage.current.style.setProperty('--s', s);
      stage.current.dataset.steps = '';
    };
    const watch = new ResizeObserver(measure);
    watch.observe(stage.current);
    watch.observe(place.current);
    return () => watch.disconnect();
  }, [keeps]);
  return { stage, place };
}

import { useEffect, useRef } from 'react';

/** The point of the photograph that is kept in sight as it is cut to its place, as shares of the window: the child's face. */
const FACE = { x: 0.5, y: 0.42 };

const within = (value, most) => Math.min(Math.max(value, 0), most);

/**
 * Tells the photograph that fills the window where in the wall its place is, and how small it is there: the empty place is measured, and again
 * whenever the window changes. The page's own scrolling then moves it (among-first.css).
 * On the stage it writes --x and --y (from the window's corner to the photograph's, once it is there), --s (how small it is), --t, --r, --b, --l
 * (what is cut away of it) and data-steps. Returns { stage, place }: refs to the two.
 */
export function useStepsBack() {
  const stage = useRef(null);
  const place = useRef(null);
  useEffect(() => {
    const measure = () => {
      const { offsetWidth: wide, offsetHeight: high } = stage.current;
      // (its offsets: where it lies in the wall, whatever moves the wall just now)
      const { offsetLeft: left, offsetTop: top, offsetWidth: w, offsetHeight: h } = place.current;
      const s = Math.max(w / wide, h / high);
      const l = within(FACE.x * wide - w / s / 2, wide - w / s);
      const t = within(FACE.y * high - h / s / 2, high - h / s);
      const all = { x: left - s * l, y: top - s * t, t, r: wide - l - w / s, b: high - t - h / s, l };
      Object.entries(all).forEach(([name, value]) => stage.current.style.setProperty(`--${name}`, `${value}px`));
      stage.current.style.setProperty('--s', s);
      stage.current.dataset.steps = '';
    };
    const watch = new ResizeObserver(measure);
    watch.observe(stage.current);
    watch.observe(place.current);
    return () => watch.disconnect();
  }, []);
  return { stage, place };
}

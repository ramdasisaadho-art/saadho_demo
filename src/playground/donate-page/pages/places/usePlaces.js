import { useLayoutEffect, useRef } from 'react';
import { fly, frameOf, goal, lay, viewIn } from './flight.js';

const isThere = (el, view) => {
  const to = goal(el);
  return to && ['x', 'y', 'w', 'h'].every((key) => Math.abs(to[key] - view[key]) < 0.5);
};

/**
 * Photographs that stand in places and change them. The places are plain elements, laid out by the CSS; each photograph is moved to the one it
 * belongs in now (flight.js), and stays with it as the window changes.
 *
 *   const { stage, picture, place } = usePlaces(photos, placeOf, { duration: 850 });
 *   <div ref={stage}>  <i ref={place('a')} />…  {photos.map((photo, i) => <figure ref={picture(i)} />)}  </div>
 *
 * placeOf(i): the name of the place photograph i is in now
 * order(i):   which lies over which while they move: more is over
 * atOnce:     a ref; true, and the next change is there without a movement
 * until script has laid them they stand where the CSS has them; then the stage says `data-laid`
 */
export function usePlaces(photos, placeOf, { duration, order = () => 0, atOnce }) {
  const stage = useRef(null);
  const pictures = useRef([]);
  const places = useRef({});
  const now = photos.map((_, i) => placeOf(i)).join(' ');

  useLayoutEffect(() => {
    const isFirst = !('laid' in stage.current.dataset);
    stage.current.dataset.laid = '';
    const arrange = (moves) =>
      photos.forEach((photo, i) => {
        const el = pictures.current[i];
        const view = viewIn(photo, frameOf(places.current[placeOf(i)], stage.current));
        if (isThere(el, view)) return;
        el.style.zIndex = order(i);
        if (moves) fly(el, photo, view, { duration });
        else lay(el, photo, view);
      });
    arrange(!isFirst && !atOnce?.current);
    if (atOnce) atOnce.current = false;
    const watch = new ResizeObserver(() => arrange(false));
    [stage.current, ...Object.values(places.current)].filter(Boolean).forEach((el) => watch.observe(el));
    return () => watch.disconnect();
    // (the photographs and their places are named in `now`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);

  return {
    stage,
    pictures,
    places,
    picture: (i) => (el) => void (pictures.current[i] = el),
    place: (name) => (el) => void (places.current[name] = el),
  };
}

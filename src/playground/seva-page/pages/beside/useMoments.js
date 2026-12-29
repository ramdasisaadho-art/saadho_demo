import { useRef, useState } from 'react';
import { useTalkFilm } from '#components/talks/useTalkFilm.js';
import { lengthToSeconds } from '#lib/talks/length.js';
import { TALK } from '../../given/Video.jsx';

/** Nearer to the moment one asked for than so many seconds, and the video has come there: until then it still tells of where it was. */
const NEAR_S = 5;

/**
 * The points of a talk that are told on the page, as moments of its video: each may be played from, and one sees which is being spoken of.
 * items: [{ at }], 'm:ss', in the page's order, which needn't be the talk's
 * Returns
 *   props      of its <Film>;  film: the video itself (useFilm.js)
 *   now        which point is being spoken of, or was as it was stopped; -1: none
 *   play(i)    plays it from there
 *   told       a ref to an element that is told how far he has come in that point: --told, 0 to 1. A property and no state: it changes four times a second
 */
export function useMoments(items) {
  const [at, setAt] = useState(-1);
  const goal = useRef(null);
  const told = useRef(null);
  const begins = items.map((item) => lengthToSeconds(item.at));

  const props = useTalkFilm(TALK, undefined, {
    onTime(second) {
      if (goal.current !== null && Math.abs(second - goal.current) > NEAR_S) return;
      goal.current = null;
      // The latest that has begun; the next to begin is its end
      const from = Math.max(...begins.filter((begin) => begin <= second + 0.5));
      const to = Math.min(TALK.seconds, ...begins.filter((begin) => begin > from));
      setAt(begins.indexOf(from));
      told.current?.style.setProperty('--told', ((second - from) / (to - from)).toFixed(3));
    },
  });
  const { film } = props;

  const play = (i) => {
    goal.current = begins[i];
    setAt(i);
    told.current.style.setProperty('--told', 0);
    film.play(begins[i]);
  };
  // Taken away, or played to its end, it begins anew
  const [wasOn, setWasOn] = useState(false);
  if (wasOn !== film.on) {
    setWasOn(film.on);
    if (!film.on) setAt(-1);
  }
  return { props, film, now: film.on ? at : -1, play, told };
}

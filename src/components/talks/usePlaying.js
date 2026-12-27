import { useCallback, useEffect, useRef, useState } from 'react';
import { useTalkFilm } from './useTalkFilm.js';

/** The player tells its time about four times a second; no more than this is guessed in between. */
const MOST_GUESSED = 0.5;

/**
 * A talk's film with where it is, for a page that goes along with it.
 * at: the second to begin at, if not where it was left
 * Returns:
 *   film       the props of its <Film> (useTalkFilm)
 *   second     where it is, or will begin; null at its beginning
 *   isOn       the player is there
 *   isPlaying  it runs just now
 *   isWaiting  it was asked to, and can't yet
 *   isOver     it was seen to its end, and nothing has been pressed since
 *   play(at), pause(), subtitles(shown): useFilm's
 *   clock()    the exact second, for what moves with it: to be asked in each frame
 */
export function usePlaying(talk, at) {
  const [heard, hear] = useState(null);
  const [isPlaying, setPlaying] = useState(false);
  const [isWaiting, setWaiting] = useState(false);
  const told = useRef({ second: 0, when: 0, runs: false });
  const clock = useCallback(() => {
    const { second, when, runs } = told.current;
    return second + (runs ? Math.min((performance.now() - when) / 1000, MOST_GUESSED) : 0);
  }, []);
  const film = useTalkFilm(talk, at, {
    onTime(second) {
      told.current = { ...told.current, second, when: performance.now() };
      hear(Math.floor(second));
    },
    onPlaying(runs) {
      told.current = { second: clock(), when: performance.now(), runs };
      setPlaying(runs);
    },
    onWaiting: setWaiting,
  });
  const { on, isOver, play: start, pause, subtitles } = film.film;
  useEffect(() => {
    if (!on) hear(null);
  }, [on]);
  const play = useCallback(
    (from) => {
      if (from !== undefined) {
        told.current = { ...told.current, second: from, when: performance.now() };
        hear(from);
      }
      start(from);
    },
    [start],
  );
  // Whoever plays it, the still's own sign too, says so here first: the words go there at once
  return { film: { ...film, film: { ...film.film, play } }, isOn: on, second: (on ? heard : null) ?? (film.from || null), isPlaying: on && isPlaying, isWaiting: on && isWaiting, isOver, play, pause, subtitles, clock };
}

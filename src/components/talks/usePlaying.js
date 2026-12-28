import { useCallback, useEffect, useRef, useState } from 'react';
import { useTalkFilm } from './useTalkFilm.js';

/** The player tells its time about four times a second; no more than this is guessed in between. */
const MOST_GUESSED = 0.5;

/**
 * A talk's film with where it is, for a page that goes along with it.
 * at: the second to begin at, if not where it was left
 * Returns:
 *   film       the props of its <Film> (useTalkFilm)
 *   is         what it does, in one word (phases.js); the four that follow say the same of it
 *   isOn       it was pressed: it comes, plays or is paused
 *   isPlaying  it plays
 *   begun      there is something to see in its player: it plays or is paused
 *   isOver     it was seen to its end, and nothing has been pressed since
 *   isWaiting  it comes, or needs more of the film before it can go on
 *   second     where it is, or will begin; null at its beginning
 *   hasPlayer  the player is there, seen or not
 *   play(at), pause(), ready(at), holdBack(is), subtitles(shown): useFilm's
 *   clock()    the exact second, for what moves with it: to be asked in each frame
 */
export function usePlaying(talk, at) {
  const [heard, hear] = useState(null);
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
  });
  const { is, on, begun, isOver, isWaiting, hasPlayer, play: start, pause, ready, holdBack, subtitles } = film.film;
  const isPlaying = is === 'plays';
  useEffect(() => {
    told.current = { second: clock(), when: performance.now(), runs: isPlaying };
  }, [isPlaying, clock]);
  useEffect(() => {
    if (!hasPlayer) hear(null);
  }, [hasPlayer]);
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
  return {
    // Whoever plays it, the still's own sign too, says so here first: the words go there at once. And a film that was to begin at a moment and
    // wasn't let begins there by that sign too
    film: { ...film, from: (begun ? null : heard) ?? film.from, film: { ...film.film, play } },
    is,
    isOn: on,
    isPlaying,
    isWaiting,
    begun,
    isOver,
    second: (hasPlayer ? heard : null) ?? (film.from || null),
    hasPlayer,
    play,
    pause,
    ready,
    holdBack,
    subtitles,
    clock,
  };
}

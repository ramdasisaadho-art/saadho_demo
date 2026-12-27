import { useCallback, useMemo, useState } from 'react';
import { pieceAt } from '#components/talks/read/piecesOf.js';

/** So many sentences away from where the film stopped, the way back there is offered. */
const FAR = 2;

/**
 * One place in the talk for the film and the words, so that they never part by accident (piece.jsx, "What each thing does").
 * While the film runs the place is where he is, and going to a sentence takes the film there. At rest the film can't be
 * moved without being heard, so the place is kept here: what is lit, what the ring's bead stands at, and where he begins.
 *
 * given: all that a design of `read` is given (components/talks/read/README.md), with its `sentences`
 * Returns { given: the same, whose film and sentences are at that place;  go(n): to a sentence, by its number;
 * clear(): the film's own place again;  left: the second the film stopped at, once one has gone far from there, or null;
 * goOn(): he goes on from there }.
 */
export function useHere(given) {
  const { film, sentences } = given;
  const { pieces, now, play } = sentences;
  const { isPlaying, isWaiting, second, play: start } = film;
  const runs = isPlaying || isWaiting;

  // By its second: the other language's sentences are others, but their times are the same
  const [begins, setBegins] = useState(null);
  // The film has been started, or taken elsewhere
  if (begins && (isPlaying || begins.second !== second)) setBegins(null);
  const at = begins && pieces ? pieceAt(pieces, begins.at) : null;

  const clear = useCallback(() => setBegins(null), []);
  const go = useCallback((n) => (runs ? play(n) : setBegins({ at: pieces[n].at, second })), [runs, play, pieces, second]);
  const goOn = useCallback(() => {
    clear();
    start(second ?? 0);
  }, [clear, start, second]);

  const here = useMemo(
    () => ({
      ...given,
      film: at === null ? film : { ...film, isOver: false, second: begins.at, play: () => play(at) },
      sentences: { ...sentences, now: at ?? now },
    }),
    [given, film, sentences, begins, at, now, play],
  );
  const isFar = at !== null && !film.isOver && second > 0 && Math.abs(at - now) > FAR;
  return { given: here, runs, go, clear, left: isFar ? second : null, goOn };
}

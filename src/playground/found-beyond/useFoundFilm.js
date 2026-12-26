import { useEffect, useState } from 'react';
import { useTalkFilm } from '#components/talks/useTalkFilm.js';
import { useMoments } from '#studies/talks/useMoments.js';

/**
 * The film of a talk that was found, and every moment he says it at. It begins at the moment its card tells of, if it
 * tells of one, and goes to any other that is pressed.
 * finds:  what was found in it (findsOf)
 * isOpen: the moments are to be read
 * Returns
 *   film     the props of its <Film>;  film.film.on: it is there
 *   moments  every moment in the film's order, [{ at, text, marks }]; null until they have come
 *   now      which of them the film is at, while it plays
 *   goTo(n)  plays from the n-th
 */
export function useFoundFilm(talk, { best, said }, isOpen) {
  const shown = useMoments(said);
  const { film, ...place } = useTalkFilm(talk, best.kind === 'said' ? best.at : undefined, { onTime: shown?.follow });
  const [read, setRead] = useState(null);
  useEffect(() => {
    if (!isOpen || !said) return undefined;
    let here = true;
    Promise.all(said.along.map((_, i) => said.read(i))).then(
      (moments) => here && setRead({ said, moments: moments.sort((a, b) => a.at - b.at) }),
      () => {},
    );
    return () => {
      here = false;
    };
  }, [isOpen, said]);
  const moments = said && read?.said === said ? read.moments : null;

  function play(from = 0) {
    shown?.sent(from);
    film.play(from);
  }
  return {
    film: { ...place, film: { ...film, play } },
    moments,
    now: film.on ? shown?.n : undefined,
    goTo(n) {
      shown.go(n);
      // At once, in the press itself: Safari lets a film with sound begin only there
      play(moments[n].at);
    },
  };
}

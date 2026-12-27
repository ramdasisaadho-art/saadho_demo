import { useState } from 'react';
import { useTalkFilm } from '#components/talks/useTalkFilm.js';
import { useSaid } from '#sections/Talks/found/useSaid.js';
import { whereFilmIs } from './whereFilmIs.js';

/**
 * The film of a talk that was found, and the moments he says it at. It begins at the moment its card tells of, if it
 * tells of one, and goes to any other that is pressed.
 * finds:  what was found in it (useFinds)
 * isRead: the moments are to be read
 * grow:   useSaid's
 * Returns
 *   film        the props of its <Film>;  film.film.on: it is there
 *   said        useSaid's
 *   now         the moment the film is at, one of said.list: the last it has come to; undefined before them, and without it
 *   goTo(at)    plays from a second
 */
export function useFoundFilm(talk, { why, said: place }, { isRead, grow } = {}) {
  const said = useSaid(place, isRead, { grow });
  const [where] = useState(whereFilmIs);
  const [second, setSecond] = useState(null);
  const { film, done, ...rest } = useTalkFilm(talk, why.at, {
    onTime(told) {
      const at = where.heard(told);
      if (at !== null) setSecond(Math.floor(at));
    },
  });
  function goTo(at = 0) {
    where.sent(at);
    setSecond(Math.floor(at));
    film.play(at);
  }
  return {
    // How much was watched is told where it goes on from there
    film: { ...rest, done: why.at === undefined ? done : undefined, film: { ...film, play: goTo } },
    said,
    now: film.on ? said.list.findLast(({ at }) => at <= second + 1) : undefined,
    goTo,
  };
}

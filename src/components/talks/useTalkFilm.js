import { useTalksContext } from './TalksContext.js';
import { leftAt, usePlaceIn } from './kept.js';
import { useFilm } from './useFilm.js';

/**
 * A talk's film as a card or the talk's page holds it: it goes on from where it was left on this
 * device, if the feature "resume" is on, or from a second it is given. The rest: told as it plays (useFilm).
 * Returns the props of its <Film>: { talk, film, from, done, label }.
 */
export function useTalkFilm(talk, at, { onTime, ...told } = {}) {
  const { words, features } = useTalksContext();
  const place = usePlaceIn(talk);
  const film = useFilm({
    talk,
    ...told,
    onTime: (second) => {
      if (features.resume) leftAt(talk, second);
      onTime?.(second);
    },
  });
  return { talk, film, label: words.card.play, ...(features.resume && place), ...(at !== undefined && { from: at }) };
}

import { useLayoutEffect, useRef } from 'react';
import { useTalkFilm } from '#components/talks/useTalkFilm.js';
import { ms, token } from '#lib/motion.js';
import { cardsOf, settle } from '#components/talks/rows/settle.js';

/** The card whose film has room now. There is one: another film that is played takes it. */
let grown = null;

/**
 * A talk's film for which its card makes room: played, the card grows in the list with the film, and what
 * stands around glides out of its way. How much room, and where, its CSS says, for as long as `film.on`.
 * It goes back when another is played (both in one movement), when it is closed, and at the film's end;
 * paused, it stays. What the reader looks at keeps its place.
 *
 * The player is there with the press, as Safari asks of a film with sound, and is never moved in the page,
 * only grown (settle.js, which says how a card's parts are marked).
 *
 * card: a ref to the card, an <article>, a child of its list
 * placed(): sets the list's items in their places anew, where script does that (useColumns)
 * folds(card): { cards, fold() }: others that have to fold as this one grows
 * Returns what useTalkFilm does. film.play and film.stop move the page.
 */
export function useGrowingFilm(talk, card, { placed, folds } = {}) {
  const ended = useRef(null);
  const { film, ...place } = useTalkFilm(talk, undefined, { onEnd: () => ended.current() });
  // A card that goes takes its film with it
  useLayoutEffect(() => {
    const own = card.current;
    return () => {
      if (grown === own) grown = null;
    };
  }, [card]);

  const how = () => ({ placed, passes: true, pace: { duration: ms('--dur-bloom'), easing: token('--ease-calm') } });

  function play(from) {
    if (film.on) return film.play(from);
    const other = grown?.isConnected && grown !== card.current ? [grown] : [];
    const { cards = [], fold } = folds?.(card.current) ?? {};
    grown = card.current;
    settle(
      card.current,
      () => {
        film.play(from);
        fold?.();
      },
      [...other, ...cards.filter((el) => el !== other[0])],
      how(),
    );
  }

  function stop() {
    if (!film.on) return;
    if (grown === card.current) grown = null;
    settle(card.current, film.stop, [], { ...how(), holds: isInSight(card.current) ? undefined : inSightBeside(card.current) });
  }
  useLayoutEffect(() => {
    ended.current = stop;
  });

  return { ...place, film: { ...film, play, stop } };
}

const isInSight = (el) => {
  const { top, bottom } = el.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight;
};

/** What the reader looks at while a film ends elsewhere: the first of the cards in sight. */
const inSightBeside = (card) => cardsOf(card.parentElement).find((el) => el !== card && isInSight(el) && el.getBoundingClientRect().top >= 0);

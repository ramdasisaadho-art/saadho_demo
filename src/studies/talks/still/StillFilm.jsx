import { Film } from '#components/talks/Film.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { timeOf } from '#lib/talks/tell.js';
import './still-film.css';

/** Nothing plays in the playground: the page that takes a card gives it its film (useGrowingFilm). */
const NOT_BEGUN = { on: false, play: () => {} };

/** A card's film, which holds still: whole, all four corners round, the sign to play and how long it is on its foot.
    rest: where it was left, as useGrowingFilm tells it */
export function StillFilm({ talk, film = NOT_BEGUN, soon, className, ...rest }) {
  const { words } = useTalksContext();
  return (
    <div className={cx('still-film', film.on && 'is-on', className)} data-settle="film">
      <Film talk={talk} film={film} label={words.card.play} {...rest} soon={soon}>
        <span className="still-film__length t-label" aria-hidden="true">
          {timeOf(talk.seconds)}
        </span>
      </Film>
    </div>
  );
}

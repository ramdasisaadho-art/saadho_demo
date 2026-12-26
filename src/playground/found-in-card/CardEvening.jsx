import { Film } from '#components/talks/Film.jsx';
import { cx } from '#lib/cx.js';
import { FoundMeta, FoundTitle } from '#studies/talks/found/FoundTitle.jsx';
import { MoreSign } from '#studies/talks/found/MoreSign.jsx';
import { ToldInPlace } from '#studies/talks/found/ToldInPlace.jsx';
import { useFoundTalk } from '#studies/talks/found/useFoundTalk.js';
import { Why } from '#studies/talks/found/Why.jsx';
import { atOnce } from './atOnce.js';
import './card-evening.css';

/**
 * Why it is here stands on the film itself, beside the sign to play, as the words under a film do. Opened, evening
 * falls over the film and spreads from it over the whole card, and everything that was found stands in it as light.
 * The card keeps its size, so nothing round it moves. A moment that is pressed lifts the evening, and the film plays.
 */
export function CardEvening(props) {
  const { talk } = props;
  const { finds, film, card, isOpen, isHere, id, view, title, sign, told } = useFoundTalk({ ...props, change: nightfall, covers: true });
  return (
    <article className={cx('card-evening', 'arrive', isOpen && 'is-open')} {...card}>
      <div className="card-evening__film" inert={isOpen}>
        <Film {...film}>
          {!film.film.on && (
            <div className="card-evening__band found-ink--gold">
              <Why why={finds.why} id={`${id}why`} />
            </div>
          )}
        </Film>
      </div>
      <div className="card-evening__title" inert={isOpen}>
        <FoundTitle {...title} />
      </div>
      <div className="card-evening__foot">
        <FoundMeta talk={talk} className="card-evening__meta" />
        <MoreSign {...sign} />
      </div>
      {isHere && (
        <div className="card-evening__night found-ink--gold" id={id} inert={!isOpen}>
          <img className="card-evening__sky" src={`/talks/stills/${talk.id}.avif`} alt="" />
          <FoundTitle {...title} />
          <ToldInPlace className="card-evening__told" on={isOpen} view={view} comes {...told} />
        </div>
      )}
    </article>
  );
}

/** The evening begins, and ends, as large as the film is: how much of the card is under it, told to it. */
function nightfall(card, apply) {
  const under = card.offsetHeight - card.querySelector('.card-evening__film').offsetHeight;
  const night = card.querySelector('.card-evening__night');
  if (card.classList.contains('is-open')) night.style.setProperty('--under', `${under}px`);
  else if (getComputedStyle(night).opacity === '0') atOnce(night, () => night.style.setProperty('--under', `${under}px`));
  apply();
}

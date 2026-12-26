import { Film } from '#components/talks/Film.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { SoftScroll } from '#components/SoftScroll.jsx';
import { cx } from '#lib/cx.js';
import { metaOf } from '#lib/talks/tell.js';
import { atOnce } from './atOnce.js';
import { FoundTitle } from './FoundTitle.jsx';
import { MoreSign } from './MoreSign.jsx';
import { Told } from './Told.jsx';
import { useFoundTalk } from './useFoundTalk.js';
import { Why } from './Why.jsx';
import './card-evening.css';

/** Beside the sign there is less room. */
const SHORTER = { most: 50, before: 18 };

/**
 * Why it is here stands on the film itself, beside the sign to play, as the words under a film do. Opened, evening
 * falls over the film and spreads from it over the whole card, and everything that was found stands in it as light.
 * The card keeps its size, so nothing round it moves. A moment that is pressed lifts the evening, and the film plays.
 */
export function CardEvening({ hit, talk, onTurn }) {
  const { words } = useTalksContext();
  const found = useFoundTalk({ hit, talk, onTurn, change: nightfall, covers: true });
  const { film, card, isOpen, isHere, id, told } = found;
  return (
    <article className={cx('card-evening', 'arrive', isOpen && 'is-open')} {...card}>
      <div className="card-evening__film" inert={isOpen}>
        <Film {...film}>
          {!film.film.on && (
            <div className="card-evening__band">
              <Why why={found.why} id={`${id}why`} length={SHORTER} />
            </div>
          )}
        </Film>
      </div>
      <div className="card-evening__title" inert={isOpen}>
        <FoundTitle found={found} />
      </div>
      <div className="card-evening__foot">
        <p className="card-evening__meta t-meta">{metaOf(talk, words.list)}</p>
        <MoreSign found={found} />
      </div>
      {isHere && (
        <div className="card-evening__night" id={id} inert={!isOpen}>
          <img className="card-evening__sky" src={`/talks/stills/${talk.id}.avif`} alt="" />
          <FoundTitle found={found} />
          <SoftScroll className="card-evening__told" on={isOpen} label={words.card.aboutTalk} ref={told}>
            <Told found={found} />
          </SoftScroll>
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

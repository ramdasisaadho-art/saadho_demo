import { Film } from '#components/talks/Film.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { metaOf } from '#lib/talks/tell.js';
import { atOnce } from './atOnce.js';
import { FoundTitle } from './FoundTitle.jsx';
import { growFilm } from './growFilm.js';
import { makeRoomFor } from './makeRoomFor.js';
import { MoreSign } from './MoreSign.jsx';
import { Told } from './Told.jsx';
import { useFoundTalk } from './useFoundTalk.js';
import { Why } from './Why.jsx';
import './card-pile.css';

/** Large, so there is room for fewer. */
const LARGE = { most: 66, before: 22 };

/**
 * What was found leads, in large letters on a leaf of paper, and the film it is from stands small under it. The edges
 * of more leaves are seen beneath: opened, they slide out from under it, one below the other, and folded they go back
 * under. The film grows to the card's width to be watched.
 */
export function CardPile({ hit, talk, onTurn }) {
  const { words } = useTalksContext();
  const found = useFoundTalk({ hit, talk, onTurn, change: spread, plays: growFilm });
  const { film, card, isOpen, isHere, id, why, more } = found;
  const isTitle = why.kind === 'title';
  return (
    <article className={cx('card-pile', 'arrive', isOpen && 'is-open', film.film.on && 'has-film')} {...card}>
      <div className="card-pile__top">
        <span className="card-pile__edge" />
        {more > 0 && <span className="card-pile__edge card-pile__edge--second" />}
        <span className="card-pile__leaf" />
        <div className="card-pile__film" data-settle="film">
          <Film {...film} />
        </div>
        <div className="card-pile__why" data-settle="words">
          <Why why={why} id={`${id}why`} says={!isTitle} role="t-highlight" length={LARGE}>
            <MoreSign found={found} />
          </Why>
          {isTitle && <FoundTitle found={found} role="t-highlight" />}
        </div>
        <div className="card-pile__from" data-settle="more">
          {!isTitle && <FoundTitle found={found} role="t-body-s" />}
          <p className="card-pile__meta t-meta">{metaOf(talk, words.list)}</p>
        </div>
      </div>
      {isHere && (
        <div className="card-pile__more" id={id} inert={!isOpen}>
          <Told found={found} without />
        </div>
      )}
    </article>
  );
}

/** Every leaf begins under the first, its foot where the pile's edges are; how far that is, told to it. */
function spread(card, apply) {
  const top = card.querySelector('.card-pile__top').offsetHeight;
  card.querySelectorAll('.told__part').forEach((leaf, i) => {
    const from = `${-Math.min(leaf.offsetTop + leaf.offsetHeight - 5 * (i + 1), leaf.offsetTop + top)}px`;
    // Turned halfway, it goes on from where it is
    if (getComputedStyle(leaf).opacity === '0') atOnce(leaf, () => leaf.style.setProperty('--from', from));
  });
  makeRoomFor(card, apply);
}

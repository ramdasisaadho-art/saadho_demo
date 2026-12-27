import { Film } from '#components/talks/Film.jsx';
import { cx } from '#lib/cx.js';
import { FoundMeta, FoundTitle } from '#studies/talks/found/FoundTitle.jsx';
import { growFilm } from '#studies/talks/found/growFilm.js';
import { makeRoomFor } from '#sections/Talks/found/makeRoomFor.js';
import { MoreSign } from '#studies/talks/found/MoreSign.jsx';
import { Told } from '#studies/talks/found/Told.jsx';
import { useFoundTalk } from '#studies/talks/found/useFoundTalk.js';
import { Why } from '#studies/talks/found/Why.jsx';
import { atOnce } from './atOnce.js';
import './card-pile.css';

/**
 * What was found leads, in large letters on a leaf of paper, and the film it is from stands small under it. The edges
 * of more leaves are seen beneath: opened, they slide out from under it, one below the other, and folded they go back
 * under. The film grows to the card's width to be watched.
 */
export function CardPile(props) {
  const { talk } = props;
  const { finds: { why, more }, film, card, isOpen, isHere, id, title, sign, told } = useFoundTalk({ ...props, change: spread, plays: growFilm });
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
          <Why why={why} id={`${id}why`} role="t-highlight">
            <MoreSign {...sign} />
          </Why>
          {isTitle && <FoundTitle {...title} role="t-highlight" />}
        </div>
        <div className="card-pile__from" data-settle="more">
          {!isTitle && <FoundTitle {...title} role="t-body-s" />}
          <FoundMeta talk={talk} className="card-pile__meta" />
        </div>
      </div>
      {isHere && (
        <div className="card-pile__more" id={id} inert={!isOpen}>
          <Told {...told} without comes />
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

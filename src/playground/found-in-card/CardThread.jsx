import { Ornament } from '#components/icons/Ornament.jsx';
import { Film } from '#components/talks/Film.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { metaOf } from '#lib/talks/tell.js';
import { FoundTitle } from './FoundTitle.jsx';
import { growFilm } from './growFilm.js';
import { makeRoomFor } from './makeRoomFor.js';
import { MoreSign } from './MoreSign.jsx';
import { Thread, Told } from './Told.jsx';
import { useFoundTalk } from './useFoundTalk.js';
import { Why } from './Why.jsx';
import './card-thread.css';

/**
 * The film leads, and under its title hangs one bead with why it is here. Opened, the film and the bead stay where
 * they are and a thread runs on down from the bead: on it hang all the other places, and what the talk is about. The
 * film stays in sight over them, so a moment that is pressed is seen at once. What stands under the card glides down.
 * On a phone the film stands small beside its title, so that more than one is in sight, and grows to be watched.
 */
export function CardThread({ hit, talk, onTurn }) {
  const { words } = useTalksContext();
  const found = useFoundTalk({ hit, talk, onTurn, change: makeRoomFor, plays: growFilm });
  const { film, card, isOpen, isHere, id, why } = found;
  return (
    <article className={cx('card-thread', 'arrive', isOpen && 'is-open', film.film.on && 'has-film')} {...card}>
      <div className="card-thread__film" data-settle="film">
        <Film {...film} />
      </div>
      <div className="card-thread__name" data-settle="words">
        <FoundTitle found={found} />
        <p className="card-thread__meta t-meta">{metaOf(talk, words.list)}</p>
      </div>
      <div className="card-thread__hung" data-settle="more">
        <div className="card-thread__first">
          {isHere && <Thread />}
          <Ornament name={why.kind === 'question' ? 'flame' : 'bead'} className="told__marker" />
          <Why why={why} id={`${id}why`}>
            <MoreSign found={found} />
          </Why>
        </div>
        {isHere && (
          <div className="card-thread__more" id={id} inert={!isOpen}>
            <Told found={found} without marker="bead" />
          </div>
        )}
      </div>
    </article>
  );
}

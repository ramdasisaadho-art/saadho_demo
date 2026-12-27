import { Ornament } from '#components/icons/Ornament.jsx';
import { Film } from '#components/talks/Film.jsx';
import { cx } from '#lib/cx.js';
import { FoundMeta, FoundTitle } from '#studies/talks/found/FoundTitle.jsx';
import { growFilm } from '#studies/talks/found/growFilm.js';
import { makeRoomFor } from '#sections/Talks/found/makeRoomFor.js';
import { MoreSign } from '#studies/talks/found/MoreSign.jsx';
import { Told } from '#studies/talks/found/Told.jsx';
import { useFoundTalk } from '#studies/talks/found/useFoundTalk.js';
import { Why } from '#studies/talks/found/Why.jsx';
import './card-thread.css';

/**
 * The film leads, and under its title hangs one bead with why it is here. Opened, the film and the bead stay where
 * they are and a thread runs on down from the bead: on it hang all the other places, and what the talk is about. The
 * film stays in sight over them, so a moment that is pressed is seen at once. What stands under the card glides down.
 * On a phone the film stands small beside its title, so that more than one is in sight, and grows to be watched.
 */
export function CardThread(props) {
  const { talk } = props;
  const { finds: { why }, film, card, isOpen, isHere, id, title, sign, told } = useFoundTalk({ ...props, change: makeRoomFor, plays: growFilm });
  return (
    <article className={cx('card-thread', 'arrive', isOpen && 'is-open', film.film.on && 'has-film')} {...card}>
      <div className="card-thread__film" data-settle="film">
        <Film {...film} />
      </div>
      <div className="card-thread__name" data-settle="words">
        <FoundTitle {...title} />
        <FoundMeta talk={talk} className="card-thread__meta" />
      </div>
      <div className="card-thread__hung" data-settle="more">
        <div className="card-thread__first">
          {isHere && <Thread />}
          <Ornament name={why.kind === 'question' ? 'flame' : 'bead'} className="card-thread__marker" />
          <Why why={why} id={`${id}why`}>
            <MoreSign {...sign} />
          </Why>
        </div>
        {isHere && (
          <div className="card-thread__more" id={id} inert={!isOpen}>
            <Told {...told} without comes hangs={hung} />
          </div>
        )}
      </div>
    </article>
  );
}

/** Its bead, or its flame, and the thread to the next one's, drawn with the brush. */
const hung = ({ kind, isLast }) => (
  <>
    {!isLast && <Thread />}
    <Ornament name={['question', 'others'].includes(kind) ? 'flame' : 'bead'} className="card-thread__marker" />
  </>
);

const Thread = () => (
  <span className="card-thread__thread" aria-hidden="true">
    <Ornament name="rule-l" stretch="down" />
  </span>
);

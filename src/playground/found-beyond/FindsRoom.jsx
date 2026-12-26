import { useId, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Film } from '#components/talks/Film.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { FindsHead, FindsMore } from './FindsHead.jsx';
import { FoundMeta, FoundTitle } from './FoundTitle.jsx';
import { Room } from './Room.jsx';
import { useMoreSaid, Why } from './Why.jsx';
import { findsOf } from './findsOf.js';
import './finds-room.css';

/**
 * What is found as films in a grid, why each is here written on its foot like the words under a film. Pressed, the
 * lights go down and the film comes forward: a room as large as the window, all that was found beside the film, and
 * the other films found in a row under it, so one goes from film to film without coming back out (Room.jsx).
 * Its props: src/sections/Talks/found/README.md
 */
export function FindsRoom(props) {
  const { answer, talk } = props;
  const list = useRef(null);
  // { id, plays }: the film that is forward, and whether it plays with the press
  const [forward, setForward] = useState(null);
  return (
    <section className="finds-room">
      <FindsHead {...props} />
      <div className="finds-room__list" ref={list}>
        {answer.list.map((hit) => (
          <FoundInRoom key={hit.id} hit={hit} talk={talk(hit.id)} asked={answer.asked} come={(plays) => setForward({ id: hit.id, plays })} />
        ))}
      </div>
      <FindsMore {...props} within={list} />
      {forward && (
        <Room
          answer={answer}
          talk={talk}
          first={forward}
          stillOf={(id) => list.current.querySelector(`[data-card="${CSS.escape(id)}"] .room-card__film`)}
          closed={() => setForward(null)}
        />
      )}
    </section>
  );
}
FindsRoom.few = (wide) => (wide ? 9 : 8);

function FoundInRoom({ hit, talk, asked, come }) {
  const { words } = useTalksContext();
  const id = useId();
  const finds = findsOf(hit, asked);
  const moreSaid = useMoreSaid();
  return (
    <article className="room-card" data-card={hit.id}>
      <div className="room-card__film">
        {/* It plays in the room, never here */}
        <Film talk={talk} film={{ on: false, play: () => come(true) }} label={words.card.play}>
          <Why className="room-card__why" place={finds.best} talk={talk} text={hit.text} most={84} id={`${id}why`} />
        </Film>
      </div>
      <FoundTitle talk={talk} marks={finds.title} why={`${id}why`} />
      <div className="room-card__foot">
        <FoundMeta talk={talk} />
        <button type="button" className={cx('room-card__more', 't-meta')} aria-haspopup="dialog" onClick={() => come(false)}>
          {moreSaid(finds.more)}
          <PenIcon name="widen" />
        </button>
      </div>
    </article>
  );
}

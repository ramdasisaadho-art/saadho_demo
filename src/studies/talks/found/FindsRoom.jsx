import { useCallback, useId, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Film } from '#components/talks/Film.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { FoundFilms } from './FoundFilms.jsx';
import { FoundRow } from './FoundRow.jsx';
import { FoundMeta, FoundTitle } from './FoundTitle.jsx';
import { MoreSign } from './MoreSign.jsx';
import { Room } from './Room.jsx';
import { useFinds } from '#sections/Talks/found/useFinds.js';
import { Why } from './Why.jsx';
import './finds-room.css';

/** How many talks each reach for more adds, from the room. */
const MORE = 12;

/**
 * What is found as films in a grid, why each is here written on its foot like the words under a film. Pressed, the
 * lights go down and the film comes forward: a room as large as the window, all that was found beside the film, and
 * the other films found in a row under it, so one goes from film to film without coming back out (Room.jsx). On a phone
 * they stand in rows. Its props: src/sections/Talks/found/README.md
 */
export function FindsRoom(props) {
  const { answer, talk, most, showMore } = props;
  const list = useRef(null);
  const isPhone = useMediaQuery('(max-width: 639px)');
  // The film that is forward: { answer, id, plays }, with the answer it was found in, and whether it plays with the press
  const [forward, setForward] = useState(null);
  const come = useCallback((id, plays) => setForward({ answer, id, plays }), [answer]);
  // While it is open there may be more of that answer, and never another in its place
  const inRoom = forward && (answer.asked === forward.answer.asked && answer.list.length >= forward.answer.list.length ? answer : forward.answer);
  const gives = useMemo(() => ({ come, away: forward?.id, isPhone }), [come, forward?.id, isPhone]);
  const partOf = (id, part) => list.current?.querySelector(`[data-card="${CSS.escape(id)}"] ${part}`);

  return (
    <FoundFilms {...props} Card={CardRoom} className="finds-room" gives={gives} inside={list}>
      {forward && (
        <Room
          answer={inRoom}
          talk={talk}
          first={forward}
          stillOf={(id) => partOf(id, '[data-settle="film"]')}
          shows={(id) => setForward((now) => ({ ...now, id }))}
          more={inRoom === answer ? () => showMore(most + MORE) : undefined}
          closed={({ byKeys } = {}) => {
            flushSync(() => setForward(null));
            partOf(forward.id, '[aria-haspopup]')?.focus({ preventScroll: true, focusVisible: Boolean(byKeys) });
          }}
        />
      )}
    </FoundFilms>
  );
}
FindsRoom.saysSubjects = true;
// Whole rows, of two and of three
FindsRoom.few = () => 12;

/** come(id, plays): it is pressed;  away: the id of the one that is forward: its place is empty meanwhile */
function CardRoom({ hit, talk, asked, come, away, isPhone }) {
  const { words } = useTalksContext();
  const id = useId();
  const finds = useFinds(hit, talk, asked);
  // It plays in the room, never here
  const film = { talk, film: { on: false, play: () => come(hit.id, true) }, label: words.card.play };
  const sign = { icon: 'widen', 'aria-haspopup': 'dialog', onClick: () => come(hit.id, false) };
  const isAway = away === hit.id;
  if (isPhone) return <FoundRow talk={talk} finds={finds} film={film} sign={sign} data-card={hit.id} data-away={isAway || undefined} />;
  return (
    <article className="room-card" data-card={hit.id} data-away={isAway || undefined}>
      <div className="room-card__film" data-settle="film">
        <Film {...film}>
          <div className={cx('room-card__why', 'found-ink--gold')}>
            <Why why={finds.why} most={76} id={`${id}why`} />
          </div>
        </Film>
      </div>
      <FoundTitle talk={talk} marks={finds.title} why={`${id}why`} />
      <div className="room-card__foot">
        <FoundMeta talk={talk} />
        <MoreSign more={finds.more} talk={talk} {...sign} />
      </div>
    </article>
  );
}

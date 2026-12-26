import { useEffect, useId, useRef } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Film } from '#components/talks/Film.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { FindsHead, FindsMore } from './FindsHead.jsx';
import { FoundMeta, FoundTitle } from './FoundTitle.jsx';
import { hasFinds, Told } from './Told.jsx';
import { ToldInPlace } from './ToldInPlace.jsx';
import { useMoreSaid, Why } from './Why.jsx';
import { findsOf } from './findsOf.js';
import { useFoundFilm } from './useFoundFilm.js';
import { useOpenFind } from './useOpenFind.js';
import './finds-thread.css';

/**
 * What is found, one under another: beside each film, in large letters, why it is here, and its title under that.
 * Opened, or played, the film grows, and beside it all that was found in it hangs on a thread, a bead at each moment;
 * the bead he is at is large, and goes on with him. Only what is under it moves, straight down.
 * Its props: src/sections/Talks/found/README.md
 */
export function FindsThread(props) {
  const { answer, talk } = props;
  const list = useRef(null);
  const [open, turn] = useOpenFind(list);
  return (
    <section className="finds-thread">
      <FindsHead {...props} />
      <div className="finds-thread__list" ref={list}>
        {answer.list.map((hit) => (
          <FoundOnThread key={hit.id} hit={hit} talk={talk(hit.id)} asked={answer.asked} isOpen={open === hit.id} turn={turn} />
        ))}
      </div>
      <FindsMore {...props} within={list} />
    </section>
  );
}
FindsThread.few = () => 8;

function FoundOnThread({ hit, talk, asked, isOpen, turn }) {
  const { words } = useTalksContext();
  const id = useId();
  const more = useRef(null);
  const finds = findsOf(hit, asked);
  const moreSaid = useMoreSaid();
  const { film, ...told } = useFoundFilm(talk, finds, isOpen);
  const { play, stop } = film.film;
  // Where there is room beside the film, what it is about stands under it, and the thread is what was found
  const isApart = useMediaQuery('(min-width: 700px)') && hasFinds(finds);

  // Another is opened: its film goes with it
  useEffect(() => {
    if (!isOpen) stop();
  }, [isOpen, stop]);
  const close = () => {
    turn(null, stop);
    more.current.focus({ preventScroll: true });
  };
  return (
    <article
      className={cx('thread-card', isOpen && 'is-open')}
      data-card={hit.id}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !isOpen) return;
        e.stopPropagation();
        close();
      }}
    >
      <div className="thread-card__film" data-settle="film">
        <Film {...film} film={{ ...film.film, play: (from) => turn(hit.id, () => play(from)) }} />
      </div>
      <div className="thread-card__words" data-settle="words">
        {!isOpen && <Why place={finds.best} talk={talk} text={hit.text} large most={104} id={`${id}why`} />}
        <FoundTitle talk={talk} marks={finds.title} role={isOpen ? 't-heading' : 't-body-s'} why={isOpen ? undefined : `${id}why`} />
        <div className="thread-card__foot">
          <FoundMeta talk={talk} />
          <button type="button" className="thread-card__more t-meta" ref={more} aria-expanded={isOpen} onClick={() => (isOpen ? close() : turn(hit.id))}>
            {isOpen ? words.subjects.close : moreSaid(finds.more)}
            <PenIcon name={isOpen ? 'close' : 'down'} />
          </button>
        </div>
        {isOpen && isApart && <Told talk={talk} finds={finds} only="about" />}
      </div>
      {isOpen && (
        <div className="thread-card__told" data-settle="more">
          <ToldInPlace className="thread-card__place" talk={talk} finds={finds} only={isApart ? 'found' : undefined} strung={hasFinds(finds)} {...told} />
        </div>
      )}
    </article>
  );
}

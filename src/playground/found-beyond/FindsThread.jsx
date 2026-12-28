import { useEffect, useId, useRef } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Film } from '#components/talks/Film.jsx';
import { ONE_COLUMN } from '#lib/breakpoints.js';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { FindsFoot, FindsHead } from '#studies/talks/found/FindsHead.jsx';
import { FoundMeta, FoundTitle } from '#studies/talks/found/FoundTitle.jsx';
import { MoreSign } from '#studies/talks/found/MoreSign.jsx';
import { hasFinds, Told } from '#studies/talks/found/Told.jsx';
import { ToldInPlace } from '#studies/talks/found/ToldInPlace.jsx';
import { useFinds } from '#sections/Talks/found/useFinds.js';
import { useFoundFilm } from '#studies/talks/found/useFoundFilm.js';
import { useOpenFind } from '#studies/talks/found/useOpenFind.js';
import { useSteady } from '#sections/Talks/found/useSteady.js';
import { Why } from '#studies/talks/found/Why.jsx';
import './finds-thread.css';

/**
 * What is found, one under another: beside each film, in large letters, why it is here, and its title under that.
 * Opened, or played, the film grows, and beside it all that was found in it hangs on a thread, a bead at each moment;
 * the bead he is at is large, and goes on with him. Only what is under it moves, straight down.
 * Its props: src/sections/Talks/found/README.md
 */
export function FindsThread(props) {
  const { talk } = props;
  const answer = useSteady(props.answer);
  const list = useRef(null);
  const [open, turn] = useOpenFind(list, answer.list);
  return (
    <section className="finds-thread found-ink">
      <FindsHead {...props} />
      <div className="finds-thread__list" ref={list}>
        {answer.list.map((hit) => (
          <FoundOnThread key={hit.id} hit={hit} talk={talk(hit.id)} asked={answer.asked} isOpen={open === hit.id} turn={turn} />
        ))}
      </div>
      <FindsFoot {...props} inside={list} />
    </section>
  );
}
FindsThread.few = () => 8;
FindsThread.saysSubjects = true;

function FoundOnThread({ hit, talk, asked, isOpen, turn }) {
  const id = useId();
  const more = useRef(null);
  const finds = useFinds(hit, talk, asked);
  const { film, ...told } = useFoundFilm(talk, finds, { isRead: isOpen });
  const { play, stop } = film.film;
  // Where there is room beside the film, what it is about stands under it, and the thread is what was found
  const isApart = !useMediaQuery(ONE_COLUMN) && hasFinds(finds);

  // Another is opened: its film goes with it
  useEffect(() => {
    if (!isOpen) stop();
  }, [isOpen, stop]);
  const close = (byKeys) => {
    turn(null, stop);
    more.current.focus({ preventScroll: true, focusVisible: byKeys });
  };
  return (
    <article
      className={cx('thread-card', isOpen && 'is-open')}
      data-card={hit.id}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !isOpen) return;
        e.stopPropagation();
        close(true);
      }}
    >
      <div className="thread-card__film" data-settle="film">
        <Film {...film} film={{ ...film.film, play: (from) => turn(hit.id, () => play(from)) }} />
      </div>
      <div className="thread-card__words" data-settle="words">
        {!isOpen && <Why why={finds.why} role="t-heading" most={104} id={`${id}why`} />}
        <FoundTitle talk={talk} marks={finds.title} role={isOpen ? 't-heading' : 't-body-s'} why={isOpen ? undefined : `${id}why`} />
        <div className="thread-card__foot">
          <FoundMeta talk={talk} />
          <MoreSign more={finds.more} talk={talk} isOpen={isOpen} icon={isOpen ? 'close' : 'down'} ref={more} aria-expanded={isOpen} onClick={(e) => (isOpen ? close(!e.detail) : turn(hit.id))} />
        </div>
        {isOpen && isApart && <Told talk={talk} finds={finds} only="about" />}
      </div>
      {isOpen && (
        <div className="thread-card__told" data-settle="more">
          <ToldInPlace className={cx('thread-card__place', hasFinds(finds) && 'is-strung')} talk={talk} finds={finds} only={isApart ? 'found' : undefined} {...told}>
            <span className="thread-card__thread" aria-hidden="true">
              <Ornament name="rule-l" stretch="down" />
            </span>
          </ToldInPlace>
        </div>
      )}
    </article>
  );
}

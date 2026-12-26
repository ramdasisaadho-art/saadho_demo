import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Film } from '#components/talks/Film.jsx';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { FindsHead, FindsMore } from './FindsHead.jsx';
import { FoundMeta, FoundTitle } from './FoundTitle.jsx';
import { Told } from './Told.jsx';
import { ToldInPlace } from './ToldInPlace.jsx';
import { useMoreSaid, Why } from './Why.jsx';
import { findsOf } from './findsOf.js';
import { travel } from './glide.js';
import { useFoundFilm } from './useFoundFilm.js';
import { useOpenFind } from './useOpenFind.js';
import './finds-stage.css';

/**
 * What is found as a list on the left, each with why it is here, and on the right a stage that stays: the film of the
 * one that is chosen, and under it all that was found in it. The likeliest is there from the start, so one sees what
 * was found before anything is pressed. On a phone there is no room for both: a find opens in the list, its film
 * stays under the header, and what was found goes by under it. Its props: src/sections/Talks/found/README.md
 */
export function FindsStage(props) {
  const { answer, talk } = props;
  const { list, asked } = answer;
  const isWide = useMediaQuery('(min-width: 700px)');
  const within = useRef(null);
  // On the stage: { id, from, before }, from where in the window its film comes, and whose it comes over
  const [chosen, choose] = useState(null);
  const [open, turn] = useOpenFind(within);
  const onStage = list.find(({ id }) => id === chosen?.id) ?? list[0];

  // The arrows go from find to find
  function onKeyDown(e) {
    const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    const rows = [...within.current.querySelectorAll('.stage-row__choose')];
    const next = rows[rows.indexOf(e.target) + by];
    if (!by || !next) return;
    e.preventDefault();
    next.focus();
  }
  return (
    <section className="finds-stage">
      <FindsHead {...props} />
      <div className="finds-stage__both">
        <div>
          <div className="finds-stage__list" ref={within} onKeyDown={isWide ? onKeyDown : undefined}>
            {list.map((hit) =>
              isWide ? (
                <Row key={hit.id} hit={hit} talk={talk(hit.id)} asked={asked} isOn={hit === onStage} choose={(from) => choose({ id: hit.id, from, before: onStage.id })} />
              ) : (
                <FoundInList key={hit.id} hit={hit} talk={talk(hit.id)} asked={asked} isOpen={open === hit.id} turn={turn} />
              ),
            )}
          </div>
          <FindsMore {...props} within={within} />
        </div>
        {isWide && onStage && <OnStage key={onStage.id} hit={onStage} talk={talk(onStage.id)} asked={asked} from={chosen?.from} before={chosen?.before && talk(chosen.before)} />}
      </div>
    </section>
  );
}
FindsStage.few = () => 9;

/** One of the list. The whole of it is pressed, and its film goes over to the stage. */
function Row({ hit, talk, asked, isOn, choose }) {
  const { words } = useTalksContext();
  const still = useRef(null);
  const finds = findsOf(hit, asked);
  const moreSaid = useMoreSaid();
  return (
    <article className={cx('stage-row', isOn && 'is-on')}>
      <span className="stage-row__still" ref={still}>
        <TalkStill talk={talk} />
      </span>
      <FoundTitle talk={talk} marks={finds.title} />
      <Why place={finds.best} talk={talk} text={hit.text} most={84} />
      <p className="stage-row__more t-meta">
        {moreSaid(finds.more)}
        <PenIcon name="down" />
      </p>
      <button
        type="button"
        className="stage-row__choose"
        aria-current={isOn || undefined}
        aria-label={`${words.card.details} ${words.card.detailsOf}: ${talk.title}`}
        onClick={() => !isOn && choose(still.current.getBoundingClientRect())}
      />
    </article>
  );
}

/** before: the talk that was on it, whose picture stays until this one has come over it */
function OnStage({ hit, talk, asked, from, before }) {
  const finds = findsOf(hit, asked);
  const { film, ...told } = useFoundFilm(talk, finds, true);
  const place = useRef(null);
  useLayoutEffect(() => {
    if (!from || prefersReducedMotion()) return undefined;
    const way = travel(place.current, from, { duration: ms('--dur-unfold'), easing: token('--ease-unfold') });
    return () => way.cancel();
  }, [from]);
  return (
    <div className="on-stage">
      {before && <TalkStill talk={before} className="on-stage__film on-stage__before" />}
      <div className="on-stage__film" ref={place}>
        <Film {...film} soon />
      </div>
      <div className="on-stage__words arrive">
        <FoundTitle talk={talk} marks={finds.title} role="t-heading" />
        <FoundMeta talk={talk} />
      </div>
      <ToldInPlace className="on-stage__told arrive" talk={talk} finds={finds} {...told} />
    </div>
  );
}

/** On a phone: a find that opens in the list. */
function FoundInList({ hit, talk, asked, isOpen, turn }) {
  const { words } = useTalksContext();
  const id = useId();
  const more = useRef(null);
  const finds = findsOf(hit, asked);
  const moreSaid = useMoreSaid();
  const { film, ...told } = useFoundFilm(talk, finds, isOpen);
  const { play, stop } = film.film;
  useEffect(() => {
    if (!isOpen) stop();
  }, [isOpen, stop]);
  const close = () => {
    turn(null, stop);
    more.current.focus({ preventScroll: true });
  };
  return (
    <article className={cx('stage-find', isOpen && 'is-open')} data-card={hit.id} onKeyDown={(e) => e.key === 'Escape' && isOpen && close()}>
      <div className="stage-find__film" data-settle="film">
        <Film {...film} film={{ ...film.film, play: (from) => turn(hit.id, () => play(from)) }} />
      </div>
      <div className="stage-find__words" data-settle="words">
        <FoundTitle talk={talk} marks={finds.title} role={isOpen ? 't-heading' : undefined} why={`${id}why`} />
        {!isOpen && <Why place={finds.best} talk={talk} text={hit.text} most={84} id={`${id}why`} />}
        <button type="button" className="stage-find__more t-meta" ref={more} aria-expanded={isOpen} onClick={() => (isOpen ? close() : turn(hit.id))}>
          {isOpen ? words.subjects.close : moreSaid(finds.more)}
          <PenIcon name={isOpen ? 'close' : 'down'} />
        </button>
      </div>
      {isOpen && (
        <div data-settle="more">
          <Told talk={talk} finds={finds} {...told} />
        </div>
      )}
    </article>
  );
}

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Film } from '#components/talks/Film.jsx';
import { TalkStill } from '#components/talks/TalkStill.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { useMediaQuery } from '#lib/hooks.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { FindsFoot, FindsHead } from './FindsHead.jsx';
import { FoundRow } from './FoundRow.jsx';
import { FoundMeta, FoundTitle } from './FoundTitle.jsx';
import { useMoreSaid } from './MoreSign.jsx';
import { Told } from './Told.jsx';
import { ToldInPlace } from './ToldInPlace.jsx';
import { travel } from './travel.js';
import { useFinds } from '#sections/Talks/found/useFinds.js';
import { useFoundFilm } from './useFoundFilm.js';
import { useOpenFind } from './useOpenFind.js';
import { useSteady } from '#sections/Talks/found/useSteady.js';
import { useStillKeys } from '#sections/Talks/found/useStillKeys.js';
import { Why } from './Why.jsx';
import './finds-stage.css';

/**
 * What is found as a list on the left, each with why it is here, and on the right a stage that stays: the film of the
 * one that is chosen, and under it all that was found in it. The likeliest is there from the start, so one sees what
 * was found before anything is pressed. Where there is no room for both, a find opens in the list, its film stays under
 * the header, and what was found goes by under it. Its props: src/sections/Talks/found/README.md
 */
export function FindsStage(props) {
  const answer = useSteady(props.answer);
  const isWide = useMediaQuery('(min-width: 1000px)');
  const list = useRef(null);
  const Shown = isWide ? WithStage : InList;
  return (
    <section className="finds-stage found-ink arrive">
      <FindsHead {...props} />
      <Shown answer={answer} talk={props.talk} list={list} foot={<FindsFoot {...props} inside={list} />} />
    </section>
  );
}
FindsStage.few = () => 9;
FindsStage.saysSubjects = true;

/* ---------- The list, and beside it the stage ---------- */

function WithStage({ answer, talk, list: within, foot }) {
  const { list, asked } = answer;
  // The one that was pressed: { id, from }, from where in the window its film comes
  const [chosen, choose] = useState(null);
  // The one that plays, { hit, asked }. Other words may be typed meanwhile: it plays on, found by them or not, until
  // another is pressed
  const [playing, setPlaying] = useState(null);
  const of = (id) => list.find((hit) => hit.id === id);
  const found = of(playing?.hit.id) ?? (playing ? null : (of(chosen?.id) ?? list[0]));
  const onStage = found ? { hit: found, asked } : playing;
  const { id } = onStage.hit;
  // Whose picture stays under it until its own has come
  const [shown, setShown] = useState({ id, before: null });
  if (shown.id !== id) setShown({ id, before: shown.id });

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
    <div className="finds-stage__both">
      <div>
        <div className="finds-stage__list" ref={within} onKeyDown={onKeyDown}>
          {list.map((hit) => (
            <Row
              key={hit.id}
              hit={hit}
              talk={talk(hit.id)}
              asked={asked}
              isOn={hit.id === id}
              choose={(from) => {
                setPlaying(null);
                choose({ id: hit.id, from });
              }}
            />
          ))}
        </div>
        {foot}
      </div>
      <OnStage key={id} {...onStage} talk={talk(id)} from={chosen?.id === id ? chosen.from : null} before={shown.before && talk(shown.before)} plays={setPlaying} />
    </div>
  );
}

/** One of the list. The whole of it is pressed, and its film goes over to the stage. */
function Row({ hit, talk, asked, isOn, choose }) {
  const { words } = useTalksContext();
  const still = useRef(null);
  const finds = useFinds(hit, talk, asked);
  const more = useMoreSaid()(finds.more);
  return (
    <article className={cx('stage-row', isOn && 'is-on')}>
      <span className="stage-row__still" ref={still}>
        <TalkStill talk={talk} />
      </span>
      <FoundTitle talk={talk} marks={finds.title} plain />
      <Why why={finds.why}>
        <span className="stage-row__more t-meta">
          {more}
          <PenIcon name="down" />
        </span>
      </Why>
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

/** plays({ hit, asked } or null): its film is there, or no longer */
function OnStage({ hit, talk, asked, from, before, plays }) {
  const finds = useFinds(hit, talk, asked);
  const { film, ...found } = useFoundFilm(talk, finds, { isRead: true });
  const place = useRef(null);
  const { on } = film.film;
  useEffect(() => {
    if (on) plays({ hit, asked });
    else plays((now) => (now?.hit.id === hit.id ? null : now));
  }, [on, hit, asked, plays]);
  useLayoutEffect(() => {
    if (!from || prefersReducedMotion()) return undefined;
    const way = travel(place.current, from, { duration: ms('--dur-unfold'), easing: token('--ease-unfold') });
    return () => way.cancel();
  }, [from]);
  return (
    <div className="on-stage">
      {before && <TalkStill talk={before} className="on-stage__film on-stage__before" />}
      <div className="on-stage__film arrive" ref={place}>
        <Film {...film} soon />
      </div>
      <div className="on-stage__words arrive">
        <FoundTitle talk={talk} marks={finds.title} role="t-heading" />
        <FoundMeta talk={talk} />
      </div>
      <ToldInPlace className="arrive" talk={talk} finds={finds} {...found} />
    </div>
  );
}

/* ---------- The list alone ---------- */

function InList({ answer: { list, asked }, talk, list: within, foot }) {
  const [open, turn] = useOpenFind(within, list);
  const keyOf = useStillKeys(list, open);
  return (
    <>
      <div className="finds-stage__list" ref={within}>
        {list.map((hit) => (
          <FoundInList key={keyOf(hit.id)} hit={hit} talk={talk(hit.id)} asked={asked} isOpen={open === hit.id} turn={turn} />
        ))}
      </div>
      {foot}
    </>
  );
}

function FoundInList({ hit, talk, asked, isOpen, turn }) {
  const more = useRef(null);
  const finds = useFinds(hit, talk, asked);
  const { film, ...found } = useFoundFilm(talk, finds, { isRead: isOpen });
  const { play, stop } = film.film;
  // Another is opened: its film goes with it
  useEffect(() => {
    if (!isOpen) stop();
  }, [isOpen, stop]);
  const close = (byKeys) => {
    turn(null, stop);
    more.current.focus({ preventScroll: true, focusVisible: byKeys });
  };
  return (
    <FoundRow
      talk={talk}
      finds={finds}
      film={{ ...film, film: { ...film.film, play: (from) => turn(hit.id, () => play(from)) } }}
      isOpen={isOpen}
      sign={{ ref: more, icon: isOpen ? 'close' : 'down', 'aria-expanded': isOpen, onClick: (e) => (isOpen ? close(!e.detail) : turn(hit.id)) }}
      data-card={hit.id}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !isOpen) return;
        e.stopPropagation();
        close(true);
      }}
    >
      {isOpen && <Told talk={talk} finds={finds} {...found} />}
    </FoundRow>
  );
}

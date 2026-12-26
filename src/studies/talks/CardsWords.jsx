import { useId, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Film } from '#components/talks/Film.jsx';
import { SaveTalk } from '#components/talks/SaveTalk.jsx';
import { TalkList } from '#components/talks/TalkList.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward, TalkQuestion, TalkSubjects } from '#components/talks/TalkWords.jsx';
import { useTalkFilm } from '#components/talks/useTalkFilm.js';
import { cx } from '#lib/cx.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { inHindiLetters, langOf, lengthInWords, monthOf, timeOf } from '#lib/talks/tell.js';
import faces from './faces.json';
import { makeRoom } from './makeRoom.js';
import { UNMEASURED, measureDetails } from './measureDetails.js';
import { settle } from './settle.js';
import { useColumns } from './useColumns.js';
import { useOpenTalks } from './useOpenTalks.js';
import './cards-words.css';

/**
 * The talks with what they are about before anything is pressed. The words lead, and the film stands
 * whole beside them: three of its sides are a film's, and the one its words stand by grows out of the
 * paper. On a phone the newest has its words under its film, the others are rows, and one of them grows
 * to the large card while its film plays.
 *
 * "Details" lets the paper spread, like mist, from the words over the film, until only the part with the
 * face is left. What stands at rest stays where it is, and what is new comes up by light where the picture
 * was: the subjects, Save, the questions. Only a summary that was cut has to go there to be whole, and the
 * subjects and Save take its place (measureDetails.js). Where
 * the film stands over its words, the mist rises a little way into it and the details open under them. A
 * film that plays isn't covered: it draws aside whole, and plays on.
 * talks, lead, cell: as every list of cards takes them (TalksPage)
 */
export function CardsWords({ talks, lead, cell }) {
  const list = useRef(null);
  const { open, turn } = useOpenTalks(talks);
  useColumns(list);
  return (
    <TalkList className="cards-words" ref={list} lead={lead} cell={cell}>
      {talks.map((talk, i) => (
        <CardWords key={talk.id} talk={talk} large={lead && !i} soon={!i} open={open.has(talk.id)} onTurn={turn} />
      ))}
    </TalkList>
  );
}
CardsWords.needsTexts = true;

function CardWords({ talk, large, soon, open, onTurn }) {
  const { words } = useTalksContext();
  const id = useId();
  const card = useRef(null);
  const button = useRef(null);
  const more = useRef(null);
  const { film, ...place } = useTalkFilm(talk);
  const { summary, questions = [] } = talk;
  const says = summary ?? questions[0];
  const whole = says && (summary ?? `${words.card.asked}: ${says}`);
  // The question it says at rest isn't asked twice
  const asked = summary ? questions : questions.slice(1);
  const [room, setRoom] = useState(UNMEASURED);
  const inHindi = talk.language === 'hi' && !inHindiLetters(talk.title);

  // On a phone the row grows to its film and folds after it; elsewhere nothing changes its place
  const grows = () => !large && window.matchMedia('(max-width: 699px)').matches;
  const turnFilm = (change) => {
    if (!grows()) return change();
    const other = card.current.parentElement.querySelector('.card-words--row.has-film');
    settle(card.current, change, other && other !== card.current ? [other] : []);
  };

  // Open, it keeps to the room there is as widths and words change
  useLayoutEffect(() => {
    if (!open) return;
    const watch = new ResizeObserver(() => {
      const now = measureDetails(card.current);
      setRoom((was) => (Object.keys(now).every((key) => now[key] === was[key]) ? was : now));
    });
    watch.observe(card.current);
    return () => watch.disconnect();
  }, [open, talk]);

  function turn() {
    // What had the keyboard's focus may be about to go
    if (open && document.activeElement.closest('.card-words__subjects, .card-words__more')) button.current.focus({ preventScroll: true });
    const glide = makeRoom(card.current.parentElement);
    const now = !open && measureDetails(card.current);
    flushSync(() => {
      if (now) setRoom(now);
      onTurn(talk.id);
    });
    if (prefersReducedMotion()) card.current.querySelector('.card-words__film').animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
    else glide({ duration: ms('--dur-settle'), easing: token('--ease-calm') });
  }

  function play(from) {
    // Its details lie where the film was: it comes back whole to be watched
    if (open && getComputedStyle(more.current).gridRowStart === '1') turn();
    turnFilm(() => film.play(from));
  }

  const beside = asked.slice(0, room.beside);
  const under = asked.slice(room.beside);
  const save = words.features.save && <SaveTalk talk={talk} />;
  const subjects = (
    <div className="card-words__subjects t-body-s" inert={!open}>
      <TalkSubjects talk={talk} />
      {!room.crowded && save}
    </div>
  );

  return (
    <article
      className={cx('card-words', 'arrive', large ? 'card-words--large' : 'card-words--row', film.on && 'has-film', open && 'is-open', !room.cut && !beside.length && 'is-brief', under.length && 'is-longer')}
      ref={card}
      data-below={room.below}
      style={{ '--face': `${faces[talk.id] ?? 50}cqw` }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !(open || film.on)) return;
        e.stopPropagation();
        if (open) turn();
        else turnFilm(film.stop);
      }}
    >
      <div className="card-words__film" data-settle="film">
        <Film film={{ ...film, play }} {...place} soon={soon}>
          {!film.on && (
            <span className="card-words__length t-label" aria-hidden="true">
              {timeOf(talk.seconds)}
            </span>
          )}
        </Film>
      </div>
      <div className="card-words__text" data-settle="words">
        <h2 className={cx('card-words__title', large ? 't-heading-l' : 't-heading')}>
          <a href={`/talks/${talk.id}`} lang={langOf(talk.title)}>
            {talk.title}
          </a>
        </h2>
        {says && (
          <div className="card-words__about">
            <p className="card-words__says cut t-body-s" lang={langOf(says)} inert={open && room.cut}>
              {whole}
            </p>
            {room.cut && subjects}
          </div>
        )}
        <div className="card-words__foot t-meta">
          <p>
            <span className="visually-hidden">{lengthInWords(talk.seconds, words.list)} · </span>
            {monthOf(talk.published)}
            {inHindi && ` · ${words.list.inHindi}`}
          </p>
          <div className="card-words__ways">
            <button type="button" className="card-words__turn" ref={button} aria-expanded={open} aria-controls={`${id}more${under.length ? ` ${id}under` : ''}`} onClick={turn}>
              <span className="card-words__sign">
                <PenIcon name="lines" />
                <PenIcon name="close" />
              </span>
              {words.card.details}
              <span className="visually-hidden">
                {' '}
                {words.card.detailsOf}: {talk.title}
              </span>
            </button>
            <span className="card-words__open">
              <TalkOnward talk={talk} label={words.card.open} second />
            </span>
          </div>
          {film.on && (
            <button type="button" className="card-words__shut" onClick={() => turnFilm(film.stop)}>
              <PenIcon name="close" />
              {words.card.closeFilm}
            </button>
          )}
        </div>
      </div>
      <div className="card-words__more" id={`${id}more`} data-settle="more" role="group" aria-label={words.card.aboutTalk} ref={more} inert={!open}>
        {whole && (
          <p className="card-words__whole t-body-s" lang={langOf(says)} hidden={!room.cut}>
            {whole}
          </p>
        )}
        {room.crowded && save}
        {!room.cut && subjects}
        {beside.map((question) => (
          <TalkQuestion key={question} question={question} />
        ))}
      </div>
      {under.length > 0 && (
        <div className="card-words__under" id={`${id}under`} inert={!open}>
          {under.map((question) => (
            <TalkQuestion key={question} question={question} />
          ))}
        </div>
      )}
    </article>
  );
}

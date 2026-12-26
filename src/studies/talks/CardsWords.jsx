import { useId, useLayoutEffect, useRef } from 'react';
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
 * face is left; what is told of the talk comes up by light where the picture was. Where the film stands
 * over its words, the mist rises a little way into it and the details open under them. The title and the
 * line with "Details" never move. A film that plays isn't covered: it draws aside whole, and plays on.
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
  const subjects = useRef(null);
  const more = useRef(null);
  const { film, ...place } = useTalkFilm(talk);
  const { summary, questions = [] } = talk;
  const says = summary ?? questions[0];
  const inHindi = talk.language === 'hi' && !inHindiLetters(talk.title);

  // On a phone the row grows to its film and folds after it; elsewhere nothing changes its place
  const grows = () => !large && window.matchMedia('(max-width: 699px)').matches;
  const turnFilm = (change) => {
    if (!grows()) return change();
    const other = card.current.parentElement.querySelector('.card-words--row.has-film');
    settle(card.current, change, other && other !== card.current ? [other] : []);
  };

  // The details stand where the picture was. Too long for that, the questions go under the film, and with
  // a summary that is too long by itself, all of them
  useLayoutEffect(() => {
    if (!open) return;
    const fit = () => {
      const { offsetHeight: room } = card.current.querySelector('.card-words__film');
      const { dataset } = card.current;
      delete dataset.below;
      if (!onFilm() || more.current.offsetHeight <= room * 1.12) return;
      dataset.below = 'asked';
      if (more.current.firstElementChild.offsetHeight > room) dataset.below = 'all';
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(card.current);
    return () => watch.disconnect();
  }, [open, talk]); // eslint-disable-line react-hooks/exhaustive-deps

  // Whether the details lie over the film, as they do where the film stands beside the words
  const onFilm = () => getComputedStyle(more.current).gridRowStart === '1';

  function turn() {
    // What had the keyboard's focus may be about to go
    if (open && subjects.current.contains(document.activeElement)) button.current.focus({ preventScroll: true });
    const glide = makeRoom(card.current.parentElement);
    flushSync(() => onTurn(talk.id));
    if (prefersReducedMotion()) card.current.querySelector('.card-words__film').animate({ opacity: [0, 1] }, { duration: ms('--dur-slow'), easing: token('--ease-tone') });
    else glide({ duration: ms('--dur-settle'), easing: token('--ease-calm') });
  }

  function play(from) {
    // Its details lie where the film was: it comes back whole to be watched
    if (open && onFilm()) turn();
    turnFilm(() => film.play(from));
  }

  return (
    <article
      className={cx('card-words', 'arrive', large ? 'card-words--large' : 'card-words--row', film.on && 'has-film', open && 'is-open')}
      ref={card}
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
        {/* What it says at rest, and in the same place, once its details show, its subjects and Save */}
        <div className="card-words__about">
          {says && (
            <p className="card-words__says cut t-body-s" lang={langOf(says)} inert={open}>
              {!summary && `${words.card.asked}: `}
              {says}
            </p>
          )}
          <div className="card-words__subjects t-body-s" id={`${id}subjects`} ref={subjects} inert={!open}>
            <TalkSubjects talk={talk} />
            {words.features.save && <SaveTalk talk={talk} />}
          </div>
        </div>
        <div className="card-words__foot t-meta">
          <p>
            <span className="visually-hidden">{lengthInWords(talk.seconds, words.list)} · </span>
            {monthOf(talk.published)}
            {inHindi && ` · ${words.list.inHindi}`}
          </p>
          <div className="card-words__ways">
            <button type="button" className="card-words__turn" ref={button} aria-expanded={open} aria-controls={`${id}subjects ${id}more`} onClick={turn}>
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
        {summary && (
          <p className="card-words__summary t-body-s" lang={langOf(summary)}>
            {summary}
          </p>
        )}
        {questions.length > 0 && (
          <div className="card-words__asked">
            {questions.map((question) => (
              <TalkQuestion key={question} question={question} />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

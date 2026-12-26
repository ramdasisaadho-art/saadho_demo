import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { SoftScroll } from '#components/SoftScroll.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Film } from '#components/talks/Film.jsx';
import { TalkList } from '#components/talks/TalkList.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward, TalkQuestion, TalkSubjects } from '#components/talks/TalkWords.jsx';
import { useTalkFilm } from '#components/talks/useTalkFilm.js';
import { cx } from '#lib/cx.js';
import { afterTransitions } from '#lib/motion.js';
import { langOf, metaOf } from '#lib/talks/tell.js';
import { drawBack } from './drawBack.js';
import './cards-details.css';

/**
 * The list of talks, each a card of two faces: its film, played where it stands, and its details.
 * "Details" draws the film back into the corner where the word was, and what the talk is about lies
 * where it had been; the small film is the way back. A film that plays is held while the details are
 * read, and goes on from the same second. The way to the talk's page stands across from "Details", and
 * stays there once the card is turned.
 * Turned, a card is as high as it was: its title and its foot stand still, and the words between them
 * scroll (SoftScroll). The cards of a row share its lines (cards-details.css), so neighbours begin and
 * end together, open or not.
 * talks, lead, cell: as every list of cards takes them (TalksPage)
 */
export function CardsDetails({ talks, lead, cell }) {
  return (
    <TalkList className="cards-details" lead={lead} cell={cell}>
      {talks.map((talk, i) => (
        <CardDetails key={talk.id} talk={talk} large={lead && !i} soon={!i} />
      ))}
    </TalkList>
  );
}
CardsDetails.needsTexts = true;
CardsDetails.phoneStep = 8;

function CardDetails({ talk, large, soon }) {
  const { words } = useTalksContext();
  const about = useId();
  const card = useRef(null);
  const turn = useRef(null);
  const told = useRef(null);
  const held = useRef(false);
  const byKeys = useRef(false);
  const [open, setOpen] = useState(false);
  // Reduced motion: the film is out of sight while it changes place
  const [turning, setTurning] = useState(false);
  const { film, ...place } = useTalkFilm(talk);
  const { questions = [] } = talk;

  function show(details) {
    if (details) drawBack(card.current);
    // Whatever had the keyboard's focus is about to be out of reach
    if (card.current.contains(document.activeElement)) turn.current.focus({ preventScroll: true });
    if (details) {
      held.current = film.isPlaying();
      film.pause();
    } else if (held.current) {
      film.play();
    }
    setOpen(details);
    setTurning(true);
  }

  useEffect(() => {
    if (!turning) return;
    let here = true;
    const film_ = card.current.querySelector('.card-details__film');
    afterTransitions(film_, (t) => t.transitionProperty === 'opacity' && t.effect.target === film_).then(() => here && setTurning(false));
    return () => {
      here = false;
    };
  }, [turning, open]);

  // Opened by keys, its words are what the keys move next; Esc leads back
  useEffect(() => {
    if (open && byKeys.current) told.current.focus({ preventScroll: true });
  }, [open]);

  // While the details show, the film keeps to its corner as the window changes
  useLayoutEffect(() => {
    if (!open) return;
    const watch = new ResizeObserver(() => drawBack(card.current));
    watch.observe(card.current);
    return () => watch.disconnect();
  }, [open]);

  const title = (
    <a href={`/talks/${talk.id}`} lang={langOf(talk.title)}>
      {talk.title}
    </a>
  );
  const heading = cx('card-details__title', large ? 't-heading' : 't-statement-s');

  return (
    <article
      className={cx('card-details', 'arrive', large && 'card-details--large', open && 'is-open')}
      data-turning={turning || undefined}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return;
        e.stopPropagation();
        show(false);
      }}
    >
      <div className="card-details__in" ref={card}>
        <span className="card-details__sheet" />
        <div className="card-details__film" inert={open}>
          <Film film={film} {...place} soon={soon} />
        </div>
        <h2 className={cx(heading, 'card-details__name')} inert={open}>
          {title}
        </h2>
        <p className="card-details__meta t-meta" inert={open}>
          {metaOf(talk, words.list)}
        </p>
        <div className="card-details__about" id={about} inert={!open}>
          <h2 className={heading}>{title}</h2>
          <SoftScroll className="card-details__words" on={open} label={words.card.aboutTalk} ref={told}>
            <div className="card-details__tells">
              {talk.summary && (
                <p className="card-details__summary t-body-s" lang={langOf(talk.summary)}>
                  {talk.summary}
                </p>
              )}
              {questions.length > 0 && (
                <div className="card-details__asked">
                  {questions.map((question) => (
                    <TalkQuestion key={question} question={question} />
                  ))}
                </div>
              )}
              <TalkSubjects talk={talk} />
            </div>
          </SoftScroll>
        </div>
        <div className="card-details__open">
          <TalkOnward talk={talk} label={words.card.open} second />
        </div>
        <button
          type="button"
          className="card-details__turn t-meta"
          ref={turn}
          aria-controls={about}
          onClick={(e) => {
            // The keyboard's press is a click of no hand: its detail is 0
            byKeys.current = !e.detail;
            show(!open);
          }}
        >
          <span className="card-details__to" aria-hidden="true">
            <PenIcon name="lines" />
            {words.card.details}
          </span>
          <span className="card-details__back" aria-hidden="true">
            {words.card.film}
          </span>
          <span className="visually-hidden">
            {open ? words.card.backToFilm : `${words.card.details} ${words.card.detailsOf}`}: {talk.title}
          </span>
        </button>
      </div>
    </article>
  );
}

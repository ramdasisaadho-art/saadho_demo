import { useId, useRef } from 'react';
import { LinesIcon } from '#components/icons/LinesIcon.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Film } from '#components/talks/Film.jsx';
import { SaveTalk } from '#components/talks/SaveTalk.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward, TalkOpen, TalkQuestion, TalkSubjects } from '#components/talks/TalkWords.jsx';
import { cx } from '#lib/cx.js';
import { inHindiLetters, langOf, lengthInWords, monthOf, say, timeOf } from '#lib/talks/tell.js';
import { useCutAt } from '#studies/talks/useCutAt.js';
import { useTurns } from './useTurns.js';
import './turning.css';

/** With more questions than this the card shows so many, and the way to all. */
const FIRST = 3;

/**
 * A list of talks whose cards change their form as they are opened, and the film leads (turnCard.js). How a card
 * stands, closed and open, is its design's to say, in CSS: the places of its parts by name, film, words, kept, more
 * (turning.css).
 *
 * talks:   those to show;  opened: ids of those open at first;  onTurn(id, isOpen): told as one is turned
 * film:    (talk) => what useFilm gives, for the talk's player
 * design:  its name, for its CSS
 * Asked:   how the questions are shown, if not as a list: ({ questions }) => …
 * asks:    how many of them, 3 if not said
 * keeps:   the summary is one of the details: at rest it isn't there
 * names:   opened, its title is a page's, larger
 * styleOf: (talks, open) => a style for each card, where script says where it stands
 */
export function Turning({ talks, opened, onTurn, film, design, Asked, asks = FIRST, keeps = false, names = false, styleOf }) {
  const { list, open, turn } = useTurns({ opened, onTurn });
  const styles = styleOf?.(talks, open);
  return (
    <div className={cx('turning-list', `turning-list--${design}`)}>
      <div className="turning-list__cards" ref={list}>
        {talks.map((talk) => (
          <TurningCard key={talk.id} talk={talk} film={film(talk)} open={open.has(talk.id)} onTurn={turn} {...{ design, Asked, asks, keeps, names }} style={styles?.get(talk.id)} />
        ))}
      </div>
    </div>
  );
}

function TurningCard({ talk, film, open, onTurn, design, Asked = Questions, asks, keeps, names, style: { side, ...style } = {} }) {
  const { words, features } = useTalksContext();
  const id = useId();
  const button = useRef(null);
  const says = useRef(null);
  const cutAt = useCutAt(says);
  const { summary, questions = [] } = talk;
  const first = questions.slice(0, asks);
  const inHindi = talk.language === 'hi' && !inHindiLetters(talk.title);
  const hasMore = first.length > 0 || (keeps && Boolean(summary));

  function turn() {
    // What had the keyboard's focus is about to go
    if (open && document.activeElement.closest('[data-settle="more"], [data-settle="kept"]')) button.current.focus({ preventScroll: true });
    onTurn(talk.id);
  }

  return (
    <article
      className={cx('turning', `turning--${design}`, open && 'is-open', side && `is-${side}`, !hasMore && 'is-unasked', first.length === 1 && 'asks-one')}
      data-talk={talk.id}
      style={{ ...style, '--turning-cut-at': `${cutAt ?? 0}px` }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return;
        e.stopPropagation();
        turn();
      }}
    >
      <div className="turning__film" data-settle="film">
        <Film talk={talk} film={film} label={words.card.play}>
          <span className="turning__length t-label" data-corner aria-hidden="true">
            {timeOf(talk.seconds)}
          </span>
        </Film>
      </div>
      <div className="turning__words" data-settle="words">
        <div className="turning__head">
          <h2 className={cx('turning__title', open && names ? 't-title-s' : 't-heading')}>
            <a href={`/talks/${talk.id}`} lang={langOf(talk.title)}>
              {talk.title}
            </a>
          </h2>
          <p className="turning__when t-meta">
            <span className="visually-hidden">{lengthInWords(talk.seconds, words.list)} · </span>
            {monthOf(talk.published)}
            {inHindi && ` · ${words.list.inHindi}`}
          </p>
        </div>
        {summary && !keeps && (
          <p className={cx('turning__says', 't-body-s', cutAt !== null && 'is-cut')} data-settle="says" lang={langOf(summary)} ref={says}>
            {summary}
          </p>
        )}
        <div className="turning__foot t-meta" data-settle="foot">
          <TalkOpen talk={talk} />
          <button type="button" className="turning__turn" ref={button} aria-expanded={open} aria-controls={`${id}kept${hasMore ? ` ${id}more` : ''}`} onClick={turn}>
            <LinesIcon />
            {words.card.details}
            <span className="visually-hidden">
              {' '}
              {words.card.detailsOf}: {talk.title}
            </span>
          </button>
        </div>
      </div>
      {hasMore && (
        <section className="turning__more" id={`${id}more`} data-settle="more" inert={!open}>
          {keeps && summary && (
            <p className="turning__whole t-body-s" data-lit lang={langOf(summary)}>
              {summary}
            </p>
          )}
          {first.length > 0 && (
            <>
              <h3 className="turning__asked t-label" data-lit>
                {words.talk.asked}
              </h3>
              <Asked questions={first} />
              {first.length < questions.length && (
                <div className="turning__all t-meta" data-lit>
                  <TalkOnward talk={talk} label={say(words.card.openWithQuestions, { n: questions.length })} />
                </div>
              )}
            </>
          )}
        </section>
      )}
      <div className="turning__kept t-body-s" id={`${id}kept`} data-settle="kept" role="group" aria-label={words.card.aboutTalk} inert={!open}>
        <div className="turning__keep" data-lit>
          <TalkSubjects talk={talk} />
          {features.save && <SaveTalk talk={talk} />}
          <button type="button" className="turning__close" onClick={turn}>
            <PenIcon name="close" />
            {words.subjects.close}
          </button>
        </div>
      </div>
    </article>
  );
}

const Questions = ({ questions }) => (
  <ul className="turning__questions">
    {questions.map((question) => (
      <li key={question} data-lit>
        <TalkQuestion question={question} named />
      </li>
    ))}
  </ul>
);

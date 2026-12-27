import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { LinesIcon } from '#components/icons/LinesIcon.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Film } from '#components/talks/Film.jsx';
import { SaveTalk } from '#components/talks/SaveTalk.jsx';
import { TalkList } from '#components/talks/TalkList.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward, TalkOpen, TalkQuestion, TalkSubjects } from '#components/talks/TalkWords.jsx';
import { cx } from '#lib/cx.js';
import { ms, prefersReducedMotion, token } from '#lib/motion.js';
import { inHindiLetters, langOf, lengthInWords, monthOf, say, timeOf } from '#lib/talks/tell.js';
import { makeRoom } from '#lib/makeRoom.js';
import { restOf } from './restOf.js';
import { unroll } from './unroll.js';
import { useColumns } from './useColumns.js';
import { useCutAt } from './useCutAt.js';
import { useGrowingFilm } from './useGrowingFilm.js';
import { useOpenTalks } from '#components/talks/rows/useOpenTalks.js';
import './cards-words.css';

// More than this many questions, and the card shows the first of them and the way to all
const MANY = 4;
const FIRST = 3;

/**
 * The talks with what they are about before anything is pressed. The words lead, and the film stands
 * whole beside them: three of its sides are a film's, and the one its words stand by grows out of the
 * paper. On a phone the newest has its words under its film, the others are rows.
 *
 * A film that is played has room: its card grows where it stands, as wide as the list, or over two of its three
 * columns, with its words under the film (useGrowingFilm). The newest, large already, stays as it is there.
 *
 * One line runs through the film: on it stand the sign to play, the film's length and, beside it, the two
 * ways on. A button leads to the talk's page, as the title does, and "Details", quieter, unfolds the card.
 * Of the summary there are two lines at rest, and the last fades where it goes on.
 *
 * "Details" keeps to the card's two columns. With the words: the summary goes on to its end, and under it
 * come the subjects and Save. With the film: the mist rises into its foot, and what is asked in the talk
 * comes up there, one list as wide as the film. The title stays where it is, and so does "Details" as long
 * as the summary has room beside the film to run on in. A film that plays isn't covered: the questions
 * stand under it.
 *
 * Where the film stands over its words (a phone, three columns) it stays under the header while they are
 * read, and goes with the end of its card. CSS alone keeps it there (--stay).
 * talks, lead, cell: as every list of cards takes them (TalksPage)
 */
export function CardsWords({ talks, lead, cell }) {
  const list = useRef(null);
  const { open, turn } = useOpenTalks(talks);
  const { flow, inTheWay } = useColumns(list);
  // What is open over a card whose film grows, and in its way
  const folds = useCallback(
    (card) => {
      const cards = inTheWay(card);
      return { cards, fold: () => cards.forEach((el) => turn(el.dataset.talk)) };
    },
    [inTheWay, turn],
  );
  return (
    <TalkList className="cards-words" ref={list} lead={lead} cell={cell}>
      {talks.map((talk, i) => (
        <CardWords key={talk.id} talk={talk} large={lead && !i} soon={!i} open={open.has(talk.id)} onTurn={turn} placed={flow} folds={folds} />
      ))}
    </TalkList>
  );
}
CardsWords.needsTexts = true;

/* TODO(component, mid): the title with its month and “in Hindi”, and the “Details” button, are still/StillName.jsx and
   still/StillTurn.jsx written by hand; playground/card-turns/Turning.jsx does the same, and its CSS shares 34 lines with
   them. Use the two components in both, so that there is one title line and one “Details” among the cards that are tried.
   */
function CardWords({ talk, large, soon, open, onTurn, placed, folds }) {
  const { words } = useTalksContext();
  const id = useId();
  const card = useRef(null);
  const button = useRef(null);
  const says = useRef(null);
  const cutAt = useCutAt(says);
  const { film, ...place } = useGrowingFilm(talk, card, { placed, folds });
  // The whole still, over the one that melts, for as long as it is seen
  const [whole, setWhole] = useState(false);
  if (film.on && !whole) setWhole(true);
  const { summary, questions = [] } = talk;
  // The question it says at rest isn't asked twice
  const asked = summary ? questions : questions.slice(1);
  const first = asked.length > MANY ? asked.slice(0, FIRST) : asked;
  const [rest, setRest] = useState({ words: 0, film: 0, says: 0 });
  const inHindi = talk.language === 'hi' && !inHindiLetters(talk.title);

  // Open, its title and its film keep the place they had, as widths and words change
  useLayoutEffect(() => {
    if (!open) return;
    const measure = () => {
      const now = restOf(card.current);
      setRest((was) => (Object.keys(now).every((key) => now[key] === was[key]) ? was : now));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(card.current);
    return () => watch.disconnect();
  }, [open, film.on]);

  /** The card changes where it stands, and everything glides to its new place. */
  function change(apply) {
    const el = card.current;
    const part = (name) => el.querySelector(`.card-words__${name}`);
    const glide = makeRoom(el, ['film', 'foot', 'kept', 'more'].map(part).filter(Boolean));
    const roll = says.current && unroll(says.current);
    flushSync(apply);
    const still = prefersReducedMotion();
    const pace = { duration: ms('--dur-settle'), easing: token('--ease-calm') };
    const light = { duration: ms('--dur-slow'), easing: token('--ease-tone') };
    uncover(part);
    const isBack = comeBack(el, button.current);
    roll?.(still || isBack ? { ...pace, duration: 0 } : pace);
    if (still) part('film').animate({ opacity: [0, 1] }, light);
    else glide(pace, { stays: isBack });
    // Its words were far over the screen: they come by light, and don't travel through the film
    if (isBack) part('text').animate({ opacity: [0, 1] }, light);
  }

  function turn() {
    // What had the keyboard's focus may be about to go
    if (open && document.activeElement.closest('.card-words__kept, .card-words__more')) button.current.focus({ preventScroll: true });
    const now = !open && restOf(card.current);
    change(() => {
      if (now) setRest(now);
      onTurn(talk.id);
    });
  }

  const said = summary ?? questions[0];
  return (
    <article
      className={cx('card-words', 'arrive', large ? 'card-words--large' : 'card-words--row', film.on && 'has-film', open && 'is-open', first.length > 0 && 'is-asked')}
      ref={card}
      data-talk={talk.id}
      style={{ '--words-rest': `${rest.words}px`, '--film-rest': `${rest.film}px`, '--says-rest': `${rest.says}px`, '--cut-at': `${cutAt ?? 0}px` }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !(open || film.on)) return;
        e.stopPropagation();
        if (open) turn();
        else film.stop();
      }}
    >
      <div className="card-words__film" data-settle="film">
        <Film film={film} {...place} soon={soon}>
          {whole && <img className="card-words__whole" src={`/talks/stills/${talk.id}.avif`} alt="" decoding="sync" onTransitionEnd={() => setWhole(film.on)} />}
          <span className="card-words__length t-label" aria-hidden="true">
            {timeOf(talk.seconds)}
          </span>
        </Film>
      </div>
      <div className="card-words__text" data-settle="words">
        <div className="card-words__head">
          <h2 className={cx('card-words__title', large ? 't-heading-l' : 't-heading')}>
            <a href={`/talks/${talk.id}`} lang={langOf(talk.title)}>
              {talk.title}
            </a>
          </h2>
          <p className="card-words__when t-meta">
            <span className="visually-hidden">{lengthInWords(talk.seconds, words.list)} · </span>
            {monthOf(talk.published)}
            {inHindi && ` · ${words.list.inHindi}`}
          </p>
        </div>
        {said && (
          <p className={cx('card-words__says', 't-body-s', cutAt !== null && 'is-cut')} lang={langOf(said)} ref={says}>
            {endsInTwo(summary ?? `${words.card.asked}: ${said}`)}
          </p>
        )}
        <div className="card-words__foot t-meta">
          <div className="card-words__ways">
            <TalkOpen talk={talk} />
            <button type="button" className="card-words__turn" ref={button} aria-expanded={open} aria-controls={`${id}kept${first.length ? ` ${id}more` : ''}`} onClick={turn}>
              <LinesIcon />
              {words.card.details}
              <span className="visually-hidden">
                {' '}
                {words.card.detailsOf}: {talk.title}
              </span>
            </button>
          </div>
          {film.on && (
            <button type="button" className="card-words__shut" onClick={film.stop}>
              <PenIcon name="close" />
              {words.card.closeFilm}
            </button>
          )}
        </div>
        <div className="card-words__kept t-body-s" id={`${id}kept`} role="group" aria-label={words.card.aboutTalk} inert={!open}>
          <TalkSubjects talk={talk} />
          {words.features.save && <SaveTalk talk={talk} />}
        </div>
      </div>
      {first.length > 0 && (
        <section className="card-words__more" id={`${id}more`} data-settle="more" aria-labelledby={`${id}asked`} inert={!open}>
          <h3 className="card-words__asked t-label" id={`${id}asked`}>
            {words.talk.asked}
          </h3>
          <ul className="card-words__questions">
            {first.map((question) => (
              <li key={question}>
                <TalkQuestion question={question} named />
              </li>
            ))}
          </ul>
          <div className="card-words__end t-meta">
            {first.length < asked.length && <TalkOnward talk={talk} label={say(words.card.openWithQuestions, { n: questions.length })} />}
            <button type="button" className="card-words__fold" onClick={turn}>
              <PenIcon name="close" />
              {words.subjects.close}
            </button>
          </div>
        </section>
      )}
    </article>
  );
}

/** A text whose last word never stands on a line alone. */
function endsInTwo(text) {
  const at = text.lastIndexOf(' ', text.lastIndexOf(' ') - 1) + 1;
  return at ? [text.slice(0, at), <span key="end">{text.slice(at)}</span>] : text;
}

const topOf = (el) => el.getBoundingClientRect().top;
// Told as a place: Safari can take a way (scrollBy) twice, when the page has just grown or shrunk
const scrollOn = (by) => window.scrollTo({ top: window.scrollY + by, behavior: 'instant' });

/** A film that has just come to stay under the header, from partly behind it, doesn't lie on its words. */
function uncover(part) {
  const over = part('film').getBoundingClientRect().bottom - topOf(part('text'));
  if (over > 1 && getComputedStyle(part('film')).position === 'sticky') scrollOn(-over);
}

/** Folded from deep in its details, the card is come back to. Returns whether that was needed. */
function comeBack(card, button) {
  const least = parseFloat(getComputedStyle(card).scrollMarginTop);
  const isAway = !card.classList.contains('is-open') && (topOf(button) < least || topOf(button) > window.innerHeight);
  if (isAway) scrollOn(topOf(card) - least);
  return isAway;
}

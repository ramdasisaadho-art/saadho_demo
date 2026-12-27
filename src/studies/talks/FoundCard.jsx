import { useId, useRef, useState } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Film } from '#components/talks/Film.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { useTalkFilm } from '#components/talks/useTalkFilm.js';
import { cx } from '#lib/cx.js';
import { excerpt } from '#lib/talks/excerpt.js';
import { langOf, metaOf, say, timeOf } from '#lib/talks/tell.js';
import { MomentLine } from './MomentLine.jsx';
import { settle } from '#components/talks/rows/settle.js';
import { useMoments } from './useMoments.js';
import './found-card.css';

/** About how many letters are quoted, and how many of them before the word: one line of his words, two lines. */
const ONE_LINE = { most: 46, before: 18 };
const TWO_LINES = { most: 88, before: 34 };
/** In large letters beside the film there is less room: the word stands early, so that it is never what is cut. */
const LARGE = { most: 72, before: 18 };

/**
 * A talk that was found: its film, with the place it was found at, each kind in a form of its own.
 *   title         the words lit in the title; nothing else is said
 *   said          a moment in the film: his words over the picture as they are said, the time, and the film's
 *                 length with a bead for each time it is said. Pressed, the film plays from there where it stands
 *   question      by its flame, under the title
 *   description   its sentence, under the title
 *   subject       the subject, lit in the small line; but only where there is nothing else to show
 * The strongest is shown. If it is said in the film besides, a quiet word on the picture tells how often, and
 * brings those moments.
 * While the film plays its moments are under its words, in every form but 'small': the line with its beads, the
 * time, his words and the way to the next. They follow the film, and it goes where they are pressed.
 *
 * hit:   { places, text } as useFound gives them
 * form:  'film' (the film over its words), 'large' (beside them), 'melt' (its words, and the film melting out of
 *        the paper beside them), 'row' (the same on a phone: what was found is under both, and the film grows to
 *        the whole width to be watched), 'small' (a film and its title, no more)
 * leads: what was found is read first, in larger letters, and the title under it: for 'melt'
 */
export function FoundCard({ hit: { places, text }, talk, form, leads = false }) {
  const { words, subject } = useTalksContext();
  const { at: told, moment: tells } = words.found;
  const id = useId();
  const card = useRef(null);
  const isRow = form === 'row', isSmall = form === 'small';
  // Its film grows to be watched, and its words make room
  const grows = isRow || form === 'melt';
  // That a talk is on the subject is told by the subject itself: what it is found by besides tells more
  const [first] = places[0].kind === 'subject' && places[1] ? [...places.slice(1)].sort((a, b) => (b.kind === 'said') - (a.kind === 'said')) : places;
  const said = places.find(({ kind }) => kind === 'said');
  const inTitle = places.find(({ where }) => where === 'title');
  const [brought, setBrought] = useState(null);
  const moments = useMoments(isSmall ? undefined : said);
  const isMoment = Boolean(moments) && (first === said || brought === said);
  const { film, ...place } = useTalkFilm(talk, isMoment ? moments.at : undefined, { onTime: moments?.follow, onEnd: fold });
  const times = moments?.along.length;
  const time = moments && timeOf(moments.at);

  const tellTimes = (n) => (n === 2 ? tells.twice : say(tells.times, { n }));

  function play(from = 0) {
    moments?.sent(from);
    // Found by something else: his words are the first that come
    if (moments && !isMoment && !from) moments.go(0);
    if (!grows) return film.play(from);
    const other = [...card.current.parentElement.children].find((one) => one !== card.current && one.matches('.has-film'));
    settle(card.current, () => film.play(from), other ? [other] : [], { stays: true });
  }

  // At its end it goes back as it came, if it is in sight
  function fold(stop) {
    const { top } = card.current.getBoundingClientRect();
    if (grows && top > 0 && top < window.innerHeight) settle(card.current, stop, [], { stays: true });
    else stop();
  }

  // A film that is playing goes to the moment too
  async function goTo(moment) {
    const at = await moment;
    if (!film.on || at === undefined) return;
    moments.sent(at);
    film.play(at);
  }
  const move = (by) => goTo(moments.move(by, film.on));

  // On the sign to play the arrows go from moment to moment
  function onKeyDown(e) {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by || !moments || !e.target.matches('.film__play')) return;
    e.preventDefault();
    if (!isMoment) setBrought(said);
    else if (times > 1) move(by);
  }

  const hisIn = (room) => (
    <span key={`${moments.at} ${moments.text}`} className="arrive" lang={langOf(moments.text)}>
      <Marked text={moments.text} marks={moments.marks} {...room} />
    </span>
  );
  // Till the film plays it is for the hand: the keyboard has the arrows
  const next = moments && times > 1 && (
    <button type="button" className="found-card__next t-meta" tabIndex={film.on ? 0 : -1} aria-label={`${tells.next}, ${say(tells.which, { n: moments.n + 1, all: times })}`} onClick={() => move(1)}>
      {say(tells.which, { n: moments.n + 1, all: times })}
      <PenIcon name="down" />
    </button>
  );
  const isLarge = form === 'large';
  const isHisLarge = leads && isMoment;
  // The moments on the paper: on a phone from the first, else while the film plays, whose picture had them till then
  const moment = moments && (
    <div className="found-card__moment" data-settle={isRow ? 'more' : undefined}>
      {!isHisLarge && <p className="found-card__said t-body-s" aria-hidden="true">{hisIn(isLarge ? TWO_LINES : ONE_LINE)}</p>}
      {(film.on || !grows) && <span className="found-card__when t-meta" aria-hidden="true">{time}</span>}
      <MomentLine moments={moments} go={(one) => goTo(moments.go(one))} />
      {next}
    </div>
  );
  // What was found in a text that isn't the title
  const quote = { subtitle: talk.subtitle, question: text.questions?.[first.which], summary: text.summary }[first.where];
  const isAsked = first.kind === 'question';
  const quoted = quote && !isMoment && !isSmall && (
    <p className={cx('found-card__quote', isAsked ? cx('found-card__quote--asked', leads ? 't-heading' : 't-statement-s') : 't-body-s')} lang={langOf(quote)}>
      {isAsked && <Ornament name="flame" className="found-card__flame" />}
      <span>
        <Marked text={quote} marks={first.marks} {...(leads ? LARGE : TWO_LINES)} />
      </span>
    </p>
  );
  const title = (
    <h3 className={cx('found-card__title', leads ? 't-body-s' : isLarge ? 't-heading' : 't-statement-s')}>
      <a href={`/talks/${talk.id}`} lang={langOf(talk.title)} aria-describedby={id}>
        <Marked text={talk.title} marks={inTitle?.marks} />
      </a>
    </h3>
  );
  const named = first.kind === 'subject' && subject(first.which).name;
  const inWords = (all, marks) => excerpt(all, marks, TWO_LINES.most, TWO_LINES.before).map((piece) => piece.text).join('');
  const where = isMoment
    ? `${say(told.said, { time })}: ${inWords(moments.text, moments.marks)}`
    : [told[first.kind], named || (quote && inWords(quote, first.marks))].filter(Boolean).join(': ');

  return (
    <article
      className={cx('found-card', 'arrive', isRow && 'found-card--melt', `found-card--${form}`, isMoment && 'is-moment', film.on && 'has-film')}
      ref={card}
      onKeyDown={onKeyDown}
    >
      <div className="found-card__film" data-settle="film">
        <Film film={{ ...film, play }} {...place} done={isMoment ? undefined : place.done} label={isMoment ? say(words.talk.playFrom, { time }) : place.label}>
          {isMoment && !film.on && (
            <span className="found-card__over arrive">
              {!leads && <span className="found-card__his t-body-s" aria-hidden="true">{hisIn(isLarge ? TWO_LINES : ONE_LINE)}</span>}
              <span className="found-card__foot">
                <span className="found-card__time t-meta" aria-hidden="true">{time}</span>
                {!leads && <MomentLine moments={moments} />}
                {!leads && next}
              </span>
            </span>
          )}
          {moments && !isMoment && !film.on && (
            <button type="button" className="found-card__also t-meta" tabIndex={-1} onClick={() => setBrought(said)}>
              {times > 1 ? tellTimes(times) : say(tells.once, { time })}
            </button>
          )}
        </Film>
      </div>
      <div className="found-card__text" data-settle="words">
        {leads ? (
          <>
            {isMoment ? <p className="found-card__quote found-card__quote--his t-heading">{hisIn(LARGE)}</p> : quoted}
            {title}
          </>
        ) : (
          <>
            {title}
            {!isRow && quoted}
          </>
        )}
        <p className="found-card__meta t-meta">
          {named && !isMoment && !isSmall && (
            <>
              <mark className="marked">{named}</mark>
              {' · '}
            </>
          )}
          {metaOf(talk, words.list)}
        </p>
        {form === 'melt' && (isHisLarge || film.on) && moment}
        {moments && !grows && (
          <div className="found-card__unfolds" inert={!film.on}>
            <div>{moment}</div>
          </div>
        )}
      </div>
      {isRow && quoted}
      {isRow && (isMoment || film.on) && moment}
      <p className="visually-hidden" id={id}>
        {where}
        {times > 1 && `. ${tellTimes(times)}`}
      </p>
    </article>
  );
}

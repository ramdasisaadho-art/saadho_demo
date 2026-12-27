import { useId, useRef } from 'react';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { cx } from '#lib/cx.js';
import { isPlainClick } from '#lib/links.js';
import { langOf, metaOf, say } from '#lib/talks/tell.js';
import { Film } from '../Film.jsx';
import { useTalksContext } from '../TalksContext.js';
import { TalkOnward, TalkQuestion, TalkSubjects } from '../TalkWords.jsx';
import { useTalkFilm } from '../useTalkFilm.js';
import { settle } from './settle.js';
import './opening-row.css';

const asItIs = (drawn) => drawn;

/**
 * A talk as a row that opens where it stands: its film, and all that is told of it, with nothing cut. It folds by the same
 * press. It stands with others in a list (its parent's children), which make room for it, as all under the list does.
 * talk:    with its summary and questions, and `face`, how far across its picture the face is (lib/talks/faces.js)
 * href:    its page;  open, onTurn(id): useOpenTalks's;  soon: it is on screen as the page opens
 * clears:  as it opens it comes out from behind what stays at the head of the page (settle.js)
 * film:    the props of its <Film>, where another holds it;  way: what a second way of watching adds to it, all of it as it likes:
 *            box       a ref to what holds its film
 *            sign      on the open row's film, beside the sign that plays
 *            over      on the closed row's square, which is no button by itself
 *            line      after the words of its small line;  under(line): draws that line, and what stands with it or in its place
 *            told(it)  draws what is told of it, its summary and its questions
 */
export function OpeningRow({ talk, href = `/talks/${talk.id}`, open, soon, onTurn, clears, film: given, way = {}, ...rest }) {
  const { words } = useTalksContext();
  const about = useId();
  const card = useRef(null);
  const button = useRef(null);
  const own = useTalkFilm(talk);
  const { film, ...place } = given ?? own;
  const { summary, questions = [] } = talk;
  const asked = questions.slice(0, summary ? 1 : 2);
  const { box, sign, over, line, under = asItIs, told = asItIs } = way;

  function turn() {
    // What had the keyboard's focus may be about to go
    if (open) button.current.focus({ preventScroll: true });
    settle(
      card.current,
      () => {
        onTurn(talk.id);
        if (open) film.stop();
      },
      [],
      { stays: true, clears },
    );
  }

  return (
    <article
      className={cx('opening-row', 'arrive', open && 'is-open')}
      ref={card}
      style={{ '--face': talk.face }}
      {...rest}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !open) return;
        e.stopPropagation();
        turn();
      }}
    >
      <div className="opening-row__film" ref={box} data-settle="film" data-becomes-film inert={!open}>
        <Film film={film} {...place} soon={soon}>
          {sign}
        </Film>
      </div>
      {over}
      <div className="opening-row__text" data-settle="words">
        <div className="opening-row__head">
          <h2 className={cx('opening-row__title', open ? 't-heading' : 't-statement-s')}>
            <a
              href={href}
              lang={langOf(talk.title)}
              onClick={(e) => {
                // A hand on a row opens it; the keyboard (no click of a hand, so detail is 0) follows the link
                if (open || !e.detail || !isPlainClick(e)) return;
                e.preventDefault();
                turn();
              }}
            >
              {talk.title}
            </a>
          </h2>
          <button type="button" className="opening-row__turn" ref={button} aria-expanded={open} aria-controls={about} onClick={turn}>
            <PenIcon name="down" />
            <span className="visually-hidden">
              {words.card.details} {words.card.detailsOf}: {talk.title}
            </span>
          </button>
        </div>
        {under(
          <p className="opening-row__meta t-meta">
            {metaOf(talk, words.list)}
            {line}
          </p>,
        )}
        <div className="opening-row__more" id={about} hidden={!open}>
          {told(
            <>
              {summary && (
                <p className="opening-row__summary t-body-s" lang={langOf(summary)}>
                  {summary}
                </p>
              )}
              {asked.map((question) => (
                <TalkQuestion key={question} question={question} />
              ))}
            </>,
          )}
          <TalkSubjects talk={talk} />
          <TalkOnward talk={talk} href={href} label={questions.length > asked.length ? say(words.card.openWithQuestions, { n: questions.length }) : words.card.open} />
        </div>
      </div>
    </article>
  );
}

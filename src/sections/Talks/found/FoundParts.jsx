import { useLayoutEffect, useRef } from 'react';
import { QuestionMark } from '#components/talks/QuestionMark.jsx';
import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { langOf, say, timeOf } from '#lib/talks/tell.js';
import './found-parts.css';

/** About how many letters of his words are quoted at a moment, and of a question that is long. */
const HIS = { most: 104, before: 36 };
const ASKED = { most: 170, before: 80 };

/**
 * Each thing a talk was found by, clearly apart, in its own words: [{ kind, count, tells }], first what the closed card
 * tells (told.js), or the kinds in `first`, in their order. The last is what it is about, found or not, so that no card
 * opens on nothing.
 * finds: useFinds';  said, now, goTo: useFoundFilm's;  way({ at, marks }): what stands at the end of each moment, if something does
 */
export function partsOf({ talk, finds, said, now, goTo, way, first = [] }) {
  const { subtitle, questions, summary, subject } = finds;
  const asked = questions.filter(({ marks }) => marks);
  const isAbout = Boolean(summary?.marks);
  const about = summary && { kind: 'description', tells: <Words {...summary} /> };
  const parts = [
    asked.length > 0 && { kind: 'question', tells: <Questions questions={asked} /> },
    subtitle && { kind: 'title', tells: <Words {...subtitle} /> },
    isAbout && about,
    finds.said && { kind: 'said', count: finds.said.along.length, tells: <Moments {...{ said, now, goTo, way }} count={finds.said.along.length} /> },
    subject && { kind: 'subject', tells: <Subject lit={finds.subject} tags={talk.tags} /> },
    !isAbout && about,
  ].filter(Boolean);
  const place = ({ kind }) => (first.includes(kind) ? first.indexOf(kind) : first.length);
  return parts.sort((a, b) => place(a) - place(b));
}

/** The name of a part: "Asked in this talk", "Said 5 times in the talk". */
export const nameOf = ({ kind, count }, { found: { card } }) => (count > 1 ? say(card.saidTimes, { n: count }) : card.parts[kind]);

/**
 * All of them, one under the other.
 * without: kinds that stand elsewhere;  children: what comes after the last
 */
export function FoundParts({ parts, className, children }) {
  const { words } = useTalksContext();
  return (
    <div className={cx('found-parts', className)}>
      {parts.map((part, i) => (
        <section key={part.kind} className={cx('found-parts__part', `found-parts__part--${part.kind}`)} style={{ '--nth': i }}>
          <h4 className="found-parts__name t-meta">
            {nameOf(part, words)}
          </h4>
          {part.tells}
        </section>
      ))}
      {children && <div className="found-parts__part" style={{ '--nth': parts.length }}>{children}</div>}
    </div>
  );
}

const Words = ({ text, marks }) => (
  <p className="found-parts__words t-body-s" lang={langOf(text)}>
    <Marked text={text} marks={marks} />
  </p>
);

/* TODO(component, low): Questions and Subject below are TalkQuestion and TalkSubjects (components/talks/TalkWords.jsx)
   with the words found lit; found-parts.css repeats their CSS, one or two pixels apart. Give TalkQuestion the marked
   words and TalkSubjects a `lit` subject, and use both here, so that a question and a subject look the same in the list
   and in what is found. */
const Questions = ({ questions }) => (
  <ul className="found-parts__questions">
    {questions.map(({ text, marks }) => (
      <li key={text} className="found-parts__question t-statement-s" lang={langOf(text)}>
        <QuestionMark className="found-parts__flame" />
        <Marked text={text} marks={marks} {...ASKED} />
      </li>
    ))}
  </ul>
);

/** The moments it is said at: the time, and the words there. The whole of one is pressed, and the film plays from there. */
function Moments({ said: { list, rest, all }, count, now, goTo, way }) {
  const { words } = useTalksContext();
  const moments = useRef(null);
  // The button goes as the others come: the keyboard goes on to the first of those
  const had = useRef(null);
  useLayoutEffect(() => {
    if (!had.current || had.current.length === list.length) return;
    const n = list.findIndex(({ at }) => !had.current.includes(at));
    had.current = null;
    moments.current.children[n]?.firstElementChild.focus({ preventScroll: true });
  }, [list]);
  function showAll() {
    had.current = list.map(({ at }) => at);
    all();
  }
  return (
    <>
      <ol className={cx('found-parts__moments', way && 'found-parts__moments--ways')} ref={moments}>
        {list.map(({ at, text, marks }) => (
          <li key={at}>
            <button type="button" className={cx('found-parts__moment', at === now?.at && 'is-now')} aria-current={at === now?.at || undefined} onClick={() => goTo(at)}>
              <span className="found-parts__at t-meta" aria-hidden="true">
                <PlayIcon />
                {timeOf(at)}
              </span>
              <span className="visually-hidden">{say(words.talk.playFrom, { time: timeOf(at) })}: </span>
              <span className="found-parts__his t-body-s" lang={langOf(text)}>
                <Marked text={text} marks={marks} {...HIS} />
              </span>
            </button>
            {way && <span className="found-parts__way">{way({ at, marks })}</span>}
          </li>
        ))}
      </ol>
      {rest > 0 && <MoreLink className="found-parts__rest" label={say(words.found.card.all, { n: count })} onClick={showAll} />}
    </>
  );
}

/** lit: the subject it was found by, which may be the broad one its own belong to */
function Subject({ lit, tags }) {
  const { subject } = useTalksContext();
  return (
    <p className="found-parts__subjects t-body-s">
      {[...new Set([lit, ...tags])].map((key) => {
        const { name, link } = subject(key);
        return (
          <a key={key} {...link}>
            {key === lit ? <mark className="marked">{name}</mark> : name}
          </a>
        );
      })}
    </p>
  );
}

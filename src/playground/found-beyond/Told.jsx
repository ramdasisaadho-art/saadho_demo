import { Fragment } from 'react';
import { MoreLink } from '#components/MoreLink.jsx';
import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { langOf, say, timeOf } from '#lib/talks/tell.js';
import './told.css';

/** About how many letters of a moment are quoted, till the film is there: then all of it. */
const QUOTED = 116;

/** Whether there are words to show in which something was found, besides the title and the subject's name. */
export const hasFinds = ({ said, questions, summary }) => Boolean(said || summary?.marks || questions.some(({ marks }) => marks));

/**
 * Everything that was found in a talk, told in order, and then what the talk is about.
 * What was found: the questions asked in it that have the words, every moment he says it at, which plays from there
 * when it is pressed, and its description, if they are in it. What it is about: the rest of these, its subjects, and
 * the way to its page.
 * finds:          findsOf
 * moments, now, goTo: useFoundFilm's
 * only:           'found' or 'about', where the two stand apart
 * strung:         what was found on a thread, a bead at each
 */
export function Told({ talk, finds, moments, now, goTo, only, strung = false, className }) {
  const { words } = useTalksContext();
  const isFoundIn = Boolean(finds.summary?.marks);
  return (
    <div className={cx('told', strung && 'told--strung', className)}>
      {strung && (
        <span className="told__thread" aria-hidden="true">
          <Ornament name="rule-l" stretch="down" />
        </span>
      )}
      {only !== 'about' && (
        <>
          <Asked questions={finds.questions.filter(({ marks }) => marks)} />
          {finds.said && <Said {...{ said: finds.said, moments, now, goTo }} />}
          {isFoundIn && <Description head={words.found.at.description} {...finds.summary} />}
        </>
      )}
      {only !== 'found' && (
        <>
          {finds.summary && !isFoundIn && <Description head={words.card.aboutTalk} {...finds.summary} />}
          <Asked questions={finds.questions.filter(({ marks }) => !marks)} />
          <Onward talk={talk} subject={finds.subject} />
        </>
      )}
    </div>
  );
}

function Asked({ questions }) {
  const { words } = useTalksContext();
  if (!questions.length) return null;
  return (
    <section className="told__part">
      <h3 className="told__head t-body-s">{words.talk.asked}</h3>
      {questions.map(({ text, marks }) => (
        <p key={text} className={cx('told__question t-statement-s', marks && 'is-found')} lang={langOf(text)}>
          <Ornament name="flame" className="told__flame" />
          <Marked text={text} marks={marks} />
        </p>
      ))}
    </section>
  );
}

function Said({ said: { along }, moments, now, goTo }) {
  const { words } = useTalksContext();
  const { opened } = words.found;
  const times = along.length;
  return (
    <section className="told__part">
      <h3 className="told__head t-body-s">{times === 1 ? opened.saidOnce : times === 2 ? opened.saidTwice : say(opened.said, { n: times })}</h3>
      <ol className="told__moments">
        {moments?.map(({ at, text, marks }, n) => (
          <li key={at}>
            <button type="button" className={cx('told__moment', n === now && 'is-now')} aria-current={n === now || undefined} onClick={() => goTo(n)}>
              <span className="told__time t-meta">
                <PlayIcon />
                <span className="visually-hidden">{words.card.play} </span>
                {timeOf(at)}
              </span>
              <span className="told__words t-body-s" lang={langOf(text)}>
                <Marked text={text} marks={marks} most={n === now ? undefined : QUOTED} />
              </span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

const Description = ({ head, text, marks }) => (
  <section className="told__part">
    <h3 className="told__head t-body-s">{head}</h3>
    <p className="told__summary t-body-s" lang={langOf(text)}>
      <Marked text={text} marks={marks} />
    </p>
  </section>
);

function Onward({ talk, subject: found }) {
  const { words, subject } = useTalksContext();
  return (
    <div className="told__part">
      <p className="told__subjects t-body-s">
        {[...new Set([...talk.tags, ...(found ? [found.which] : [])])].map((key) => {
          const { name, link } = subject(key);
          return (
            <Fragment key={key}>
              <a {...link}>{found?.which === key ? <mark className="marked">{name}</mark> : name}</a>{' '}
            </Fragment>
          );
        })}
      </p>
      <MoreLink className="told__onward" href={`/talks/${talk.id}`} label={<>{words.card.open}<span className="visually-hidden">: {talk.title}</span></>} />
    </div>
  );
}

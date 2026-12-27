import { Ornament } from '#components/icons/Ornament.jsx';
import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward } from '#components/talks/TalkWords.jsx';
import { cx } from '#lib/cx.js';
import { langOf, say, timeOf } from '#lib/talks/tell.js';
import './told.css';

/** About how many letters of his words are quoted at a moment, and of a question that is long… */
const HIS = { most: 104, before: 30 };
const ASKED = { most: 210, before: 90 };
/** …and of one that wasn't found, of which there are no more than so many. */
const OTHER = { most: 110 };
const OTHERS = 2;

/** Whether there are words to show in which something was found, besides the title and the subject's name. */
export const hasFinds = ({ said, subtitle, questions, summary }) => Boolean(said || subtitle || summary?.marks || questions.some(({ marks }) => marks));

/* TODO(component, mid): its Questions, Moments, Subjects and Words are an older state of
   sections/Talks/found/FoundParts.jsx, and told.css repeats about 25 lines of found-parts.css. Export those four there
   and use them here, with the lengths they quote (HIS, ASKED) as props. What stays is this one's own: the order, `only`,
   `without` and `hangs`. */
/**
 * Everything a talk was found by, and then what else it is about, the words searched for lit in all of it: the questions
 * asked in it, the moments he says it at (pressed, the film plays from there), its description, its subjects, and the way
 * to its page.
 * finds:           useFinds'
 * said, now, goTo: useFoundFilm's
 * only:     'found' or 'about', where the two stand apart
 * without:  what is still said beside it (finds.why) isn't said again
 * hangs:    ({ kind, isLast }) => what each part hangs by, for a design that has a thread
 * comes:    its parts come by light one after another, as the card they are in opens (.is-open)
 * children: what lies behind it
 */
export function Told({ talk, finds, said, now, goTo, only, without = false, hangs, comes = false, className, children }) {
  const { words, subject } = useTalksContext();
  const { title: inTitle, description: inDescription } = words.found.at;
  const { why, subtitle, questions, summary } = finds;
  const isSaid = (kind) => without && why.kind === kind;
  const asked = questions.filter(({ marks, text }) => marks && !(isSaid('question') && text === why.text));
  const others = questions.filter(({ marks }) => !marks).slice(0, OTHERS);
  const moments = isSaid('said') ? said.list.filter(({ at }) => at !== why.at) : (said?.list ?? []);
  const isDescribed = Boolean(summary?.marks);
  const description = (name) => ({ kind: 'description', name, tells: <Words {...summary} /> });

  const parts = [
    only !== 'about' && [
      subtitle && !isSaid('subtitle') && { kind: 'title', name: inTitle, tells: <Words {...subtitle} /> },
      asked.length > 0 && { kind: 'question', name: words.talk.asked, tells: <Questions questions={asked} {...ASKED} /> },
      moments.length > 0 && { kind: 'said', name: words.found.kinds.said, count: moments.length + said.rest, tells: <Moments {...{ moments, said, now, goTo }} /> },
      isDescribed && !isSaid('description') && description(inDescription),
    ],
    only !== 'found' && [
      summary && !isDescribed && description(words.card.aboutTalk),
      others.length > 0 && { kind: 'others', name: words.talk.asked, tells: <Questions questions={others} {...OTHER} /> },
      { kind: 'subject', name: words.search.subjects, isUnsaid: true, tells: <Subjects talk={talk} lit={finds.subject} subject={subject} /> },
    ],
  ]
    .flat()
    .filter(Boolean);

  return (
    <div className={cx('told', comes && 'told--comes', className)}>
      {children}
      {parts.map(({ kind, name, count, isUnsaid, tells }, i) => (
        <section key={kind} className={cx('told__part', `told__part--${kind}`)} style={{ '--nth': i }}>
          {hangs?.({ kind, isLast: i === parts.length - 1 })}
          <h4 className={cx('told__name t-meta', isUnsaid && 'visually-hidden')}>
            {name}
            {count > 1 && <span className="told__count"> {count}</span>}
          </h4>
          {tells}
          {kind === 'subject' && <TalkOnward talk={talk} label={words.card.open} second />}
        </section>
      ))}
    </div>
  );
}

const Words = ({ text, marks }) => (
  <p className="told__words t-body-s" lang={langOf(text)}>
    <Marked text={text} marks={marks} />
  </p>
);

const Questions = ({ questions, most, before }) => (
  <ul className="told__questions">
    {questions.map(({ text, marks }) => (
      <li key={text} className="told__question t-statement-s" lang={langOf(text)}>
        <Ornament name="flame" className="told__flame" />
        <Marked text={text} marks={marks} most={most} before={before} />
      </li>
    ))}
  </ul>
);

/** The places he says it: the time, and his words there. */
function Moments({ moments, said: { rest, all }, now, goTo }) {
  const { words } = useTalksContext();
  const { once, times } = words.found.also;
  return (
    <>
      <ol className="told__moments">
        {moments.map(({ at, text, marks }) => (
          <li key={at}>
            <button type="button" className={cx('told__moment', at === now?.at && 'is-now')} aria-current={at === now?.at || undefined} onClick={() => goTo(at)}>
              <span className="told__at t-meta" aria-hidden="true">
                <PlayIcon />
                {timeOf(at)}
              </span>
              <span className="visually-hidden">{say(words.talk.playFrom, { time: timeOf(at) })}: </span>
              <span className="told__his t-body-s" lang={langOf(text)}>
                <Marked text={text} marks={marks} {...HIS} />
              </span>
            </button>
          </li>
        ))}
      </ol>
      {rest > 0 && <MoreLink className="told__rest" label={rest === 1 ? once : say(times, { n: rest })} onClick={all} />}
    </>
  );
}

/** lit: the subject it was found by, which may be the broad one its own belong to */
function Subjects({ talk, lit, subject }) {
  return (
    <p className="told__subjects t-body-s">
      {[...new Set([...(lit ? [lit] : []), ...talk.tags])].map((key) => {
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

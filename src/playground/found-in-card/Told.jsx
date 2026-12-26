import { Ornament } from '#components/icons/Ornament.jsx';
import { PlayIcon } from '#components/icons/PenIcon.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { Marked } from '#components/talks/Marked.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward } from '#components/talks/TalkWords.jsx';
import { cx } from '#lib/cx.js';
import { langOf, say, timeOf } from '#lib/talks/tell.js';
import './told.css';

/** About how many letters of his words are quoted at a moment, and of a question that is long. */
const HIS = { most: 92, before: 30 };
const ASKED = { most: 210, before: 90 };
/** …and of one it wasn't found in. */
const OTHER = { most: 110 };
/** Besides the question it was found in, no more than this many. */
const OTHERS = 2;

/**
 * Everything a talk was found by, and what it is about, as a friend would tell it who has seen it: what is asked
 * in it, each place he says it (pressed, the film plays from there), what it is about, its subjects; the words
 * searched for lit in all of them.
 * found: useFoundTalk's
 * without: what is still said beside it (its `why`) isn't said again
 * marker:  an ornament each part hangs by
 */
export function Told({ found, without = false, marker, className }) {
  const { talk, why, in: places, said, questions, summary } = found;
  const { words } = useTalksContext();
  const { subtitle } = talk;
  const isSaid = (kind) => without && why.kind === kind;
  const asked = places.question?.which;
  const others = questions.map((question, i) => ({ question, i })).filter(({ i }) => i !== asked);
  const shown = [
    ...(asked === undefined || isSaid('question') ? [] : [{ question: questions[asked], i: asked }]),
    ...others.slice(0, asked === undefined ? OTHERS + 1 : OTHERS),
  ];
  const moments = isSaid('said') ? said.list.filter(({ at }) => at !== why.at) : said.list;

  const parts = [
    places.subtitle && !isSaid('subtitle') && {
      kind: 'title',
      isFound: true,
      name: words.found.at.title,
      tells: <p className="t-body-s" lang={langOf(subtitle)}><Marked text={subtitle} marks={places.subtitle.marks} /></p>,
    },
    shown.length > 0 && {
      kind: 'question',
      isFound: asked !== undefined && !isSaid('question'),
      name: words.talk.asked,
      tells: (
        <ul className="told__questions">
          {shown.map(({ question, i }) => (
            <li key={question} className="t-statement-s" lang={langOf(question)}>
              <Marked text={question} marks={i === asked ? places.question.marks : undefined} {...(i === asked ? ASKED : OTHER)} />
            </li>
          ))}
        </ul>
      ),
    },
    moments.length > 0 && {
      kind: 'said',
      isFound: true,
      name: isSaid('said') ? words.found.why.alsoSaid : words.found.kinds.said,
      tells: (
        <>
          <ul className="told__moments">
            {moments.map((moment) => (
              <li key={moment.at}>
                <Moment moment={moment} found={found} />
              </li>
            ))}
          </ul>
          {said.rest > 0 && <MoreLink className="told__rest" label={said.rest === 1 ? words.found.also.once : say(words.found.also.times, { n: said.rest })} onClick={said.all} />}
        </>
      ),
    },
    summary && !isSaid('description') && {
      kind: 'description',
      isFound: Boolean(places.description),
      name: words.found.groups.description,
      tells: <p className="t-body-s" lang={langOf(summary)}><Marked text={summary} marks={places.description?.marks} /></p>,
    },
    { kind: 'subject', name: words.search.subjects, tells: <Subjects talk={talk} lit={places.subject?.which} /> },
  ]
    .filter(Boolean)
    // What it was found by, and then what else it is about; its subjects, and the way on, last
    .sort((a, b) => Boolean(b.isFound) - Boolean(a.isFound));

  return (
    <div className={cx('told', className)}>
      {parts.map(({ kind, name, tells }, i) => (
        <section key={kind} className={cx('told__part', `told__part--${kind}`)} style={{ '--nth': i }}>
          {marker && i < parts.length - 1 && <Thread />}
          {marker && <Ornament name={kind === 'question' ? 'flame' : marker} className="told__marker" />}
          <h3 className="told__name t-meta">{name}</h3>
          {tells}
          {i === parts.length - 1 && <TalkOnward talk={talk} label={words.card.open} second />}
        </section>
      ))}
    </div>
  );
}

/** The thread from one part's marker to the next, drawn with the brush. */
export const Thread = () => (
  <span className="told__thread" aria-hidden="true">
    <Ornament name="rule-l" stretch="down" />
  </span>
);

/** One of the places he says it: the time, and his words. The film plays from there. */
function Moment({ moment: { at, text, marks }, found: { playFrom, now, said } }) {
  const { words } = useTalksContext();
  // The last one the film has come to
  const isNow = now !== null && said.list.findLast((one) => one.at <= now + 1)?.at === at;
  return (
    <button type="button" className={cx('told__moment', isNow && 'is-now')} aria-current={isNow || undefined} onClick={() => playFrom(at)}>
      <span className="told__at t-meta" aria-hidden="true">
        <PlayIcon />
        {timeOf(at)}
      </span>
      <span className="visually-hidden">{say(words.talk.playFrom, { time: timeOf(at) })}: </span>
      <span className="told__his t-body-s" lang={langOf(text)}>
        <Marked text={text} marks={marks} {...HIS} />
      </span>
    </button>
  );
}

function Subjects({ talk, lit }) {
  const { subject } = useTalksContext();
  // It may be found by the broad subject its own belong to
  const keys = lit && !talk.tags.includes(lit) ? [lit, ...talk.tags] : talk.tags;
  return (
    <p className="told__subjects t-body-s">
      {keys.map((key) => {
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

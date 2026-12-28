import { Button } from '#components/Button.jsx';
import { MoreLink } from '#components/MoreLink.jsx';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { QuestionMark } from './QuestionMark.jsx';
import { cx } from '#lib/cx.js';
import { langOf } from '#lib/talks/tell.js';
import { useTalksContext } from './TalksContext.js';
import './talk-words.css';

/* What a card says of a talk besides its title. */

/** Its subjects, as links. lit: the one it was found by, which may be the broad one its own belong to */
export function TalkSubjects({ talk, lit }) {
  const { subject } = useTalksContext();
  return (
    <p className="talk-subjects t-body-s">
      {[...new Set(lit ? [lit, ...talk.tags] : talk.tags)].map((key) => {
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

/** A question asked in it, by its flame. named: a heading over it says already what it is;  children: what follows its last word;  ref: to its words */
export function TalkQuestion({ question, named = false, children, ref }) {
  const { words } = useTalksContext();
  return (
    <p className="talk-question t-statement-s" lang={langOf(question)}>
      <QuestionMark className="talk-question__flame" />
      {!named && <span className="visually-hidden">{words.card.asked}: </span>}
      <span className="cut" ref={ref}>
        {question}
        {children}
      </span>
    </p>
  );
}

/** On to its page (href, if not as it is). second: where its title, beside this, is a link too (MoreLink) */
export function TalkOnward({ talk, href = `/talks/${talk.id}`, label, second, className }) {
  return (
    <MoreLink
      className={cx('talk-onward', className)}
      href={href}
      second={second}
      label={
        <span>
          {label}
          <span className="visually-hidden">: {talk.title}</span>
        </span>
      }
    />
  );
}

/** The same, as a card's one button. Its card may have it answer for the title beside it (--clay-outline).
    label: what it says in place of "Open the talk"; the title doesn't say that, so it is read aloud then */
export function TalkOpen({ talk, label }) {
  const { words } = useTalksContext();
  return (
    <Button
      className="talk-open"
      variant="tint"
      size="sm"
      href={`/talks/${talk.id}`}
      iconAfter={<ArrowIcon />}
      {...(!label && { tabIndex: -1, 'aria-hidden': 'true' })}
    >
      {label ?? words.card.open}
      {label && <span className="visually-hidden">: {talk.title}</span>}
    </Button>
  );
}

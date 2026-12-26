import { TalkOnward, TalkQuestion } from '#components/talks/TalkWords.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { cx } from '#lib/cx.js';
import { say } from '#lib/talks/tell.js';
import './still-questions.css';

/** Which of its questions a card shows: `most` of them, and the way to all. The one it says at rest, having no summary,
    isn't asked twice. */
export function questionsOf(talk, most = 3) {
  const { summary, questions = [] } = talk;
  const asked = summary ? questions : questions.slice(1);
  return { said: summary ?? questions[0], asked, first: asked.slice(0, most), isMany: asked.length > most };
}

/** What is asked in a talk: a few of the questions, each by its flame, and the way to all of them. */
export function StillQuestions({ talk, shown, className }) {
  const { words } = useTalksContext();
  const { first, isMany } = shown;
  if (!first.length) return null;
  return (
    <section className={cx('still-questions', className)}>
      <h3 className="still-questions__asked t-label">{words.talk.asked}</h3>
      <ul className="still-questions__list" data-count={first.length}>
        {first.map((question, i) => (
          <li key={question} style={{ '--nth': i }}>
            <TalkQuestion question={question} named />
          </li>
        ))}
      </ul>
      {isMany && (
        <div className="still-questions__all">
          <TalkOnward talk={talk} label={say(words.card.openWithQuestions, { n: talk.questions.length })} />
        </div>
      )}
    </section>
  );
}

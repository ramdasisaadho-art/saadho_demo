import { SoftScroll } from '#components/SoftScroll.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkQuestion, TalkSubjects } from '#components/talks/TalkWords.jsx';
import { cx } from '#lib/cx.js';
import { langOf, monthOf } from '#lib/talks/tell.js';
import './face-tells.css';

/** What a talk begins to tell of itself: what it was asked, or where nothing was, what it is about. */
export const beginsWith = ({ summary, questions = [] }) => questions[0] ?? summary;

/**
 * What a talk is about, to be read on the open card. It begins with what the closed one shows (beginsWith), so that is
 * the first line of it; the rest comes by light after that.
 * hasBegun: its first words are in sight on the closed card already
 * subjects, dated: whether they, and its month, are told here
 */
export function FaceTells({ face, hasBegun = false, subjects = true, dated = true }) {
  const { words } = useTalksContext();
  const { talk, isOpen, told } = face;
  const { summary, questions = [], published } = talk;
  const [first, ...others] = questions;
  const said = summary && (
    <p className="face-tells__said t-body-s" lang={langOf(summary)}>
      {summary}
    </p>
  );
  return (
    <SoftScroll className={cx('face-tells', hasBegun && 'has-begun')} on={isOpen} label={words.card.aboutTalk} ref={told}>
      <div className="face-tells__all">
        {first && <TalkQuestion question={first} />}
        {said}
        {others.map((question) => (
          <TalkQuestion key={question} question={question} />
        ))}
        {(subjects || dated) && (
          <div className="face-tells__last t-body-s">
            {subjects && <TalkSubjects talk={talk} />}
            {dated && <p className="face-tells__when">{monthOf(published)}</p>}
          </div>
        )}
      </div>
    </SoftScroll>
  );
}

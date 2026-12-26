import { SaveTalk } from '#components/talks/SaveTalk.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkSubjects } from '#components/talks/TalkWords.jsx';
import { cx } from '#lib/cx.js';
import './still-kept.css';

/** What is kept of a talk beside its words: its subjects, and across from them, Save. */
export function StillKept({ talk, className }) {
  const { words } = useTalksContext();
  return (
    <div className={cx('still-kept', 't-meta', className)} role="group" aria-label={words.card.aboutTalk}>
      <TalkSubjects talk={talk} />
      {words.features.save && <SaveTalk talk={talk} />}
    </div>
  );
}

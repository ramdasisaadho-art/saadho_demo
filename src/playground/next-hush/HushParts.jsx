import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { langOf, lengthInWords } from '#lib/talks/tell.js';

/** Why it is next, its title, and how long it is. */
export function HushWords({ next: { talk, reason } }) {
  const { words } = useTalksContext();
  return (
    <span className="hush__words">
      <span className="hush__reason t-meta">{reason}</span>
      <span className="hush__title t-heading" lang={langOf(talk.title)}>{talk.title}</span>
      <span className="hush__length t-meta">
        {lengthInWords(talk.seconds, words.list)} <ArrowIcon />
      </span>
    </span>
  );
}

/** The film that is over, once more: in the corner where its sign to play was. */
export function HushAgain({ onClick }) {
  const { words } = useTalksContext();
  return (
    <button type="button" className="hush__again t-meta" onClick={onClick}>
      <PenIcon name="again" />
      {words.talk.again}
    </button>
  );
}

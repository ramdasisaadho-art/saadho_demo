import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { langOf, lengthInWords } from '#lib/talks/tell.js';

/** Why it is next, its title, and how long it is. */
export function HushWords({ next: { talk, reason }, words }) {
  return (
    <span className="hush__words">
      {reason && <span className="hush__reason t-meta">{reason}</span>}
      <span className="hush__title t-heading" lang={langOf(talk.title)}>{talk.title}</span>
      <span className="hush__length t-meta">
        {lengthInWords(talk.seconds, words.list)} <ArrowIcon />
      </span>
    </span>
  );
}

/** The film that is over, once more. */
export function HushAgain({ talk, words, onClick }) {
  return (
    <button type="button" className="hush__again t-meta" onClick={onClick}>
      <PenIcon name="again" />
      {words.read.again}
      <span className="visually-hidden">: {talk.title}</span>
    </button>
  );
}

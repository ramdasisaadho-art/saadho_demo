import { BrushLine } from '#components/icons/BrushLine.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkQuestion } from '#components/talks/TalkWords.jsx';
import { beginsWith, langOf } from '#lib/talks/tell.js';
import './face-first.css';

/**
 * The first lines of what a talk tells, on its closed card, and "Read on" as the end of them: right after the last word,
 * or, where there are more than have room, where they fade. All of it is the door. As the card opens the same words stand
 * in the same place, whole (FaceTells). A talk with no more to tell than stands here has no door.
 */
export function FaceFirst({ face }) {
  const { words } = useTalksContext();
  const { talk, says, isCut, isOpen, door, turn } = face;
  const { summary, questions = [] } = talk;
  const first = beginsWith(talk);
  const isAll = !isCut && questions.length < (summary ? 1 : 2);
  const readOn = (
    <span className="face-first__on t-meta" aria-hidden="true">
      {words.read.readOn}
      <BrushLine />
    </span>
  );
  const end = !isAll && <> {readOn}</>;
  return (
    <div className="face-first">
      <div className="face-first__says" ref={says} aria-hidden={isOpen || undefined}>
        {questions.length ? <TalkQuestion question={first}>{end}</TalkQuestion> : <p className="t-body-s" lang={langOf(first)}>{first}{end}</p>}
      </div>
      <button type="button" className="face-first__door" ref={door} inert={isOpen} hidden={isAll} aria-expanded={isOpen} onClick={turn}>
        <span className="visually-hidden">
          {words.read.readOn}: {talk.title}
        </span>
        {isCut && readOn}
      </button>
    </div>
  );
}

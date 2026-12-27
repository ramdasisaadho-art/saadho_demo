import { BrushLine } from '#components/icons/BrushLine.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkQuestion } from '#components/talks/TalkWords.jsx';
import { langOf } from '#lib/talks/tell.js';
import { beginsWith } from './FaceTells.jsx';
import './face-first.css';

/** The first lines of what a talk tells, on its closed card (--lines, 2), and "Read on" at the end of them. All of it is the
    door. As the card opens the same words stand in the same place, whole (FaceTells). */
export function FaceFirst({ face }) {
  const { words } = useTalksContext();
  const { talk, isOpen, door, turn } = face;
  const first = beginsWith(talk);
  return (
    <div className="face-first">
      <div className="face-first__says" aria-hidden={isOpen || undefined}>
        {talk.questions?.length ? <TalkQuestion question={first} /> : <p className="cut t-body-s" lang={langOf(first)}>{first}</p>}
      </div>
      <button type="button" className="face-first__door t-meta" ref={door} inert={isOpen} aria-expanded={isOpen} onClick={turn}>
        <span className="face-first__on">
          {words.read.readOn}
          <BrushLine />
        </span>
        <span className="visually-hidden">: {talk.title}</span>
      </button>
    </div>
  );
}

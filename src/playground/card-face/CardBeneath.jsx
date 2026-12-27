import { LinesIcon } from '#components/icons/LinesIcon.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkSubjects } from '#components/talks/TalkWords.jsx';
import { FaceCard, FaceTitle } from '#sections/Talks/card/FaceCard.jsx';
import { FaceTells } from '#sections/Talks/card/FaceTells.jsx';
import { useFace } from '#sections/Talks/card/useFace.js';
import { useMiddle } from './useMiddle.js';
import './card-beneath.css';

/**
 * It lies beneath. The card is a page that is written on, and the film a photograph laid over the writing: its first line
 * shows above the picture, the next goes under it. Nothing but the photograph moves as the card is opened: it is drawn
 * aside, and what lay under it is read where it always was.
 */
export function CardBeneath(props) {
  const { words } = useTalksContext();
  const face = useFace(props);
  useMiddle(face.card);
  const { talk, isOpen, turn, door } = face;
  return (
    <FaceCard design="beneath" face={face} soon={props.soon} foot={<TalkSubjects talk={talk} />}>
      <div className="card-beneath__words" inert={!isOpen}>
        <FaceTells face={face} hasBegun subjects={false} />
      </div>
      <button type="button" className="card-beneath__door" ref={door} inert={isOpen} aria-expanded={isOpen} onClick={turn}>
        <LinesIcon />
        <span className="visually-hidden">
          {words.card.details} {words.card.detailsOf}: {talk.title}
        </span>
      </button>
      <FaceTitle talk={talk} className="card-beneath__title" />
    </FaceCard>
  );
}

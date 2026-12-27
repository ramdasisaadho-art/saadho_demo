import { BrushLine } from '#components/icons/BrushLine.jsx';
import { LinesIcon } from '#components/icons/LinesIcon.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { FaceCard, FaceTitle } from '#sections/Talks/card/FaceCard.jsx';
import { FaceRises } from '#sections/Talks/card/FaceRises.jsx';
import { useFace } from '#sections/Talks/card/useFace.js';
import './card-named.css';

/**
 * Its door has a name. In the place of "Details" stands what lies behind it, in a word or two: the talk's subjects. It is
 * the only line under the title, and it stays over the words as they are read.
 */
export function CardNamed(props) {
  const { words, subject } = useTalksContext();
  const face = useFace(props);
  const { talk, isOpen, turn, door } = face;
  return (
    <FaceCard design="named" face={face} soon={props.soon}>
      <FaceRises face={face} tells={{ subjects: false }}>
        <FaceTitle talk={talk} />
        <button type="button" className="card-named__door t-meta" ref={door} aria-expanded={isOpen} onClick={turn}>
          <LinesIcon />
          <span className="card-named__name">
            {talk.tags.map((key) => subject(key).name).join(' · ')}
            <BrushLine />
          </span>
          <span className="visually-hidden">
            : {words.card.details} {words.card.detailsOf} {talk.title}
          </span>
        </button>
      </FaceRises>
    </FaceCard>
  );
}

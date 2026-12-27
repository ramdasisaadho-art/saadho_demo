import { PenIcon } from '#components/icons/PenIcon.jsx';
import { useTalksContext } from '#components/talks/TalksContext.js';
import { TalkOnward } from '#components/talks/TalkWords.jsx';
import { metaOf } from '#lib/talks/tell.js';
import { CardsDetails } from '#sections/Talks/CardsDetails.jsx';
import { FaceCard, FaceTitle } from '#sections/Talks/card/FaceCard.jsx';
import { FaceRises } from '#sections/Talks/card/FaceRises.jsx';
import { useFace } from '#sections/Talks/card/useFace.js';
import './card-plain.css';

/** The page's own card (CardDetails), closed as it was before it began to tell: under its title how long it is and when it
    was, and two ways, to the talk's page and to its details. */
export function CardPlain({ soon, ...props }) {
  const { words } = useTalksContext();
  const face = useFace(props);
  const { talk, isOpen, door, turn } = face;
  const shut = (
    <div className="card-plain__shut" inert={isOpen}>
      <p className="card-plain__meta t-meta">{metaOf(talk, words.list)}</p>
      <div className="card-plain__ways">
        <TalkOnward talk={talk} label={words.card.open} second />
        <button type="button" className="card-plain__door t-meta" ref={door} aria-expanded={isOpen} onClick={turn}>
          <PenIcon name="lines" />
          {words.card.details}
          <span className="visually-hidden">
            {' '}
            {words.card.detailsOf} {talk.title}
          </span>
        </button>
      </div>
    </div>
  );
  return (
    <FaceCard design="plain" face={face} soon={soon}>
      <FaceRises face={face} shut={shut}>
        <FaceTitle talk={talk} role="t-statement-s" />
      </FaceRises>
    </FaceCard>
  );
}

export const CardsPlain = (props) => <CardsDetails {...props} Card={CardPlain} />;
Object.assign(CardsPlain, { needsTexts: true, phoneStep: 8, saysGoOn: true });

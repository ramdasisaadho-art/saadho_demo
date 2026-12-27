import { FaceCard, FaceTitle } from './FaceCard.jsx';
import { FaceFirst } from './FaceFirst.jsx';
import { FaceRises } from './FaceRises.jsx';
import { FaceTells } from './FaceTells.jsx';
import { useFace } from './useFace.js';
import './card-lead.css';

/**
 * The newest talk, where it stands large: CardDetails' elder sister. Where there is width for it, its words stand beside
 * the film. They rise to where the film began there too, the film goes to the same corner, and what comes after the
 * first words lies on the other half of the paper, as on two pages of an open book. Narrower, it is a card like the
 * others, with a larger title.
 */
export function CardLead({ soon, ...props }) {
  const face = useFace(props);
  return (
    <FaceCard design="lead" face={face} soon={soon}>
      <FaceRises face={face} shut={<FaceFirst face={face} />} tells={{ hasBegun: true }}>
        <FaceTitle talk={face.talk} role="t-heading" />
      </FaceRises>
      <div className="card-lead__on" inert={!face.isOpen}>
        <FaceTells face={face} goesOn ref={face.onward} />
      </div>
    </FaceCard>
  );
}

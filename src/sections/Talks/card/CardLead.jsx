import { memo } from 'react';
import { FaceCard, FaceTitle } from './FaceCard.jsx';
import { FaceRises } from './FaceRises.jsx';
import { FaceSays } from './FaceSays.jsx';
import { FaceTells } from './FaceTells.jsx';
import { useFace } from './useFace.js';
import { useWayOn } from './useWayOn.jsx';
import './card-lead.css';

/**
 * The newest talk, where it stands large: CardDetails' elder sister. Where there is width for it, its words stand beside
 * the film. They rise to where the film began there too, the film goes to the same corner, and what comes after the
 * first words lies on the other half of the paper, as on two pages of an open book. Narrower, it is a card like the
 * others, with a larger title. Its way into the theater says its name.
 */
export const CardLead = memo(function CardLead({ soon, ...props }) {
  const face = useFace(props);
  const { way, theater, ...given } = useWayOn(face, { isNamed: true });
  return (
    <FaceCard design="lead" face={face} soon={soon} {...given}>
      <FaceRises face={face} shut={<FaceSays face={face} way={way} />} tells={{ hasBegun: true }}>
        <FaceTitle talk={face.talk} role="t-heading" />
      </FaceRises>
      <div className="card-lead__on" inert={!face.isOpen}>
        <FaceTells face={face} goesOn ref={face.onward} />
      </div>
      {theater}
    </FaceCard>
  );
});

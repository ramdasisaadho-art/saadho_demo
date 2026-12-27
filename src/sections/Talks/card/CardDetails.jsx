import { FaceCard, FaceTitle } from './FaceCard.jsx';
import { FaceFirst } from './FaceFirst.jsx';
import { FaceRises } from './FaceRises.jsx';
import { useFace } from './useFace.js';

/**
 * A talk among the others. Under its title stand the first two lines of what was asked in it, and "Read on": the same
 * lines rise to the top and go on, as the film draws back into its corner. The film plays, the title leads to the
 * talk's page, the words tell what it is about: there is nothing else to press.
 */
export function CardDetails({ soon, ...props }) {
  const face = useFace(props);
  return (
    <FaceCard design="details" face={face} soon={soon}>
      <FaceRises face={face} shut={<FaceFirst face={face} />} tells={{ hasBegun: true }}>
        <FaceTitle talk={face.talk} />
      </FaceRises>
    </FaceCard>
  );
}

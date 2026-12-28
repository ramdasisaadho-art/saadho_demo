import { memo } from 'react';
import { FaceCard, FaceTitle } from './FaceCard.jsx';
import { FaceRises } from './FaceRises.jsx';
import { FaceSays } from './FaceSays.jsx';
import { useFace } from './useFace.js';
import { useWayOn } from './useWayOn.jsx';

/**
 * A talk among the others. Under its title stand the first two lines of what was asked in it, and "Read on": the same
 * lines rise to the top and go on, as the film draws back into its corner. The film plays, the small sign beside its own
 * leads into the theater, the title to the talk's page, the words tell what it is about: there is nothing else to press.
 * It is drawn again only for a talk, or a context, that is another: the list grows, and the page changes with each letter typed.
 */
export const CardDetails = memo(function CardDetails({ soon, ...props }) {
  const face = useFace(props);
  const { way, theater, ...given } = useWayOn(face);
  return (
    <FaceCard design="details" face={face} soon={soon} {...given}>
      <FaceRises face={face} shut={<FaceSays face={face} way={way} />} tells={{ hasBegun: true }}>
        <FaceTitle talk={face.talk} />
      </FaceRises>
      {theater}
    </FaceCard>
  );
});

import { FaceCard, FaceTitle } from './FaceCard.jsx';
import { FaceFirst } from './FaceFirst.jsx';
import { FaceRises } from './FaceRises.jsx';
import { useFace } from './useFace.js';
import './card-light.css';

/**
 * One light. The picture has no lower edge: it melts into a paper of its own colours, and the title and the first of
 * what is told stand in that light. No two cards are of the same colour, and each is one thing.
 */
export function CardLight(props) {
  const face = useFace(props);
  return (
    <FaceCard design="light" face={face} soon={props.soon}>
      <span className="card-light__ground" aria-hidden="true">
        <img src={`/talks/stills/${face.talk.id}.avif`} alt="" loading="lazy" />
      </span>
      <FaceRises face={face} shut={<FaceFirst face={face} />} tells={{ hasBegun: true }}>
        <FaceTitle talk={face.talk} />
      </FaceRises>
    </FaceCard>
  );
}

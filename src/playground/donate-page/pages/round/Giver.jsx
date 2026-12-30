import { useEffect, useRef } from 'react';
import { useArrival, useHydrated } from '#lib/hooks.js';
import { GIVER } from './pictures.js';
import { Ring } from './Ring.jsx';
import { RoundPhoto } from './RoundPhoto.jsx';
import { SMALL } from './strokes.js';

/**
 * The one who gives. She comes up by light once the brush has come round to her (isHere).
 * On a phone she has a ring of her own, which is painted as she comes into sight; on a laptop it is the page's ring, and this one isn't there (within.css).
 */
export function Giver({ isHere, onHere }) {
  const place = useRef(null);
  const ring = useRef(null);
  const isHydrated = useHydrated();
  const { arrived, mark } = useArrival(place, 0.2);
  useEffect(() => {
    if (arrived) ring.current.goTo(1);
  }, [arrived]);
  return (
    <div ref={place} className="round-giver" data-waits={(isHydrated && !isHere) || undefined} data-arrived={mark}>
      <Ring ref={ring} {...SMALL} from={SMALL.from + 180} tells={0.04} onTold={onHere} className="round-giver__ring" />
      <RoundPhoto className="round-giver__photo" picture={GIVER} />
    </div>
  );
}

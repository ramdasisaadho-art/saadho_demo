import { useEffect, useRef } from 'react';
import { useArrival, useHydrated } from '#lib/hooks.js';
import { BrushedPhoto } from './BrushedPhoto.jsx';
import { GIVER } from './pictures.js';
import './giver.css';

/**
 * The one who gives: a photograph that comes up by its light once the brush has come round to it (isHere).
 * onSight: its place has come into sight, on a phone, where the ring round these words begins then
 */
export function Giver({ isHere, onSight }) {
  const place = useRef(null);
  const isHydrated = useHydrated();
  const { arrived, mark } = useArrival(place, 0.1);
  useEffect(() => {
    if (arrived) onSight();
  }, [arrived, onSight]);
  return (
    <div ref={place} className="round-giver" data-waits={(isHydrated && !isHere) || undefined} data-arrived={mark}>
      <BrushedPhoto className="round-giver__photo" picture={GIVER} />
    </div>
  );
}

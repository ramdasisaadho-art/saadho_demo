import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { PlaceTopics } from '#sections/parts/list/find/PlaceTopics.jsx';
import { useOpenPlace } from '#sections/parts/list/find/useOpenPlace.js';
import './place-lines.css';

/**
 * What is in the one of the five places that is open (PlaceTopics), by itself: for a home where the places are a row of
 * their own (PlaceWords). What stands under it, and the ground it lies on, are its home's to move (useRoomOpens).
 * places: [{ name, topics }] (inPlaces.js, `byPlace`);  open: the name of the open one, or null;  all: PlaceTopics.jsx
 * Its home says the pace too, --opens
 */
export function PlaceLines({ places, open, all, className, ref }) {
  const own = useRef(null);
  const whole = ref ?? own;
  const topicsOf = useOpenPlace(whole, { places, open });
  return (
    <div className={cx('place-lines', className)} ref={whole}>
      <div data-glides>
        <div className="place-topics__room" data-unfolds>
          {places.map((place) => {
            const topics = topicsOf(place);
            return topics && <PlaceTopics key={place.name} {...topics} all={all} />;
          })}
        </div>
      </div>
    </div>
  );
}

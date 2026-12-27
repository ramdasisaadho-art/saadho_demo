import { useRef } from 'react';
import { cx } from '#lib/cx.js';
import { PlaceTopics } from './PlaceTopics.jsx';
import { useOpenPlace } from './useOpenPlace.js';
import './place-lines.css';

/* TODO(component, mid): no page uses this any more, only studies and the playground, as is so of PlaceWords, SearchNight,
   TagsPlaces, useRoomOpens.js and useRowTurns.js here, ../bar/SearchOnPaper, SearchPaperFound and useArrowKeys.js,
   ../found/FoundTalk, components/talks/TalkRow and components/icons/LinesIcon. Move them with their CSS to
   src/studies/talks and correct the imports and find/README.md: 11 files fewer to read before changing the site. Nothing
   changes for a visitor. */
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

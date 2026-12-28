import { BrushLine } from '#components/icons/BrushLine.jsx';
import { EveryWord } from '#sections/parts/list/find/EveryWord.jsx';
import './tags-places.css';

/**
 * The way to subjects from the head: five places in the mist, each a door to several (usePlaces.js).
 * At rest there are only their names. What is in a place comes by light under the one that is near, on a
 * laptop; a finger finds it by going in.
 * On a phone "Every subject" stands with them, unless the search says it (everySaid).
 * What it is given: README.md, "Its parts".
 */
export function TagsPlaces({ words, places, openAll, everySaid }) {
  return (
    <ul className="tags-places">
      {places.map((place) => (
        <li key={place.name}>
          <button type="button" className="tags-places__place" onClick={place.open} data-opens={place.name}>
            <span className="tags-places__name t-heading">
              {place.name}
              <BrushLine />
            </span>
            <span className="tags-places__hint t-body-s">{place.hint}</span>
          </button>
        </li>
      ))}
      {!everySaid && (
        <li className="tags-places__last">
          <EveryWord words={words} onClick={openAll} />
        </li>
      )}
    </ul>
  );
}
TagsPlaces.saysEvery = true;

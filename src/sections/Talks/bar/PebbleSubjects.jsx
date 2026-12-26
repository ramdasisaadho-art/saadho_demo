import { useRef, useState } from 'react';
import { MoreLink } from '#components/MoreLink.jsx';
import { isPlainClick } from '#lib/links.js';
import { say } from '#lib/talks/tell.js';
import { byPlace } from '../find/inPlaces.js';
import { PlaceLines } from '../find/PlaceLines.jsx';
import { PlaceWords } from '../find/PlaceWords.jsx';
import { SavedWord } from '../find/QuietWays.jsx';
import { useRoomOpens } from '../find/useRoomOpens.js';
import { Ways } from '../find/Ways.jsx';
import './pebble-subjects.css';

/**
 * The pebble grown into every subject: the five places in one row, and the lines of the one that is pressed under it, for
 * which the paper grows; the language, the length and the reader's own list at its foot.
 * A subject folds it; a way leaves it open, and the counts change.
 * What it is given: BarPebble.jsx
 */
export function PebbleSubjects({ words, given, chosen, fold }) {
  const { saved, index, ways, choose, count } = given;
  const [place, setPlace] = useState(null);
  const lines = useRef(null);
  const foot = useRef(null);
  useRoomOpens({ lines, follows: foot, told: place });
  const closing = (one) => ({
    ...one,
    link: {
      ...one.link,
      onClick: (e) => {
        if (!isPlainClick(e)) return;
        chosen(() => one.link.onClick(e));
        fold(e.detail ? 'focus' : 'key');
      },
    },
  });
  const places = byPlace(index, words.places).map(({ name, topics }) => ({ name, topics: topics.map((topic) => ({ ...closing(topic), tags: topic.tags.map(closing) })) }));
  const show = count === 1 ? words.subjects.showOne : say(words.subjects.show, { n: count });
  return (
    <div className="pebble-subjects">
      <PlaceWords places={places} open={place} show={(name) => setPlace(name === place ? null : name)} label={words.search.subjects} className="pebble-subjects__places pebble__comes" />
      <div className="pebble-subjects__rows pebble__comes" data-scrolls>
        <PlaceLines places={places} open={place} ref={lines} />
      </div>
      <div className="pebble-subjects__foot pebble__comes" ref={foot}>
        <Ways ways={ways} choose={(change) => chosen(() => choose(change))} plain />
        <SavedWord saved={saved && closing(saved)} />
        {ways.some((way) => way.value) && <MoreLink className="pebble-subjects__show" label={show} onClick={(e) => fold(e.detail ? 'press' : 'key')} />}
      </div>
    </div>
  );
}

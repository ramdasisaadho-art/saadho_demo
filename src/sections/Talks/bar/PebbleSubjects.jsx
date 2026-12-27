import { useRef, useState } from 'react';
import { isPlainClick } from '#lib/links.js';
import { byPlace } from '../find/inPlaces.js';
import { PlaceDoors } from '../find/PlaceDoors.jsx';
import { SavedWord } from '../find/QuietWays.jsx';
import './pebble-subjects.css';

/**
 * The pebble grown into every subject: the five places, each a door, in the middle of a smaller paper; it gets wider for the
 * topics of the one that is open (PlaceDoors). The reader's own list at its foot, once there is one. What is chosen stands
 * in its open place as the paper opens. A subject folds it.
 * What it is given: BarPebble.jsx
 */
export function PebbleSubjects({ words, given, chosen, fold }) {
  const { saved, index } = given;
  const foot = useRef(null);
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
  const places = byPlace(index, words.places).map((one) => ({ ...one, topics: one.topics.map((topic) => ({ ...closing(topic), tags: topic.tags.map(closing) })) }));
  const [place, setPlace] = useState(() => places.find(({ topics }) => topics.some((topic) => topic.open))?.name ?? null);
  return (
    <div className="pebble-subjects" data-small={place ? undefined : ''}>
      <div className="pebble-subjects__places no-bar pebble__comes" data-scrolls>
        <PlaceDoors places={places} open={place} show={(name) => setPlace(name === place ? null : name)} label={words.search.subjects} all={words.subjects.all} follows={foot} />
      </div>
      {saved && !saved.on && (
        <div className="pebble-subjects__foot pebble__comes" ref={foot}>
          <SavedWord saved={closing(saved)} />
        </div>
      )}
    </div>
  );
}

import { useRef } from 'react';
import { byPlace } from '#sections/Talks/find/inPlaces.js';
import { PlaceDoors } from '#sections/Talks/find/PlaceDoors.jsx';
import { PlaceLines } from '#sections/Talks/find/PlaceLines.jsx';
import { PlaceWords } from '#sections/Talks/find/PlaceWords.jsx';
import { TagsBeads } from '#sections/Talks/find/TagsBeads.jsx';
import { useSubjects, words } from '../subjects/useSubjects.js';
import './every-subject.css';
import './lies-row.css';
import './lies-beside.css';

const ALL = { language: null, length: null };
const REST = 'at rest';
/** How the doors lie, where it isn't as on the site. */
const LIES = { row: 'lies-row', beside: 'lies-beside' };
/** What is chosen here is one of two: a subject with a bead of its own, or one without. */
const chosenAs = (key) => (key === 'grief' ? 'Grief chosen' : 'Habits chosen');

/**
 * The site's own parts, given what the talks' head and its bar give them. The sky, which sinks as a place unfolds, is the head's.
 * home: 'beads', the head's row on the night;  'words', the five as plain words on paper, as the study `line` has them;
 *       'doors', the pebble's paper as the site has it: a line to each place, which unfolds under it;
 *       'row', the same five beside each other;  'beside', in a column, the first already open at its right
 * isOpen, place, chosen: the state;  go(state): a press
 */
export function EverySubject({ home, isOpen = false, place = null, chosen = null, go }) {
  const data = useSubjects(null, ALL);
  const lines = useRef(null);
  const opener = useRef(null);
  const from = useRef(0);
  const subject = (one) => ({ ...one, on: one.key === chosen, change: {}, link: { href: '#', onClick: (e) => (e.preventDefault(), go(chosenAs(one.key))) } });
  const index = data.places.flatMap(({ topics }) => topics.map((topic) => ({ ...subject(topic), tags: topic.tags.map(subject) })));
  const show = (name) => go(name === place ? 'opened' : name);
  if (home === 'words') {
    const places = byPlace(index, words.places);
    return (
      <div className="every-subject every-subject--words">
        <PlaceWords places={places} open={place} show={show} label={words.search.subjects} />
        <PlaceLines places={places} open={place} all={words.subjects.all} />
      </div>
    );
  }
  if (home !== 'beads') {
    // One of them is always open there
    const open = place ?? (home === 'beside' ? words.places[0].name : null);
    return (
      <div className="every-subject every-subject--paper">
        <PlaceDoors places={byPlace(index, words.places)} open={open} show={home === 'beside' ? go : show} label={words.search.subjects} all={words.subjects.all} className={LIES[home]} />
      </div>
    );
  }
  const toggle = (e) => {
    opener.current = e.currentTarget;
    go(isOpen ? REST : 'opened');
  };
  return (
    <div className={`every-subject every-subject--beads ${TagsBeads.root}`}>
      <TagsBeads
        words={words}
        standing={words.first.map((key) => subject(data.one(key)))}
        index={index}
        everything={{ link: { onClick: (e) => (e.preventDefault(), go(REST)) } }}
        one={chosen && data.one(chosen)}
        search={{ q: null }}
        openAll={toggle}
        every={{ isOpen, place, opener, from, toggle, show, close: () => !chosen && go(REST) }}
        lines={lines}
      />
    </div>
  );
}

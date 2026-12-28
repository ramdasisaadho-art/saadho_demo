import { useRef } from 'react';
import { byPlace } from '#sections/parts/list/find/inPlaces.js';
import { PlaceDoors } from '#sections/parts/list/find/PlaceDoors.jsx';
import { PLACES_WIDE } from '#sections/parts/list/find/placesWide.js';
import { PlaceLines } from '#studies/talks/PlaceLines.jsx';
import { PlaceWords } from '#studies/talks/PlaceWords.jsx';
import { carryWord } from '#sections/parts/list/find/carryWord.js';
import { SearchRise } from '#sections/parts/list/find/SearchRise.jsx';
import { TagsBeads } from '#sections/parts/list/find/TagsBeads.jsx';
import { useUntilFolded } from '#sections/parts/list/find/useUntilFolded.js';
import { useSubjects, words } from '../tools/shared/useSubjects.js';
import './every-subject.css';

const ALL = { language: null, length: null };
const REST = 'at rest';
const STILL = () => {};
/** What is chosen here is one of two: a subject with a bead of its own, or one without. */
const chosenAs = (key) => (key === 'grief' ? 'Grief chosen' : 'Habits chosen');

/**
 * The site's own parts, given what the talks' head and its bar give them.
 * home: 'glass', the head's search, whose glass grows into the menu, over its beads;  'words', the five as plain words on paper, as the study `line` has them;
 *       'doors', the pebble's paper: the five in its middle, and wider once one is open. What else that could be: subject-menu
 * isOpen, place, chosen: the state;  go(state): a press
 */
export function EverySubject({ home, isOpen = false, place = null, chosen = null, go }) {
  const data = useSubjects(null, ALL);
  const whole = useRef(null);
  const field = useRef(null);
  const opener = useRef(null);
  const byKey = useRef(false);
  const isShown = useUntilFolded(whole, isOpen);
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
  if (home !== 'glass') {
    return (
      <div className="every-subject every-subject--paper" style={{ '--open': `${PLACES_WIDE.open}px`, '--closed': `${PLACES_WIDE.closed}px` }} data-small={!place || undefined}>
        <PlaceDoors places={byPlace(index, words.places)} open={place} show={show} label={words.search.subjects} all={words.subjects.all} />
      </div>
    );
  }
  const every = {
    isOpen,
    isShown,
    chosen,
    place,
    opener,
    byKey,
    show,
    close: () => isOpen && !chosen && go(REST),
  };
  const toggle = (e) => {
    opener.current = e.currentTarget;
    byKey.current = !e.detail;
    go(isOpen ? REST : 'opened');
  };
  const given = { words, index, choose: STILL, search: { q: null, wake: STILL, type: STILL }, one: chosen && data.one(chosen), openAll: toggle, every };
  return (
    <div className={`every-subject every-subject--glass ${SearchRise.root} ${TagsBeads.root}`} data-part="find" ref={whole}>
      <SearchRise {...given} places={[]} field={field} hold={STILL} begin={STILL} close={STILL} carry={(word, layer) => carryWord(word, () => whole.current.querySelector(TagsBeads.lit), layer)} />
      <TagsBeads {...given} everySaid standing={words.first.map((key) => subject(data.one(key)))} everything={{ link: { onClick: (e) => (e.preventDefault(), go(REST)) } }} />
    </div>
  );
}

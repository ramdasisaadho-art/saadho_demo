import { PenIcon } from '#components/icons/PenIcon.jsx';
import './list-to-finds.css';

const HOW_MANY = 9;

/** Pale shapes for the films, golden ones for what is found: what is looked at is how the one gives way to the other. */
const Films = ({ kind }) => (
  <ul className={`list-to-finds__films list-to-finds__films--${kind}`}>
    {Array.from({ length: HOW_MANY }, (_, i) => (
      <li key={i}>
        <span className="list-to-finds__film" />
        <span className="list-to-finds__line" />
        <span className="list-to-finds__line" />
      </li>
    ))}
  </ul>
);

/**
 * A page of films under the header, and what a search finds in its place, three ways. `downward` is the one the talks
 * have (src/sections/Talks/ListOrFound.jsx, useFindsPlace.js); this is the drawing it was chosen by.
 */
const drawn = (way) => ({ go, finds }) => (
  <div className="list-to-finds" data-way={way} data-finds={finds || undefined}>
    <button type="button" className="list-to-finds__bar t-body-s" aria-label="Search" onClick={() => go(finds ? 'list' : 'finds')}>
      <PenIcon name="search" /> {finds ? 'bhakti' : ''}
    </button>
    <div className="list-to-finds__place">
      <Films kind="list" />
      <div className="list-to-finds__sheet"><Films kind="found" /></div>
    </div>
  </div>
);

export default {
  part: ['talks/change'],
  tab: 'The movement',
  names: { downward: 'Fades, row after row', light: 'Fades, all at once', sheet: 'A paper unrolls over it' },
  notes: {
    downward: 'The videos fade one row after another, from the top down, and what was found comes the same way. Watch the last row: it waits for the first.',
    light: 'All of them fade together, and all that was found comes together. The quickest and the plainest; for a moment the page is empty.',
    sheet: 'What was found is on a paper that is rolled down over the videos. Watch its lower edge: the page is never empty, but it is the most to look at.',
  },
  uses: { downward: '/talks' },
  plays: ['list', 'finds'],
  tile: { at: 0.45 },
  on: ['paper'],
  states: { list: {}, finds: { finds: true } },
  ways: [['list', 'finds'], ['finds', 'list']],
  wide: true,
  versions: { light: drawn('light'), downward: drawn('downward'), sheet: drawn('sheet') },
};

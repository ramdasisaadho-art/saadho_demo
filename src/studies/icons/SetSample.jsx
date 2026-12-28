import { SIGNS } from '#components/icons/iconSet.js';
import { SetIcon } from './SetIcon.jsx';
import { SetPart } from './SetPart.jsx';
import { missingIn } from './sets.js';
import './set-sample.css';

/** Some of a set's icons (sets.js), beside each other: one sees the whole hand before choosing it. Of one that draws only some, those. */
const SAMPLE = ['search', 'play', 'theater', 'share', 'save', 'question', 'forward', 'close'];

/** They show the set in the panel; what it has yet to draw is said there too. */
export function SetSample({ set }) {
  const missing = missingIn(set);
  return (
    <>
      <span className="set-sample" aria-hidden="true">
        {(set.isPartial ? Object.keys(set.drawings) : SAMPLE).map((name) => (name in SIGNS ? <SetPart key={name} set={set} name={name} /> : <SetIcon key={name} set={set} name={name} />))}
      </span>
      {missing.length > 0 && <span className="set-sample__lacks">Not whole yet. It lacks: {missing.join(', ')}.</span>}
    </>
  );
}

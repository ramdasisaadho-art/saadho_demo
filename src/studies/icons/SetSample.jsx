import { SetIcon } from './SetIcon.jsx';
import { missingIn, ownOf } from './sets.js';
import './set-sample.css';

/** Some of a set's icons (sets.js), beside each other: one sees the whole hand before choosing it. */
const SAMPLE = ['search', 'play', 'theater', 'share', 'save', 'question', 'forward', 'close'];

/** They show the set in the panel; what it has yet to draw, or draws alone, is said there too. */
export function SetSample({ set }) {
  const missing = missingIn(set);
  return (
    <>
      <span className="set-sample" aria-hidden="true">
        {SAMPLE.map((name) => <SetIcon key={name} set={set} name={name} />)}
      </span>
      {set.isPartial && <span className="set-sample__part">Its own: {ownOf(set).join(', ')}. The rest is the site’s.</span>}
      {missing.length > 0 && <span className="set-sample__lacks">Not whole yet. It lacks: {missing.join(', ')}.</span>}
    </>
  );
}

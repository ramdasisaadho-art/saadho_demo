import '#components/icons/brush-icons.css';
import { PARTS } from './sets.js';
import './set-part.css';

/** What a set draws as a component (sets.js, PARTS), by itself, as SetIcon shows a drawing. */
export function SetPart({ set, name, size = 20 }) {
  const Part = set.drawings[name];
  return (
    <span className="set-part" style={{ '--part': `${size}px` }}>
      <Part {...PARTS[name].props} />
    </span>
  );
}

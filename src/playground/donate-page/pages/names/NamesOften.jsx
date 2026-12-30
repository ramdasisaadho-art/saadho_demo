import { useId, useState } from 'react';
import { BrushLine } from '#components/icons/BrushLine.jsx';
import './names-often.css';

/** Once, or every month: two words over the button, the chosen one on the brush's line. What stands in brackets after a name (the monthly one's in our tradition) is told to a reader, and seen among the names below. */
export function NamesOften({ often }) {
  const id = useId();
  const [is, setIs] = useState('once');
  return (
    <div className="names-often" role="radiogroup">
      {Object.entries(often).map(([key, name]) => (
        <label key={key} className="names-often__one t-body-s">
          <input className="visually-hidden" type="radio" name={id} aria-label={name} checked={is === key} onChange={() => setIs(key)} />
          <span>
            {name.replace(/\s*\(.*\)$/, '')}
            <BrushLine />
          </span>
        </label>
      ))}
    </div>
  );
}

import { BrushLine } from '#components/icons/BrushLine.jsx';
import './apart-causes.css';

/**
 * What one can give to: small names beside each other, each in a few short lines, so that they stand in one row on a phone too. The one that is pressed
 * has the brush's line under it; pressed again, it is let go.
 * causes: [{ key, title }];  chosen: a key, or null;  label: what the choice is, read out
 */
export function ApartCauses({ causes, chosen, onChoose, label }) {
  return (
    <div className="apart-causes" role="group" aria-label={label}>
      {causes.map(({ key, title }) => (
        <button key={key} type="button" className="apart-causes__name t-statement-s" aria-pressed={key === chosen} onClick={() => onChoose(key === chosen ? null : key)}>
          <span className="apart-causes__word">{title}<BrushLine /></span>
        </button>
      ))}
    </div>
  );
}

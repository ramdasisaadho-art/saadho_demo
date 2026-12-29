import { Photo } from '#components/Photo.jsx';
import { cutOf } from './WalkFrame.jsx';
import './walk-causes.css';

/**
 * What the offering is for: a small photograph for each, a ring of clay round the chosen one. Radio buttons, so the arrow keys go through them.
 * causes: [{ key, name }];  photos: by key;  note: a line under them
 * smallRef: a ref that is given the small photographs, by key: on a low phone the page's own photograph grows from and to here
 */
export function WalkCauses({ id, label, note, causes, photos, chosen, onChoose, smallRef }) {
  return (
    <fieldset className="dana-walk-causes" data-rise>
      <legend className="dana-walk-causes__label t-meta t-strong">{label}</legend>
      <div className="dana-walk-causes__all">
        {causes.map(({ key, name }) => (
          <label key={key} className="dana-walk-cause t-meta">
            <input className="dana-walk-cause__input" type="radio" name={id} value={key} checked={chosen === key} onChange={() => onChoose(key)} />
            <span className="dana-walk-cause__place">
              <span ref={(el) => void (smallRef.current[key] = el)} className="dana-walk-cause__photo">
                <Photo photo={{ ...photos[key], alt: '' }} style={cutOf(photos[key])} eager />
              </span>
            </span>
            <span className="dana-walk-cause__name">{name}</span>
          </label>
        ))}
      </div>
      {note && <p className="dana-walk-causes__note t-meta" role="status">{note}</p>}
    </fieldset>
  );
}

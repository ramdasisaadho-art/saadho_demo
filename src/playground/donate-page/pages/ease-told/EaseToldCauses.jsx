import './ease-told-causes.css';

/**
 * What one can give to, on the line at the foot of the first screen, where the other pages have their facts: four names, and the brush's stroke under the
 * one that is chosen. Pressed, its photograph fills the window.
 * label: what they are, read aloud;  slides: words.js;  cause: the key of the one chosen, or null;  onCause(key): one is pressed
 */
export function EaseToldCauses({ label, slides, cause, onCause }) {
  return (
    <ul className="ease-told-causes" aria-label={label}>
      {slides.map(({ key, title }, i) => {
        // "Nitya Dāna, a Monthly Offering": the name, and what it is
        const [name, what] = title.split(/(?<=,) /);
        return (
          <li key={key} className="ease-told-cause" style={{ '--i': i }}>
            <button type="button" className="ease-told-cause__press" aria-pressed={key === cause} aria-controls="ease-told-says" onClick={() => onCause(key)}>
              <span className="ease-told-cause__name t-heading">
                {name}
                <span className="ease-told-cause__stroke" aria-hidden="true" />
              </span>{' '}
              {what && <span className="ease-told-cause__what t-meta">{what}</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

import './ease-fifth-causes.css';

/**
 * What one can give to: their names on a fine line at the foot of the lit photograph, under the words that say what they are. The one pressed is painted
 * over in gold, and its photograph comes into the light above it; pressed again, it goes.
 * label: what they are;  slides: words.js;  cause: the key of the one chosen, or null;  onCause(key): one is pressed
 */
export function EaseFifthCauses({ label, slides, cause, onCause }) {
  return (
    <div className="ease-fifth-causes">
      <p className="ease-fifth-causes__label t-label" id="ease-fifth-causes">{label}</p>
      <ul className="ease-fifth-causes__row" aria-labelledby="ease-fifth-causes">
        {slides.map(({ key, title }, i) => {
          // "Nitya Dāna, a Monthly Offering": the name, and what it is
          const [name, what] = title.split(/(?<=,) /);
          return (
            <li key={key} className="ease-fifth-cause" style={{ '--i': i }}>
              <button type="button" className="ease-fifth-cause__press" aria-pressed={key === cause} aria-controls="ease-fifth-told" onClick={() => onCause(key)}>
                <span className="ease-fifth-cause__name t-statement-s">{name} {what && <span className="ease-fifth-cause__what t-meta">{what}</span>}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

import { PenIcon } from '#components/icons/PenIcon.jsx';
import './ease-sixth-causes.css';

/**
 * What one can give to, on the line at the foot of the first screen, where the other pages have their facts: what they are, and their names, two and two,
 * each with the small sign of something that opens. Pressed, its photograph comes into the shade, and its name is gold.
 * label: what they are;  slides: words.js;  cause: the key of the one chosen, or null;  onCause(key): one is pressed
 */
export function EaseSixthCauses({ label, slides, cause, onCause }) {
  return (
    <div className="ease-sixth-causes">
      <p className="ease-sixth-causes__label t-label" id="ease-sixth-causes-label">{label}</p>
      <ul className="ease-sixth-causes__list" aria-labelledby="ease-sixth-causes-label">
        {slides.map(({ key, title }, i) => {
          // "Nitya Dāna, a Monthly Offering": the name, and what it is
          const [name, what] = title.split(/(?<=,) /);
          return (
            <li key={key} className="ease-sixth-cause" style={{ '--i': i }}>
              <button type="button" className="ease-sixth-cause__press" aria-pressed={key === cause} aria-controls="ease-sixth-told" onClick={() => onCause(key)}>
                <span className="ease-sixth-cause__name t-statement-s">{name} {what && <span className="ease-sixth-cause__what t-meta">{what}</span>}</span>
                <span className="ease-sixth-cause__sign"><PenIcon name="down" /></span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

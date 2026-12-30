import { SCENES } from './pictures.js';
import './ease-calm-causes.css';

/**
 * What one can give to, on the line at the foot of the first screen, where the other pages have their facts: a small picture and a name each. Pressed, its
 * photograph fills the window, and the line over it is painted in gold.
 * label: what they are, read aloud;  slides: words.js;  cause: the key of the one chosen, or null;  onCause(key): one is pressed
 */
export function EaseCalmCauses({ label, slides, cause, onCause }) {
  return (
    <ul className="ease-calm-causes" aria-label={label}>
      {slides.map(({ key, title }, i) => {
        // "Nitya Dāna, a Monthly Offering": the name, and what it is
        const [name, what] = title.split(/(?<=,) /);
        return (
          <li key={key} className="ease-calm-cause" style={{ '--i': i }}>
            <button type="button" className="ease-calm-cause__press" aria-pressed={key === cause} aria-controls="ease-calm-told" onClick={() => onCause(key)}>
              <span className="ease-calm-cause__view" data-scene={key}>
                <img className="ease-calm-cause__picture" src={SCENES[key].src} alt="" />
              </span>
              <span className="ease-calm-cause__name t-statement-s">{name} {what && <span className="ease-calm-cause__what t-meta">{what}</span>}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

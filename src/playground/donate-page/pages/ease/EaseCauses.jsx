import { SCENES } from './pictures.js';
import './ease-causes.css';

/**
 * What one can give to, on the line at the foot of the first screen, where the other pages have their facts: a small picture and a name each. Pressed, its
 * photograph fills the window.
 * label: what they are, read aloud;  slides: words.js;  cause: the key of the one chosen, or null;  onCause(key): one is pressed
 */
export function EaseCauses({ label, slides, cause, onCause }) {
  return (
    <ul className="ease-causes" aria-label={label}>
      {slides.map(({ key, title }, i) => {
        // "Nitya Dāna, a Monthly Offering": the name, and what it is
        const [name, what] = title.split(/(?<=,) /);
        return (
          <li key={key} className="ease-cause" style={{ '--i': i }}>
            <button type="button" className="ease-cause__press" aria-pressed={key === cause} aria-controls="ease-told" onClick={() => onCause(key)}>
              <span className="ease-cause__view" data-scene={key}>
                <img className="ease-cause__picture" src={SCENES[key].src} alt="" />
              </span>
              <span className="ease-cause__name t-statement-s">
                {name} {what && <span className="ease-cause__what t-meta">{what}</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

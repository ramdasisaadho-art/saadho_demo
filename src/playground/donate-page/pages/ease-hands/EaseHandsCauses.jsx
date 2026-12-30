import { BrushLine } from '#components/icons/BrushLine.jsx';
import { SCENES } from './pictures.js';
import './ease-hands-causes.css';

/**
 * What one can give to: small upright photographs that stand on the line at the foot of the first screen, their names under it. The one chosen stands
 * taller, the brush goes over the line under it, and its photograph fills the window.
 * label: what they are, read aloud;  slides: words.js;  cause: the key of the one chosen, or null;  onCause(key): one is pressed
 */
export function EaseHandsCauses({ label, slides, cause, onCause }) {
  return (
    <ul className="ease-hands-causes" aria-label={label} data-one={cause ? '' : undefined}>
      {slides.map(({ key, title }, i) => {
        // "Nitya Dāna, a Monthly Offering": the name, and what it is
        const [name, what] = title.split(/(?<=,) /);
        return (
          <li key={key} className="ease-hands-cause" style={{ '--i': i }}>
            <button type="button" className="ease-hands-cause__press" aria-pressed={key === cause} aria-controls="ease-hands-told" onClick={() => onCause(key)}>
              <span className="ease-hands-cause__stand">
                <span className="ease-hands-cause__view" data-cut={key}>
                  <img className="ease-hands-cause__picture" src={SCENES[key].src} alt="" />
                </span>
                <BrushLine ink />
              </span>
              <span className="ease-hands-cause__name t-statement-s">
                {name} {what && <span className="ease-hands-cause__what t-meta">{what}</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

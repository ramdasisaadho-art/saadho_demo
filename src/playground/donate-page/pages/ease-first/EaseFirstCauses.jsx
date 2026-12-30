import { useHydrated } from '#lib/hooks.js';
import { PenIcon } from '#components/icons/PenIcon.jsx';
import { Facts } from '../../given/Facts.jsx';
import { SCENES } from './pictures.js';
import './ease-first-causes.css';

/**
 * What one can give to, as a list under the page's title: a small picture, a name, and the brush's sign that there is more. Pressed, its words unfold under
 * its name, its photograph fills the window, and the line over it is painted in gold; pressed again, they go.
 * label: what they are, read aloud;  slides: words.js;  cause: the key of the one chosen, or null;  onCause(key): one is pressed
 */
export function EaseFirstCauses({ label, slides, cause, onCause }) {
  // (with no script all of them are there to read: the first render shuts none)
  const hydrated = useHydrated();
  return (
    <ul className="ease-first-causes" aria-label={label} data-chosen={cause ? '' : undefined}>
      {slides.map(({ key, title, line, lineOr, last, facts }, i) => {
        // "Nitya Dāna, a Monthly Offering": the name, and what it is
        const [name, what] = title.split(/(?<=,) /);
        const isOn = key === cause;
        return (
          <li key={key} className="ease-first-cause" style={{ '--i': i }} data-on={isOn ? '' : undefined}>
            <button type="button" className="ease-first-cause__press" aria-expanded={isOn} aria-controls={`ease-first-told-${key}`} onClick={() => onCause(key)}>
              <span className="ease-first-cause__view" data-scene={key}>
                <img className="ease-first-cause__picture" src={SCENES[key].src} alt="" />
              </span>
              <span className="ease-first-cause__name t-statement-s">{name} {what && <span className="ease-first-cause__what t-meta">{what}</span>}</span>
              <PenIcon name="down" className="ease-first-cause__sign" />
            </button>
            <div className="ease-first-cause__told" id={`ease-first-told-${key}`} inert={hydrated && !isOn}>
              <div>
                <p className="t-lede">{line}</p>
                {lineOr && <p className="t-lede">{lineOr}</p>}
                {last && <p className="t-lede">{last}</p>}
                {facts && <Facts facts={facts} whole className="ease-first-cause__facts t-body-s" />}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

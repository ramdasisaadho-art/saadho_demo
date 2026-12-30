import { useEffect, useRef } from 'react';
import { ArrowIcon } from '#components/icons/BrushIcons.jsx';
import { Facts } from '../../given/Facts.jsx';
import './ease-fourth-causes.css';

/** So long a pointer rests on a name before its photograph comes: one that only passes over brings nothing, ms. */
const RESTS = 140;

/**
 * What one can give to: four large lines, one under the other. The one whose photograph is there is in full light, the others stand back. Pointing at one
 * (or coming to it by keyboard) brings its photograph; pressing it opens its words under its name, and pressing it again shuts them.
 * label: what they are, read aloud;  slides: words.js;  cause: the key of the one chosen, or null;  shown: the key of the one in the light
 * onCause(key): one is pressed;  onNear(key | null): one is pointed at, or none any more
 */
export function EaseFourthCauses({ label, slides, cause, shown, onCause, onNear }) {
  const waits = useRef(0);
  const near = (key) => {
    clearTimeout(waits.current);
    waits.current = setTimeout(() => onNear(key), key ? RESTS : 0);
  };
  useEffect(() => () => clearTimeout(waits.current), []);

  return (
    <ul className="ease-fourth-causes" aria-label={label} onPointerLeave={() => near(null)}>
      {slides.map(({ key, title, line, lineOr, last, facts }, i) => {
        // "Nitya Dāna, a Monthly Offering": the name, and what it is
        const [name, what] = title.split(/(?<=,) /);
        const isOpen = key === cause;
        return (
          <li key={key} className="ease-fourth-cause" style={{ '--i': i }} data-lit={key === shown ? '' : undefined} data-open={isOpen ? '' : undefined}>
            <button
              type="button"
              className="ease-fourth-cause__press"
              aria-expanded={isOpen}
              aria-controls={`ease-fourth-told-${key}`}
              onClick={() => onCause(key)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && near(key)}
              onFocus={(e) => e.target.matches(':focus-visible') && onNear(key)}
              onBlur={() => onNear(null)}
            >
              <span className="ease-fourth-cause__name t-title">{name}</span>
              {what && <span className="ease-fourth-cause__what t-meta">{what}</span>}
              <ArrowIcon className="ease-fourth-cause__arrow" />
            </button>
            <div className="ease-fourth-told" id={`ease-fourth-told-${key}`} inert={!isOpen}>
              <div>
                <p className="t-lede">{line}</p>
                {lineOr && <p className="t-lede">{lineOr}</p>}
                {last && <p className="t-lede">{last}</p>}
                {facts && <Facts facts={facts} whole className="ease-fourth-told__facts t-body-s" />}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

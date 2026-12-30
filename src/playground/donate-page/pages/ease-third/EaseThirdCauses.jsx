import './ease-third-causes.css';

/**
 * What one can give to, on the line at the foot of the first screen, where the other pages have their facts: what they are, and their names. Pressed, a
 * name is gold, the line over it is painted, and its photograph lies over the page's own.
 * label: what they are;  slides: words.js;  cause: the key of the one chosen, or null;  onCause(key): one is pressed
 */
export function EaseThirdCauses({ label, slides, cause, onCause }) {
  return (
    <div className="ease-third-causes">
      <p className="ease-third-causes__label t-label" id="ease-third-causes">{label}</p>
      <ul className="ease-third-causes__list" aria-labelledby="ease-third-causes">
        {slides.map(({ key, title }, i) => {
          // "Nitya Dāna, a Monthly Offering": the name, and what it is
          const [name, what] = title.split(/(?<=,) /);
          return (
            <li key={key} className="ease-third-cause" style={{ '--i': i }}>
              <button type="button" className="ease-third-cause__press" aria-pressed={key === cause} aria-controls="ease-third-told" onClick={() => onCause(key)}>
                <span className="ease-third-cause__name t-statement-s">{name} {what && <span className="ease-third-cause__what t-meta">{what}</span>}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

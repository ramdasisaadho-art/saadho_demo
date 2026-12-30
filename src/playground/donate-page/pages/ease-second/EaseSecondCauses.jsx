import './ease-second-causes.css';

/**
 * The names of what one can give to, each at the foot of its leaf (EaseSecondFirst.jsx). A name's button is as large as its leaf: pressed anywhere, the leaf
 * opens to its whole photograph, and the brush paints a line of gold over its name.
 * label: what they are, read aloud;  slides: words.js;  cause: the key of the one chosen, or null;  onCause(key): one is pressed
 */
export function EaseSecondCauses({ label, slides, cause, onCause }) {
  return (
    <ul className="ease-second-causes" aria-label={label}>
      {slides.map(({ key, title }, i) => {
        // "Nitya Dāna, a Monthly Offering": the name, and what it is
        const [name, what] = title.split(/(?<=,) /);
        return (
          <li key={key} className="ease-second-cause" style={{ '--i': i }}>
            <button type="button" className="ease-second-cause__press" aria-pressed={key === cause} aria-controls="ease-second-told" onClick={() => onCause(key)}>
              <span className="ease-second-cause__name t-statement-s">{name} {what && <span className="ease-second-cause__what t-meta">{what}</span>}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

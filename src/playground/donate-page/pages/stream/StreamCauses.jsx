import { cx } from '#lib/cx.js';
import { PICTURES } from './pictures.js';
import './stream-causes.css';

/**
 * What one can give to, on one fine line: a small picture and a name each. A press brings its photograph, its words and its button into the first
 * screen; another press on the same one takes them back. label: read out only;  chosen, onChoose(key): StreamFirst's
 */
export function StreamCauses({ label, slides, chosen, onChoose, className }) {
  return (
    <ul className={cx('stream-causes', className)} aria-label={label}>
      {slides.map(({ key, title }, i) => (
        <li key={key} style={{ '--i': i }}>
          <button type="button" className="stream-causes__one" aria-pressed={key === chosen} aria-controls="stream-says" onClick={() => onChoose(key)}>
            <Small {...PICTURES[key]} />
            <span className="stream-causes__name t-statement-s">{title}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** …the photograph a press brings, small. */
function Small({ photo, upright, small, smallTall = small }) {
  return (
    <picture className="stream-causes__small" style={{ '--small': small, '--small-tall': smallTall }}>
      {upright && <source media="(max-width: 860px)" srcSet={upright.src} />}
      <img src={photo.src} alt="" />
    </picture>
  );
}

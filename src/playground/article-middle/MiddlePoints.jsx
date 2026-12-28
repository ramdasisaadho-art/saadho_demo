import { cx } from '#lib/cx.js';
import './middle-points.css';

/** What it says, point by point. role: the type;  between: what stands before each */
export function MiddlePoints({ article: { points = [], lang }, opening: { isOpen, id }, role = 't-body-s', mark, className }) {
  return (
    <ul className={cx('middle__points', role, lang === 'hi' && 't-hindi', className)} id={id} lang={lang} inert={!isOpen}>
      {points.map((point, i) => (
        <li key={point} style={{ '--i': i }}>
          {mark?.(i)}
          <span>{point}</span>
        </li>
      ))}
    </ul>
  );
}

import { cx } from '#lib/cx.js';
import { Call } from '#sections/parts/Call.jsx';
import './words-low.css';

/**
 * The first screen's words as they were at first: one after another, low, at the left, with the shade they need. Given what FirstWords.jsx says
 */
export function WordsLow({ className, titleId, title, eyebrow, lede, cta }) {
  return (
    <div className={cx('words-low', className)}>
      <div className="container">
        {eyebrow && <p className="words-low__eyebrow t-label">{eyebrow}</p>}
        <h1 className="words-low__title t-display" id={titleId}>{title}</h1>
        <p className="words-low__line t-lede">{lede}</p>
        {cta && <Call cta={cta} />}
      </div>
    </div>
  );
}

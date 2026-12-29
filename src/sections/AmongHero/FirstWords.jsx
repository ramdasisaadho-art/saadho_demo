import { cx } from '#lib/cx.js';
import { Call } from '#sections/parts/Call.jsx';
import './first-words.css';

/**
 * The words of the first screen, over its photograph: low, at the left, with the shade they need.
 * className: what lays them over the photograph, and lets them go as one scrolls (among-hero.css);  titleId: the title's, which names the section
 * title, eyebrow, lede, cta: AmongHero's own
 */
export function FirstWords({ className, titleId, title, eyebrow, lede, cta }) {
  return (
    <div className={cx('first-words', className)}>
      <div className="container">
        {eyebrow && <p className="first-words__eyebrow t-label">{eyebrow}</p>}
        <h1 className="first-words__title t-display" id={titleId}>{title}</h1>
        <p className="first-words__line t-lede">{lede}</p>
        {cta && <Call cta={cta} />}
      </div>
    </div>
  );
}

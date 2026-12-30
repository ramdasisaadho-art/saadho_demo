import { cx } from '#lib/cx.js';
import { Call } from '#sections/parts/Call.jsx';
import './first-words.css';

/**
 * The words of the first screen, over its photograph, in two places: the title at the height of a face, its first word very large and the rest in gold
 * under its end; what it is about, and the button, at the foot. The large word settles in one breath, and the rest comes after it.
 * Over the title, a touch of gold and the small name, with the same word in Hindi beside it where the page gives it.
 * className: what lays them over the photograph, and lets them go as one scrolls (among-hero.css);  titleId: the title's, which names the section
 * title, eyebrow, eyebrowHindi, lede, cta: AmongHero's own
 */
export function FirstWords({ className, titleId, title, eyebrow, eyebrowHindi, lede, cta }) {
  const [name, ...rest] = title.split(' ');
  return (
    <div className={cx('first-words', className)}>
      <div className="container first-words__in">
        <div className="first-words__head">
          {eyebrow && (
            <p className="first-words__small t-label">
              {eyebrow} {eyebrowHindi && <span className="first-words__hindi" lang="hi">{eyebrowHindi}</span>}
            </p>
          )}
          <h1 className="first-words__title" id={titleId}>
            <span className="first-words__name t-display">{name}</span>{' '}
            <span className="first-words__rest t-title">{rest.join(' ')}</span>
          </h1>
        </div>
        <div className="first-words__foot">
          <p className="first-words__line t-lede">{lede}</p>
          {cta && <Call cta={cta} />}
        </div>
      </div>
    </div>
  );
}

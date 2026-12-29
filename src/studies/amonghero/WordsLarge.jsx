import { cx } from '#lib/cx.js';
import { Call } from '#sections/parts/Call.jsx';
import './words-large.css';

/**
 * The first screen's words in two places: the title at the height of her eyes, its first word very large and the rest in gold under its end; what it is
 * about, and the button, at the foot. The large word settles in one breath, and the rest comes after it.
 * Over the title, a touch of gold, the small name, and the same word in Hindi beside it. Given what FirstWords.jsx says, and
 * hindi: the small name in Hindi. Once this is picked, the page's own words have it
 */
export function WordsLarge({ className, titleId, title, eyebrow, lede, cta, hindi = 'सेवा' }) {
  const [name, ...rest] = title.split(' ');
  return (
    <div className={cx('words-large', className)}>
      <div className="container words-large__in">
        <div className="words-large__head">
          {eyebrow && (
            <p className="words-large__small t-label">
              {eyebrow} {hindi && <span className="words-large__hindi" lang="hi">{hindi}</span>}
            </p>
          )}
          <h1 className="words-large__title" id={titleId}>
            <span className="words-large__name t-display">{name}</span>{' '}
            <span className="words-large__rest t-title">{rest.join(' ')}</span>
          </h1>
        </div>
        <div className="words-large__foot">
          <p className="words-large__line t-lede">{lede}</p>
          {cta && <Call cta={cta} />}
        </div>
      </div>
    </div>
  );
}

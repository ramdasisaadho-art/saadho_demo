import { Fragment } from 'react';
import { cx } from '#lib/cx.js';
import { Call } from '#sections/parts/Call.jsx';
import './words-gold.css';

/**
 * The first screen's words as a programme's page has them (Hero/PageHero.jsx): the title in two lines, a line in gold under it, a quieter one, the
 * button. They stand beside her face, where the photograph is calm, and come into focus one after another.
 * The line in gold is the lede's first sentence; there is no small name over the title. Given what FirstWords.jsx says
 */
export function WordsGold({ className, titleId, title, lede, cta }) {
  const [, first, rest] = lede.match(/^(.+?[.!?])\s+(.+)$/s) ?? [lede, lede];
  return (
    <div className={cx('words-gold', className)}>
      <div className="container">
        <h1 className="words-gold__title t-display" id={titleId}>
          {title.split(' ').map((word, i) => (
            <Fragment key={i}>
              {i > 0 && ' '}
              <span className="words-gold__word" style={{ '--i': i }}>{word}</span>
            </Fragment>
          ))}
        </h1>
        <p className="words-gold__first t-statement-m">{first}</p>
        {rest && <p className="words-gold__rest t-body-l">{rest}</p>}
        {cta && <div className="words-gold__call"><Call cta={cta} /></div>}
      </div>
    </div>
  );
}

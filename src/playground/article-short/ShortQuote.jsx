import { cx } from '#lib/cx.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { QuoteIcon } from '#components/icons/QuoteIcon.jsx';
import { ShortText } from './ShortCard.jsx';
import { aroundIn, shortOf } from './shortWords.js';
import './short-quote.css';

/** One sentence of Gurudev's, large, and signed. */
export function ShortQuote({ article, opening, className }) {
  return (
    <ShortText article={article} opening={opening} className={cx('short-quote', className)}>
      <QuoteIcon className="short-quote__mark" />
      <blockquote className="short-quote__says short__part t-statement-m" style={{ '--i': 1 }}>{shortOf(article).quote}</blockquote>
      <Ornament name="rule-s" drawn={opening.isOpen} className="short-quote__line" />
      <p className="short-quote__by short__part t-label" style={{ '--i': 4 }}>{aroundIn(article.lang).by}</p>
    </ShortText>
  );
}

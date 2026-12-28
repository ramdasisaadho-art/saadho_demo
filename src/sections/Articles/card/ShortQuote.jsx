import { cx } from '#lib/cx.js';
import { Quotation } from '#components/Quotation.jsx';
import { ShortText } from './ShortText.jsx';
import './short-quote.css';

/** One sentence of Gurudev's, large, and signed. */
export function ShortQuote({ article, opening, words, className }) {
  return (
    <ShortText article={article} opening={opening} className={cx('short-quote', className)}>
      <Quotation name={words.by} drawn={opening.isOpen}>{article.short.quote}</Quotation>
    </ShortText>
  );
}

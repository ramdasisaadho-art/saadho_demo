import { cx } from '#lib/cx.js';
import './quote-margin.css';

/** A quotation that begins in the margin, large and in clay, with nothing drawn: the only words that go over both. What it is given: ../ArticlePart.jsx. */
export function QuoteMargin({ name, className, children }) {
  return (
    <figure className={cx('quote-margin', className)}>
      <blockquote className="quote-margin__says t-statement-l">{children}</blockquote>
      {name && <figcaption className="quote-margin__by t-meta">{name}</figcaption>}
    </figure>
  );
}

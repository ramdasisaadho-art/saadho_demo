import { cx } from '#lib/cx.js';
import './quote-set-in.css';

/** A quotation as a small book has it: in the text's own size, set in from both edges, in clay. The one an article opens with is its motto, small and at the right. */
export function QuoteSetIn({ name, className, children }) {
  return (
    <figure className={cx('quote-set-in', className)}>
      <blockquote className="quote-set-in__says">{children}</blockquote>
      {name && <figcaption className="quote-set-in__by">{name}</figcaption>}
    </figure>
  );
}

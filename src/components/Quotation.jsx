import { cx } from '#lib/cx.js';
import { Ornament } from '#components/icons/Ornament.jsx';
import { QuoteIcon } from '#components/icons/QuoteIcon.jsx';
import './quotation.css';

/**
 * A sentence set apart from what is told round it, in an article and in what its card says in short: under a drawn quotation mark, over
 * a stroke of the brush, and signed.
 * children: the words, without quotation marks of their own;  name: whose they are, or nothing where nobody is named
 * drawn:    left out, it stands there; true / false lets it come: the mark is put down, the words come, the brush signs them
 */
export function Quotation({ name, drawn, className, children }) {
  return (
    <figure className={cx('quotation', drawn !== undefined && 'quotation--comes', drawn && 'is-here', className)}>
      <QuoteIcon className="quotation__mark" />
      <blockquote className="quotation__says t-statement-m">{children}</blockquote>
      <Ornament name="rule-s" drawn={drawn} className="quotation__line" />
      {name && <figcaption className="quotation__by t-label">{name}</figcaption>}
    </figure>
  );
}

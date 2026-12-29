import { Ornament } from '#components/icons/Ornament.jsx';
import { cx } from '#lib/cx.js';
import { BrushQuote } from '../../icons/BrushQuote.jsx';
import './quote-folio.css';

/** The same two brush marks in the margin of an essay or in the middle of a quiet page. */
function Passage({ name, className, children, centred }) {
  return (
    <figure className={cx('passage', centred ? 'passage--petal' : 'passage--folio', className)}>
      <div className="passage__mark" aria-hidden="true">
        {centred && <Ornament name="rule-left" className="passage__wing" />}
        <BrushQuote className="passage__commas" />
        {centred ? (
          <Ornament name="rule-right" className="passage__wing" />
        ) : (
          <span className="passage__stem"><Ornament name="rule-right" stretch="down" /></span>
        )}
      </div>
      <blockquote className="passage__words t-statement-m">{children}</blockquote>
      {name && <figcaption className="passage__source t-meta">{name}</figcaption>}
    </figure>
  );
}

export const QuoteFolio = (props) => <Passage {...props} />;
export const QuotePetal = (props) => <Passage {...props} centred />;

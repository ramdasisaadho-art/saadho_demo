import { Painted } from '#components/articles/ink/Painted.jsx';
import { ShapedSign } from './ink/ShapedSign.jsx';
import { ShapedStroke } from './ink/ShapedStroke.jsx';
import { drop, leaf, waist } from './ink/shapes.js';
import './quote-shape.css';

/** The words on one solid white stroke that has a shape of its own, and a mark in clay by the same hand. */
const quoteOn = (name, shape, sign) => (props) => (
  <Painted
    {...props}
    className={`quote-shape quote-shape--${name} ${props.className}`}
    size="t-statement-l"
    strokes={(isHere) => (
      <>
        <ShapedStroke shape={shape} className="quote-shape__paint" />
        <ShapedSign kind={sign} drawn={isHere} waits={850} className="quote-shape__sign" />
      </>
    )}
  />
);

/** Heavy at both ends and slender between them. */
export const QuoteWaist = quoteOn('waist', waist, 'heavy');

/** Thin as it begins, broad as it ends, and away in a point. */
export const QuoteLeaf = quoteOn('leaf', leaf, 'slender');

/** Round and heavy, with the words in its middle. */
export const QuoteDrop = quoteOn('drop', drop, 'round');

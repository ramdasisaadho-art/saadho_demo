import { Painted } from '#components/articles/ink/Painted.jsx';
import { GreatMark } from './GreatMark.jsx';
import { CALM, FULL, LARGE, SLENDER, SWUNG, TURNED } from './touches.js';
import './quote-marks.css';

/* The sisters of QuoteMark.jsx: a very large, pale quotation mark behind the first words, each painted in another way */

const quoteUnder = (name, marks) => (props) => (
  <Painted {...props} className={`quote-marks quote-marks--${name} ${props.className}`} size="t-statement-l" strokes={marks} />
);

/** One single drop, very large. */
export const QuoteMarkOne = quoteUnder('one', <GreatMark touches={[SWUNG]} />);

/** Two quiet drops, solid, in the margin. */
export const QuoteMarkEdge = quoteUnder('edge', <GreatMark touches={CALM} step={100} />);

/** One that opens, and at the end one that closes. */
export const QuoteMarkBoth = quoteUnder('both', (
  <>
    <GreatMark touches={FULL} step={98} />
    <GreatMark touches={FULL} step={98} isClosing />
  </>
));

/** Two slender strokes in gold. */
export const QuoteMarkGold = quoteUnder('gold', <GreatMark touches={SLENDER} step={66} />);

/** Two drops in white, so large that all the words lie on them. */
export const QuoteMarkWhite = quoteUnder('white', <GreatMark touches={LARGE} step={98} />);

/** One turn of the brush: a drop whose tail goes over the first words as a wave does. */
export const QuoteMarkTurn = quoteUnder('turn', <GreatMark touches={[TURNED]} way="right" />);

import { Painted } from '#components/ink/Painted.jsx';
import { island } from '#lib/island.jsx';
import { GreatMark } from '../ink/GreatMark.jsx';
import { between, painted } from '../ink/touch.js';
import './quote-mark-edge.css';

/** One drop: plump and quiet, solid to its tip. */
const calm = between(
  [[78, 118], [[60, 140], [2, 134], [2, 84]], [[2, 40], [40, 12], [92, 1]]],
  [[78, 118], [[96, 98], [94, 74], [76, 62]], [[60, 51], [62, 26], [92, 1]]],
);
const TWO = [1, 2].map((seed) => painted(96, 134, { ...calm, seed, parts: 1 }));

/** A very large, pale quotation mark in the margin: two drops of a full brush, and only the second's foot reaches under the words. */
export const QuoteMarkEdge = ({ className, ...props }) => (
  <Painted {...props} className={`quote-mark-edge ${className}`} size="t-statement-l" strokes={<GreatMark touches={TWO} step={100} />} />
);

export default island(QuoteMarkEdge);

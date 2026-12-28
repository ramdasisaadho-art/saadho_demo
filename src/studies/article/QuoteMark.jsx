import { Painted } from '#components/articles/ink/Painted.jsx';
import { Sign } from './ink/Sign.jsx';
import './quote-mark.css';

/** A very large quotation mark in dry brush, pale, behind the first words. */
export function QuoteMark(props) {
  return <Painted {...props} className={`quote-mark ${props.className}`} size="t-statement-l" strokes={<Sign className="quote-mark__sign" />} />;
}

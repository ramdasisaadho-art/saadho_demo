import { BigStroke } from './ink/BigStroke.jsx';
import { BrushSign } from './ink/BrushSign.jsx';
import { Painted } from './ink/Painted.jsx';
import './quote-stroke.css';

/** How the brush is held (ink/bigBrush.js). */
const FULL = { full: 0.9, lifts: 0.25 };
const FLYING = { full: 0.56, wet: 0.6, lifts: 0.4 };
const SLANTING = { full: 0.82, wet: 0.85, rises: 0.17, bends: 0.08, lifts: 0.35 };

/** The words on one white stroke of a very large brush, from left to right, and a mark in clay at its beginning, half on the paint. */
const quoteOn = (name, brush) => (props) => (
  <Painted
    {...props}
    className={`quote-stroke quote-stroke--${name} ${props.className}`}
    size="t-statement-l"
    strokes={(isHere) => (
      <>
        <BigStroke brush={brush} className="quote-stroke__paint" />
        <BrushSign drawn={isHere} waits={850} className="quote-stroke__sign" />
      </>
    )}
  />
);

/** The brush is full, and runs dry only behind the words. */
export const QuoteFull = quoteOn('full', FULL);

/** It has less on it: from the middle on the paper shows between its hairs, in long fine streaks. */
export const QuoteFlying = quoteOn('flying', FLYING);

/** The arm swings: it rises to the right, in a slight bend. */
export const QuoteSlanting = quoteOn('slanting', SLANTING);

import { useLayoutEffect, useRef, useState } from 'react';
import { cx } from '#lib/cx.js';
import { BigStroke, nthOf } from './ink/BigStroke.jsx';
import { BrushSign } from './ink/BrushSign.jsx';
import { Painted } from './ink/Painted.jsx';
import './quote-stroke.css';

/** How the brush is held (ink/bigBrush.js). */
const FULL = { full: 0.9, lifts: 0.25 };
const FLYING = { full: 0.56, wet: 0.6, lifts: 0.4 };
const SLANTING = { full: 0.82, wet: 0.85, rises: 0.17, bends: 0.08, lifts: 0.35 };
const SOLID = { ...FULL, full: 1, solid: true };
/* A right hand that draws to the left leans the other way, and sinks a little */
const SOLID_LEFT = { full: 1, lifts: 0.32, solid: true, leans: -1, rises: -0.04, bends: 0.03, seed: 64 };

/**
 * The words on one white stroke of a very large brush, and a mark in clay where they begin, half on the paint.
 * look: what it is called in quote-stroke.css, if it has something of its own there;  brush, way: BigStroke's
 */
function Stroke({ look, brush, way = 'right', className, ...props }) {
  return (
    <Painted
      {...props}
      className={cx('quote-stroke', look && `quote-stroke--${look}`, className)}
      size="t-statement-l"
      strokes={(isHere) => (
        <>
          <BigStroke brush={brush} way={way} className="quote-stroke__paint" />
          <BrushSign drawn={isHere} waits={850} isSolid={brush.solid} className="quote-stroke__sign" />
        </>
      )}
    />
  );
}

/** The brush is full of paint: closed and even under all the words, and only behind them do its hairs part. */
export const QuoteSolid = (props) => <Stroke {...props} look="solid" brush={SOLID} />;

/** The same brush, drawn from right to left: it is set down behind the last words, and leaves the paper before the first. */
export const QuoteSolidLeft = (props) => <Stroke {...props} look="left" way="left" brush={SOLID_LEFT} />;

/** One to the right, the next to the left, as a hand goes there and back down the page. */
export function QuoteSolidAlternating(props) {
  const place = useRef(null);
  const [isBack, setBack] = useState(false);
  useLayoutEffect(() => setBack(nthOf(place.current.firstChild) % 2 === 1), []);
  const Quote = isBack ? QuoteSolidLeft : QuoteSolid;
  return <div ref={place}><Quote {...props} /></div>;
}

/** The brush is full, and runs dry only behind the words. */
export const QuoteFull = (props) => <Stroke {...props} brush={FULL} />;

/** It has less on it: from the middle on the paper shows between its hairs, in long fine streaks. */
export const QuoteFlying = (props) => <Stroke {...props} look="flying" brush={FLYING} />;

/** The arm swings: it rises to the right, in a slight bend. */
export const QuoteSlanting = (props) => <Stroke {...props} look="slanting" brush={SLANTING} />;

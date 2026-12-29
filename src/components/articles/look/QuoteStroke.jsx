import { useLayoutEffect, useRef, useState } from 'react';
import { BrushSign } from '#components/ink/BrushSign.jsx';
import { Painted } from '#components/ink/Painted.jsx';
import { cx } from '#lib/cx.js';
import { island } from '#lib/island.jsx';
import { BigStroke, nthOf } from '../ink/BigStroke.jsx';
import './quote-stroke.css';
import './quote-ways.css';

/** How the brush is held (ink/bigBrush.js). */
const FULL = { full: 0.9, lifts: 0.25 };
const FLYING = { full: 0.56, wet: 0.6, lifts: 0.4 };
const SLANTING = { full: 0.82, wet: 0.85, rises: 0.17, bends: 0.08, lifts: 0.35 };
/* The solid ones: even under all the words */
const SOLID = { full: 0.95, lifts: 0.25, solid: true };
/* A right hand that draws to the left leans the other way, and sinks a little. (Every line begins where it runs dry: it is full until there) */
const LEFT = { ...SOLID, full: 1.01, way: { back: true }, lifts: 0.3, leans: -1, rises: -0.04, bends: 0.03, seed: 64 };
const DOWN = { way: { down: true, bow: 0.02 }, lifts: 0.12, solid: true };
const RISING = { way: { rises: 0.22 }, lifts: 0.2, solid: true };
const BOW = { way: { bow: 0.075, rises: 0.03 }, lifts: 0.2, solid: true };

/**
 * The words on one white stroke of a very large brush, and a mark in clay where they begin, half on the paint.
 * look: what it is called in quote-stroke.css and quote-ways.css, if it has something of its own there;  brush: BigStroke's
 */
function Stroke({ look, brush, className, ...props }) {
  return (
    <Painted
      {...props}
      className={cx('quote-stroke', look && `quote-stroke--${look}`, className)}
      size="t-statement-l"
      strokes={(isHere) => (
        <>
          <BigStroke brush={brush} className="quote-stroke__paint" />
          <BrushSign drawn={isHere} waits={850} isSolid={brush.solid} className="quote-stroke__sign" />
        </>
      )}
    />
  );
}

/** The brush is full of paint: closed and even under all the words, and only behind them do its hairs part. */
export const QuoteSolid = (props) => <Stroke {...props} look="solid" brush={SOLID} />;

/** The same brush, drawn from right to left: it is set down behind the last words, and leaves the paper before the first. */
export const QuoteSolidLeft = (props) => <Stroke {...props} look="left" brush={LEFT} />;

/** A very broad brush pulled down the page: set down round over the words, dry under them. */
export const QuoteDown = (props) => <Stroke {...props} look="down" brush={DOWN} />;

/** From the lower left up to the right, as steeply as a hand goes up. */
export const QuoteRising = (props) => <Stroke {...props} look="rising" brush={RISING} />;

/** One wide, calm bow, as the arm swings from the shoulder. */
export const QuoteBow = (props) => <Stroke {...props} look="bow" brush={BOW} />;

/** One design after the other, down the quotations of a page. nth: which of them it is, from 0, where that is known as the page is built */
function inTurn(designs) {
  return function QuoteInTurn({ nth: own = 0, ...props }) {
    const place = useRef(null);
    const [nth, setNth] = useState(own);
    useLayoutEffect(() => setNth(nthOf(place.current.firstChild)), []);
    const Quote = designs[nth % designs.length];
    return <div ref={place}><Quote {...props} /></div>;
  };
}

/** To the right, in a bow, to the left, rising: no two that follow one another go the same way. */
export const QuoteEveryWay = inTurn([QuoteSolid, QuoteBow, QuoteSolidLeft, QuoteRising]);

/** One to the right, the next to the left, as a hand goes there and back down the page. */
export const QuoteSolidAlternating = inTurn([QuoteSolid, QuoteSolidLeft]);

/** The brush is full, and runs dry only behind the words. */
export const QuoteFull = (props) => <Stroke {...props} brush={FULL} />;

/** It has less on it: from the middle on the paper shows between its hairs, in long fine streaks. */
export const QuoteFlying = (props) => <Stroke {...props} look="flying" brush={FLYING} />;

/** The arm swings: it rises to the right, in a slight bend. */
export const QuoteSlanting = (props) => <Stroke {...props} look="slanting" brush={SLANTING} />;

/** All of them, by the names an article's look has for them (parts.js). */
export const QUOTES = {
  'every-way': QuoteEveryWay,
  solid: QuoteSolid,
  'solid-left': QuoteSolidLeft,
  'solid-alternating': QuoteSolidAlternating,
  full: QuoteFull,
  flying: QuoteFlying,
  slanting: QuoteSlanting,
  down: QuoteDown,
  rising: QuoteRising,
  bow: QuoteBow,
};

/** One of them on an article's page (ArticleQuote.astro). design: its name */
function QuoteStroke({ design, ...props }) {
  const Quote = QUOTES[design];
  return <Quote {...props} />;
}

export default island(QuoteStroke);

import { BrushSign } from '#components/ink/BrushSign.jsx';
import { Ink } from '#components/ink/Ink.jsx';
import { Painted } from '#components/ink/Painted.jsx';
import { cx } from '#lib/cx.js';
import { island } from '#lib/island.jsx';
import './quote-painting.css';

/**
 * A quotation on watercolour, in an article or a section: the same words, credit and measure, whatever is painted.
 * look: its name in the sheet;  strokes, name, size: Painted's
 */
export function QuotePainting({ className, look, size = 't-statement-l', ...props }) {
  return <Painted {...props} className={cx('quote-painting', `quote-painting--${look}`, className)} size={size} />;
}

/** One pass of a broad brush that dries on its way (ink/brush.js). */
export const drying = (width, height) => ({
  line: (s) => [width * s, height * (0.51 + 0.035 * Math.cos(s * 4))],
  length: width,
  breadth: (s) => height * (0.86 + 0.06 * Math.sin(s * 5) - 0.09 * s),
  dries: 0.72,
  hair: 2.8,
  nose: Math.min(0.36, 42 / height),
  ragged: 14,
});

/** A light pass of ochre under the words, a shorter, wetter one in clay at its foot, and the quotation mark on its upper edge. */
export const QuoteSaffron = (props) => (
  <QuotePainting
    {...props}
    look="saffron"
    strokes={(isHere) => (
      <>
        <Ink className="quote-painting__ochre" draw={drying} seed={11} gold={[[0.8, 1], [0.06, 0.76]]} />
        <Ink className="quote-painting__tail" draw={drying} seed={21} />
        <BrushSign className="quote-painting__mark" drawn={isHere} isSolid />
      </>
    )}
  />
);

export default island(QuoteSaffron);

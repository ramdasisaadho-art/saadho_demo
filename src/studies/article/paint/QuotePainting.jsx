import { Painted } from '#components/articles/ink/Painted.jsx';
import { BrushSign } from '#components/articles/ink/BrushSign.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Ink } from '#components/ink/Ink.jsx';
import { cx } from '#lib/cx.js';
import { sweep } from '../QuoteNight.jsx';
import { BetweenMoon } from '../signs/BetweenMoon.jsx';
import './quote-painting.css';

/** Keep the same words, credit and reading measure as the brush changes. */
function Painting({ className, look, strokes, ...props }) {
  return <Painted {...props} className={cx('quote-painting', 'quote-painting--' + look, className)} size="t-statement-l" strokes={strokes} />;
}

/** The mountain layer comes from the valley in the talk reader. Let the
 * words determine where the sun rises, even after a long quotation. */
export function QuoteMist(props) {
  return (
    <Painting {...props} look="mist" strokes={(here) => (
      <>
        <span className="quote-painting__dawn" aria-hidden="true">
          <Ornament name="dot" className="quote-painting__sun" />
        </span>
        <BrushSign className="quote-painting__mark" drawn={here} />
      </>
    )} />
  );
}

// A light pass below the words and a shorter, wetter one at the foot.
const dry = (width, height) => ({
  line: (s) => [width * s, height * (.51 + .035 * Math.cos(s * 4))],
  length: width,
  breadth: (s) => height * (.86 + .06 * Math.sin(s * 5) - .09 * s),
  dries: .72,
  hair: 2.8,
  nose: Math.min(.36, 42 / height),
  ragged: 14,
});

export function QuoteSaffron(props) {
  return (
    <Painting {...props} look="saffron" strokes={(here) => (
      <>
        <Ink className="quote-painting__ochre" draw={dry} seed={11} gold={[[.8, 1], [.06, .76]]} />
        <Ink className="quote-painting__tail" draw={dry} seed={21} />
        <BrushSign className="quote-painting__mark" drawn={here} isSolid />
      </>
    )} />
  );
}

/** The night brush, wide enough to carry a passage in cream. */
export function QuoteIndigo(props) {
  return (
    <Painting {...props} look="indigo" strokes={(here) => (
      <>
        <Ink className="quote-painting__blue" draw={sweep} seed={17} gold={[[.87, .99], [.57, 1]]} />
        <Ink className="quote-painting__edge" draw={dry} seed={9} />
        <span className="quote-painting__moon" aria-hidden="true"><BetweenMoon drawn={here} nth={0} /></span>
      </>
    )} />
  );
}

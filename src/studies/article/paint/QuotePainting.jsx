import { BrushSign } from '#components/articles/ink/BrushSign.jsx';
import { QuotePainting, drying } from '#components/articles/look/QuotePainting.jsx';
import { Ornament } from '#components/icons/Ornament.jsx';
import { Ink } from '#components/ink/Ink.jsx';
import { sweep } from '../QuoteNight.jsx';
import { BetweenMoon } from '../signs/BetweenMoon.jsx';
import './quote-painting.css';

/** The mountain layer comes from the valley in the talk reader. Let the
 * words determine where the sun rises, even after a long quotation. */
export function QuoteMist(props) {
  return (
    <QuotePainting {...props} look="mist" strokes={(here) => (
      <>
        <span className="quote-painting__dawn" aria-hidden="true">
          <Ornament name="dot" className="quote-painting__sun" />
        </span>
        <BrushSign className="quote-painting__mark" drawn={here} />
      </>
    )} />
  );
}

/** The night brush, wide enough to carry a passage in cream. */
export function QuoteIndigo(props) {
  return (
    <QuotePainting {...props} look="indigo" strokes={(here) => (
      <>
        <Ink className="quote-painting__blue" draw={sweep} seed={17} gold={[[.87, .99], [.57, 1]]} />
        <Ink className="quote-painting__edge" draw={drying} seed={9} />
        <span className="quote-painting__moon" aria-hidden="true"><BetweenMoon drawn={here} nth={0} /></span>
      </>
    )} />
  );
}

import { cx } from '../../lib/cx.js';
import { WatercolorEdge } from './WatercolorEdge.jsx';
import './watercolor-frame.css';

/**
 * A band of colour in a section (the prose's clay, the mantra's gold) between two watercolour
 * edges: the paper turning into the band's colour above it, and back out below. The edges are
 * as wide as the screen, as the bands' colour is, and reach in under the band's own room
 * (--band-y, which the band's design sets), where their flat ends already give its colour; the
 * band's ground comes in across that room and goes out again (--frame-ground-mask, which the
 * band's ground reads as its mask), so its grain meets their plain paint without a seam.
 *
 * edges:     { top, foot }, each a WatercolorEdge painting's name. Without them, the band
 *            alone, as it is.
 * className: the frame's place in its parent.
 */
export function WatercolorFrame({ edges, className, children }) {
  if (!edges) return children;
  return (
    <div className={cx('watercolor-frame', className)}>
      <WatercolorEdge className="watercolor-frame__edge watercolor-frame__edge--top" name={edges.top} />
      {children}
      <WatercolorEdge className="watercolor-frame__edge watercolor-frame__edge--foot" name={edges.foot} />
    </div>
  );
}

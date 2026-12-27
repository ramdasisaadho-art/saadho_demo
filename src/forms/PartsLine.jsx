import { BrushLine } from '#components/icons/BrushLine.jsx';
import { cx } from '#lib/cx.js';
import './parts-line.css';

/** How many parts there are, a short stroke of the brush for each, and how far one has come: in ink as far as that.
    Only for the eye: a part says its own number to a screen reader (ApplyPanel). */
export const PartsLine = ({ ref, all, at, hidden }) => (
  <span className="parts-line" ref={ref} hidden={hidden} aria-hidden="true" data-rise>
    {Array.from({ length: all }, (_, i) => (
      <span key={i} className={cx('parts-line__one', i <= at && 'is-on')}>
        <BrushLine />
      </span>
    ))}
  </span>
);

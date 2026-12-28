import { cx } from '#lib/cx.js';
import { withIconDesign } from './iconDesign.jsx';
import './row-dot.css';

/** The site's own strokes: each { box, width, height, art }, the size in px. */
const BRUSHED = {
  ring: {
    box: '0 0 32 32',
    width: 10,
    height: 10,
    art: (
      <>
        <path d="M16 2C-2 2 -2 30 16 30C35 30 35 3 17 3L22 6ZM15 8C26 6 27 24 16 24C6 25 5 9 15 8Z" />
        <path d="M3 19Q6 28 17 28Q5 32 3 19Z" fill="var(--ochre)" />
      </>
    ),
  },
  stroke: {
    box: '0 0 36 16',
    width: 18,
    height: 8,
    art: (
      <>
        <path d="M9 1Q16 0 30 1L27 2C39 0 38 15 28 15L9 16L13 15C-3 17 -3 1 9 1Z" />
        <path d="M2 7Q2 1 16 2L10 3Q5 3 2 7ZM21 14Q32 14 34 9Q33 15 21 14Z" fill="var(--ochre)" opacity=".7" />
      </>
    ),
  },
};

const Drawing = ({ of: { box, width, height, art }, className }) => (
  <svg className={className} viewBox={box} width={width} height={height} fill="currentColor">{art}</svg>
);

/** drawn: the two drawings, where another hand draws them (studies/icons/sets/): as BRUSHED has them. */
export const DrawnDot = ({ active, drawn = BRUSHED }) => (
  <span className={cx('row-dot', active && 'is-active')} aria-hidden="true">
    <Drawing of={drawn.ring} className="row-dot__ring" />
    <Drawing of={drawn.stroke} className="row-dot__stroke" />
  </span>
);

/**
 * One of a row that is leafed through, in the middle of whatever holds it: a ring of the brush, and while it is on show (`active`) a short stroke.
 * Those of neighbours on show stay apart.
 */
export const RowDot = withIconDesign(DrawnDot, 'rowDot');

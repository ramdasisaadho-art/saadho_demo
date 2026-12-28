import { Ink } from '#components/ink/Ink.jsx';
import { cx } from '#lib/cx.js';
import './brush-strokes.css';

/** A stroke that rises a little and comes down again; or, from the other side, the same one turned over. */
const bow = (isBack) => (width, height) => ({
  line: (s) => [width * (isBack ? 1 - s : s), height * (0.5 + (isBack ? -0.2 : 0.2) * (1 - 2 * Math.sin(Math.PI * (0.12 + 0.8 * s))))],
  length: width,
  breadth: (s) => height * (0.52 - 0.2 * s),
  dries: 0.36,
  hair: 1.8,
  nose: 1,
});

const GOLD = [[0.2, 0.7], [0.1, 0.6]];

/**
 * Two strokes of clay with a touch of gold, and what stands between them: one opens it from the left, one closes it from the right.
 * opens, closes: false leaves that one out;  drawn: whether they have been painted
 */
export function BrushStrokes({ opens = true, closes = true, drawn = true, children }) {
  return (
    <div className={cx('brush-strokes', drawn && 'is-here')}>
      {opens && <span className="brush-strokes__one"><Ink className="brush-strokes__ink" draw={bow(false)} seed={8} gold={GOLD} /></span>}
      {children}
      {closes && <span className="brush-strokes__one brush-strokes__one--closes"><Ink className="brush-strokes__ink" way="left" draw={bow(true)} seed={9} gold={GOLD} /></span>}
    </div>
  );
}

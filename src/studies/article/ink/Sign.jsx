import { cx } from '#lib/cx.js';
import { Ink } from '#components/ink/Ink.jsx';
import './sign.css';

/** One of the two: the brush is pressed down below, and drawn up and over to the right as it is lifted. */
const comma = (width, height) => {
  const way = [[0.5, 0.98], [0.1, 0.8], [0.02, 0.3], [0.92, 0.02]];
  const on = (s, i) => (1 - s) ** 3 * way[0][i] + 3 * (1 - s) ** 2 * s * way[1][i] + 3 * (1 - s) * s * s * way[2][i] + s ** 3 * way[3][i];
  // Where it is pressed hardest: round before that, and thinner and thinner after
  const press = 0.26;
  return {
    line: (s) => [width * on(s, 0), height * on(s, 1)],
    length: height * 1.2,
    breadth: (s) => width * 0.68 * (s < press ? Math.sqrt(1 - (1 - (s + 0.012) / (press + 0.012)) ** 2) : 0.06 + 0.94 * (1 - (s - press) / (1 - press)) ** 1.35),
    ink: 1.05,
    dries: 0.3,
    hair: 2.2,
    nose: 0,
    ragged: 3,
  };
};

/**
 * An opening quotation mark, painted with the brush: two touches, one after the other. Its parent gives it its place, and may set
 *   --sign      how wide each of the two is
 *   --sign-at   when the first is put down;  --sign-takes: how long each takes
 * and whatever ink takes (components/ink/ink.css).
 * how: what is otherwise in its stroke, for one that is small or full (components/ink/brush.js)
 */
export function Sign({ className, how }) {
  return (
    <span className={cx('painted-sign', className)} aria-hidden="true">
      {[0, 1].map((i) => <Ink key={i} className="painted-sign__touch" way="up" draw={(width, height) => ({ ...comma(width, height), ...how })} seed={3 + i * 4} gold={[[0.2, 0.8], [0.3, 0.9]]} />)}
    </span>
  );
}

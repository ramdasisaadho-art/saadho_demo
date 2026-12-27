import { PlayPress } from './PlayPress.jsx';
import { curve, even, polygon, through, upright } from './shapes.js';
import './play-ink.css';

const POINTS = 72;
const HOLE = 26;

/** The sail, as a full brush leaves it: a little round at its corners. */
const SAIL = even(curve([[21.4, 18.6], [23, 17.4], [29.5, 20.2], [36.5, 24.4], [42.6, 28.8], [43.6, 30.3], [42.4, 31.8], [36, 36.4], [29, 40.4], [23.2, 43], [21.5, 41.8], [20.6, 35.8], [20.4, 30], [20.7, 24]], true), POINTS);

/** How far the ink runs in each direction: never quite as far as beside it. */
const run = (a, wide = 1) => 24.6 + wide * (0.5 * Math.sin(2 * a + 1) + 0.42 * Math.sin(3 * a + 4) + 0.24 * Math.sin(5 * a) + 0.12 * Math.sin(9 * a + 2));
/** From the middle through each of the sail's points, evenly turned: so none crosses another on its way. */
const START = Math.atan2(SAIL[0][1] - 30, SAIL[0][0] - 30);
const ANGLES = SAIL.map((_, i) => START + (i / POINTS) * 2 * Math.PI);
const POOL = ANGLES.map((a) => [30 + run(a) * Math.cos(a), 30 + run(a) * Math.sin(a)]);
const STAIN = polygon(ANGLES.map((a) => [30 + (run(a, 1.5) + 0.9) * Math.cos(a), 30 + (run(a, 1.5) + 0.9) * Math.sin(a)]));

/** It doesn't run everywhere at once: in some directions it sets out later. */
const LATE = 0.24;
const ran = (a) => {
  const late = LATE * (0.5 + 0.34 * Math.sin(2 * a + 1) + 0.16 * Math.sin(3 * a));
  return `clamp(0, (var(--ink-now) * ${(1 + LATE).toFixed(2)} - ${late.toFixed(3)}), 1)`;
};

/** What the brush left free: two strokes, each opening from a line as thin as nothing. */
const free = (x) => {
  const whole = even(upright(x, 20.4, 39.8, 4, x < 30 ? 0.3 : -0.2), HOLE);
  return through(whole.map(([, y]) => [x, 30 + (y - 30) * 0.5]), ['var(--ink-parts)', whole]);
};
const holes = [free(25), free(35)];
const outer = through(SAIL, ['RAN', POOL]).map((point, i) => point.map(([own, [, by]]) => [own, [ran(ANGLES[i]), by]]));
// Out to each and back by the same way: one line, with two islands in it
const INK = polygon([...outer, outer[0], ...holes.flatMap((hole) => [...hole, hole[0], outer[0]])], 'evenodd, ');

/**
 * A sign in ink. Pressed, the ink runs out into a whole pool and leaves two strokes of the paper free; to pause, it draws
 * together again. Its stain stays, and as the talk goes on the brush goes round it once more. Props: PlayRing's.
 */
export function PlayInk(props) {
  return (
    <PlayPress {...props} name="play-ink">
      <span className="play-ink__stain" style={{ clipPath: STAIN }} />
      <span className="play-ink__body">
        <span className="play-ink__ink" style={{ clipPath: INK }} />
      </span>
    </PlayPress>
  );
}

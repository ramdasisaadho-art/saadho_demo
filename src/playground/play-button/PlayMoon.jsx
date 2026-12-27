import { PlayPress } from './PlayPress.jsx';
import { along, curve, part, polygon, through } from './shapes.js';
import './play-moon.css';

const ROUND = 34;
const CUT = 12;
const round = (n) => Math.round(n * 100) / 100;

/*
  The sail, the small full moon and the two strokes, each in two halves; and each half in two lines, so that the one becomes
  the other's: from the foot of the cut round the outer side to its top, and down the cut again.
*/
const outline = (outer, cut) => [...along(outer, ROUND), ...along(cut, CUT + 2).slice(1, -1)];
// They lie a little over each other, so that no seam is seen
const SAIL = [
  outline(curve([[30.9, 37.5], [27.4, 39.4], [24.2, 40.7], [23.2, 40], [22.6, 35], [22.4, 30], [22.7, 24.6], [23.4, 19.8], [24.4, 19.2], [27.6, 20.7], [30.9, 22.6]]), [[30.9, 22.6], [30.9, 37.5]]),
  outline(curve([[30.2, 37.9], [34.8, 35], [38.8, 31.9], [40, 30.2], [38.8, 28.5], [34.6, 25.1], [30.2, 22.2]]), [[30.2, 22.2], [30.2, 37.9]]),
];
const R = 7.2;
const SMALL = [-1, 1].map((way) => {
  const arc = Array.from({ length: 33 }, (_, i) => (i / 32) * Math.PI).map((a) => [30 + way * R * Math.sin(a), 30 + R * Math.cos(a)]);
  return outline(arc, [[30 - way * 0.35, 30 - R], [30 - way * 0.35, 30 + R]]);
});
const stroke = (way, top, foot) => {
  const at = ([a, y]) => [30 + way * (5 + a), y];
  return outline(
    curve([[-1.35, foot - 1.2], [-0.6, foot - 0.2], [0.4, foot], [1.3, foot - 1], [1.6, foot - 6], [1.55, top + 6], [1.7, top + 1.4], [0.8, top + 0.1], [-0.4, top], [-1.4, top + 1.1]].map(at)),
    curve([[-1.4, top + 1.1], [-1.35, top + 7], [-1.3, foot - 7], [-1.35, foot - 1.2]].map(at)),
  );
};
const STROKES = [stroke(-1, 20.6, 39.8), stroke(1, 20.2, 39.4)];

const PIECES = SAIL.map((sail, n) => polygon(through(sail, [part('var(--moon-parts)', 0, 0.5), SMALL[n]], [part('var(--moon-parts)', 0.5, 1), STROKES[n]])));

/** What is lit of a moon: its right rim, and back by the line between light and dark (--moon-edge: 1 none of it, -1 all). */
const RIM = Array.from({ length: 25 }, (_, i) => (i / 24) * Math.PI);
const LIT = `polygon(${[
  ...RIM.map((a) => `${round(50 + 50 * Math.sin(a))}% ${round(50 - 50 * Math.cos(a))}%`),
  ...RIM.toReversed().map((a) => `calc(50% + var(--moon-edge) * ${round(50 * Math.sin(a))}%) ${round(50 - 50 * Math.cos(a))}%`),
].join(', ')})`;

const Sign = () => PIECES.map((path) => <span key={path} className="play-moon__piece" style={{ clipPath: path }} />);

/**
 * A moon with the sign on it: new before the talk, and full at its end. At a press the sail draws together into a small
 * full moon of its own, and that parts into the two strokes. Props: PlayRing's.
 */
export function PlayMoon(props) {
  return (
    <PlayPress {...props} name="play-moon">
      <span className="play-moon__disc">
        <span className="play-moon__soft">
          <span className="play-moon__lit" style={{ clipPath: LIT }} />
        </span>
        <span className="play-moon__passing" />
      </span>
      <span className="play-moon__sign">
        <Sign />
      </span>
      {/* The same on what is lit, in the ink that is seen there */}
      <span className="play-moon__over" style={{ clipPath: LIT }}>
        <span className="play-moon__sign play-moon__sign--lit">
          <Sign />
        </span>
      </span>
    </PlayPress>
  );
}

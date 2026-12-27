import { PlayPress } from './PlayPress.jsx';
import { along, curve, part, polygon, through } from './shapes.js';
import './play-lamp.css';

const OUTER = 30;
const INNER = 22;
/** Where the flame turns, in the box of 60. */
const [X, Y] = [30, 25];

/*
  Drawn upright, as it burns. Lying down it is the sail: turned by a quarter, its point to the right. It rises as one flame,
  and then it is two. It is in halves from the first, each from its point down the outer side and up the inner.
*/
const outline = (way, middle, outer, inner) => {
  const at = ([a, y]) => [X + way * (middle + a), y];
  return [...along(curve(outer).map(at), OUTER), ...along(curve(inner).map(at), INNER + 2).slice(1, -1)];
};
const straight = (top, foot) => [[-0.35, foot], [-0.35, top]];
const lying = (way) => outline(way, 0, [[0, Y - 15], [1.5, Y - 13.4], [6, Y - 6], [10.2, Y + 1.8], [12.6, Y + 7.4], [12, Y + 9.2], [6.6, Y + 10], [0, Y + 10.2]], straight(Y - 15, Y + 10.2));
const risen = (way) => outline(way, 0, [[0, 6], [0.8, 10], [3.6, 18], [5.4, 26], [4.8, 32.6], [2.6, 36.4], [0, 37.2]], straight(6, 37.2));
const parted = (way, tip, lean) =>
  outline(
    way,
    5.5,
    [[lean, tip], [0.7 + lean * 0.6, 14], [2.4, 20.5], [3, 27], [2.6, 32.4], [1.3, 36], [0, 36.8]],
    [[0, 36.8], [-1.3, 35.8], [-2.4, 32], [-2.6, 27], [-2.1, 20.5], [-0.9 + lean * 0.6, 14], [lean, tip]],
  );
const FLAMES = [
  [-1, 7.4, -0.3],
  [1, 8.8, -0.6],
].map(([way, tip, lean]) => polygon(through(lying(way), [part('var(--lamp-now)', 0, 0.55), risen(way)], [part('var(--lamp-now)', 0.5, 1), parted(way, tip, lean)])));

/** Its rim a little hollow, and drawn out on the one side to where the wick lies. */
const BOWL = 'M11.6 41.4C15.2 43.2 22.4 44.1 30.2 43.9 37 43.7 43.6 42.7 50.6 39.4 50.4 43 47.4 47.2 43 50 38.8 52.7 34.6 53.8 29.8 53.8 20.8 53.8 13.8 49.2 11.6 41.4Z';

/**
 * A clay lamp. The sign to play is its flame, blown over; at a press it rises and stands in two. The clay takes the light
 * from one side to the other in a talk. Props: PlayRing's.
 */
export function PlayLamp(props) {
  return (
    <PlayPress {...props} name="play-lamp">
      {['play-lamp__bowl', 'play-lamp__bowl play-lamp__bowl--lit'].map((name) => (
        <svg key={name} className={name} viewBox="0 0 60 60" aria-hidden="true" focusable="false">
          <path d={BOWL} />
        </svg>
      ))}
      <span className="play-lamp__turns" style={{ transformOrigin: `${(X / 60) * 100}% ${(Y / 60) * 100}%` }}>
        {FLAMES.map((path) => (
          <span key={path} className="play-lamp__lives">
            <span className="play-lamp__flame" style={{ clipPath: path }}>
              <span className="play-lamp__fire" />
              <span className="play-lamp__fire play-lamp__fire--catches" />
            </span>
          </span>
        ))}
      </span>
    </PlayPress>
  );
}

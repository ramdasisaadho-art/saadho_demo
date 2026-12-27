import { PlayPress } from './PlayPress.jsx';
import { polygon } from './shapes.js';
import './play-strings.css';

/** Where the strings are tied, and how thick they are. */
const TOP = 14;
const FOOT = 46;
const HALF = 0.92;
const STEPS = 16;
/** Drawn aside: where both are tied then, and how far the finger holds the second. */
const TIED = 20.5;
const HELD = 26;
/** Ringing: where each is tied. */
const LEFT = 24.6;
const RIGHT = 35.4;

/*
  A string from its top to its foot and up again. Held by a finger it goes straight to it from both ends; let go, it is
  soon a bow (the square of --strings-now makes the one of the other). Aslant, it is drawn as thick as upright.
*/
const PULL = 'var(--strings-now)';
const SQUARE = 'var(--strings-now) * var(--strings-now)';
const APART = 'var(--strings-apart)';
const slant = Math.hypot(1, HELD / ((FOOT - TOP) / 2)) - 1;

function string(ringing, isHeld) {
  const side = (way) =>
    Array.from({ length: STEPS + 1 }, (_, i) => {
      const t = i / STEPS;
      // A hand's line: never quite even
      const thick = HALF * (0.8 + 0.28 * Math.sin(Math.PI * t) + 0.1 * Math.sin(9 * t + (isHeld ? 2 : 0)));
      const bow = Math.sin(Math.PI * t);
      const held = 1 - Math.abs(2 * t - 1);
      const x = [TIED + way * thick, [APART, ringing - TIED]];
      if (isHeld) x.push([PULL, HELD * bow * 0.86], [SQUARE, HELD * (held - bow * 0.86) + way * thick * slant]);
      return [x, TOP + t * (FOOT - TOP)];
    });
  // Round where it is tied
  const cap = (y, way) => [[TIED + way * 0.45, [APART, ringing - TIED]], y];
  return polygon([cap(TOP - 0.8, -1), cap(TOP - 0.8, 1), ...side(1), cap(FOOT + 0.8, 1), cap(FOOT + 0.8, -1), ...side(-1).reverse()]);
}

const STILL = string(LEFT, false);
const DRAWN = string(RIGHT, true);
const PLACES = { '--tied': TIED, '--left': LEFT, '--right': RIGHT, '--top': TOP, '--foot': FOOT };

/**
 * Two strings of a tanpura. At rest a finger holds the one aside, and that is the sign to play; let go it is straight
 * and rings, and the two are the sign to pause. A bead goes down the first in a talk. Props: PlayRing's.
 */
export function PlayStrings(props) {
  return (
    <PlayPress {...props} name="play-strings">
      <span className="play-strings__all" style={PLACES}>
        <span className="play-strings__hum play-strings__hum--left" />
        <span className="play-strings__hum play-strings__hum--right" />
        <span className="play-strings__string" style={{ clipPath: STILL }} />
        <span className="play-strings__string" style={{ clipPath: DRAWN }} />
        <span className="play-strings__bead" />
      </span>
    </PlayPress>
  );
}

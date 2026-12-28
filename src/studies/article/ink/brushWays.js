import { bigStroke } from './bigBrush.js';

/*
  Which way the stroke of a very large brush (bigBrush.js) goes: straight to the right, back to the left, down the page, slanting, or in a bow.
  Here is only where it goes: for a place in the box, how far along its way that is and how far across. The paint is the same.
*/

/** How much paint there is at least round the words, px: along its sides, before the first of them and behind the last. */
const [ROUND, BEFORE, BEHIND] = [24, 46, 18];
/** The brush reaches out this share of its breadth at least, where the hand presses less. */
const REACHES = 0.87;
/** A straight one is no higher than this share of its length: more would be a painted patch and no stroke. The words then stand out over it and under it. */
const HIGHEST = 0.7;
const TURNS = [1, 0.75, 0.5, 0.25, 0];

/** The line the middle of the brush follows past the words, and how steep it is there. */
function lineOf({ rises: rise = 0, bow = 0 }, { left, right, top, bottom }) {
  const [middle, wide] = [(left + right) / 2, right - left];
  // Under many lines it goes up less steeply: it would have to be much broader otherwise, and no stroke any more (quote-ways.css gives it its room)
  const rises = Math.min(rise, (0.08 * wide) / (bottom - top));
  return {
    at: (x) => (x - middle) * (4 * bow * ((x - middle) / wide) - rises),
    steep: (x) => (8 * bow * (x - middle)) / wide - rises,
  };
}

/** (x, y) => [where on its line the brush was, how far from its middle that point is]. turns: 1, the brush turns with its way; 0, it stays upright. */
const placeOf = (line, turns) => (x, y) => {
  let at = x;
  for (let k = 0; k < 5; k++) at = x + (y - line.at(at)) * turns * line.steep(at);
  return [at, (y - line.at(at)) * Math.hypot(1, turns * line.steep(at))];
};

/** Points all round the words. */
const roundOf = ({ left, top, right, bottom }) => Array.from({ length: 9 }, (_, k) => k / 8).flatMap((s) => [
  [left + (right - left) * s, top], [left + (right - left) * s, bottom], [left, top + (bottom - top) * s], [right, top + (bottom - top) * s],
]);

const turned = ({ left, top, right, bottom }) => ({ left: top, top: left, right: bottom, bottom: right });

/** Along a way that is not straight: as broad as it must be for all the words to lie on its full part. It runs dry behind them. */
function strokeAlong({ width, height, words, way, lifts = 0.3, ...brush }) {
  const [room, says] = way.down ? [height, turned(words)] : [width, words];
  const line = lineOf(way, says);
  let laid;
  // The less room there is before the words, the more upright the brush is held
  for (const turns of TURNS) {
    const place = placeOf(line, turns);
    const points = roundOf(says).map(([x, y]) => place(x, y));
    const [ats, offs] = [points.map(([at]) => at), points.map(([, off]) => off)];
    const middle = (Math.max(...offs) + Math.min(...offs)) / 2;
    const half = ((Math.max(...offs) - Math.min(...offs)) / 2 + ROUND) / REACHES;
    const starts = 3 + 0.6 * half * turns * Math.abs(line.steep(0));
    const ends = room - 3 - 0.3 * half * turns * Math.abs(line.steep(room));
    laid = { place, middle, half, starts, long: ends - starts, full: Math.max(...ats) + BEHIND - starts };
    if (Math.min(...ats) - starts >= BEFORE) break;
  }
  const { place, middle, half, starts, long, full } = laid;
  const at = bigStroke({ ...brush, width: long, height: half * 2, full, lifts: Math.min(lifts, (0.5 * Math.max(0, long - full)) / (half * 2)) });
  return (x, y) => {
    const [on, off] = way.down ? place(y, x) : place(x, y);
    return at(on - starts, off - middle + half);
  };
}

/** Straight, across the box. full: as a share of where the words end */
function strokeAcross({ width, height, words, full, ...brush }) {
  return bigStroke({ ...brush, width, height, full: words.right * full, before: brush.solid ? words.left - 12 : undefined });
}

/**
 * The stroke for a box and the words in it.
 * width, height, words  the box, px, and where in it the words are: { left, top, right, bottom }
 * way    down: it is pulled from top to bottom;  rises: how steeply it goes up;  bow: how far its middle lies over its ends, as a share of
 *        the words' width;  back: from right to left. Without any of them it goes straight to the right
 * brush  what else bigStroke() takes; full, for a straight one, is a share of where the words end
 * Gives [how high it is, px: it lies in the middle of its box; and what bigStroke() gives].
 */
export function strokeOn({ way = {}, ...how }) {
  const { width, height: room, words } = how;
  if (way.back) {
    const [height, at] = strokeOn({ ...how, way: { ...way, back: false }, words: { ...words, left: width - words.right, right: width - words.left } });
    return [height, (x, y) => at(width - x, y)];
  }
  if (way.down || way.rises || way.bow) return [room, strokeAlong({ ...how, way })];
  // (a solid one is there for the words to stand on, however many they are)
  const height = how.solid ? room : Math.min(room, Math.round(width * HIGHEST));
  return [height, strokeAcross({ ...how, height })];
}

/*
  When what comes, in the evening over the valley. An hour is a number from 0, the day, to 1, the night. The hours go by what is seen: in
  each tenth of them the sky and the ground change by as much as in any other. So the evening has one pace, whatever it passes through, and
  that is the way's (wayOf).

  The evening is paintings over one another (assets/paintings/valley/paint/evening.mjs), each in three planes, and all that changes is how
  much of each is there. The one below stays whole until the one over it is: two half there would let the ground through. While one passage
  slows down the next sets out, by just as much, so the light is always on its way.
  The lamp, the moon and the stars have no hours: once it is dark enough they come by themselves (DARK, and valley-night.css).
*/

/** How long the light takes from day to night, ms. To make all of it quicker or slower, change this. To the eye it is night after four fifths of it. */
const LASTS = 4000;
/** So much of that is the way back into the day: one has stopped, and looks up. */
const BACK = 0.625;
/** It sets out softly, and has its pace after so much of its time. Turned round, it has lost the one it had just as soon… */
const SETS_OUT = 0.12;
/** …and for so much of its time it comes to rest. */
const RESTS = 0.6;
/** A short way has more time than its share, and never less than this much of the whole. */
const LEAST = 0.35;

/** The moments there are paintings of. */
const MOMENTS = ['day', 'late', 'rose', 'violet', 'night'];

/** From this hour on it is dark enough for a lamp, a moon and stars. */
export const DARK = 0.6;

/** From the first of these hours to the second what is read over it goes over from ink to cream, and on the way back from cream to ink (sheet/useInk.js):
    before, cream can't be read on the ground there is, and after, ink can't. */
const TURNS = [0.35, 0.75];
/** What isn't there is there by so little that nobody sees it. Were it hidden, or at nothing, the browser would let go of what it has drawn of it,
    and have it to do again in the midst of the evening: a blink. */
const UNSEEN = 0.002;

/**
 * The evenings there are. For each plane: the moments it goes through, and by when it has come to each. The further apart two of them are, the
 * more hours lie between them. The light goes through depth: the valley lies in shade first, the snow keeps the sun longest. The page's ground
 * goes with the sky.
 *   quick   the page's. It is over before one could look at every hour, so it goes over one, the warm one, and on into the night. Only the sky
 *           passes through the blue hour too: straight from the rose it would turn brown on its way
 *   whole   through all of them, for a hand that leads it
 *   still   reduced motion: through the blue hour alone, for from cream straight to midnight all would be grey. Nothing travels
 * turns: from when to when what is read over it goes over from ink to cream
 * joins: so far before and after a moment two passages run into each other, the one losing its pace as the other gains it
 */
export const EVENINGS = {
  quick: evening({
    sky: { rose: 0.385, violet: 0.76, night: 0.985 },
    peaks: { rose: 0.6, night: 0.985 },
    land: { rose: 0.44, night: 0.97 },
    joins: 0.09,
  }),
  whole: evening({
    sky: { late: 0.09, rose: 0.385, violet: 0.76, night: 0.985 },
    peaks: { late: 0.13, rose: 0.61, violet: 0.865, night: 0.985 },
    land: { late: 0.066, rose: 0.36, violet: 0.7, night: 0.98 },
    joins: 0.035,
  }),
  still: evening({ sky: { violet: 0.5, night: 1 }, peaks: { violet: 0.5, night: 1 }, land: { violet: 0.5, night: 1 }, joins: 0, drifts: 0, turns: [0.15, 0.65] }),
};

/**
 * One of them. The clouds drift in it, by less than a hundredth of the width: as much as the sky is wider than the painting (valley-night.css).
 * Returns
 *   planes                { sky, peaks, land }: the moments each goes through, the day first
 *   moments               all of those, in their order
 *   names                 all that changes: ground-rose …, day-sky, rose-sky …, clouds
 *   styleAt(name, hour)   how one of them stands at an hour
 *   turns                 as above
 */
function evening({ joins, drifts = 0.62, turns = TURNS, ...byPlane }) {
  const ways = Object.fromEntries(Object.entries(byPlane).map(([plane, by]) => [plane, passages({ day: 0, ...by }, joins)]));
  const planes = Object.fromEntries(Object.entries(ways).map(([plane, way]) => [plane, way.moments]));
  const much = Object.fromEntries([
    ...planes.sky.slice(1).map((moment) => [`ground-${moment}`, (hour) => ways.sky.comes(moment, hour)]),
    ...Object.entries(ways).flatMap(([plane, way]) => way.moments.map((moment) => [`${moment}-${plane}`, (hour) => way.comes(moment, hour) * (1 - way.goes(moment, hour))])),
  ]);
  return {
    planes,
    moments: MOMENTS.filter((moment) => Object.values(planes).some((moments) => moments.includes(moment))),
    names: [...Object.keys(much), 'clouds'],
    styleAt(name, hour) {
      if (name === 'clouds') return { translate: `${round(drifts * hour)}% 0` };
      return { opacity: Math.max(UNSEEN, round(much[name](hour))) };
    },
    turns,
  };
}

/** One plane's way through its moments: { moments, comes(moment, hour), goes(moment, hour): how far it has, 0 to 1 }. */
function passages(by, joins) {
  const moments = Object.keys(by);
  const last = moments.at(-1);
  const before = (moment) => moments[moments.indexOf(moment) - 1];
  const next = (moment) => moments[moments.indexOf(moment) + 1];
  const beginsAt = (moment) => Math.max(0, by[before(moment)] - joins);
  const wholeAt = (moment) => by[moment] + (moment === last ? 0 : joins);
  return {
    moments,
    // At both ends of the evening it is the way that is soft (wayOf), and the passage hardly so
    comes(moment, hour) {
      if (moment === 'day') return 1;
      const [from, to] = [beginsAt(moment), wholeAt(moment)];
      const turns = (2 * joins) / (to - from);
      return pass(hour, from, to, moment === last ? 0.1 : turns, before(moment) === 'day' ? 0 : turns);
    },
    // Once the next one is whole, and without being seen to: it only shows at that one's outline, where that is soft
    goes(moment, hour) {
      if (moment === last) return 0;
      const whole = wholeAt(next(moment));
      return pass(hour, whole, Math.min(1, whole + 0.08));
    },
  };
}

/** 0 at `from`, 1 at `to`: at an even pace, but soft where it sets out and where it arrives, for so much of its way. */
function pass(hour, from, to, soft = 0.3, sets = soft) {
  const t = to > from ? clamp((hour - from) / (to - from)) : Number(hour >= to);
  const even = 1 / (1 - sets / 2 - soft / 2);
  if (t < sets) return (even * t ** 2) / (2 * sets);
  return t > 1 - soft ? 1 - (even * (1 - t) ** 2) / (2 * soft) : even * (t - sets / 2);
}

function clamp(v) {
  return Math.min(1, Math.max(0, v));
}

const round = (v) => Math.round(v * 1e4) / 1e4;
const smooth = (u) => u * u * (3 - 2 * u);
/** What a smooth step has added up to. */
const sum = (u) => u ** 3 - u ** 4 / 2;

/** By night nothing is seen to change any more from here on, so this is where the way back begins. */
const NIGHT = 0.985;

/**
 * The way from one hour to another in time. It sets out with the `pace` it has (hours in a millisecond), so that to who presses twice the
 * light turns, and doesn't jump; and it arrives slowly. whole: how long all of it would take, ms, if not as above
 *
 * Returns { lasts: ms; at(t), paceAt(t): after so many ms; when(hour): how many ms until it passes there }
 */
export function wayOf({ from: begins, pace = 0, to, whole = to > begins ? LASTS : BACK * LASTS }) {
  const from = to < begins && !pace ? Math.min(begins, NIGHT) : begins;
  const lasts = whole * Math.max(LEAST, Math.abs(to - from)) ** 0.8;
  const [rise, fall] = [Math.min(SETS_OUT * whole, 0.2 * lasts), RESTS * lasts];
  const even = (to - from - (pace * rise) / 2) / (lasts - rise / 2 - fall / 2);
  // Its stretches: [how long, the pace it begins with, the pace it ends with]
  const stretches = [[rise, pace, even], [lasts - rise - fall, even, even], [fall, even, 0]];
  const along = (t, read) => {
    let [left, hour] = [Math.max(0, t), from];
    for (const [long, first, last] of stretches) {
      if (left <= long) return read(hour, left, long, first, last);
      left -= long;
      hour += (long * (first + last)) / 2;
    }
    return read(to, 0, 1, 0, 0);
  };
  const at = (t) => clamp(along(t, (hour, left, long, first, last) => hour + first * left + (last - first) * long * sum(left / long)));
  const paceAt = (t) => along(t, (hour, left, long, first, last) => first + (last - first) * smooth(left / long));
  const isPast = (hour, t) => (to > from ? at(t) >= hour : at(t) < hour);
  const when = (hour) => {
    let t = 0;
    while (t < lasts && !isPast(hour, t)) t += 16;
    return t;
  };
  return { lasts, at, paceAt, when };
}

/** The light it is read in at an hour, where it stands. */
export const lightAt = (hour) => (hour < (TURNS[0] + TURNS[1]) / 2 ? 'day' : 'night');

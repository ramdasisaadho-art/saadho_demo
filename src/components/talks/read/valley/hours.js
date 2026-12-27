/*
  When what comes, in the evening over the valley. An hour is a number from 0, the day, to 1, the night. The hours go by what is seen: in
  each tenth of them the sky and the ground change by as much as in any other. So the evening has one pace, whatever it passes through, and
  that is the way's (wayOf).

  The evening is five paintings over one another (assets/paintings/valley/paint/evening.mjs), each in three planes, and all that changes is
  how much of each is there. The one below stays whole until the one over it is: two half there would let the ground through. While one
  passage slows down the next sets out, by just as much, so the light is always on its way.
*/
export const MOMENTS = ['day', 'late', 'rose', 'violet', 'night'];

/** By when each plane has come to each moment: the further its colours are from those before, the more hours it has for them. The light goes
    through depth: the valley lies in shade first, the snow keeps the sun longest. The page's ground goes with the sky.
    How far they are apart (the mean over a plane, in OKLab, times 100): sky 7, 23, 29, 18; peaks 5, 18, 10, 5; land 4, 24, 17, 8 */
const HOURS = {
  sky: [0, 0.09, 0.385, 0.76, 0.985],
  peaks: [0, 0.13, 0.61, 0.865, 0.985],
  land: [0, 0.066, 0.36, 0.7, 0.98],
};
export const PLANES = Object.keys(HOURS);
/** So far before and after a moment two passages run into each other, the one losing its pace as the other gains it. */
const OVERLAP = 0.035;

/** What is read over it goes along, in a light of its own for each moment (sheet/skies.css): from when on that is. At the third, ink and
    cream are read equally well on the ground: up to there the words are dark, and after it light. */
const LIGHTS = { late: 0.08, rose: 0.26, violet: 0.52, night: 0.815 };

const clamp = (v) => Math.min(1, Math.max(0, v));
const round = (v) => Math.round(v * 1e4) / 1e4;
/** 0 at `from`, 1 at `to`: at an even pace, but soft where it sets out and where it arrives, for so much of its way. */
function pass(hour, from, to, soft = 0.3, sets = soft) {
  const t = clamp((hour - from) / (to - from));
  const even = 1 / (1 - sets / 2 - soft / 2);
  if (t < sets) return (even * t ** 2) / (2 * sets);
  return t > 1 - soft ? 1 - (even * (1 - t) ** 2) / (2 * soft) : even * (t - sets / 2);
}

const LAST = MOMENTS.length - 1;
const beginsAt = (plane, n) => Math.max(0, HOURS[plane][n - 1] - OVERLAP);
const wholeAt = (plane, n) => HOURS[plane][n] + (n < LAST ? OVERLAP : 0);
/** At both ends of the evening it is the way that is soft (wayOf), and the passage hardly so. */
const comes = (plane, n) => {
  if (!n) return () => 1;
  const [from, to] = [beginsAt(plane, n), wholeAt(plane, n)];
  const turns = (2 * OVERLAP) / (to - from);
  return (hour) => pass(hour, from, to, n < LAST ? turns : turns / 2, n > 1 ? turns : 0);
};
/** Once the next one is whole it goes, without being seen to: it only shows at that one's outline, where that is soft. */
const goes = (plane, n) => (hour) => (n < LAST ? pass(hour, wholeAt(plane, n + 1), Math.min(1, wholeAt(plane, n + 1) + 0.08)) : 0);
/** The hour from which a moment's paintings are needed. */
export const neededAt = (moment) => Math.min(...PLANES.map((plane) => beginsAt(plane, MOMENTS.indexOf(moment))));

/** All that changes, by name: how much of it is there (0 to 1), and where it has come to (percent of itself, across and down). */
const LAYERS = Object.fromEntries([
  ...MOMENTS.map((moment, n) => [`ground-${moment}`, { much: comes('sky', n) }]).slice(1),
  ...PLANES.flatMap((plane) => MOMENTS.map((moment, n) => [`${moment}-${plane}`, { much: (hour) => comes(plane, n)(hour) * (1 - goes(plane, n)(hour)) }])),
  // They drift, by less than a hundredth of the width: as much as the sky is wider than the painting (valley-night.css)
  ['clouds', { where: (hour) => [0.62 * hour, 0] }],
  ['stars', { much: (hour) => pass(hour, 0.8, 1) }],
  // It comes up a little, by less than its own height
  ['moon', { much: (hour) => pass(hour, 0.64, 0.96), where: (hour) => [0, 70 * (1 - pass(hour, 0.55, 1))] }],
  // The lamp is lit: a flame that hardly reaches the walls; the whole hall; what lies round it
  ['lamp-first', { much: (hour) => pass(hour, 0.54, 0.76, 0.5) }],
  ['lamp-hall', { much: (hour) => pass(hour, 0.66, 0.97, 0.5) }],
  ['lamp-glow', { much: (hour) => pass(hour, 0.7, 1, 0.5) }],
]);
export const NAMES = Object.keys(LAYERS);

/** How one of them stands at an hour, as styles. What isn't there is hidden, and takes no memory. */
export function styleAt(name, hour) {
  const { much, where } = LAYERS[name];
  return { ...(much && seen(much(hour))), ...(where && { translate: where(hour).map((v) => `${round(v)}%`).join(' ') }) };
}
const seen = (much) => ({ opacity: round(much), visibility: round(much) ? 'visible' : 'hidden' });

/** Reduced motion: the day, over it the blue hour, over that the night, and nothing travels. From cream straight to midnight all would be grey
    on its way. */
const STILLS = { day: () => 1, violet: (hour) => clamp(2 * hour), night: (hour) => clamp(2 * hour - 1) };
export function stillAt(name, hour) {
  const { much, where } = LAYERS[name];
  // The stars, the moon and the lamp are the night's
  const moment = MOMENTS.find((one) => name.includes(one)) ?? 'night';
  return { ...(much && seen(STILLS[moment]?.(hour) ?? 0)), ...(where && { translate: 'none' }) };
}

/** The ground at an hour, of the grounds of all the moments: [red, green, blue] each. */
export const groundAt = (hour, grounds) =>
  grounds.reduce((under, ground, n) => {
    const much = comes('sky', n)(hour);
    return under.map((v, i) => v + (ground[i] - v) * much);
  });

/** How long the whole way takes, ms; its last sixth is hardly seen. Back into the day it is shorter: one has stopped, and looks up. */
const LASTS = { night: 9000, day: 5500 };
/** A short way has more time than its share, and never less than this much of the whole. */
const LEAST = 0.35;
/** It answers the press: so soon it has its pace, ms. Turned round, it has lost the one it had after the same time. */
const ANSWERS = { night: 450, day: 350 };
/** …and for so much of its time it comes to rest. */
const RESTS = 0.38;
/** By night nothing is seen to change any more from here on, so this is where the way back begins. */
const STILL = Math.max(...PLANES.map((plane) => HOURS[plane][LAST]));

const smooth = (u) => u * u * (3 - 2 * u);
/** What a smooth step has added up to. */
const sum = (u) => u ** 3 - u ** 4 / 2;

/**
 * The way from one hour to another in time. It sets out with the `pace` it has (hours in a millisecond), so that to who presses twice the
 * light turns, and doesn't jump; and it arrives slowly.
 *
 * Returns { lasts: ms; at(t), paceAt(t): after so many ms; when(hour): how many ms until it passes there; lights: [{ light, at: ms }],
 * those it comes through (LIGHTS) }
 */
export function wayOf({ from: begins, pace = 0, to, whole = LASTS }) {
  const from = to < begins && !pace ? Math.min(begins, STILL) : begins;
  const goes = to > from ? 'night' : 'day';
  const lasts = (whole[goes] ?? whole) * Math.max(LEAST, Math.abs(to - from)) ** 0.8;
  const [rise, fall] = [Math.min(ANSWERS[goes], 0.2 * lasts), RESTS * lasts];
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
  const lights = Object.entries(LIGHTS).flatMap(([light, hour], n) => (isPast(hour, 0) || !isPast(hour, lasts) ? [] : [{ light: to > from ? light : MOMENTS[n], at: when(hour) }]));
  return { lasts, at, paceAt, when, lights };
}

/** The light it is read in at an hour. */
export const lightAt = (hour) => MOMENTS.findLast((moment) => hour >= (LIGHTS[moment] ?? 0));
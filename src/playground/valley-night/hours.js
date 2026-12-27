import { GROUNDS } from './grounds.js';

/*
  When what comes, in the evening over the valley. An hour is a number from 0, the day, to 1, the night.

  The evening is five paintings over one another (paint/evening.mjs), each in three planes, and all that changes is how much of each
  is there. The one below stays whole until the one over it is: two half there would let the ground through. While one passage slows
  down the next sets out, so the light is always on its way.
*/
export const MOMENTS = Object.keys(GROUNDS);

/** By when each plane has come to each moment. The light goes through depth: the valley lies in shade first, the snow keeps the
    sun longest. The page's ground goes with the sky. */
const HOURS = {
  sky: [0, 0.19, 0.46, 0.76, 0.97],
  peaks: [0, 0.27, 0.58, 0.85, 0.985],
  land: [0, 0.15, 0.39, 0.69, 0.95],
};
export const PLANES = Object.keys(HOURS);
/** How far two passages run into each other. */
const OVERLAP = 0.045;
/** Here ink and cream are read equally well on the ground: before it the words over it are dark, after it light. */
const TURNS = 0.556;
export const isDark = (hour) => hour > TURNS;

const clamp = (v) => Math.min(1, Math.max(0, v));
const round = (v) => Math.round(v * 1e4) / 1e4;
/** 0 at `from`, 1 at `to`: at an even pace, but soft where it sets out and where it arrives. */
function pass(hour, from, to, soft = 0.3) {
  const t = clamp((hour - from) / (to - from));
  const end = (left) => left ** 2 / (2 * soft * (1 - soft));
  if (t < soft) return end(t);
  return t > 1 - soft ? 1 - end(1 - t) : (t - soft / 2) / (1 - soft);
}

const LAST = MOMENTS.length - 1;
const wholeAt = (plane, n) => HOURS[plane][n] + (n < LAST ? OVERLAP : 0);
const comes = (plane, n) => (hour) => (n ? pass(hour, Math.max(0, HOURS[plane][n - 1] - OVERLAP), wholeAt(plane, n)) : 1);
/** Once the next one is whole it goes, without being seen to: it only shows at that one's outline, where that is soft. */
const goes = (plane, n) => (hour) => (n < LAST ? pass(hour, wholeAt(plane, n + 1), Math.min(1, wholeAt(plane, n + 1) + 0.08)) : 0);

/** All that changes, by name: how much of it is there (0 to 1), and where it has come to (percent of itself, across and down). */
const LAYERS = Object.fromEntries([
  ...MOMENTS.map((moment, n) => [`ground-${moment}`, { much: comes('sky', n) }]).slice(1),
  ...PLANES.flatMap((plane) => MOMENTS.map((moment, n) => [`${moment}-${plane}`, { much: (hour) => comes(plane, n)(hour) * (1 - goes(plane, n)(hour)) }])),
  // They drift, by less than a hundredth of the width: as much as the sky is wider than the painting (valley-night.css)
  ['clouds', { where: (hour) => [0.62 * hour, 0] }],
  ['stars', { much: (hour) => pass(hour, 0.8, 1) }],
  // It comes up a little, by less than its own height
  ['moon', { much: (hour) => pass(hour, 0.7, 0.93), where: (hour) => [0, 70 * (1 - pass(hour, 0.62, 1))] }],
  // The lamp is lit: a flame that hardly reaches the walls; the whole hall; what lies round it
  ['lamp-first', { much: (hour) => pass(hour, 0.59, 0.71, 0.5) }],
  ['lamp-hall', { much: (hour) => pass(hour, 0.68, 0.88, 0.5) }],
  ['lamp-glow', { much: (hour) => pass(hour, 0.7, 0.99, 0.5) }],
]);
export const NAMES = Object.keys(LAYERS);

/** How one of them stands at an hour, as styles. What isn't there is hidden, and takes no memory. */
export function styleAt(name, hour) {
  const { much, where } = LAYERS[name];
  const opacity = much && round(much(hour));
  return {
    ...(much && { opacity, visibility: opacity ? 'visible' : 'hidden' }),
    ...(where && { translate: where(hour).map((v) => `${round(v)}%`).join(' ') }),
  };
}

/** How long the whole way takes, ms. Back into the day it is shorter: one has stopped, and looks up. */
const LASTS = { night: 14000, day: 9000 };
/** A short way has more time than its share, and never less than this much of the whole. */
const LEAST = 0.35;
/** Turning back it has lost its pace after this time, ms. */
const TURNS_BACK = 1100;

/**
 * The way from one hour to another in time: it gathers pace and loses it again, both slowly. It sets out with the `pace` it has
 * (hours in a millisecond), so that to who presses twice the light turns, and doesn't jump.
 *
 * Returns { lasts: ms; at(t), paceAt(t): after so many ms; turns: when the words over it are to change their colour, ms; 0: not on
 * this way }
 */
export function wayOf({ from, pace = 0, to, whole = LASTS }) {
  const lasts = (whole[to > from ? 'night' : 'day'] ?? whole) * Math.max(LEAST, Math.abs(to - from)) ** 0.8;
  const isBack = pace * (to - from) < 0;
  const rise = isBack ? Math.min(TURNS_BACK, 0.2 * lasts) : 0.2 * lasts;
  const fall = 0.3 * lasts;
  const full = (to - from - (pace * rise) / 2) / (lasts - rise / 2 - fall / 2);
  /** What a smooth step from 0 to 1 has added up to */
  const sum = (u) => u ** 3 - u ** 4 / 2;
  const at = (t) => {
    if (t >= lasts) return to;
    if (t > lasts - fall) return clamp(to - full * fall * sum((lasts - t) / fall));
    return clamp(from + (t < rise ? pace * t + (full - pace) * rise * sum(t / rise) : ((pace - full) * rise) / 2 + full * t));
  };
  let turns = 0;
  if (isDark(from) !== isDark(to)) while (isDark(at(turns)) !== isDark(to)) turns += 16;
  return { lasts, at, paceAt: (t) => (at(t + 8) - at(t)) / 8, turns };
}

import { addDrawings } from './Ornament.jsx';
import { GOLD, stroke } from './strokes.js';

/*
  From a seed to a lotus: four small paintings for steps that lead somewhere, each out of the same
  stroke of earth. The earth takes the colour of the words round it, so a line in that colour runs
  through all four as one ground.

  On a square of 48, the ground at 43.7 (--ground-at, process-line.css). A part that grows by itself
  (o-grow) says when (--t, a share of the painting time) and from how far it opens (--turn):
  ornament.css, "Grown out of the ground".
*/

/** What grows together: a leaf or a petal in clay, and the gold on it. */
const grown = ({ at = 0, turn = 0 }, clay, gold) =>
  `<g class="o-grow" style="--t:${at};--turn:${turn}deg">${clay ? stroke(clay, { fill: 'url(#__ID__clay)' }) : ''}${gold ? stroke(gold, { fill: GOLD }) : ''}</g>`;

const EARTH = stroke('M4 43.7Q12 42.9 17 41.9Q24 40.7 31.4 41.8Q36.6 42.8 44 43.5Q38 44.5 32 45L35 45.5Q24 46.4 13.6 45.4L17 45Q10 44.6 4 43.7Z');

const painting = (...parts) =>
  `<svg viewBox="0 0 48 48" data-draw="grow"><defs><linearGradient id="__ID__clay" x2=".35" y2="1">` +
  '<stop stop-color="color-mix(in srgb, var(--pigment-sindoor), var(--clay-500))"/><stop offset=".55" stop-color="var(--clay-500)"/><stop offset="1" stop-color="var(--clay-700)"/>' +
  `</linearGradient></defs>${parts.join('')}${EARTH}</svg>`;

addDrawings({
  'growth-seed': painting(
    grown(
      { turn: -10 },
      'M30.5 15.8C31 20.9 36.3 26.3 35.1 33C34 39.5 29.1 43.4 23.3 43.2C16.3 43 12.2 38.3 12.6 32.1C13.1 24.6 21.2 18.6 30.5 15.8Z',
      'M25.2 21.4C19.8 24.9 16.6 29 17 34.4C17.3 36.9 18.2 38.8 19.8 40.2C19.1 33.2 20.8 27.2 25.2 21.4Z',
    ),
  ),
  'growth-sprout': painting(
    grown(
      { turn: -8 },
      'M21.6 43.2C22.6 37 21.6 32.6 18 29.6C8.8 30.4 3.8 24.4 3.2 14C13.6 13.8 21.4 18.4 22.4 28.4C23.4 30 24 31.4 24.4 33C24.8 31 25.6 29.2 26.8 27.4C24.8 15.8 31 7.8 44 6.4C44.2 19.4 38.4 27.6 29.4 28.4C27 32.4 26.4 37.6 27.2 43.2Z',
      'M7.4 17.4C14 18.2 18.6 21.4 20.2 27.2C15 25.6 10.8 22.4 7.4 17.4ZM40.6 10C39.2 17.6 35.4 23 29 25.8C30.2 19.2 34.2 14 40.6 10Z',
    ),
  ),
  'growth-bud': painting(
    grown(
      { at: 0.2, turn: 16 },
      'M20.8 41C12.6 38.8 8.6 31.8 9.8 20.6C13.2 22.4 15.4 25 16.2 28.6C16.4 33.2 17.8 37.4 20.8 41Z',
      'M12.2 24.6C12.4 30.4 13.8 34.8 16.8 37.6C15.4 33.4 14.6 28.8 12.2 24.6Z',
    ),
    grown({ at: 0.2, turn: -16 }, 'M27.6 41C35.6 38.4 39.4 31.4 38 20.2C34.8 22.2 32.8 24.8 32 28.4C31.8 33.2 30.4 37.4 27.6 41Z'),
    grown(
      {},
      'M24.6 6.6C32.2 14.6 33.6 22 30.8 31.4C29.6 35.6 27.6 39.2 24.6 42C20.4 38.6 17.8 34.2 17.2 28.6C16.4 20.6 19 13.4 24.6 6.6Z',
      'M24 12C20.6 18.4 20 25.4 21 30.6C21.6 33.4 22.6 35.8 24.2 37.8C23.4 29 23 20.4 24 12Z',
    ),
  ),
  'growth-lotus': painting(
    grown({ at: 0.5, turn: 34 }, null, 'M1 28.4C10.4 28 17.4 32.8 21.4 42C11.4 43.2 4 38.6 1 28.4Z'),
    grown({ at: 0.5, turn: -34 }, null, 'M47.2 28C37.8 27.8 31 32.8 27 42C37 43.2 44.4 38.2 47.2 28Z'),
    grown(
      { at: 0.25, turn: 26 },
      'M4.8 15.8C11.4 17.6 15.6 21.4 17.4 26.8C17.4 32 19 36.6 21.8 40.8C11 37.2 5 28.8 4.8 15.8Z',
      'M7.4 19.6C8.4 26.4 11.6 31.8 16.6 35.4C13.8 30.4 12 24.8 7.4 19.6Z',
    ),
    grown(
      { at: 0.25, turn: -26 },
      'M43.4 15.4C36.8 17.4 32.6 21.2 30.8 26.6C30.8 32 29.4 36.6 26.6 40.8C37.4 37 43.2 28.4 43.4 15.4Z',
      'M40.8 19.2C39.8 26 36.8 31.6 32 35.2C34.6 30.2 36.4 24.6 40.8 19.2Z',
    ),
    grown(
      {},
      'M24.4 5.6C31.4 13.8 32.6 21.4 30 30.2C28.8 34.4 27 38 24.2 41.2C20.4 37.6 18.4 33.2 18 27.8C17.4 19.8 19.4 12.6 24.4 5.6Z',
      'M23.8 11.4C20.8 17.6 20.2 24.4 21.2 29.6C21.8 32.6 22.6 34.8 24 37C23.2 28.4 22.8 19.6 23.8 11.4Z',
    ),
  ),
});

// Each brush touch leaves paper in the middle. The last flower repeats the three petals of the night.
export const stepMark = (ink, light) =>
  `<svg viewBox="0 0 32 32" data-draw="dab">${stroke(ink, { fill: 'var(--step-ink)' })}${light ? stroke(light, { fill: 'var(--step-light)' }) : ''}</svg>`;

export const PETALS = ['step-petal', 'step-pair', 'step-bud', 'step-bloom'];

addDrawings({
  'step-petal': stepMark(
    'M12 25C4 19 11 11 23 6Q23 22 14 24Q19 20 20 11Q10 18 12 25Z',
    'M9 22Q8 17 14 12Q7 17 9 22ZM12 26Q15 19 18 17Q16 22 12 26Z',
  ),
  'step-pair': stepMark(
    'M16 26C10 23 6 19 4 10Q16 12 15 21Q13 16 8 15Q11 22 16 26ZM17 24C15 16 19 9 28 6C27 14 25 20 19 22Q23 17 24 11Q19 14 17 24Z',
    'M7 18Q10 24 14 26Q9 25 7 18ZM18 20Q18 12 25 8Q20 12 18 20Z',
  ),
  'step-bud': stepMark(
    'M16 24C9 16 11 10 17 3Q25 12 17 23Q20 15 17 8Q13 16 16 24ZM14 27Q5 24 5 12Q9 15 11 21L8 18Q10 24 14 27ZM17 27Q22 21 23 16L28 11C28 18 24 25 17 27Z',
    'M10 13Q10 8 16 4Q11 10 10 13ZM19 28Q24 25 26 21Q25 26 19 28Z',
  ),
  'step-bloom': stepMark(
    'M16 22C9 15 10 10 16 3Q25 12 17 21Q19 13 16 8Q13 14 16 22ZM14 24C7 24 3 18 1 10Q10 12 12 20L6 15Q8 20 14 24ZM18 24C27 21 29 15 31 9Q22 11 20 20Q23 16 26 15Q23 21 18 24Z',
    'M2 24Q7 23 16 26Q24 23 30 24C23 25 19 29 16 29Q10 26 2 24Z',
  ),
});

/** The four painted plants, in the order they grow. */
export const GROWTH = ['growth-seed', 'growth-sprout', 'growth-bud', 'growth-lotus'];

/** Spread the drawings across the steps, always ending with the open lotus. */
export const growthOf = (count, stages) =>
  Array.from({ length: count }, (_, i) => stages[count > 1 ? Math.round((i * (stages.length - 1)) / (count - 1)) : stages.length - 1]);

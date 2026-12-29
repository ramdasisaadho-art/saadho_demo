import { addDrawings } from '#components/icons/Ornament.jsx';
import { stroke } from '#components/icons/strokes.js';

// Each brush touch leaves paper in the middle. The last flower repeats the three petals of the night.
const mark = (ink, light) =>
  `<svg viewBox="0 0 32 32" data-draw="dab">${stroke(ink, { fill: 'var(--step-ink)' })}${light ? stroke(light, { fill: 'var(--step-light)' }) : ''}</svg>`;

export const PETALS = ['step-petal', 'step-pair', 'step-bud', 'step-bloom'];

addDrawings({
  'step-petal': mark(
    'M12 25C4 19 11 11 23 6Q23 22 14 24Q19 20 20 11Q10 18 12 25Z',
    'M9 22Q8 17 14 12Q7 17 9 22ZM12 26Q15 19 18 17Q16 22 12 26Z',
  ),
  'step-pair': mark(
    'M16 26C10 23 6 19 4 10Q16 12 15 21Q13 16 8 15Q11 22 16 26ZM17 24C15 16 19 9 28 6C27 14 25 20 19 22Q23 17 24 11Q19 14 17 24Z',
    'M7 18Q10 24 14 26Q9 25 7 18ZM18 20Q18 12 25 8Q20 12 18 20Z',
  ),
  'step-bud': mark(
    'M16 24C9 16 11 10 17 3Q25 12 17 23Q20 15 17 8Q13 16 16 24ZM14 27Q5 24 5 12Q9 15 11 21L8 18Q10 24 14 27ZM17 27Q22 21 23 16L28 11C28 18 24 25 17 27Z',
    'M10 13Q10 8 16 4Q11 10 10 13ZM19 28Q24 25 26 21Q25 26 19 28Z',
  ),
  'step-bloom': mark(
    'M16 22C9 15 10 10 16 3Q25 12 17 21Q19 13 16 8Q13 14 16 22ZM14 24C7 24 3 18 1 10Q10 12 12 20L6 15Q8 20 14 24ZM18 24C27 21 29 15 31 9Q22 11 20 20Q23 16 26 15Q23 21 18 24Z',
    'M2 24Q7 23 16 26Q24 23 30 24C23 25 19 29 16 29Q10 26 2 24Z',
  ),
  'step-ring': mark(
    'M17 5C29 4 33 23 20 27Q13 29 7 24L9 24C1 18 5 6 15 5L12 7ZM15 9C7 11 7 24 17 23C27 22 24 7 15 9Z',
    'M4 13Q3 24 15 28Q1 26 4 13ZM17 7Q23 7 25 13Q23 9 17 7Z',
  ),
  'step-dab': mark(
    'M17 4C25 5 30 12 27 20Q25 27 15 28L18 27C9 29 3 22 5 14Q6 6 17 4Z',
    'M6 15Q9 6 20 7Q11 9 6 15ZM16 29L26 24Q23 29 16 29Z',
  ),
});

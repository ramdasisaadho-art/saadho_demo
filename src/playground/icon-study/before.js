import { HOME, pose, stroke } from '#components/icons/strokes.js';

/* What stood there until the brush came: the fine pen's play and Theater, and the flame beside a question. */

const still = () => {};

/** One line of a pen, in a square of `box`. */
const line = (box, d) => ({ art: `<g transform="scale(${32 / box})" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></g>`, move: still });

export const films = {
  theater: line(20, 'M2.2 2.7C7.3 2.3 12.8 2.3 17.8 2.7 18.1 4.9 18.1 7.3 17.8 9.6 12.8 10 7.3 10 2.3 9.6 1.9 7.3 1.9 4.9 2.2 2.7ZM2.2 13.7Q10 13.1 17.7 13.6M2.3 17.4Q6.6 16.9 11.2 17.3'),
  play: {
    art: `<g transform="translate(0 -3.2) scale(1.6)">${stroke('M3 2.4C8 4.6 14 8.6 18 12 14 15.6 8 19.6 3.2 21.8 2.2 16 2 8 3 2.4Z')}</g>`,
    move: still,
  },
};

/** The flame of the brush's ornaments, which stood beside a question. */
export const flame = {
  title: 'Flame',
  art: `<g transform="translate(5.3 1) scale(2.133)">${stroke('M5.5 1.2C5.96 4.62 7.8 6.16 7.8 9.8A2.8 2.8 0 0 1 2.2 9.8C2.2 5.6 3.77 5.99 5.5 1.2ZM5.2 6.92C4.47 8.84 3.82 8.54 3.82 10.3A1.18 1.18 0 0 0 6.18 10.3C6.18 8.78 5.4 8.29 5.2 6.92Z', { fill: 'var(--ochre)' })}</g>`,
  move: (hand) => hand.move('drawing', [HOME, pose(0, -1, 1.06), HOME], 1.2),
};

import { frame, tickHairs } from '#components/icons/brushDrawings.js';
import { GOLD, PAPER, hair, laid, stroke } from '#components/icons/strokes.js';

/* Other marks for an answer, beside the site's own (tickInPrint, brushDrawings.js). How one is put down: strokes.js, hair and laid. */

/** The frame stays empty, and a tick is written over its edge. */
export const tickedFrame = {
  art: `<g style="opacity:calc(1 - .45*var(--icon-filled))">${frame}</g>` + laid(`<g transform="translate(-1.4 -2.6) scale(1.1)">${tickHairs('var(--clay-600)', GOLD)}</g>`),
  move() {},
};

const PETAL = 'M27.6 3.6C29.6 14 26.6 25.4 15.4 28.2 9 29.6 4.4 26 4 20 3.6 11.6 13 4.4 27.6 3.6Z';

/** A petal, filled with clay, its vein left bare. */
export const petal = {
  art:
    stroke(`${PETAL}M25.6 5.8C14 6.8 5.8 12.8 6.2 19.8 6.6 24.8 10.2 27.2 15 26 24 23.6 26.8 14.6 25.6 5.8Z`) +
    laid(stroke(PETAL, { fill: 'var(--clay-600)' }), 1.14) +
    laid(hair('M7.6 24.4Q12.4 20 15.4 17 19 13.2 23 9.6', { width: 1.9, color: PAPER, from: 0.3 }) + hair('M9 13.4Q13.4 8.6 20.6 6.6', { width: 1.2, color: GOLD, from: 0.5 })),
  move() {},
};

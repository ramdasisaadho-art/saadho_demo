import { GOLD, pose, stroke } from '#components/icons/strokes.js';
import { BrushProfile } from './BrushProfile.jsx';
import { BrushQuote } from './BrushQuote.jsx';
import { ShareStamp } from './ShareStamp.jsx';
import { TrailBead, TrailLight, TrailStroke } from './TrailMark.jsx';

// At 16px keep a clear strip of paper between the rising arrow and the single sweep below.
const share = {
  art:
    stroke('M4 11L16 1L28 11L25 14L18.5 9L18.5 20L13.5 20L13 9L7 14Z', { name: 'lift' }) +
    stroke('M1 18Q15 29 31 18Q28 30 16 30L19 29Q6 31 1 18Z', { name: 'cup' }) +
    stroke('M4 24Q11 30 24 27Q14 33 4 24ZM7 10L16 2L13 6Z', { fill: GOLD }),
  move(hand) {
    hand.pulse('lift', pose(0, -2, 1.03), 1.1);
    hand.pulse('cup', pose(0, 1, 1.04), 1, 0.1);
  },
};

export const boldSet = {
  share,
  shareSign: ShareStamp,
  quotation: BrushQuote,
  profile: BrushProfile,
  stepBead: TrailBead,
  stepFlame: TrailLight,
  stepThread: TrailStroke,
};

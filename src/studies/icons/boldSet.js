import { dialogue } from '#components/icons/brushDrawings.js';
import { GOLD, pose, stroke } from '#components/icons/strokes.js';
import { BrushProfile } from './BrushProfile.jsx';
import { BrushQuote } from './BrushQuote.jsx';
import { ShareStamp } from './ShareStamp.jsx';
import { TrailBead, TrailLight, TrailStroke } from './TrailMark.jsx';

// At 15px the question needs its own dark ground and a full two pixels under the hook.
const question = {
  art:
    stroke('M15 2C34 0 37 23 19 26L13 26L3 31L5 23C-3 15 1 4 15 2Z', { fill: 'var(--clay-600)' }) +
    stroke('M2 12Q4 1 20 2Q8 3 2 12Z', { fill: GOLD }) +
    stroke('M9 11C10 3 24 4 23 11C23 15 18 15 18 17L14 17C13 13 19 13 18.5 10.5Q17 7 13 12Z', {
      fill: 'color-mix(in srgb, var(--paper-painted) 68%, var(--pigment-gold))', name: 'hook',
    }) +
    stroke('M16 18.5C19.5 18.5 19.5 23.5 16 23.5C12.5 23.5 12.5 18.5 16 18.5Z', { fill: GOLD, name: 'dot' }),
  move: dialogue.move,
};

// The same bubble over the invitation to ask, at 36px: room there for a finer hook, and for the brush's dry edge.
const invitation = {
  art:
    stroke('M15 2C34 0 37 23 19 26L13 26L3 31L5 23C-3 15 1 4 15 2Z', { fill: 'var(--clay-600)' }) +
    stroke('M2.4 12.4Q4 2.6 17 2.6Q7 5 2.4 12.4ZM29.6 17Q27 23.6 18.6 24.8Q26 22 29.6 17Z', { fill: GOLD }) +
    stroke('M10.6 11C11.2 4.6 22.4 5 21.6 11.4C21.2 14.6 17.4 14.6 17.4 17.2L14.6 17C14 13.4 18.6 13.4 18.8 10.9Q18.2 7.6 13.6 11.6Z', {
      fill: 'color-mix(in srgb, var(--paper-painted) 68%, var(--pigment-gold))', name: 'hook',
    }) +
    stroke('M16 19.2C18.7 19.2 18.7 22.9 16 22.9C13.3 22.9 13.3 19.2 16 19.2Z', { fill: GOLD, name: 'dot' }),
  move: dialogue.move,
};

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
  question,
  invitation,
  share,
  shareSign: ShareStamp,
  quotation: BrushQuote,
  profile: BrushProfile,
  stepBead: TrailBead,
  stepFlame: TrailLight,
  stepThread: TrailStroke,
};

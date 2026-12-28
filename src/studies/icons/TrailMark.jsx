import { addDrawings, Ornament } from '#components/icons/Ornament.jsx';

// Keep the quiet scale of the first three beads. Two tapered passes join them to the flame.
addDrawings({
  'trail-bead': `<svg viewBox="0 0 16 16" data-draw="dab">
    <path fill="var(--clay-600)" d="M8 1C17 0 18 14 9 15C0 16 -2 3 8 1L5 3Z"/>
    <path fill="var(--pigment-gold)" d="M7 4Q12 3 12 8Q12 12 8 12Q4 12 4 8Q4 5 7 4Z"/>
    <path fill="var(--paper-painted)" d="M5 7Q6 4 10 5L7 6Z"/>
  </svg>`,
  'trail-stroke': `<svg viewBox="0 0 120 6">
    <path fill="var(--clay-500)" opacity=".6" d="M0 3Q21 1.2 66 2.1L53 2.5Q104 1.8 120 3Q71 4.9 28 3.8L36 3.5Z"/>
    <path fill="var(--pigment-gold)" d="M4 3.9Q28 5.5 53 4ZM74 1.6L109 2.4L88 1Z"/>
  </svg>`,
  'trail-light': `<svg viewBox="0 0 20 28" data-draw="dab">
    <path fill="var(--clay-500)" d="M11 0C12 7 1 10 1 18Q1 25 9 27C2 19 15 19 12 10Q22 21 11 27C20 25 22 16 16 9L17 13Z"/>
    <path fill="var(--pigment-gold)" d="M10 25C4 21 12 18 12 15Q17 21 10 25ZM3 14Q4 9 10 6Z"/>
  </svg>`,
});

/** The line still stretches and paints with its parent, including down the side on a phone. */
export const TrailBead = (props) => <Ornament {...props} name="trail-bead" />;
export const TrailLight = (props) => <Ornament {...props} name="trail-light" />;
export const TrailStroke = (props) => <Ornament {...props} name="trail-stroke" />;

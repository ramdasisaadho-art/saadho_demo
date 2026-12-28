import { check, lens, print } from '#components/icons/brushDrawings.js';
import { addDrawings } from '#components/icons/Ornament.jsx';
import { artOf, GOLD, PAPER, stroke } from '#components/icons/strokes.js';

// The line and the tag use the same clay print as the footer. Its glaze catches the edge of the brush.
const dab = (art, size, box = 32) =>
  `<svg viewBox="0 0 ${box} ${box}" width="${size}" height="${size}" data-draw="dab">${art}</svg>`;
const gold = (d) => stroke(d, { fill: GOLD });
const clay = (d) => stroke(d, { fill: 'url(#icon-clay-print)' });
const stamp = (art, size = 36) => dab(
  clay(print.path) +
    stroke(print.light, { fill: PAPER, light: 0.73 }) +
    `<g transform="translate(8 8) scale(.75)" fill="${PAPER}">${art}</g>`,
  size, 40,
);

// A hand-lettered asterisk. The three cuts meet in a seed of gold.
const star =
  stroke('M14 2L19 1L18 12L28 6L30 11L20 16L30 21L28 25L18 20L19 30L14 31L14 20L4 26L2 22L12 16L2 11L4 7L14 12Z') +
  gold('M15 12Q20 12 20 16Q20 20 16 20Q12 20 12 16Q12 13 15 12Z');

const quill =
  stroke('M3 27L8 19Q7 13 13 8L13 13L16 6Q21 3 30 2L25 13L18 15L23 16Q18 22 10 21L6 28Z') +
  gold('M6 24Q11 15 24 7L11 20ZM10 29Q15 26 28 28L23 30Z');
const lamp =
  stroke('M17 1C17 6 7 11 14 15Q12 12 17 8Q16 11 18 15C25 12 19 6 17 1ZM1 16Q15 21 31 16Q17 36 1 16Z') +
  gold('M7 30Q15 25 25 30ZM6 19Q14 25 26 19Q17 28 6 19Z');

export const STAMPS = ['print-quill', 'print-lens', 'print-check', 'print-lamp'];

addDrawings({
  'brush-star': dab(`<g fill="var(--section-accent)">${star}</g>`, 15),
  'print-star': stamp(star, 18),
  'print-quill': stamp(quill),
  'print-lens': stamp(artOf(lens)),
  'print-check': stamp(artOf(check)),
  'print-lamp': stamp(lamp),
});

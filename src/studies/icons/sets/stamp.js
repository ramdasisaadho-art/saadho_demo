import * as brush from '#components/icons/brushDrawings.js';
import { CLAY, GOLD, group, hair, laid, PAPER, stroke } from '#components/icons/strokes.js';
import { StampCircle } from './circles.jsx';
import { across, answer, dot, like, line, networksBy, paint, playOf, slide, whenOn } from './hands.js';
import { profileOf, quotationOf, rowDotOf, shareSignOf, stepsOf } from './signs.jsx';

/** A cut shape, printed full; what is cut out of it is the ground. */
const print = (d, name) => stroke(d, { name });
/** Where the colour lay thicker: a little gold along an edge. */
const edge = (d) => stroke(d, { fill: GOLD, name: 'texture', light: 0.85 });

const BLOCK = stroke('M15.6 1C24.4 .6 31.2 7.2 31 15.8C30.8 24.6 24.6 31.2 16 31C7.2 30.8 .8 24.4 1 16C1.2 7.6 7.4 1.4 15.6 1Z', { fill: 'var(--clay-600)' }) + edge('M2.8 14Q4.4 4.4 14 2.6Q6.4 6 2.8 14Z');
const RIBBON = 'M7 4.4Q7.2 2.6 9 2.6L23.2 2.8Q25 3 25 4.8L24.8 28.6Q24.4 30 23 29L16 23.2L8.8 29.2Q7.2 30 7 28.4Z';
const HOOK = 'M10.7 11.5C10.9 5.5 21.1 5.4 21.2 11.3C21.2 14.6 17.8 14.6 17.7 17.5L14.2 17.5C14.2 13.3 17.5 13.5 17.5 11.4C17.4 8.9 14.4 8.9 14.2 11.6Z';
const POINT = 'M16 18.9C18.7 18.9 18.7 22.8 16 22.8C13.3 22.8 13.3 18.9 16 18.9Z';
const question = print(`M15.8 2.6C25 2.2 30.4 7.6 30.2 14.2C29.8 22 23.4 26.8 15.6 26.4Q13.4 26.4 11.6 25.8L4.6 29.6Q3.4 30 3.8 28.6L5.6 22.8C2.6 20.4 1.6 17.6 1.8 14C2.2 7.4 7.6 2.9 15.8 2.6Z${HOOK}${POINT}`) + edge('M3.6 13.4Q4.6 5.4 14 4.2Q7.4 6.4 3.6 13.4Z');

/** Full shapes, as a block of wood leaves them. */
export default {
  name: 'stamp',
  title: 'Stamp',
  about: 'Full shapes, as a carved block prints them, with a little gold at an edge. The strongest: look whether they are too heavy beside thin letters.',
  drawings: {
    forward: like(brush.arrow, group('head', print('M2.4 13.4L16 13.2L15.6 7.8Q15.8 6 17.6 6.8Q24.6 10.4 30.4 15Q31.4 16 30.4 17Q24.2 21.8 17.4 25.2Q15.6 26 15.6 24.2L16.2 18.8L2.4 18.9Q1.2 16 2.4 13.4Z') + edge('M17.6 8.6Q24.4 12 28.6 15.4Q23 12.8 17.6 10.6Z'))),
    step: like(brush.steps, group('front', print('M8.4 6.8Q9 5.6 10.6 5.8L15.2 6.2Q21.4 10.4 26.4 15.2Q27.2 16 26.4 16.9Q21.6 21.8 15.8 25.8L10.8 26.2Q9 26.2 8.8 25Q12.6 20.8 16.4 16Q12.4 11.2 8.4 6.8Z') + edge('M11.4 7.4L14.8 7.6Q20 11 24 14.8Q18.4 11.8 14 8.8Z'))),
    down: like(brush.chevron, group('fold', print('M3.4 11.6Q2.6 9.4 5 9.6Q16 10.4 27 9.4Q29.6 9.4 28.6 11.4Q23.8 18 17.2 23.6Q16 24.4 14.8 23.6Q8.4 18.4 3.4 11.6Z') + edge('M6.4 11.2Q16 11.8 25.6 11Q16 13.4 8 13Z'))),
    exit: like(brush.door, print('M4.6 3.6Q9.6 2.6 15 2.8Q16.4 3 16.2 4.4L16 8Q12.4 8 9.8 8.4L9.6 23.6Q12.6 24 16 23.9L16.2 27.8Q16.2 29.2 14.8 29.2Q9.4 29.4 4.6 28.6Q3.4 28.4 3.4 27.2Q2.6 16 3.4 4.8Q3.4 3.8 4.6 3.6Z', 'door') + group('leave', print('M12.6 13.6L20.4 13.4L20.2 9.4Q20.4 7.8 21.8 8.6Q26.6 11.8 30.4 15.2Q31 16 30.4 16.8Q26.4 20.6 21.8 23.6Q20.4 24.4 20.2 22.8L20.4 18.7L12.6 18.8Q11.8 16 12.6 13.6Z')) + edge('M5 5Q9 4 14 4.2Q8.4 5 6 6.4Q5 12 5 18Q4.2 11 5 5Z')),

    search: like(brush.lens, group('glass', print('M13 2C20.4 1.8 25.2 7.4 24.8 13.6Q24.6 17 22.8 19.6L29.6 26.4Q30.4 27.4 29.4 28.4L28.2 29.6Q27.2 30.4 26.2 29.4L19.4 22.8C10.8 27.8 1.6 21.8 1.8 13C2 7 6.8 2.2 13 2ZM13.2 6.8C4.8 6.8 4.6 19.6 13 19.8C21.8 20 22 6.8 13.2 6.8Z') + edge('M3.4 12Q4.2 4.6 12.4 3.6Q6.4 5.8 3.4 12Z'))),
    narrow: like(brush.lines, print('M3.4 8.2Q16 7.4 28.6 8.2Q29.8 10.4 28.6 12.6Q16 13.2 3.4 12.6Q2.2 10.4 3.4 8.2ZM3.4 19.6Q16 18.8 28.6 19.6Q29.8 21.8 28.6 24Q16 24.6 3.4 24Q2.2 21.8 3.4 19.6Z') + group('near', dot(21, 10.4, 5) + dot(21, 10.4, 2, GOLD)) + group('far', dot(11, 21.8, 5) + dot(11, 21.8, 2, GOLD)), slide(5)),
    close: like(brush.cross, print('M4.8 8.2Q4 7.4 4.8 6.6L6.8 4.8Q7.6 4 8.4 4.8L27.4 24Q28 24.8 27.4 25.6L25.4 27.4Q24.6 28 23.8 27.4Z', 'left') + print('M23.8 4.6Q24.6 4 25.4 4.6L27.2 6.4Q28 7.2 27.2 8L8.2 27.2Q7.4 28 6.6 27.2L4.8 25.4Q4 24.6 4.8 23.8Z', 'right') + edge('M7.4 6.2L15 13.8L12.4 12.6L6.6 7.2Z')),

    play: like(brush.sail, playOf(print('M6.8 4.8Q7 2.6 9 3.4Q20.4 8.6 28.8 14.8Q30.2 16 28.8 17.2Q20.2 23.8 9 28.6Q7 29.4 6.8 27.2Q6 16 6.8 4.8Z') + edge('M8.6 5.6Q18.6 9.8 26.4 15.2Q17.4 11.2 10.2 8.4Q9 13.6 9 20Q7.8 12.8 8.6 5.6Z'), print('M7.6 4.8Q10.6 3.8 13.6 4.8Q14.4 16 13.6 27.2Q10.6 28.2 7.6 27.2Q6.8 16 7.6 4.8Z', 'first'), print('M18.8 4.8Q21.8 3.8 24.8 4.8Q25.6 16 24.8 27.2Q21.8 28.2 18.8 27.2Q18 16 18.8 4.8Z', 'last'))),
    again: like(brush.round, group('turn', print('M29.4 15.6L18.2 15.4Q16.8 15 17.8 13.8L20.8 10.9C14.8 6 6.2 10.6 7.4 18C8.8 25.6 19.6 26.2 22.8 19.6Q23.2 18.8 24.2 18.9L27.8 19.4Q28.8 19.6 28.4 20.6C22.8 34 2 31 2.6 15.8C3.2 3.2 17.6 -.8 24.8 7L27.6 4.2Q29 3.2 29.4 4.8Z') + edge('M4.4 15Q5.8 4.4 16 4Q7.6 6.4 4.4 15Z'))),
    theater: like(brush.wideScreen, group('frame', print('M1.6 7.6Q1.8 5.6 4 5.6Q16 4.6 28 5.4Q30.2 5.6 30.4 7.6Q31 16 30.4 24.4Q30.2 26.4 28 26.6Q16 27.4 4 26.6Q1.8 26.4 1.6 24.4Q1 16 1.6 7.6ZM12.4 10.4L12.2 21.8L21.8 16Z') + edge('M3.2 14Q3 8 4.6 7.2Q14 6.2 25 6.8Q12 7.4 5.2 8.6Q3.8 10 3.2 14Z'))),

    save: like(brush.ribbon, paint(RIBBON, GOLD) + print(`${RIBBON}M11.4 7L20.8 7L20.6 20.6L16 17L11.4 20.8Z`)),
    share: like(brush.bowl, print('M2.4 16.2Q3.4 15.2 6.8 15.6Q8.6 21.4 16 21.6Q23.4 21.4 25.2 15.6Q28.6 15.2 29.6 16.2Q28.6 28.6 16 28.8Q3.4 28.6 2.4 16.2Z', 'cup') + group('lift', print('M15 2.6Q16 1.6 17 2.6Q21 6.6 23.8 10.4Q24.4 11.8 23 11.8L18.4 11.4L18.4 18.4Q16 19.6 13.6 18.4L13.6 11.4L9 11.8Q7.6 11.8 8.2 10.4Q11 6.6 15 2.6Z') + edge('M15.4 4.6L10.8 9.8L14.6 9.4L14.6 16Q13.8 12 14 10.6L9.6 10.6Z'))),
    link: like(brush.chain, group('upper', print('M12.8 9.6L17.2 5.2C24.6 -1.6 33.6 7.4 26.8 14.8L22.4 19.2Q21.6 19.8 20.8 19.2L19.4 17.8Q18.8 17 19.4 16.2L23.8 11.8C27 8 24 5 20.2 8.2L15.8 12.6Q15 13.2 14.2 12.6L12.8 11.2Q12.2 10.4 12.8 9.6Z')) + group('lower', print('M19.2 22.4L14.8 26.8C7.4 33.6 -1.6 24.6 5.2 17.2L9.6 12.8Q10.4 12.2 11.2 12.8L12.6 14.2Q13.2 15 12.6 15.8L8.2 20.2C5 24 8 27 11.8 23.8L16.2 19.4Q17 18.8 17.8 19.4L19.2 20.8Q19.8 21.6 19.2 22.4Z')) + stroke('M11.4 18.4L18.4 11.4Q19.2 10.8 20 11.4L20.6 12Q21.2 12.8 20.6 13.6L13.6 20.6Q12.8 21.2 12 20.6L11.4 20Q10.8 19.2 11.4 18.4Z', { fill: GOLD, name: 'catch' })),
    tick: like(brush.check, print('M3.2 16.6Q2.6 15.8 3.4 15L6.2 12.6Q7 12 7.8 12.8L12.6 18.2L23.8 5.4Q24.6 4.6 25.4 5.4L28.4 8Q29.2 8.8 28.4 9.6L13.8 27Q12.8 28 11.8 27Z') + edge('M13 20.4L24.6 7L26 8.2Q19 15 13 20.4Z')),

    switch: like(brush.beadAcross, group(undefined, `<path d="M9.4 7.4H22.6C34 7.4 34 24.6 22.6 24.6H9.4C-2 24.6 -2 7.4 9.4 7.4Z"/>`, 0.42) + whenOn(stroke('M9.4 7.4H22.6C34 7.4 34 24.6 22.6 24.6H9.4C-2 24.6 -2 7.4 9.4 7.4Z', { fill: CLAY })) + across(dot(9.6, 16, 5.4, PAPER), 12.8)),

    question: like(brush.dialogue, question),
    invitation: like(brush.dialogue, question),
    time: like(brush.clock, print('M16 2.2C24 2 30 8 29.8 16C29.6 24 23.8 30 15.8 29.8C7.8 29.6 2 23.6 2.2 15.8C2.4 8 8.2 2.4 16 2.2ZM14.4 8.2L14.3 17.4L20.8 21.6Q21.8 22 22.4 21L23 20Q23.4 19 22.6 18.4L17.7 15.4L17.6 8.2Q16 7 14.4 8.2Z') + edge('M4 15Q5 5.6 14 4Q7.4 7 4 15Z')),
    picture: like(brush.picture, print('M2.4 6.6Q2.6 5 4.4 5Q16 4.2 27.6 4.8Q29.4 5 29.6 6.6Q30.2 16 29.6 25.4Q29.4 27 27.6 27.2Q16 27.8 4.4 27.2Q2.6 27 2.4 25.4Q1.8 16 2.4 6.6ZM6 8.4L6 20.6L11.6 14L18 20.4L21.2 17.2L26 21.4L26 8.2Z') + group('sun', dot(20.8, 12, 2.4, GOLD))),

    ...networksBy(
      {
        path: (d, name) => line(d, { width: 4.4, name }).replace('currentColor', PAPER),
        full: (d, name) => `<path data-stroke="${name}" d="${d}" fill="${PAPER}"/>`,
        point: (x, y, name) => group(name, dot(x, y, 2.6, PAPER)),
      },
      (sign) => BLOCK + `<g transform="translate(7.4 7.4) scale(.54)">${sign}</g>`,
      brush.networks,
    ),

    // Hollow, and full once it is chosen
    choice: answer(
      line('M9.4 4.6Q16 4 23 4.4C26.4 4.6 27.6 5.8 27.7 9.2Q28.1 16 27.6 23C27.4 26.4 26.2 27.6 22.8 27.7Q16 28.1 9 27.6C5.6 27.4 4.5 26.2 4.4 22.8Q4 16 4.4 9C4.6 5.8 5.8 4.8 9.4 4.6Z', { width: 2.7 }),
      laid(stroke('M8.6 2.8Q16 2.2 23.6 2.7C27.8 3 29.2 4.4 29.4 8.6Q29.8 16 29.3 23.6C29 27.8 27.6 29.2 23.4 29.4Q16 29.8 8.4 29.3C4.2 29 2.8 27.6 2.6 23.4Q2.2 16 2.7 8.4C3 4.4 4.4 3 8.6 2.8Z', { fill: 'var(--clay-600)' }) + edge('M4.4 12.6C4.4 6.4 6 4.8 12.6 4.6Q6.6 6.4 4.4 12.6Z'), 1.14) +
        hair('M9.4 16.4L14.2 21.4L22.8 10.6', { width: 4, color: PAPER, from: 0.3 }),
    ),
    either: answer(
      line('M16.3 3.4C23.6 3.2 28.8 8.6 28.6 16C28.4 23.4 23.2 28.8 15.8 28.6C8.4 28.4 3.2 23.2 3.4 15.8C3.6 8.6 8.8 3.6 16.3 3.4Z', { width: 2.7 }),
      laid(stroke('M16.4 2C24.4 1.8 30.2 7.8 30 16C29.8 24.2 24 30.2 15.8 30C7.6 29.8 1.8 24 2 15.8C2.2 7.8 8.2 2.2 16.4 2Z', { fill: 'var(--clay-600)' }) + edge('M3.8 14.4Q5 5.6 13.6 3.8Q7 7 3.8 14.4Z') + dot(16, 16, 4.6, PAPER), 1.14),
    ),

    playButton: StampCircle,
    quotation: quotationOf(print('M11.8 1.7Q13.4 1.2 14 2.7Q14.4 3.9 13.2 4.6Q9.9 6.7 9.7 9.9Q14.6 10.8 14.4 16.2Q14 22.7 7.7 22.7Q1 22.3 1.1 14.5Q1.6 5.2 11.8 1.7Z') + edge('M2.8 13.6Q3.6 7.2 9.6 4.2Q5 8.4 2.8 13.6Z')),
    // Full already, so what soaks into it is gold
    profile: profileOf({
      head: print('M14.2 3.4C17.8 3.3 20 6 19.9 9.2C19.8 12.6 17.4 14.8 13.9 14.7C10.4 14.6 8.1 12.2 8.2 8.9C8.3 5.8 10.6 3.5 14.2 3.4Z') + edge('M9.4 8.4Q10 5 13.4 4.4Q10.8 5.8 9.4 8.4Z'),
      body: print('M3.4 23.4C4 18.4 8.4 16.4 14 16.4C19.6 16.4 24 18.4 24.6 23.4Q24.7 25 23.2 25.1Q14 25.6 4.8 25.1Q3.3 25 3.4 23.4Z') + edge('M4.8 22.6Q6.2 18.8 12 17.8Q7.6 19.4 4.8 22.6Z'),
      face: 'M14 5.4C16.6 5.4 18 7.1 18 9.2C18 11.4 16.3 12.8 14 12.8C11.6 12.8 10.1 11.3 10.1 9.1C10.1 6.9 11.7 5.4 14 5.4Z',
      chest: 'M5.8 23.3C6.8 19.8 10 18.4 14 18.4C18 18.4 21.2 19.8 22.2 23.3Q14 23.8 5.8 23.3Z',
      ink: 'var(--pigment-gold)',
    }),
    shareSign: shareSignOf(BLOCK, { isFull: true }),
    ...stepsOf('stamp', {
      bead: '<path fill="var(--clay-600)" d="M4.1 .4C6.4 .3 7.8 2 7.7 4.1C7.6 6.3 6 7.7 3.8 7.6C1.6 7.5 .3 5.9 .4 3.8C.5 1.8 2 .5 4.1 .4Z"/><path fill="var(--pigment-gold)" d="M1.2 3.7Q1.5 1.8 3.6 1.2Q2 2.3 1.2 3.7Z"/>',
      flame: '<path fill="var(--clay-600)" d="M5.1 .5Q5.6 .1 5.9 .8C6.4 4 9.4 5.8 9.3 9.3C9.2 12.2 7.4 13.8 4.9 13.7C2.4 13.6 .7 11.9 .8 9.2C.9 5.8 4.6 4.6 5.1 .5Z"/><path fill="var(--pigment-gold)" d="M5.2 6.8C5.4 8.4 6.9 9 6.8 10.6C6.7 11.8 6 12.5 4.9 12.4C3.8 12.3 3.1 11.6 3.2 10.4C3.3 8.9 4.9 8.4 5.2 6.8Z"/>',
      thread: '<path d="M0 4Q60 3.4 120 3.9L119.7 6.1Q60 6.7 .4 6.1Z"/>',
    }),
    rowDot: rowDotOf({
      ring: group(undefined, print('M16.2 5C23 4.8 27.2 9.6 27 16.2C26.8 23 22.4 27.2 15.8 27C9 26.8 4.8 22.4 5 15.8C5.2 9.2 9.4 5.2 16.2 5Z'), 0.5),
      stroke: print('M6.4 1.6Q18 .8 29.6 1.6C34 2 35.6 4.6 35.4 8C35.2 11.6 33.8 14 29.6 14.4Q18 15.2 6.4 14.4C2 14 .4 11.4 .6 8C.8 4.4 2.2 2 6.4 1.6Z') + edge('M2.6 7.4Q3.2 3.4 8 3Q16 2.4 24 3Q12 3.6 7 4.4Q4 5 2.6 7.4Z'),
    }),
  },
};

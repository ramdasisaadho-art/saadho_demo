import { Paint } from '#components/ink/Paint.jsx';
import { Painted } from './ink/Painted.jsx';
import { Sign } from './ink/Sign.jsx';
import './quote-white.css';

/** How much paint the brush has. A wet one is full nearly to its end; a drier one is streaked at its edges, and its hairs go on alone for longer. */
const WET = { hair: 3, ink: 1.75, uses: 2.4, parts: 0.75, edges: 0.7, streak: 110, tuft: 24 };
const DRY = { hair: 2.3, ink: 1.6, uses: 3.4, parts: 1, edges: 2.5, streak: 280, tuft: 13 };

/**
 * One pull from left to right, as high as the words: full as far as they go, then it runs dry.
 * end: how much of the way is beyond the words, px
 */
const pull = (brush) => (width, height, end) => {
  // The hand rises a little and sinks again, and presses unevenly: its edges are never straight
  const sway = Math.min(9, height * 0.045);
  const line = (s) => [width * s, height / 2 + sway * (0.4 - Math.sin(0.5 + s * 3.1)) + sway * 0.25 * Math.sin(s * 9)];
  // (and less towards the end, where it lifts the brush)
  const breadth = (s) => height - sway * (1.2 + Math.sin(s * 5.2 + 1) + 0.5 * Math.sin(s * 11)) - height * 0.1 * s ** 4;
  const hand = { length: width, steps: Math.round(width / 7), way: 'right', at: 0, takes: 1700 };
  const dries = 1 - end / width;
  // (another place in each)
  const odd = (width % 89) / 89;
  return [
    {
      ...hand,
      ...brush,
      line,
      breadth,
      dries,
      nose: Math.min(0.3, 34 / height),
      ragged: 13,
      furrow: { dries: dries + (0.3 * end) / width, uses: 3, streak: brush.streak * 1.8, uneven: 1, ink: 0.2 },
    },
    // Hairs that stand off from the brush, over it and under it
    ...[[-1, 0.2 + 0.3 * odd], [1, 0.45 - 0.35 * odd]].map(([side, from], i) => ({
      ...hand,
      line: (s) => {
        const at = from + s * 0.5;
        return [width * at, line(at)[1] + side * (breadth(at) / 2 + 1 + 1.6 * Math.sin(s * 3))];
      },
      length: width * 0.5,
      breadth: () => 6,
      seed: 9 + i,
      ink: 0.62,
      dries: 0.4,
      hair: 2,
      nose: 0,
      ragged: 60,
      streak: 120,
      furrow: { ink: 0 },
    })),
  ];
};

const quoteOn = (className, brush) => {
  const draw = pull(brush);
  return (props) => {
    const strokes = (
      <>
        <Paint className="quote-white__paint" draw={draw} seed={5} />
        <Sign className="quote-white__sign" />
      </>
    );
    return <Painted {...props} className={`${className} ${props.className}`} size="t-statement-l" strokes={strokes} />;
  };
};

/** The words on one pull of a very broad brush, full of white paint. */
export const QuoteWhite = quoteOn('quote-white', WET);

/** The same with a drier brush. */
export const QuoteWhiteDry = quoteOn('quote-white quote-white--dry', DRY);

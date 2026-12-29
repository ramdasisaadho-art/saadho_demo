import { Ink } from '#components/ink/Ink.jsx';
import { Painted } from '#components/articles/ink/Painted.jsx';
import './quote-night.css';

export const sweep = (width, height) => ({
  line: (s) => [width * s, height * (0.5 + 0.018 * Math.sin(s * 5 + 0.6))],
  length: width,
  breadth: (s) => height * (0.92 - 0.05 * s + 0.03 * Math.sin(s * 11)),
  ink: 1.45,
  dries: 0.86,
  hair: 3.2,
  // Its corners no rounder in a tall one, whose words begin close to them
  nose: Math.min(0.3, 40 / height),
  ragged: 16,
});

/** One dark sweep of a very broad brush, and the words in the colour of the paper on it. */
export function QuoteNight(props) {
  return <Painted {...props} className={`quote-night ${props.className}`} size="t-statement-l" strokes={<Ink className="quote-night__sweep" draw={sweep} seed={6} gold={[[0.7, 0.86], [0.42, 1]]} />} />;
}

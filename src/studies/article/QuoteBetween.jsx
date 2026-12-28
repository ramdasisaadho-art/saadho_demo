import { Ink } from './ink/Ink.jsx';
import { Painted } from './ink/Painted.jsx';
import './quote-between.css';

/** A stroke that rises a little and comes down again; or, from the other side, the same one turned over. */
const bow = (isBack) => (width, height) => ({
  line: (s) => [width * (isBack ? 1 - s : s), height * (0.5 + (isBack ? -0.2 : 0.2) * (1 - 2 * Math.sin(Math.PI * (0.12 + 0.8 * s))))],
  length: width,
  breadth: (s) => height * (0.52 - 0.2 * s),
  dries: 0.36,
  hair: 1.8,
  nose: 1,
});

/** Two strokes: one opens it from the left, one closes it from the right. */
export function QuoteBetween(props) {
  const strokes = (
    <>
      <Ink className="quote-between__stroke" draw={bow(false)} seed={8} gold={[[0.2, 0.7], [0.1, 0.6]]} />
      <Ink className="quote-between__stroke quote-between__stroke--closes" way="left" draw={bow(true)} seed={9} gold={[[0.2, 0.7], [0.1, 0.6]]} />
    </>
  );
  return <Painted {...props} className={`quote-between ${props.className}`} size="t-statement-l" strokes={strokes} />;
}

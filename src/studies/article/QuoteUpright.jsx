import { Ink } from '#components/ink/Ink.jsx';
import { Painted } from '#components/articles/ink/Painted.jsx';
import './quote-upright.css';

const upright = (width, height) => ({
  line: (s) => [width * (0.5 + 0.1 * Math.sin(s * 2.6 + 0.4)), height * s],
  length: height,
  breadth: (s) => width * (0.86 - 0.18 * s + 0.08 * Math.sin(1 + s * 6)),
  ink: 1.1,
  dries: 0.46,
  hair: 1.6,
  nose: 1,
  ragged: 2.5,
});

/** One long upright stroke at the side of the words, as long as they are. */
export function QuoteUpright(props) {
  return <Painted {...props} className={`quote-upright ${props.className}`} strokes={<Ink className="quote-upright__stroke" way="down" draw={upright} seed={2} gold={[[0.3, 0.75], [0.12, 0.8]]} />} />;
}

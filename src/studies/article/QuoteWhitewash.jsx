import { Paint } from '#components/ink/Paint.jsx';
import { Painted } from './ink/Painted.jsx';
import { Sign } from './ink/Sign.jsx';
import './quote-whitewash.css';

/** How broad the brush is, about, px, and how far each stroke leans, as a share of that. */
const BRUSH = 104;
const LEANS = 0.42;

/** As a wall is whitewashed: stroke beside stroke, each from above down, leaning a little, none as long as the one before. */
function strokes(width, height) {
  const lean = BRUSH * LEANS;
  const count = Math.max(2, Math.round((width - lean) / (BRUSH * 0.88)));
  const apart = (width - lean) / (count + 0.14);
  return Array.from({ length: count }, (_, i) => {
    const [top, foot] = [height * 0.02 + 15 * (1 + Math.sin(i * 2.4 + 1)), height - 17 * (1 + Math.sin(i * 1.9 + 4))];
    const x = apart * (i + 0.57);
    return {
      line: (s) => [x + lean * (1 - s) + 4 * Math.sin(s * 3 + i), top + (foot - top) * s],
      length: foot - top,
      breadth: (s) => apart * (1.09 + 0.06 * Math.sin(s * 4 + i * 2)),
      seed: i * 3,
      ink: 1.5,
      dries: 0.5,
      hair: 3,
      nose: 0.5,
      ragged: 7,
      way: 'down',
      at: i * 170,
      takes: 900,
    };
  });
}

/** The words on whitewash, laid with a broad brush from above down. */
export function QuoteWhitewash(props) {
  const under = (
    <>
      <Paint className="quote-whitewash__paint" draw={strokes} seed={2} />
      <Sign className="quote-whitewash__sign" />
    </>
  );
  return <Painted {...props} className={`quote-whitewash ${props.className}`} size="t-statement-l" strokes={under} />;
}

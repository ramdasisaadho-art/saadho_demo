import { Paint } from '#components/ink/Paint.jsx';
import { wayThrough } from '#components/ink/way.js';
import { Painted } from './ink/Painted.jsx';
import { Sign } from './ink/Sign.jsx';
import './quote-round.css';

/** How it goes round, from the right at the top over the foot to the left, and back over the top: in shares of a round, and which way one sees it go. */
const FROM = -0.07;
const MOVES = [[0.42, 'left'], [0.93, 'right']];
const POINTS = 160;

/** Paint set down in the middle, then one round sweep about it, which runs dry where it comes to its beginning. */
function round(width, height) {
  const brush = Math.min(height * 0.4, width * 0.32);
  // (a little squarer than an oval, so that the corners of the words are on it)
  const squarer = (n) => Math.sign(n) * Math.abs(n) ** 0.76;
  const points = Array.from({ length: POINTS + 1 }, (_, k) => {
    const angle = 2 * Math.PI * (FROM + ((MOVES.at(-1)[0] - FROM) * k) / POINTS);
    return [width / 2 + ((width - brush) / 2) * squarer(Math.cos(angle)), height / 2 + ((height - brush) / 2) * squarer(Math.sin(angle)), brush];
  });
  const { placeOf, ...way } = wayThrough(points);
  const placeAt = (turned) => placeOf(Math.round(((turned - FROM) / (MOVES.at(-1)[0] - FROM)) * POINTS));
  const middle = [width / 2, height / 2, width / 2 - brush * 0.72, height / 2 - brush * 0.72];
  const [long, high] = [width - brush * 1.3, height - brush * 1.2];
  return [
    { line: (s) => [(width - long) / 2 + long * s, height / 2], length: long, breadth: () => high, ink: 1.6, dries: 0.9, hair: 3, nose: 0.6, ragged: 8, way: 'right', at: 0, takes: 800 },
    ...MOVES.map(([to, seen], i) => ({
      ...way,
      only: [i ? placeAt(MOVES[i - 1][0]) : 0, placeAt(to)],
      pools: [middle],
      seed: 5,
      ink: 1.42,
      dries: 0.7,
      hair: 3,
      nose: 0.3,
      ragged: 14,
      steps: Math.round(way.length / 5),
      way: seen,
      at: 350 + i * 620,
      takes: 1000,
    })),
  ];
}

/** The words on one round sweep. */
export function QuoteRound(props) {
  const under = (
    <>
      <Paint className="quote-round__paint" draw={round} seed={3} />
      <Sign className="quote-round__sign" />
    </>
  );
  return <Painted {...props} className={`quote-round ${props.className}`} size="t-statement-l" strokes={under} />;
}

import { Drawn } from './Drawn.jsx';
import { paint } from './brushLetter.js';
import { useTaken } from './opening.js';
import './start-flower.css';

/* Six touches of the brush round a drop of gold, in hundredths: each set down at the middle, pressed, and lifted; no two quite alike */
const PETALS = [0, 1, 2, 3, 4, 5].map((k) => {
  const turn = k * 60 + 4 * Math.sin(k * 2.3);
  const [end, side, other] = [47 + 3 * Math.sin(k * 1.7), 13 + 1.5 * Math.sin(k * 2.9), 12 + 1.5 * Math.cos(k * 1.3)];
  const lean = 2.5 * Math.sin(k * 4.1);
  return { turn, d: `M0-13C${-side.toFixed(1)}-20 ${-side.toFixed(1)}-${(end - 9).toFixed(1)} ${lean.toFixed(1)}-${end.toFixed(1)}C${(lean + 3).toFixed(1)}-${(end - 5).toFixed(1)} ${other.toFixed(1)}-30 0-13Z` };
});
const { ink: DROP } = paint({ strokes: [], dabs: [[0, 0, 7.5]] });

/** Before the first word stands a small painted flower, a manuscript's pushpika. The words are left as they are. */
export function StartFlower({ paragraph }) {
  useTaken(paragraph, 'start-flower');
  return (
    <Drawn paragraph={paragraph}>
      <svg className="start-flower__drawn" viewBox="-50 -50 100 100" focusable="false">
        {PETALS.map(({ turn, d }) => (
          <path key={turn} transform={`rotate(${turn.toFixed(1)})`} d={d} />
        ))}
        <path className="start-flower__gold" d={DROP} />
      </svg>
    </Drawn>
  );
}

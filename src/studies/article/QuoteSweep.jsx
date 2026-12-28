import { Paint } from '#components/ink/Paint.jsx';
import { wayThrough } from '#components/ink/way.js';
import { Painted } from './ink/Painted.jsx';
import { Sign } from './ink/Sign.jsx';
import './quote-sweep.css';

/** How broad the brush may get, about, px, and as a share of its way, before it goes over once more; and how much of it goes over the pass before. */
const BRUSH = 190;
const SHARE = 0.28;
const OVER = 0.12;

/** There and back, without lifting the brush: over to the right, round, and back to the left; for many words once or twice more. */
function sweep(width, height) {
  const passes = Math.max(2, Math.round(height / Math.min(BRUSH, width * SHARE)));
  const brush = height / ((passes - 1) * (1 - OVER) + 1);
  const apart = brush * (1 - OVER);
  // The turn: as round as there is room for, the brush on its edge where there is little
  const room = Math.min(brush, width * 0.16);
  const round = Math.min(apart / 2, room * 0.38);
  const onEdge = Math.min(1 - OVER, (room - round) / (brush / 2));
  // (…whose inner hairs then come back over the middle of it by so much)
  const crossed = Math.max(0, (brush / 2) * onEdge - round);
  const points = [];
  const ends = [];
  const pivots = [];
  for (let i = 0; i < passes; i++) {
    const [isBack, isLast] = [i % 2 === 1, i === passes - 1];
    const y = brush / 2 + i * apart;
    const [from, to] = [i ? room : 0, isLast ? 0 : room];
    const along = width - from - to;
    for (let k = 0; k <= 40; k++) {
      const x = from + (along * k) / 40;
      const free = Math.sin((Math.PI * k) / 40);
      points.push([isBack ? width - x : x, y + brush * 0.035 * free * Math.sin(k * 0.13 + i * 2), brush * (1 + 0.03 * free * Math.sin(k * 0.2 + i))]);
    }
    for (let k = 1; k < 24 && !isLast; k++) {
      const turned = (Math.PI * k) / 24;
      const out = room - round * Math.sin(turned);
      points.push([isBack ? out : width - out, y + apart / 2 - (apart / 2) * Math.cos(turned), brush * (1 - (1 - onEdge) * Math.sin(turned) ** 1.5)]);
    }
    ends.push(points.length - 1);
    // Paint gathers where the brush turns on itself
    if (!isLast) pivots.push([(isBack ? room : width - room) + (isBack ? 0.4 : -0.4) * crossed, y + apart / 2, brush * 0.2 + crossed * 0.8, brush * 0.13 + crossed * 0.35]);
  }
  const { placeOf, ...way } = wayThrough(points);
  return ends.map((end, i) => ({
    ...way,
    only: [i ? placeOf(ends[i - 1]) : 0, i === passes - 1 ? 1 : placeOf(end)],
    pools: pivots.slice(Math.max(0, i - 1), i + 1),
    ink: 1.42,
    dries: 1 - 0.5 / passes,
    hair: 3,
    nose: 0.24,
    ragged: 15,
    steps: Math.round(way.length / 5),
    way: i % 2 ? 'left' : 'right',
    at: i * 520,
    takes: 1100,
  }));
}

/** One broad white sweep, there and back, under the whole quotation. */
export function QuoteSweep(props) {
  const strokes = (
    <>
      <Paint className="quote-sweep__paint" draw={sweep} seed={5} />
      <Sign className="quote-sweep__sign" />
    </>
  );
  return <Painted {...props} className={`quote-sweep ${props.className}`} size="t-statement-l" strokes={strokes} />;
}

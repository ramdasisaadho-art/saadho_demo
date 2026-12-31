import { useRef } from 'react';
import { Ornament } from '#components/icons/Ornament.jsx';
import { useNear } from '#lib/hooks.js';
import { Lamplight } from '#sections/parts/Lamplight.jsx';
import './wash-light.css';

// Where a ripple catches the light, on each painting. Across, down and length as percentages of the whole image.
const sunrise = [
  [47, 44, 3], [46, 46, 5], [49, 49, 3], [45, 51, 2], [47, 55, 4],
  [40, 71, 2], [38, 74, 4], [48, 82, 5], [59, 85, 5], [62, 88, 3],
  [61, 91, 7], [64, 93, 4], [75, 86, 3], [81, 83, 5], [85, 78, 3],
];
const evening = [
  [55, 53, 3], [61, 52, 4], [78, 55, 3], [83, 54, 2], [81, 59, 4],
  [48, 69, 5], [55, 73, 4], [60, 80, 3], [66, 84, 5], [70, 86, 4],
  [68, 89, 6], [69, 93, 4], [66, 96, 8], [79, 80, 5], [89, 68, 3],
];

/** Match the painting's cover crop. Each brush stroke lights briefly as a wave passes, a little later further downstream. */
export function WashLight({ painting, opening }) {
  const layer = useRef(null);
  const near = useNear(layer);
  const [x, y] = painting.position.split(' ');
  return (
    <div
      ref={layer} aria-hidden="true" className="wash-light"
      style={{
        '--wash-x': x, '--wash-y': y, '--wash-ratio': painting.width / painting.height,
        '--lamp-at': opening ? '54%' : '62%', '--lamp-reach': opening ? '15%' : '10%',
        '--lamp-play': near ? 'running' : 'paused',
      }}
    >
      <Lamplight lit={near} blend="add" />
      {(opening ? sunrise : evening).map(([left, top, width], at) => (
        <span
          key={at} className="wash-light__ripple"
          style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, '--wash-beat': at % 3, '--wash-start': at * 7 % 15 }}
        >
          <Ornament name="rule-s" stretch className="wash-light__fleck" />
        </span>
      ))}
    </div>
  );
}

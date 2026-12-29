import { Photo } from '#components/Photo.jsx';
import { coverSizes } from '#lib/coverSizes.js';
import { photoOf } from '../../given/section.js';
import { useOpening } from './useOpening.js';
import './letters.css';

const EMBRACE = photoOf('seva-embrace', { position: '50% 12%', positionNarrow: '46% 12%' });
// Her face, and the one beside it: where they are in the photograph, and how far they reach
const FACES = [
  { at: [0.5, 0.33], reach: [0.105, 0.2], when: 0 },
  { at: [0.355, 0.385], reach: [0.065, 0.125], when: 0.07 },
];

/**
 * The last sentence as large as the window, a photograph alive in its letters; then a face comes softly out of them, and from there they run together like water, until
 * the photograph is whole and the sentence stands small at its foot. two, last: the words
 */
export default function Letters({ two, last }) {
  const { scene, photo, letters, canvas, is, hasWater } = useOpening(FACES);
  return (
    <div className="letters">
      <p className="letters__two t-lede">{two}</p>
      <div className="letters__scene" ref={scene} data-is={is} data-water={hasWater || undefined}>
        <div className="letters__photo" ref={photo} style={{ '--pos': EMBRACE.position, '--pos-narrow': EMBRACE.positionNarrow }}>
          <Photo photo={EMBRACE} sizes={coverSizes(EMBRACE, '100vw', '100vh')} style={{ objectPosition: 'var(--frame)' }} />
        </div>
        <p className="letters__large t-display" ref={letters} aria-hidden="true">
          {last}
        </p>
        {is !== 'open' && <canvas className="letters__water" ref={canvas} aria-hidden="true" />}
        <p className="letters__small t-title">{last}</p>
      </div>
    </div>
  );
}

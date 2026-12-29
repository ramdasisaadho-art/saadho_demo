import { PHOTOS } from './photos.js';
import { WalkFrame } from './WalkFrame.jsx';
import './walk-annadanam.css';

const MEAL = { ...PHOTOS.meal, position: '50% 60%' };

/** The document's extra lines on Annadanam, beside the meal. It stands on the streams' ground, right after them. */
export function WalkAnnadanam({ text }) {
  return (
    <div className="dana-walk-annadanam">
      <WalkFrame className="dana-walk-annadanam__photo" photo={MEAL} />
      <p className="dana-walk-annadanam__text t-statement-m">{text}</p>
    </div>
  );
}

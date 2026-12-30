import { useState } from 'react';
import { EaseThirdFirst } from './EaseThirdFirst.jsx';
import { EaseThirdGiver } from './EaseThirdGiver.jsx';
import './ease-third.css';

export const theme = 'dusk';

/**
 * The top of the Donate page, in one photograph. The first screen is close to a gift as it passes from two hands to a child; as one scrolls, the camera draws
 * back from the gift, up along the arm that holds it out, until the one who gives is in the picture too. There it stays, the whole photograph, beside
 * “Dāna transforms the one who gives” and the thoughts that follow, one at a time.
 */
export default function EaseThird({ words: { hero, dana, bar } }) {
  // The key of what one would give to; null: the page's own photograph
  const [cause, setCause] = useState(null);
  return (
    <div className="ease-third">
      <EaseThirdFirst hero={hero} offer={bar.button} cause={cause} onCause={(key) => setCause(key === cause ? null : key)} />
      <EaseThirdGiver dana={dana} hint={hero.hint} slides={hero.slides} cause={cause} />
    </div>
  );
}

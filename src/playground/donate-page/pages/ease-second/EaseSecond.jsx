import { useState } from 'react';
import { EaseSecondFirst } from './EaseSecondFirst.jsx';
import { EaseSecondGiver } from './EaseSecondGiver.jsx';
import './ease-second.css';

export const theme = 'dusk';

/**
 * The top of the Donate page. The first screen is made of what one can give to: upright photographs side by side, like the leaves of a folding screen. As
 * one scrolls they draw together and the screen opens, from its middle to both sides: behind it is a shawl laid round two people, the picture that stays
 * beside all that follows, one thought at a time, “Dāna transforms the one who gives”.
 */
export default function EaseSecond({ words: { hero, dana, bar } }) {
  // The key of what one would give to; null: none, all of them stand side by side
  const [cause, setCause] = useState(null);
  return (
    <div className="ease-second" style={{ '--n': hero.slides.length }}>
      <EaseSecondFirst hero={hero} offer={bar.button} cause={cause} onCause={(key) => setCause(key === cause ? null : key)} />
      <EaseSecondGiver dana={dana} hint={hero.hint} />
    </div>
  );
}

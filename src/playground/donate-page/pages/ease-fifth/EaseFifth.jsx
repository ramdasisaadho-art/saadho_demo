import { useState } from 'react';
import { EaseFifthFirst } from './EaseFifthFirst.jsx';
import { EaseFifthGiver } from './EaseFifthGiver.jsx';
import './ease-fifth.css';

export const theme = 'dusk';

/**
 * The top of the Donate page. The first screen is two people: at the right, in the light, a child with a gift in his hands; at the left, in the shade under
 * “Donate to Saadho”, the one who gives. As one scrolls, nothing moves but the light: the shade lifts, the words go, and she is there, wrapped in wool
 * as blue as the gift. She stays beside all that follows, one thought at a time, “Dāna transforms the one who gives”.
 */
export default function EaseFifth({ words: { hero, dana, bar } }) {
  // The key of what one would give to; null: the page's own photograph
  const [cause, setCause] = useState(null);
  return (
    <div className="ease-fifth" data-shown={cause ?? 'page'}>
      <EaseFifthFirst hero={hero} offer={bar.button} cause={cause} onCause={(key) => setCause(key === cause ? null : key)} />
      <EaseFifthGiver dana={dana} hint={hero.hint} />
    </div>
  );
}

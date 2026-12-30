import { useState } from 'react';
import { EaseSixthFirst } from './EaseSixthFirst.jsx';
import { EaseSixthGiver } from './EaseSixthGiver.jsx';
import './ease-sixth.css';

export const theme = 'dusk';

/**
 * The top of the Donate page. One photograph, a shawl laid round an old woman, stands still through all of it. The first screen is the shade that lies over
 * it, with the page's words; as one scrolls the shade goes up with them, and under its edge it is day: the light climbs over the shawl, the one who is given
 * to and last the one who gives, and in that light the photograph stays beside what follows, one thought at a time, “Dāna transforms the one who gives”.
 */
export default function EaseSixth({ words: { hero, dana, bar } }) {
  // The key of what one would give to; null: the page's own photograph
  const [cause, setCause] = useState(null);
  return (
    <div className="ease-sixth" data-shown={cause ?? 'page'}>
      <EaseSixthFirst hero={hero} offer={bar.button} cause={cause} onCause={(key) => setCause(key === cause ? null : key)} />
      <EaseSixthGiver dana={dana} hint={hero.hint} />
    </div>
  );
}

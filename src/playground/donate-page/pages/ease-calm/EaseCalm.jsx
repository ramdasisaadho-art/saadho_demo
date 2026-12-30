import { useState } from 'react';
import { EaseCalmFirst } from './EaseCalmFirst.jsx';
import { EaseCalmGiver } from './EaseCalmGiver.jsx';
import './ease-calm.css';

export const theme = 'dusk';

/**
 * The top of the Donate page. A gift goes from hand to hand; as one scrolls it opens, right under the hands that hold it, and is a shawl round two people:
 * the picture that stays beside all that follows, one thought at a time, “Dāna transforms the one who gives”.
 */
export default function EaseCalm({ words: { hero, dana, bar } }) {
  // The key of what one would give to; null: the page's own photograph
  const [cause, setCause] = useState(null);
  return (
    <div className="ease-calm" data-shown={cause ?? 'page'}>
      <EaseCalmFirst hero={hero} offer={bar.button} cause={cause} onCause={(key) => setCause(key === cause ? null : key)} />
      <EaseCalmGiver dana={dana} hint={hero.hint} />
    </div>
  );
}

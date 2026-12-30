import { useState } from 'react';
import { EaseToldFirst } from './EaseToldFirst.jsx';
import { EaseToldGifts } from './EaseToldGifts.jsx';
import './ease-told.css';

export const theme = 'dusk';

/**
 * The top of the Donate page. A cloth is given from hand to hand; as one scrolls it opens, right under the hands that give it, and is a shawl round two
 * people. That picture stays, and beside it is told, one thought at a time, what giving does in the one who gives.
 */
export default function EaseTold({ words: { hero, dana, bar } }) {
  // The key of what one would give to; null: the page's own photograph
  const [cause, setCause] = useState(null);
  return (
    <div className="ease-told-page" data-gives={cause ?? 'page'}>
      <EaseToldFirst hero={hero} offer={bar.button} cause={cause} onCause={(key) => setCause(key === cause ? null : key)} />
      <EaseToldGifts dana={dana} />
    </div>
  );
}

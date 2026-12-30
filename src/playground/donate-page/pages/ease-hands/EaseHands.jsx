import { useState } from 'react';
import { EaseHandsFirst } from './EaseHandsFirst.jsx';
import { EaseHandsGives } from './EaseHandsGives.jsx';
import './ease-hands.css';

export const theme = 'dusk';

/**
 * The top of the Donate page. A hand lets an offering fall. As one scrolls, right where it falls and as wide as it, wool comes to light and opens to both
 * sides, until it is a shawl laid round someone: the large picture of what follows, “Dāna transforms the one who gives”.
 */
export default function EaseHands({ words: { hero, dana, bar, meta } }) {
  // The key of what one would give to; null: the page's own photograph
  const [cause, setCause] = useState(null);
  return (
    <div className="ease-hands" data-shown={cause ?? 'page'}>
      <EaseHandsFirst hero={hero} offer={bar.button} lede={meta.description.match(/Offer yours[^.]*\./)[0]} cause={cause} onCause={(key) => setCause(key === cause ? null : key)} />
      <EaseHandsGives dana={dana} />
    </div>
  );
}

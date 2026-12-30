import { useState } from 'react';
import { EaseFirst } from './EaseFirst.jsx';
import { EaseGifts } from './EaseGifts.jsx';
import './ease.css';

export const theme = 'dusk';

/**
 * The top of the Donate page. A gift goes from hand to hand and fills the window; as one scrolls it opens, right under the hands that hold it, and is a
 * shawl round two people: the first picture of what follows, “Dāna transforms the one who gives”.
 */
export default function Ease({ words: { hero, dana, bar, meta } }) {
  // The key of what one would give to; null: the page's own photograph
  const [cause, setCause] = useState(null);
  return (
    <div className="ease" data-shown={cause ?? 'page'}>
      <EaseFirst hero={hero} offer={bar.button} lede={meta.description.match(/Offer yours[^.]*\./)[0]} cause={cause} onCause={(key) => setCause(key === cause ? null : key)} />
      <EaseGifts dana={dana} />
    </div>
  );
}

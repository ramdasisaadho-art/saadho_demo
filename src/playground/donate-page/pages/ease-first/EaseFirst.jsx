import { useRef, useState } from 'react';
import { EaseFirstGiver } from './EaseFirstGiver.jsx';
import { EaseFirstTop } from './EaseFirstTop.jsx';
import './ease-first.css';

export const theme = 'dusk';

/**
 * The top of the Donate page. A gift goes from hand to hand. As one scrolls, the photograph pales until only the gift in the two hands is left; it turns into
 * wool in a hand, and opens: a shawl laid round two people, the picture that stays beside “Dāna transforms the one who gives”, one thought at a time.
 */
export default function EaseFirst({ words: { hero, dana, bar } }) {
  // The key of what one would give to; null: the page's own photograph
  const [cause, setCause] = useState(null);
  const root = useRef(null);
  return (
    <div className="ease-first" ref={root} data-shown={cause ?? 'page'}>
      <EaseFirstTop
        hero={hero}
        offer={bar.button}
        cause={cause}
        onCause={(key) => setCause(key === cause ? null : key)}
        // (narrow: the photograph is set so that its gift ends right over the words, however many they are)
        onRoom={(px) => root.current.style.setProperty('--words-high', `${px}px`)}
      />
      <EaseFirstGiver dana={dana} hint={hero.hint} />
    </div>
  );
}

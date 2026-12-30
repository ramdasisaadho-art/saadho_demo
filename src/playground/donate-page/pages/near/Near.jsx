import { useCallback, useRef } from 'react';
import { NearCauses } from './NearCauses.jsx';
import { NearFirst } from './NearFirst.jsx';
import { NearGive } from './NearGive.jsx';
import { NearWinter } from './NearWinter.jsx';
import './near.css';

export const theme = 'dusk';

/** They step out onto the paper: the whole Donate page. */
export default function Near({ words, giving }) {
  const { hero, dana, winter, form } = words;
  const first = useRef(null);
  const give = useRef(null);
  // The page's pictures of those who stand for a cause, by its key: at the giving they come along
  const people = useRef({});
  const offer = useCallback((button, e) => give.current.offer(button, e), []);
  return (
    <>
      <main className="near">
        <div className="page-part">
          <NearFirst name={form.heading} slides={hero.slides} note={hero.note} quote={dana.quote} onGift={offer} buttonRef={first} />
        </div>
        <div className="page-part">
          <NearCauses slides={hero.slides} label={hero.label} onGift={offer} people={people} />
        </div>
        {winter && <div className="page-part"><NearWinter words={winter} onGift={offer} /></div>}
      </main>
      <NearGive ref={give} words={form} giving={giving} people={people} />
    </>
  );
}
